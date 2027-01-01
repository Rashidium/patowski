# AI Kalıpları · Rehber #004 — Structured Outputs ve Constrained Decoding: JSON Şemasını Modele "Rica Etmek" Yerine Token Düzeyinde Zorlamak

*Modelin her adımda yalnızca şemaya/grammara uyan token'ları seçebilmesi için logit'leri maskeleyen; "JSON parse hatası → yeniden dene" döngüsünü ortadan kaldıran, doğru kurulursa gecikmeyi artırmak yerine azaltabilen çıktı güvenilirliği kalıbı.*

| Alan | Değer |
|---|---|
| **Sürüm** | v1 (Tur 1 taslağı) |
| **Son Güncelleme** | 2027-01-01 |
| **Önerilen Final Slug** | structured-outputs-constrained-decoding |
| **Odak** | Structured outputs · constrained/guided decoding · JSON Schema · CFG grammar motorları (XGrammar, llguidance/Guidance, Outlines, llama.cpp GBNF) · tool calling güvenilirliği · çıktı token ekonomisi |
| **Durum** | Taslak — Tur 2'de karşılaştırma tabloları, maliyet/gecikme hesabı ve hata modları eklenecek |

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

### 2.5 Nerede nasıl açılır? (Tur 2'de sürümlere göre doğrulanacak)

| Ortam | Mekanizma |
|---|---|
| **OpenAI API** | `response_format: {type: "json_schema", strict: true}` veya function tanımında `strict: true`. Kısıtlar: tüm nesnelerde `additionalProperties: false`, tüm anahtarlar `required` (opsiyonel alan için `null` birleşimi). Her yeni şemanın ilk isteği, şemanın CFG'ye ön işlenmesi nedeniyle yavaştır. |
| **vLLM** | OpenAI uyumlu sunucuda `json`, `regex`, `choice`, `grammar` kısıtları; arka uç olarak XGrammar, llguidance (guidance) ve Outlines. Parametre adı sürümler arasında `guided_*` → `structured_outputs` şeklinde evrildi. |
| **SGLang** | XGrammar varsayılan arka uçlardan; JSON şema, regex ve EBNF desteği. |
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

## 5. Sonraki Tur İçin Derinleştirme Notları (Tur 2 → v2)

- **Mimari karşılaştırma tablosu:** XGrammar vs llguidance vs Outlines vs llama.cpp GBNF — desteklenen kısıt türleri, JSON Schema kapsama oranları (JSONSchemaBench coverage tablosu), derleme süresi, batch uyumu, lisans ve entegre oldukları motorlar.
- **vLLM/SGLang güncel parametreleri:** sürüme göre kesin API adları, varsayılan arka uç (`auto` seçimi), reasoning modelleriyle (düşünme bloğu bitene kadar kısıtı erteleme) birlikte kullanım.
- **Maliyet/gecikme hesabı:** retry maliyeti, anahtar adı kısaltmanın token etkisi, fast-forward'un faturaya yansıması, şema ilk istek gecikmesi.
- **Hata modları ve anti-pattern'ler:** tokenizer sınır sorunları (token healing), enum'da benzer önekler, etiket-önce şema, aşırı sıkı `pattern`, opsiyonel alan patlaması, sonsuz whitespace, refusal alanının ele alınmaması, speculative decoding ile etkileşim.
- **Tool calling bağlantısı:** strict function calling, paralel tool call'larda kısıt, küçük lokal modellerde (Qwen3, Llama) tool call güvenilirliğine etkisi.
- **Kaynak doğrulama (Tur 3):** OpenAI Structured Outputs duyurusu (Ağu 2024), XGrammar makalesi (arXiv 2411.15100), JSONSchemaBench (arXiv 2501.10868), Let Me Speak Freely? (arXiv 2408.02442), .txt "Say What You Mean" yanıtı, vLLM structured decoding blog yazısı (Oca 2025).
