# AI Kalıpları · Rehber #004 — Structured Outputs ve Constrained Decoding: JSON Şemasını Modele "Rica Etmek" Yerine Token Düzeyinde Zorlamak

*Modelin her adımda yalnızca şemaya/grammara uyan token'ları seçebilmesi için logit'leri maskeleyen; "JSON parse hatası → yeniden dene" döngüsünü ortadan kaldıran, doğru kurulursa gecikmeyi artırmak yerine azaltabilen çıktı güvenilirliği kalıbı.*

| Alan | Değer |
|---|---|
| **Sürüm** | v2 (Tur 2 taslağı) |
| **Son Güncelleme** | 2027-01-01 |
| **Önerilen Final Slug** | structured-outputs-constrained-decoding |
| **Odak** | Structured outputs · constrained/guided decoding · JSON Schema · CFG grammar motorları (XGrammar, llguidance/Guidance, Outlines, llama.cpp GBNF) · tool calling güvenilirliği · çıktı token ekonomisi |
| **Durum** | Taslak v2 — karşılaştırma tabloları, maliyet/gecikme hesabı ve hata modları eklendi; Tur 3'te kaynak doğrulama ve budama yapılacak |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** "Sadece geçerli JSON döndür" talimatı bir *rica*dır. Model çoğu zaman uyar, ama %1–5'lik hata oranı bile üretimde parse hatası, yeniden deneme, ekstra token ve kırık ajan adımı demektir.
> - **Fikir:** Her decode adımında şemaya/grammara göre geçersiz token'ların logit'ini −∞ yap. Kalan token'lar arasındaki göreli olasılıklar korunur; model yalnızca geçerli bir devam seçebilir. Çıktı **yapısal olarak** garanti edilir.
> - **Kanıt 1 (OpenAI, Ağu 2024):** Karmaşık JSON şema takibi eval'inde `gpt-4-0613` %40'ın altında; şemaya özel eğitilmiş `gpt-4o-2024-08-06` tek başına %93; aynı model **Structured Outputs (constrained decoding) ile %100**.
> - **Kanıt 2 (XGrammar, 2024):** Bağlamdan bağımsız token'ları önceden önbelleğe alan pushdown automaton motoru; CFG için token başına gecikmede **100 kata kadar** azalma, H100'de Llama-3.1 ile uçtan uca **80 kata kadar** hızlanma. vLLM'e entegrasyonu yük altında TPOT'ta **5 kata kadar** iyileşme getirdi.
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

### 2.5 Nerede nasıl açılır? (v2: güncel sürümlere göre güncellendi)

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

Hugging Face Transformers üzerinde ayrı ölçümde (GitHub Hard) Guidance ~35,9 ms, XGrammar ~65,2 ms TPOT; XGrammar'ın derleme süresi 0,1–0,3 sn aralığında. Not: bu sayılar **motor + inference backend** ikilisine özgüdür; vLLM/SGLang içinde batch'li senaryoda sıralama değişebilir (Tur 2'de güncel karşılaştırma).

### 3.3 Token ekonomisi: şemanın kendisi de token'dır (örnek hesap)

Aşağıdaki rakamlar **örnek hesaptır**, gerçek ölçüm değildir:

- Günlük 1 milyon sınıflandırma çağrısı; çıktı başına ortalama 60 token; çıktı fiyatı 1M token başına 10 $ → günlük çıktı maliyeti ≈ 600 $.
- Anahtar adları `customer_support_ticket_category` gibi uzunsa, yalnızca anahtarlar çağrı başına 20–30 token tutabilir. `kategori` gibi kısa ama anlamlı adlarla bu 5–8 token'a iner → çıktı token'larında ~%25–35 düşüş.
- Prompt ile rica yaklaşımında %3 format hatası ve her hatada tam yeniden deneme varsayılırsa, input + output maliyeti doğrudan ~%3 artar; uzun bağlamlı RAG çağrılarında bu, input tarafında çok daha pahalıdır.
- Fast-forward eden motorlarda sabit anahtar token'ları model tarafından *üretilmez*, ama API faturasında çıktı token'ı olarak sayılıp sayılmadığı sağlayıcıya bağlıdır (Tur 2'de doğrulanacak).

---

## 4. Tasarım İlkeleri (ilk liste)

1. **Önce düşün, sonra etiketle:** `reasoning`/`gerekce` alanını cevap alanlarından **önce** koy. JSON anahtarları üretim sırasıyla üretilir; etiket önce gelirse model akıl yürütmeden karar verir.
2. **"Format kısıtı zekâyı düşürür mü?" tartışması:** *Let Me Speak Freely?* (Tam ve ark., EMNLP 2024 Industry) akıl yürütme görevlerinde (GSM8K, Last Letter, Shuffled Objects) sıkı format kısıtlarının performansı düşürdüğünü raporladı; JSON-mode en kötü, doğal dil en iyi. .txt ekibinin yeniden analizi ise karşılaştırmadaki prompt farklarını ve cevap ayrıştırma hatalarını düzeltince, Llama-3-8B'de yapılandırılmış üretimin eşit veya daha iyi olduğunu gösterdi (GSM8K 0,77 → 0,78; Last Letter 0,73 → 0,77). Pratik sonuç: **kısıt değil, kötü şema/prompt tasarımı** kaliteyi düşürür.
3. **Şemayı prompt'ta da anlat:** Motor yapıyı zorlar ama model alanların *anlamını* bilmiyorsa geçerli ama saçma değer üretir. Alan açıklamaları ve bir örnek çıktı ekle.
4. **Sonsuz döngüye karşı sınır koy:** Kafası karışan model geçerli ama hiç kapanmayan çıktı (uzayan dizi/boşluk) üretebilir; `max_tokens`, `maxLength`, `maxItems` ile üst sınır koy. Bu hatada hem beklersin hem de tüm token'lara ödeme yaparsın.
5. **Derlemeyi önbelleğe al:** Aynı şemayı her istekte yeniden derleme; dinamik, tek kullanımlık şemalar için derleme süresi düşük motorları (llguidance) tercih et.
6. **Desteklenen alt kümeyi bil:** `oneOf`, `patternProperties`, karmaşık `$ref` özyinelemesi, `format` gibi özellikler motorlar arasında farklı desteklenir; JSONSchemaBench'in ana bulgularından biri de kapsama (coverage) farklarıdır.

---

## 5. Mimari Karşılaştırma (v2)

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

## 6. Maliyet ve Gecikme Hesabı (v2)

Aşağıdaki hesaplar **örnek hesaptır**; birim fiyatlar ve oranlar varsayımdır, kendi fiyat listenle yeniden hesapla.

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

## 7. Üretimde Hata Modları ve Anti-Pattern'ler (v2)

| # | Hata modu / anti-pattern | Belirti | Kök neden | Çözüm |
|---|---|---|---|---|
| 1 | **Etiket-önce şema** | Geçerli JSON, ama sınıflandırma doğruluğu prompt'lu sürümden düşük | Model cevabı akıl yürütmeden önce üretmek zorunda | `gerekce` alanını ilk sıraya koy; kısa tut (`maxLength`) |
| 2 | **Sınırsız whitespace döngüsü** | `finish_reason = "length"`, JSON kapanmamış, `max_tokens`'a kadar boşluk/satır sonu | Gramer `whitespace*` izin veriyor; kararsız model boşlukta takılıyor (özellikle görsel + şema gibi zor girdilerde) | Whitespace'i **sınırlı** tut (ör. en fazla 5 karakter), `max_tokens` ve `maxItems`/`maxLength` koy |
| 3 | **Whitespace'i tamamen yasaklamak** | Anahtarlarda `"/name"`, `".first"`, değerlerde `":INV-77"`, eksi işaretinin kaybolması | BPE tokenizer `": "`, `", "` gibi birleşik token'ları yüksek olasılıkla kullanır; bunları maskelemek modeli tuhaf yedek token'lara iter | Kompakt çıktı istiyorsan boşlukları yasaklamak yerine sınırla; çıktıyı sonradan minify et |
| 4 | **Tokenizer sınır sorunu (token healing)** | Prompt'un sonu ile çıktının başı arasında garip bölünmeler, kalite düşüşü | Prompt belirli bir karakterde bitince modelin doğal token'ı (ör. ` "` gibi baştaki boşluklu token) yasaklanmış olur | Prompt'u token sınırında bitir; token healing destekleyen motor kullan; etiketleri **başta boşluklu** token'lar olarak tasarla (Cornell çalışması: baştaki boşluk %5–10 doğruluk artışı) |
| 5 | **Enum'da ortak önek** | Model "iade" demek isterken "iade_talebi" ile "iade_red" arasında erken dallanıyor | İlk token'lar aynı; ayrım geç token'larda, olasılık kütlesi bölünüyor | Enum değerlerini ilk token'da ayrışacak şekilde adlandır; ya da sayısal kod + açıklama kullan |
| 6 | **Refusal'ı ele almamak** | Nadiren `refusal` alanı dolu, içerik boş; downstream kod `None` ile patlıyor | Kısıt yalnızca reddetme olmayan, tamamlanmış çıktıya uygulanır | Yanıtta önce `refusal` ve `incomplete` durumunu kontrol et, sonra parse et |
| 7 | **Şemanın sessizce reddedilmesi / sadeleştirilmesi** | Sağlayıcı `400` döndürüyor ya da motor bazı kısıtları (`format`, `pattern`, `minItems`) yok sayıyor | Kapsama farkları (bkz. §5.2) | CI'da her şemayı hedef motora karşı test et; çıktıyı yine de bir JSON Schema doğrulayıcıdan geçir |
| 8 | **Reasoning modelinde düşünmeyi kısıtlamak** | Düşünme bloğu kırpılıyor veya JSON düşünmenin içine sızıyor | Kısıt ilk token'dan itibaren uygulanırsa model `<think>` üretemez | Reasoning parser destekleyen sunucuda kısıtı düşünme bloğu bittikten sonra başlat; XGrammar-2 `TagDispatch` tarzı etiket tetiklemeli yapı kullan |
| 9 | **Opsiyonel alan patlaması** | Derleme süresi saniyelere çıkıyor, bellek artıyor | Çok sayıda opsiyonel alan ve `anyOf`, otomatonda kombinatoryal dallanma | Opsiyonel alanı `null` birleşimiyle zorunlu yap; büyük şemayı ikiye böl |
| 10 | **"Geçerli ama yanlış"** | Şema %100 uyuyor, değerler uydurma | Constrained decoding içeriği doğrulamaz | Alan açıklamaları + few-shot; iş kuralı doğrulaması; eval setinde anlamsal doğruluk ölç |

### 7.1 Küçük lokal modellerde tool calling

Küçük ve quantize modeller (ör. 1–8B Qwen/Llama) tool argümanlarında daha sık format hatası yapar; JSONSchemaBench'te "LM only" satırı zor veri setlerinde %13–40 aralığına düşer. Bu modellerde constrained decoding "iyi olur" değil **zorunludur**. Ancak #2 ve #3 satırlarındaki tokenizer etkileri de küçük modellerde en belirgindir: Cornell çalışması format kaynaklı farkların en büyük olduğu grubun laptop ölçeğindeki küçük modeller olduğunu raporlar.

---

## 8. Sonraki Tur İçin Notlar (Tur 3 → v3)

- **Kaynak doğrulama:** OpenAI Structured Outputs duyurusu ve güncel kılavuz, XGrammar (arXiv 2411.15100), XGrammar-2 (arXiv 2601.04426), JSONSchemaBench (arXiv 2501.10868), Let Me Speak Freely? (arXiv 2408.02442) ve .txt yanıtı, Lost in Space (arXiv 2502.14969), vLLM structured outputs dokümantasyonu. §7'deki whitespace bulguları bir uygulayıcı blog raporuna dayanıyor; genel ilke olarak sun, sayıları "saha raporu" diye etiketle.
- **Budama:** §3.3 ile §6 arasında tekrar eden token ekonomisi notlarını birleştir; §2.3 ile §5.1 arasındaki motor anlatımını sadeleştir.
- **Finale ekle:** 10 maddelik "üretime almadan önce kontrol listesi" ve tek bir uçtan uca örnek (şema → vLLM isteği → refusal kontrolü → doğrulama).
- **Kontrol:** Tüm örnek hesapların "örnek" etiketi taşıdığından ve hiçbir yerel yol/kişisel bilgi olmadığından emin ol.
