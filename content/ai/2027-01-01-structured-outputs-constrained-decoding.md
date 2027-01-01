# AI Kalıpları · Rehber #004 — Structured Outputs ve Constrained Decoding: JSON Şemasını Modele "Rica Etmek" Yerine Token Düzeyinde Zorlamak

*Modelin her adımda yalnızca şemaya/grammara uyan token'ları seçebilmesi için logit'leri maskeleyen; "JSON parse hatası → yeniden dene" döngüsünü ortadan kaldıran, doğru kurulursa gecikmeyi artırmak yerine azaltabilen çıktı güvenilirliği kalıbı.*

| Alan | Değer |
|---|---|
| **Yayın Tarihi** | 2027-01-01 |
| **Odak** | Structured outputs · constrained/guided decoding · JSON Schema · CFG grammar motorları (XGrammar, llguidance/Guidance, Outlines, llama.cpp GBNF) · tool calling güvenilirliği · çıktı token ekonomisi |
| **Seviye** | Orta–İleri · LLM uygulama ve inference altyapısı mühendisliği |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** "Sadece geçerli JSON döndür" talimatı bir *rica*dır. Model çoğu zaman uyar, ama %1–5'lik hata oranı bile üretimde parse hatası, yeniden deneme, ekstra token ve kırık ajan adımı demektir.
> - **Fikir:** Her decode adımında şemaya/grammara göre geçersiz token'ların logit'ini −∞ yap. Kalan token'lar arasındaki göreli olasılıklar korunur; model yalnızca geçerli bir devam seçebilir. Çıktı **yapısal olarak** garanti edilir.
> - **Kanıt 1 (OpenAI, Ağu 2024):** Karmaşık JSON şema takibi eval'inde `gpt-4-0613` %40'ın altında; şemaya özel eğitilmiş `gpt-4o-2024-08-06` tek başına %93; aynı model **Structured Outputs (constrained decoding) ile %100**.
> - **Kanıt 2 (XGrammar, 2024):** Bağlamdan bağımsız token'ları önceden önbelleğe alan pushdown automaton motoru; makaleye göre mevcut çözümlere kıyasla **100 kata kadar** hızlanma. Proje blogundaki H100 + Llama-3 ölçümünde uçtan uca JSON şema üretiminde **14 kata**, CFG güdümlü üretimde **80 kata kadar** fark. vLLM blogu, XGrammar entegrasyonunun yük altında TPOT'ta **5 kata kadar** iyileşme getirdiğini bildirir.
> - **Kanıt 3 (JSONSchemaBench, 2025):** 10 bin gerçek JSON şemasıyla yapılan testte Guidance (llguidance) Llama-3.1-8B + llama.cpp üzerinde TPOT'u kısıtsız modelden bile düşürdü (~15,4 ms → ~6,4 ms), çünkü şemanın sabit kısımlarını model çalıştırmadan "hızlı ileri sarıyor". Outlines aynı kurulumda ~3,5 sn grammar derleme süresi ekledi.
> - **Altın kural:** Yapıyı motor zorlar, **içeriği** model üretir. Şemayı akıl yürütmeye yer bırakacak biçimde tasarla (önce `reasoning`, sonra `answer`), anahtar sırasını ve adlarını bilinçli seç, derleme maliyetini önbelleğe al.

---

## 1. Neden Önemli?

Modern LLM uygulamalarında çıktının büyük kısmı insan için değil **başka bir program** içindir: tool call argümanları, sınıflandırma etiketleri, çıkarım (extraction) kayıtları, ajan planları, UI bileşenleri. Bu çıktılar bozulduğunda:

1. **Parse hatası → yeniden deneme:** Her yeniden deneme tam bir input + output maliyetidir. Uzun bağlamlı bir RAG çağrısında tek bir retry, çağrı maliyetini ikiye katlar.
2. **Sessiz şema kayması:** JSON geçerlidir ama `"priority": "yüksek"` yerine `"priority": "High"` gelir; enum dışı değer downstream kodu kırar.
3. **Ajan zinciri kırılır:** 10 adımlı bir ajan akışında adım başına %2 format hatası, akışın sonuna kadar hatasız gitme olasılığını ~%82'ye düşürür (0,98¹⁰ ≈ 0,817).
4. **Savunmacı kod şişer:** Regex ile JSON ayıklama, "markdown code fence'i soy", "sondaki virgülü sil" gibi kırılgan yamalar birikir.

Constrained decoding bu sorunların **yapısal** kısmını tamamen ortadan kaldırır; anlamsal doğruluk ise hâlâ modelin ve şema tasarımının işidir.

---

## 2. Temel Mekanizma

### 2.1 Üç güvenilirlik seviyesi

| Seviye | Nasıl çalışır? | Garanti | Tipik kullanım |
|---|---|---|---|
| **Prompt ile rica (FRI)** | Sistem mesajında format tarifi + örnek | Yok; model uyarsa uyar | Hızlı prototip, şema çok basitse |
| **JSON mode** | Motor yalnızca *geçerli JSON* üretimini zorlar | Sözdizimi evet, şema hayır | Eski API'ler, serbest yapılı JSON |
| **Structured Outputs / strict** | Motor verilen **JSON Schema**'yı (veya regex/CFG'yi) token maskesine çevirir | Sözdizimi + şema (desteklenen alt küme içinde) | Tool calling, extraction, sınıflandırma, ajan adımları |

### 2.2 Decode döngüsünde ne oluyor?

Her üretim adımında:

1. Model ileri geçişi (forward pass) tüm sözlük için logit üretir (Llama-3 sözlüğü ~128 bin token, Qwen2.5/3 ~151 bin token).
2. Grammar motoru, **o ana kadar üretilen metne göre** hangi token'ların geçerli devam olduğunu bir **bit maskesi** olarak hesaplar.
3. Geçersiz token'ların logit'i −∞ yapılır; softmax sonrası olasılıkları sıfırdır, geçerli token'ların birbirine göre oranı değişmez.
4. Örnekleme (greedy, top-p vb.) normal şekilde yapılır; seçilen token motorun durumunu ilerletir.

Kritik nokta: maske hesabı **GPU'nun ileri geçişiyle paralel** CPU'da yapılabilir. Maske hesabı ileri geçişten kısa sürdüğü sürece kısıtlama neredeyse bedavadır; uzun sürerse her token'da GPU boşta bekler.

### 2.3 Regex/FSM'den CFG/PDA'ya

| Yaklaşım | Temsil | Güçlü yan | Zayıf yan |
|---|---|---|---|
| **FSM (sonlu durum makinesi)** — ilk Outlines | Regex ve sınırlı derinlikte JSON şeması | Durum başına geçerli token'lar önceden hesaplanabilir | Özyinelemeli yapılar (iç içe nesne/dizi, kod) sonsuz durum ister; derleme pahalı |
| **PDA (pushdown automaton)** — XGrammar, llguidance | Bağlamdan bağımsız gramer (CFG) + yığın | Özyineleme doğal; JSON, SQL, DSL, kod grameri | Naif uygulamada her adımda tüm sözlüğü yığınla doğrulamak yavaş |

**XGrammar'ın ana fikri:** Token'ları ikiye ayır. *Bağlamdan bağımsız* token'ların geçerliliği yalnızca otomatonun o anki konumundan belirlenir → önceden hesaplanıp **adaptif token mask cache**'te tutulur. *Bağlama bağlı* token'lar (az sayıda) çalışma zamanında tam yığınla kontrol edilir. Llama-3.1 sözlüğü ve JSON grameri için bu önbelleğin bellek ihtiyacı 160 MB'tan 0,46 MB'a (%0,2) iner.

**llguidance'ın (Guidance) ana fikri:** Maskeyi tembel (lazy) ve çok hızlı hesaplar, grammar derleme süresi neredeyse sıfırdır; ayrıca şemanın **zorunlu** kısımlarını (ör. `{"name": "` gibi sabit anahtarları) model çağırmadan **fast-forward** eder. Bu yüzden kısıtlı üretim bazı durumlarda kısıtsız üretimden **daha hızlı** olur.

### 2.4 Minimal örnek: sınıflandırma şeması

```json
{
  "type": "object",
  "properties": {
    "gerekce": { "type": "string", "maxLength": 400 },
    "kategori": { "type": "string", "enum": ["fatura", "teknik", "iade", "diger"] },
    "oncelik": { "type": "integer", "minimum": 1, "maximum": 3 }
  },
  "required": ["gerekce", "kategori", "oncelik"],
  "additionalProperties": false
}
```

Bu şemada motor şunları garanti eder: tam olarak üç anahtar, bu sırayla; `kategori` yalnızca dört değerden biri; `oncelik` 1–3 arası tamsayı. `gerekce` alanı **önce** geldiği için model etiketi seçmeden önce kısa bir akıl yürütme yazar (bkz. §4).

### 2.5 Nerede nasıl açılır?

| Ortam | Mekanizma |
|---|---|
| **OpenAI API** | `response_format: {type: "json_schema", strict: true}` (Responses API'de `text.format`) veya function tanımında `strict: true`. Tüm nesnelerde `additionalProperties: false`, tüm anahtarlar `required` (opsiyonel alan için `null` birleşimi). Güncel dokümantasyon açıkça şunu söyler: kısıt yalnızca **tamamlanmış ve reddetme (refusal) olmayan** çıktıya uygulanır; uygulama yine de refusal'ı, yarım kalan (incomplete) yanıtı ve şemanın ifade edemediği iş kurallarını ele almalıdır. |
| **vLLM** | `vllm serve` ile structured outputs varsayılan olarak açıktır. JSON için OpenAI uyumlu `response_format` (`json_schema`) ya da `extra_body={"structured_outputs": {"json": schema}}`; diğer modlar `choice`, `regex`, `grammar` (EBNF) ve `structural_tag`. Eski `guided_json` / `guided_regex` parametreleri v0.12.0'da kaldırıldı. Arka uçlar: `auto` (varsayılan), `xgrammar`, `guidance`, `outlines`. |
| **SGLang** | XGrammar varsayılan arka uçlardan; JSON şema, regex ve EBNF. XGrammar-2 (2026) SGLang ve vLLM'e entegre edildi; tool calling gibi dinamik yapılar için etiketle tetiklenen yapı değiştirme (`TagDispatch`) sunar. |
| **llama.cpp** | GBNF gramer dosyası veya doğrudan JSON şema (şema → GBNF dönüştürücü); sunucuda istek başına şema verilebilir. llguidance ile derleme seçeneği de mevcut. |

---

## 3. Sayısal Örnekler

### 3.1 Güvenilirlik: rica vs zorlama (OpenAI eval'i)

| Kurulum | Karmaşık JSON şema takibi |
|---|---|
| `gpt-4-0613` (prompt ile) | < %40 |
| `gpt-4o-2024-08-06` (şemaya eğitilmiş, kısıtsız) | %93 |
| `gpt-4o-2024-08-06` + Structured Outputs | **%100** |

Ders: daha iyi model eğitimi hatayı azaltır ama **sıfırlamaz**; sıfırlamak için decode zamanında zorlama gerekir.

### 3.2 Hız: JSONSchemaBench (Llama-3.1-8B-Instruct, llama.cpp, medyan değerler)

| Veri seti | Motor | Grammar derleme (s) | TTFT (s) | TPOT (ms) |
|---|---|---|---|---|
| GlaiveAI (function calling) | Kısıtsız model | — | 0,10 | 15,40 |
| GlaiveAI | Guidance | 0,00 | 0,24 | **6,37** |
| GlaiveAI | llama.cpp grammar | 0,05 | 0,20 | 29,98 |
| GlaiveAI | Outlines | 3,48 | 3,65 | 30,33 |
| GitHub Easy | Kısıtsız model | — | 0,10 | 15,83 |
| GitHub Easy | Guidance | 0,00 | 0,34 | **7,44** |
| GitHub Easy | Outlines | 3,71 | 3,97 | 39,78 |

Hugging Face Transformers üzerinde ayrı ölçümde (GitHub Hard) Guidance ~35,9 ms, XGrammar ~65,2 ms TPOT; XGrammar'ın derleme süresi 0,1–0,3 sn aralığında. Not: bu sayılar **motor + inference backend** ikilisine özgüdür; vLLM/SGLang içinde batch'li senaryoda sıralama değişebilir.

---

## 4. Tasarım İlkeleri

1. **Önce düşün, sonra etiketle:** `reasoning`/`gerekce` alanını cevap alanlarından **önce** koy. JSON anahtarları üretim sırasıyla üretilir; etiket önce gelirse model akıl yürütmeden karar verir.
2. **"Format kısıtı zekâyı düşürür mü?" tartışması:** *Let Me Speak Freely?* (Tam ve ark., EMNLP 2024 Industry) akıl yürütme görevlerinde (GSM8K, Last Letter, Shuffled Objects) sıkı format kısıtlarının performansı düşürdüğünü raporladı; JSON-mode en kötü, doğal dil en iyi. .txt ekibinin yeniden analizi ise karşılaştırmadaki prompt farklarını ve cevap ayrıştırma hatalarını düzeltince, Llama-3-8B'de yapılandırılmış üretimin eşit veya daha iyi olduğunu gösterdi (GSM8K 0,77 → 0,78; Last Letter 0,73 → 0,77). Pratik sonuç: **kısıt değil, kötü şema/prompt tasarımı** kaliteyi düşürür.
3. **Şemayı prompt'ta da anlat:** Motor yapıyı zorlar ama model alanların *anlamını* bilmiyorsa geçerli ama saçma değer üretir. Alan açıklamaları ve bir örnek çıktı ekle.
4. **Sonsuz döngüye karşı sınır koy:** Kafası karışan model geçerli ama hiç kapanmayan çıktı (uzayan dizi/boşluk) üretebilir; `max_tokens`, `maxLength`, `maxItems` ile üst sınır koy. Bu hatada hem beklersin hem de tüm token'lara ödeme yaparsın.
5. **Derlemeyi önbelleğe al:** Aynı şemayı her istekte yeniden derleme; dinamik, tek kullanımlık şemalar için derleme süresi düşük motorları (llguidance) tercih et.
6. **Desteklenen alt kümeyi bil:** `oneOf`, `patternProperties`, karmaşık `$ref` özyinelemesi, `format` gibi özellikler motorlar arasında farklı desteklenir; JSONSchemaBench'in ana bulgularından biri de kapsama (coverage) farklarıdır.

---

## 5. Mimari Karşılaştırma

### 5.1 Grammar motorları yan yana

| Motor | Temsil | Derleme maliyeti | Öne çıkan fikir | Nerede çalışır? | En uygun senaryo |
|---|---|---|---|---|---|
| **XGrammar** | CFG + PDA, adaptif token mask cache | Düşük (JSONSchemaBench'te 0,1–0,3 sn) | Bağlamdan bağımsız token'ları önceden hesaplar | vLLM, SGLang, TensorRT-LLM, MLC | Yüksek throughput'lu sunucu, tekrar eden şemalar |
| **XGrammar-2** | XGrammar + `TagDispatch`, JIT derleme, tekrar durumu sıkıştırma | Tool calling derlemesinde önceki motorlardan **6 kattan fazla** hızlı (makale iddiası) | İstek içinde yapı değiştirme: serbest metin → `<tool_call>` etiketi → JSON | SGLang, vLLM | Ajanlar, çoklu tool, reasoning + tool karışık çıktılar |
| **llguidance (Guidance)** | CFG, tembel maske hesabı (Rust) | ~0 (JSONSchemaBench: 0,00 sn) | Zorunlu token'ları **fast-forward** eder | vLLM (`guidance`), llama.cpp, Transformers | Her istekte değişen dinamik şemalar, geniş JSON Schema kapsaması |
| **Outlines** | Regex/FSM ağırlıklı, şemayı regex'e çevirir | Yüksek (JSONSchemaBench'te ~3,5–3,7 sn) | Önceden indekslenmiş FSM | vLLM (`outlines`), Transformers | Sabit, basit şema ve regex'ler; derleme önbelleğe alınabiliyorsa |
| **llama.cpp GBNF** | Elle yazılan gramer veya şemadan dönüştürme | Düşük | Sıfır bağımlılık, CPU/edge dostu | llama.cpp ve türevleri | Lokal/edge, özel DSL grameri |
| **Kapalı API'ler (OpenAI, Gemini)** | Sağlayıcıya özel | İlk yeni şema isteğinde ek gecikme | Kullanımı en kolay | Bulut | Desteklenen alt küme yetiyorsa en az operasyon yükü |

### 5.2 Kapsama (coverage): "şemamı gerçekten destekliyor mu?"

JSONSchemaBench üç ölçü tanımlar: **Declared** (motor şemayı hata vermeden kabul etti mi), **Empirical** (üretilen çıktılar gerçekten şemaya uydu mu) ve **Compliance Rate = Empirical / Declared** (kabul ettiği şemada sözünü ne kadar tuttu). Açık kaynak motorlar Llama-3.2-1B-Instruct ile, greedy decoding ve 40 sn derleme + 40 sn üretim zaman aşımıyla ölçüldü. Seçme satırlar:

| Veri seti | LM only | Guidance | llama.cpp | Outlines | XGrammar | OpenAI |
|---|---|---|---|---|---|---|
| GlaiveAI (function calling) | 0,90 | **0,96** | 0,95 | 0,95 | 0,93 | 0,89 |
| GitHub Easy | 0,65 | **0,86** | 0,75 | 0,59 | 0,79 | 0,29 |
| Kubernetes | 0,56 | **0,91** | 0,76 | 0,57 | 0,07 | 0,21 |
| GitHub Hard | 0,13 | **0,41** | 0,39 | 0,03 | 0,28 | 0,09 |
| JSON Schema Store | 0,21 | 0,30 | **0,38** | 0,09 | 0,33 | 0,06 |

*(Değerler empirical coverage; OpenAI sütunu farklı bir modelle ölçüldüğü için açık kaynak sütunlarla doğrudan kıyaslanamaz. OpenAI'nin compliance rate'i ise neredeyse her veri setinde 1,00: kabul ettiği şemaya tam uyuyor ama çok daha az şemayı kabul ediyor.)*

Okuma kılavuzu:
- **Kolay şemalarda** (function calling) tüm motorlar %90+; seçim hız ve operasyon kolaylığına göre yapılabilir.
- **Gerçek dünya karmaşık şemalarında** fark büyür: makale, en iyi motorun en kötüsünün yaklaşık **iki katı** şema desteklediğini raporlar.
- **Kapalı API'ler düşük kapsama, yüksek uyum** profilinde: "desteklemiyorum" diye reddeder, kabul ettiyse bozmaz. Üretimde bu, şemanı sağlayıcının alt kümesine göre *sadeleştirmen* gerektiği anlamına gelir.
- Aynı makale kısıtlı üretimin alt görev doğruluğunu **%4'e kadar artırdığını** ve üretimi **%50'ye kadar hızlandırabildiğini** bildirir.

### 5.3 Karar ağacı

1. Bulut API kullanıyorsan ve şema sağlayıcının alt kümesine sığıyorsa → **sağlayıcının strict modu**. Sığmıyorsa şemayı düzleştir, `oneOf`/`patternProperties` gibi yapıları kaldır.
2. Kendi sunucunda, şemalar sabit ve trafik yüksekse → **vLLM/SGLang + XGrammar** (derleme önbelleği sıcak kalır).
3. Şemalar istek başına değişiyorsa (kullanıcı tanımlı form, dinamik tool listesi) → **llguidance** veya **XGrammar-2**; derleme süresi kritik.
4. Lokal/edge, CPU veya tek GPU → **llama.cpp (GBNF veya llguidance)**.
5. Karmaşık, özyinelemeli DSL (SQL alt kümesi, kendi konfig dili) → EBNF/CFG destekleyen motor; regex/FSM tabanlı yaklaşımlardan kaçın.

---

## 6. Maliyet ve Gecikme Hesabı

Aşağıdaki hesaplar **örnek hesaptır**; birim fiyatlar ve oranlar varsayımdır, kendi fiyat listenle yeniden hesapla. Unutma: şemanın kendisi de token'dır — input tarafında şema/alan açıklamaları, output tarafında ise her çağrıda tekrarlanan anahtar adları ve yapı karakterleri faturalanır.

### 6.1 Retry maliyeti: "rica" yaklaşımının gizli vergisi

Varsayımlar: RAG destekli extraction çağrısı, 6.000 input token + 250 output token; input 1M token başına 2 $, output 1M token başına 8 $; günde 200.000 çağrı.

| Kalem | Prompt ile rica (%4 format hatası, tam retry) | Strict / constrained |
|---|---|---|
| Çağrı başına temel maliyet | 6.000 × 2 $/1M + 250 × 8 $/1M = 0,012 $ + 0,002 $ = **0,014 $** | **0,014 $** |
| Beklenen çağrı sayısı (1 + p + p² …) | 1 / (1 − 0,04) ≈ 1,042 | 1,000 |
| Günlük maliyet | 200.000 × 0,014 $ × 1,042 ≈ **2.917 $** | 200.000 × 0,014 $ = **2.800 $** |
| Fark | ≈ **117 $/gün ≈ 3.500 $/ay** | — |
| p95 gecikme etkisi | Hatalı isteklerde gecikme ~2 katı; %4 oran p95'in hemen üstünde kuyruk yaratır | Kuyruk yok (derleme önbelleği sıcaksa) |

Ders: retry maliyeti **input ağırlıklı** çağrılarda büyür. Prefix caching (Rehber #001) retry'ın input kısmını ucuzlatır ama sıfırlamaz; asıl çözüm hatayı üretmemek.

### 6.2 Anahtar adlarının token maliyeti

| Şema tasarımı | Örnek anahtarlar | Anahtarlar için yaklaşık output token |
|---|---|---|
| Uzun, açıklayıcı anahtarlar | `customer_support_ticket_category`, `estimated_resolution_priority_level`, `detailed_reasoning_explanation` | ~20–25 |
| Kısa, anlamlı anahtarlar + alan açıklaması `description`'da | `kategori`, `oncelik`, `gerekce` | ~6–8 |

Anlam kaybı olmaması için uzun açıklamayı şemanın `description` alanına (input tarafı, prefix cache'e girer ve ucuzdur) taşı; **çıktıda tekrarlanan** anahtar adını kısa tut. Output token'ı tipik fiyat listelerinde input'tan 3–5 kat pahalı olduğu için bu kaydırma iki kez kazandırır.

### 6.3 Fast-forward ve gecikme

- llguidance gibi motorlar zorunlu token dizilerini (`{"kategori": "`) model ileri geçişi yapmadan ekler. Self-hosted ortamda bu doğrudan **daha az ileri geçiş = daha düşük TPOT** demektir; JSONSchemaBench'teki llama.cpp ölçümünde TPOT'un kısıtsız üretimin altına inmesinin sebebi budur.
- Bulut API'de faturaya yansıyıp yansımadığı sağlayıcıya bağlıdır ve genelde belgelenmez; maliyet modelinde **tüm çıktı token'larının faturalandığını** varsay.
- **İlk istek cezası:** Kapalı API'lerde yeni bir şemanın ilk isteği ön işleme nedeniyle yavaştır; self-hosted'da derleme süresi (Outlines'ta saniyeler) aynı rolü oynar. Şemayı sabitle ve sürümle; dinamik üretilen şemalarda anahtar sırası bile değişse önbellek ıskalar.

---

## 7. Üretimde Hata Modları ve Anti-Pattern'ler

| # | Hata modu / anti-pattern | Belirti | Kök neden | Çözüm |
|---|---|---|---|---|
| 1 | **Etiket-önce şema** | Geçerli JSON, ama sınıflandırma doğruluğu prompt'lu sürümden düşük | Model cevabı akıl yürütmeden önce üretmek zorunda | `gerekce` alanını ilk sıraya koy; kısa tut (`maxLength`) |
| 2 | **Sınırsız whitespace döngüsü** *(saha raporu)* | `finish_reason = "length"`, JSON kapanmamış, `max_tokens`'a kadar boşluk/satır sonu | Gramer `whitespace*` izin veriyor; kararsız model boşlukta takılıyor (özellikle görsel + şema gibi zor girdilerde) | Whitespace'i **sınırlı** tut (ör. en fazla 5 karakter), `max_tokens` ve `maxItems`/`maxLength` koy |
| 3 | **Whitespace'i tamamen yasaklamak** *(saha raporu)* | Anahtarlarda `"/name"`, `".first"`, değerlerde `":INV-77"`, eksi işaretinin kaybolması | BPE tokenizer `": "`, `", "` gibi birleşik token'ları yüksek olasılıkla kullanır; bunları maskelemek modeli tuhaf yedek token'lara iter | Kompakt çıktı istiyorsan boşlukları yasaklamak yerine sınırla; çıktıyı sonradan minify et |
| 4 | **Tokenizer sınır sorunu (token healing)** | Prompt'un sonu ile çıktının başı arasında garip bölünmeler, kalite düşüşü | Prompt belirli bir karakterde bitince modelin doğal token'ı (ör. ` "` gibi baştaki boşluklu token) yasaklanmış olur | Prompt'u token sınırında bitir; token healing destekleyen motor kullan; etiketleri **başta boşluklu** token'lar olarak tasarla (*Lost in Space*, 2025: baştaki boşluklu token'lar %5–10 doğruluk artışı) |
| 5 | **Enum'da ortak önek** | Model "iade" demek isterken "iade_talebi" ile "iade_red" arasında erken dallanıyor | İlk token'lar aynı; ayrım geç token'larda, olasılık kütlesi bölünüyor | Enum değerlerini ilk token'da ayrışacak şekilde adlandır; ya da sayısal kod + açıklama kullan |
| 6 | **Refusal'ı ele almamak** | Nadiren `refusal` alanı dolu, içerik boş; downstream kod `None` ile patlıyor | Kısıt yalnızca reddetme olmayan, tamamlanmış çıktıya uygulanır | Yanıtta önce `refusal` ve `incomplete` durumunu kontrol et, sonra parse et |
| 7 | **Şemanın sessizce reddedilmesi / sadeleştirilmesi** | Sağlayıcı `400` döndürüyor ya da motor bazı kısıtları (`format`, `pattern`, `minItems`) yok sayıyor | Kapsama farkları (bkz. §5.2) | CI'da her şemayı hedef motora karşı test et; çıktıyı yine de bir JSON Schema doğrulayıcıdan geçir |
| 8 | **Reasoning modelinde düşünmeyi kısıtlamak** | Düşünme bloğu kırpılıyor veya JSON düşünmenin içine sızıyor | Kısıt ilk token'dan itibaren uygulanırsa model `<think>` üretemez | Reasoning parser destekleyen sunucuda kısıtı düşünme bloğu bittikten sonra başlat; XGrammar-2 `TagDispatch` tarzı etiket tetiklemeli yapı kullan |
| 9 | **Opsiyonel alan patlaması** | Derleme süresi saniyelere çıkıyor, bellek artıyor | Çok sayıda opsiyonel alan ve `anyOf`, otomatonda kombinatoryal dallanma | Opsiyonel alanı `null` birleşimiyle zorunlu yap; büyük şemayı ikiye böl |
| 10 | **"Geçerli ama yanlış"** | Şema %100 uyuyor, değerler uydurma | Constrained decoding içeriği doğrulamaz | Alan açıklamaları + few-shot; iş kuralı doğrulaması; eval setinde anlamsal doğruluk ölç |

### 7.1 Küçük lokal modellerde tool calling

Küçük ve quantize modeller (ör. 1–8B Qwen/Llama) tool argümanlarında daha sık format hatası yapar; JSONSchemaBench'te "LM only" satırı gerçek dünya veri setlerinde (Llama-3.2-1B ile) %13–56 aralığına düşer. Bu modellerde constrained decoding "iyi olur" değil **zorunludur**. Ancak #2 ve #3 satırlarındaki tokenizer etkileri de küçük modellerde en belirgindir: *Lost in Space* çalışması, baştaki boşluk gibi token düzeyi format seçimlerinden en çok küçük modellerin etkilendiğini raporlar.

> *Saha raporu notu:* #2 ve #3 satırlarındaki whitespace davranışları uygulayıcı raporlarına dayanır; genel ilke olarak geçerlidir, ancak kesin oranlar model ve motora göre değişir.

---

## 8. Uçtan Uca Örnek: Şema → vLLM İsteği → Durum Kontrolü → Doğrulama

Aşağıdaki akış, §2.4'teki destek bileti sınıflandırma şemasını self-hosted bir vLLM sunucusuna (OpenAI uyumlu uç nokta) gönderir. Sunucu adresi ve model adı **örnek değerdir**.

```python
import json, os
from openai import OpenAI
from jsonschema import validate

client = OpenAI(base_url=os.environ["VLLM_BASE_URL"], api_key="EMPTY")

SCHEMA = {
    "type": "object",
    "properties": {
        "gerekce": {"type": "string", "maxLength": 400,
                    "description": "Etiketi seçmeden önce 1-2 cümlelik gerekçe"},
        "kategori": {"type": "string", "enum": ["fatura", "teknik", "iade", "diger"]},
        "oncelik": {"type": "integer", "minimum": 1, "maximum": 3,
                    "description": "1 = acil, 3 = düşük"},
    },
    "required": ["gerekce", "kategori", "oncelik"],
    "additionalProperties": False,
}

resp = client.chat.completions.create(
    model="Qwen/Qwen2.5-7B-Instruct",          # örnek model
    messages=[
        {"role": "system", "content": "Destek biletini sınıflandır. Önce kısa gerekçe yaz."},
        {"role": "user", "content": "Kartımdan iki kez çekim yapılmış, iadesini istiyorum."},
    ],
    response_format={"type": "json_schema",
                     "json_schema": {"name": "bilet", "schema": SCHEMA, "strict": True}},
    max_tokens=300,                              # sonsuz döngü sigortası
    temperature=0,
)

choice = resp.choices[0]
if choice.finish_reason == "length":            # yarım kalan çıktı: parse etme
    raise RuntimeError("Çıktı max_tokens'ta kesildi; şema veya limit gözden geçirilmeli")
if getattr(choice.message, "refusal", None):    # bulut API'lerde refusal alanı
    raise RuntimeError(f"Model reddetti: {choice.message.refusal}")

data = json.loads(choice.message.content)
validate(data, SCHEMA)                           # motorun yok saydığı kısıtlara karşı ikinci kilit
if data["kategori"] == "iade" and data["oncelik"] == 3:
    pass                                         # iş kuralı kontrolleri burada (şema ifade edemez)
```

Akışın dört katmanı: **(1)** motor yapıyı zorlar, **(2)** `finish_reason` ve refusal kontrolü yarım/boş yanıtı yakalar, **(3)** bağımsız JSON Schema doğrulayıcı motorun desteklemediği kısıtları yakalar (bkz. §5.2), **(4)** iş kuralları anlamsal doğruluğu kontrol eder. Constrained decoding yalnızca (1)'i çözer; diğer üçü üretimde yine senin sorumluluğundur.

---

## 9. Ne Zaman Kullanmalı, Ne Zaman Kaçınmalı?

**Kullan:**
- Çıktıyı bir program parse ediyorsa: tool call argümanları, extraction kayıtları, sınıflandırma etiketleri, ajan planları, UI bileşenleri.
- Çok adımlı ajan zincirlerinde: adım başına küçük format hatası bile zincirin tamamını kırar (§1).
- Küçük veya quantize lokal modellerde (1–8B): kısıtsız format uyumu gerçek şemalarda belirgin biçimde düşer (§7.1).
- Input ağırlıklı, pahalı çağrılarda: her retry tüm bağlamı yeniden faturalar (§6.1).
- Self-hosted sunucuda gecikme kritikse: fast-forward destekleyen motorla TPOT düşebilir (§3.2, §6.3).

**Kaçın veya dikkatli kullan:**
- Çıktı insan okuru için serbest metinse (özet, açıklama, yaratıcı yazı): kısıt fayda getirmez, yalnızca karmaşıklık ekler.
- Uzun akıl yürütme gerektiren görevlerde kısıtı ilk token'dan başlatmak: önce serbest düşünme (veya `gerekce` alanı), sonra yapı (§4, §7 #8).
- Şema sağlayıcının veya motorun desteklediği alt kümeye sığmıyorsa: reddedilen ya da sessizce yok sayılan kısıtlar yanlış güven verir; şemayı sadeleştir ve bağımsız doğrulayıcı kullan (§5.2).
- Her istekte değişen şemalar + yüksek derleme maliyetli motor (ör. Outlines): derleme süresi TTFT'yi saniyelere çıkarabilir; düşük derleme maliyetli motor seç (§5.3).
- "Geçerli JSON = doğru cevap" varsayımı: constrained decoding içeriği doğrulamaz; anlamsal eval şarttır (§7 #10).

---

## 10. Üretim Kontrol Listesi

1. **Seviyeyi seç:** Downstream kod parse ediyorsa "rica" değil strict/constrained mod kullan.
2. **Akıl yürütme önce:** `gerekce`/`reasoning` alanı cevap alanlarından önce ve `maxLength` ile sınırlı.
3. **Kapalı şema:** Tüm nesnelerde `additionalProperties: false`; opsiyonel alanlar `null` birleşimiyle zorunlu.
4. **Enum tasarımı:** Değerler ilk token'da ayrışıyor, ortak önek yok.
5. **Üst sınırlar:** `max_tokens`, `maxItems`, `maxLength` tanımlı; whitespace yasak değil ama sınırlı.
6. **Kapsama testi:** Her şema CI'da hedef motora/sağlayıcıya karşı derleniyor; reddedilen veya yok sayılan kısıt listesi biliniyor.
7. **Derleme önbelleği:** Şemalar sabit ve sürümlü; dinamik şemalarda düşük derleme maliyetli motor (llguidance, XGrammar-2) seçildi.
8. **Reasoning modelleri:** Kısıt düşünme bloğu bittikten sonra başlıyor (reasoning parser veya etiket tetiklemeli yapı).
9. **Yanıt durumu:** `finish_reason`, refusal ve incomplete durumları parse'tan önce kontrol ediliyor; ardından bağımsız şema doğrulaması yapılıyor.
10. **Eval:** Yalnızca "geçerli JSON oranı" değil, alan bazında **anlamsal doğruluk** ve p95 gecikme de ölçülüyor; kısıtlı ve kısıtsız sürüm aynı prompt ile A/B karşılaştırıldı.

---

## Doğrulanmış Kaynaklar

- OpenAI — *Introducing Structured Outputs in the API* (Ağustos 2024): şema takibi eval'i (%40'ın altı / %93 / %100), `strict` modu, refusal ve desteklenen şema alt kümesi: https://openai.com/index/introducing-structured-outputs-in-the-api/
- Dong ve ark. (2024) — *XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models* (arXiv:2411.15100): https://arxiv.org/abs/2411.15100
- MLC blogu — *Achieving Efficient, Flexible, and Portable Structured Generation with XGrammar* (Kasım 2024): https://blog.mlc.ai/2024/11/22/achieving-efficient-flexible-portable-structured-generation-with-xgrammar
- vLLM blogu — *Structured Decoding in vLLM: a gentle introduction* (Ocak 2025): https://blog.vllm.ai/2025/01/14/struct-decode-intro.html
- vLLM dokümantasyonu — Structured Outputs (güncel parametreler ve arka uçlar): https://docs.vllm.ai/en/latest/features/structured_outputs.html
- *XGrammar-2: Dynamic and Efficient Structured Generation Engine for Agentic LLMs* (arXiv:2601.04426, 2026): https://arxiv.org/abs/2601.04426
- Geng ve ark. (2025) — *JSONSchemaBench: A Rigorous Benchmark of Structured Outputs for Language Models* (arXiv:2501.10868): https://arxiv.org/abs/2501.10868
- Tam ve ark. (2024) — *Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models* (arXiv:2408.02442, EMNLP 2024 Industry): https://arxiv.org/abs/2408.02442
- .txt ekibi — *Say What You Mean: A Response to 'Let Me Speak Freely'*: https://blog.dottxt.ai/say-what-you-mean.html
- *Lost in Space: Finding the Right Tokens for Structured Output* (arXiv:2502.14969, 2025): https://arxiv.org/abs/2502.14969
- Whitespace döngüsü ve whitespace yasağının yan etkilerine ilişkin notlar (§7, #2–#3) uygulayıcı saha raporlarına dayanır; genel ilke olarak geçerlidir, kesin oranlar model ve motora göre değişir.
