# AI Kalıpları · Rehber #002 — Speculative Decoding: Taslak Üret, Tek Geçişte Doğrula, Çıktıyı Değiştirmeden Hızlan

*Küçük bir "taslakçı"nın birkaç token önerip büyük modelin bunları tek ileri geçişte doğruladığı, çıktı dağılımını bozmadan decode hızını 2–3× (bazı benchmark'larda daha fazla) artıran inference kalıbı: klasik draft model, Medusa, EAGLE-3, MTP ve n-gram/suffix yöntemleri.*

| Alan | Değer |
|---|---|
| **Yayın Tarihi** | 2026-12-30 |
| **Odak** | Inference yöntemleri · decode gecikmesi (TPOT) · kabul oranı matematiği · vLLM/SGLang/llama.cpp yapılandırması · yük altında verim |
| **Seviye** | Orta–İleri · LLM servis ve inference mühendisliği |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** Decode fazında her token için modelin tüm ağırlıkları bellekten okunur; GPU hesaplama gücünün büyük kısmı boşta bekler (Rehber #001'deki prefill/decode ayrımı). Küçük batch'lerde darboğaz FLOPs değil bellek bant genişliğidir.
> - **Fikir:** Ucuz bir taslakçı γ adet token önerir; büyük (hedef) model bu γ token'ı **tek ileri geçişte** paralel doğrular. Kabul edilen ön ek korunur, ilk reddedilen noktada hedef modelin kendi token'ı kullanılır. Bir pahalı adımda birden fazla token çıkar.
> - **Kayıpsızdır:** Leviathan ve ark. (2022) speculative sampling kuralı, hedef modelin çıktı dağılımını **birebir korur**; T5-XXL üzerinde "aynı çıktılarla" 2–3× hızlanma raporlanmıştır.
> - **Güncel durum:** EAGLE-3 makalesi 6,5×'e kadar hızlanma ve EAGLE-2'ye göre ~1,4× iyileşme raporlar; SGLang dokümanında Llama-3.1-8B (MT-bench, 1× H100) için 158 → 244 (EAGLE-2) → 373 token/sn (EAGLE-3). DeepSeek-V3'ün yerleşik MTP modülüyle ikinci token kabul oranı %85–90, TPS ~1,8×.
> - **Altın kural:** Hızlanmayı belirleyen şey **kabul oranı (α) ile taslak maliyetinin dengesidir** ve iş yüküne bağlıdır. Yüksek eşzamanlılıkta kazanç küçülür; tek istekli benchmark üretim yükünü öngörmez.
> - **Sahadan ders:** A100 üzerinde Qwen3-8B ile yapılan 82 koşuluk bağımsız bir ölçümde en yüksek kabul uzunluğunu veren ayrı taslak model (Qwen3-0.6B) **her yükte yavaşlattı**; tek katmanlı EAGLE-3 başlığı ise tek istekte 2,03× hızlandırdı ve ~112 eşzamanlı isteğe kadar kazanç sağladı.

---

## 1. Neden Önemli?

Bir sohbet ya da ajan yanıtında kullanıcının hissettiği gecikmenin iki bileşeni vardır: ilk token süresi (TTFT, prefill) ve token akış hızı (TPOT, decode). Rehber #001 TTFT'yi prefix caching ile nasıl kırdığımızı anlattı. Speculative decoding ise **decode tarafını** hedefler.

Pratik etkisi en çok şu senaryolarda görülür:

1. **Uzun çıktılar:** Akıl yürütme (reasoning) modelleri binlerce düşünme token'ı üretir; TPOT'taki her milisaniye toplam yanıt süresine katlanarak yansır.
2. **Kod düzenleme ve yeniden yazım:** Çıktının büyük kısmı girdide zaten var (dosyayı küçük değişiklikle yeniden yazmak). Burada model gerektirmeyen n-gram/suffix yöntemleri bile çok yüksek kabul oranına ulaşır.
3. **Lokal / tek kullanıcılı servis:** llama.cpp veya tek GPU'da batch boyutu 1–4 civarındadır; GPU'nun boşta kalan hesaplama kapasitesi doğrulamaya harcanabilir.
4. **Yapılandırılmış çıktılar (JSON, tool call):** Tekrar eden anahtarlar ve şablonlar tahmin edilebilirdir; taslakçı bunları kolayca tutturur.

---

## 2. Temel Mekanizma

### 2.1 Taslak → Doğrula → Kabul/Reddet döngüsü

| Adım | Ne olur? | Maliyet |
|---|---|---|
| **1. Taslak** | Taslakçı, mevcut bağlamdan sonra γ token önerir (ör. γ = 4) | Ucuz: küçük model, ek başlık veya tablo araması |
| **2. Doğrulama** | Hedef model bağlam + γ taslak token'ı **tek ileri geçişte** işler; her pozisyon için kendi olasılığını hesaplar | Yaklaşık 1 decode adımı (bellek-bağımlı rejimde γ ek token neredeyse bedava) |
| **3. Kabul** | Soldan sağa: taslak token, hedef modelin dağılımıyla tutarlıysa kabul edilir | İhmal edilebilir |
| **4. Düzeltme** | İlk reddedilen pozisyonda hedef modelin düzeltilmiş dağılımından bir token örneklenir; hepsi kabul edildiyse bir "bonus" token eklenir | Ücretsiz (doğrulama geçişinden gelir) |

Her döngüde **en az 1, en fazla γ + 1** token üretilir. En kötü durumda (hiçbir taslak kabul edilmezse) normal decode kadar ilerlersiniz; kaybınız taslak maliyeti ve doğrulama ek yüküdür.

### 2.2 Neden çıktı değişmiyor?

Speculative sampling'de taslak token x, taslakçının olasılığı q(x) ve hedef modelin olasılığı p(x) ise token **min(1, p(x)/q(x))** olasılıkla kabul edilir. Reddedilirse, yeni token **max(0, p − q)** dağılımının normalize edilmiş hâlinden örneklenir. Bu kural, sonuçta üretilen token'ın dağılımının tam olarak p olmasını garanti eder. Greedy (temperature = 0) modda kural sadeleşir: taslak token, hedef modelin argmax'ına eşitse kabul.

Önemli ayrım: **EAGLE ailesi ve klasik speculative sampling kayıpsızdır**; Medusa'nın "typical acceptance" şeması ve bazı "gevşek kabul eşiği" ayarları ise hızı artırmak için dağılımdan sapmaya izin verir. (EAGLE makalesi, Medusa'nın non-greedy üretiminin kayıpsızlık garantisi vermediğini not eder; SGLang'deki kabul eşiği parametrelerinin varsayılanı 1,0'dır ve düşürüldükçe daha agresif kabul yapılır.)

### 2.3 Taslakçı aileleri

Altı ana yaklaşım vardır: **ayrı taslak model** (aynı tokenizer'lı küçük kardeş model), **Medusa** (hedefin üstüne eklenen çoklu tahmin başlıkları), **EAGLE / EAGLE-2 / EAGLE-3** (hedefin gizli durumlarını okuyan tek katmanlı taslakçı, EAGLE-2'den itibaren dinamik taslak ağacı), **MTP** (modelin ön eğitimde gelen kendi çoklu-token tahmin modülleri), **n-gram / prompt lookup** (bağlamdaki tekrar eden dizilerden eşleşme) ve **suffix decoding** (önceki yanıtlar dahil sonek ağacından eşleşme). Ayrıntılı karşılaştırma Bölüm 4'tedir.

---

## 3. Sayısal Örnekler

### 3.1 Beklenen token sayısı

Leviathan ve ark., kabul olaylarını bağımsız ve ortalama kabul oranını α kabul ederek, bir döngüde üretilen beklenen token sayısını şöyle verir:

**E[token] = (1 − α^(γ+1)) / (1 − α)**

γ = 4 taslak token için:

| α (kabul oranı) | Döngü başına beklenen token | Yorum |
|---|---|---|
| 0,5 | 1,94 | Zayıf taslakçı / yaratıcı metin |
| 0,6 | 2,31 | Tipik genel sohbet bandı |
| 0,8 | 3,36 | İyi eğitilmiş EAGLE/MTP |
| 0,9 | 4,10 | Kod düzenleme, şablon çıktı |

### 3.2 Taslak maliyeti hesaba katılınca gerçek hızlanma

Taslakçının bir adımı, hedef modelin bir adımının c katı maliyetliyse, kabaca:

**Hızlanma ≈ E[token] / (γ · c + 1)**

c = 0,05 (hedefin ~%5'i maliyetinde taslakçı), γ = 4 → payda 1,2:

| α | E[token] | Teorik hızlanma |
|---|---|---|
| 0,5 | 1,94 | ~1,6× |
| 0,6 | 2,31 | ~1,9× |
| 0,8 | 3,36 | ~2,8× |
| 0,9 | 4,10 | ~3,4× |

Ders: **%60 kabul oranı 3× değil, 2× civarı demektir.** Kabul oranını 0,6'dan 0,8'e çıkarmak, γ'yı büyütmekten çok daha değerlidir. Bu basit model, doğrulama geçişinin bellek-bağımlı rejimde bedava olduğunu varsayar; yüksek batch'te bu varsayım çöker (bkz. 3.4).

### 3.3 Raporlanmış ölçümler (kaynaklardan)

| Kaynak | Kurulum | Sonuç |
|---|---|---|
| Leviathan ve ark. (2022) | T5-XXL, T5X uygulaması | 2–3× hızlanma, özdeş çıktı |
| Medusa README | Vicuna modelleri, batch 1 | ~2× (ilk sürüm); Medusa-2 ile 2,2–3,6× |
| EAGLE-3 makalesi | Sohbet + akıl yürütme modelleri, 5 görev | 6,5×'e kadar; EAGLE-2'ye göre ~1,4×; SGLang'de batch 64'te 1,38× verim |
| SGLang dokümanı | Llama-3.1-8B-Instruct, MT-bench, 1× H100 | 158,34 → 244,10 (EAGLE-2) → 373,25 token/sn (EAGLE-3) |
| DeepSeek-V3 teknik raporu | Yerleşik MTP modülü | İkinci token kabul oranı %85–90; TPS ~1,8× |

### 3.4 Yük altında ne olur?

vLLM dokümanı speculative decoding'i açıkça "orta-düşük QPS, bellek-bağımlı iş yükleri" için konumlar ve model tabanlı yöntemlerin (EAGLE, MTP) düşük QPS'te yüksek, yüksek QPS'te orta-yüksek kazanç verdiğini belirtir. Bağımsız ölçümler de aynı genel örüntüyü gösterir: **batch büyüdükçe hızlanma küçülür**, çünkü (a) doğrulama hesaplaması batch ile ölçeklenir ve GPU artık boşta değildir, (b) taslakçının ağırlıkları ve taslak KV'si, aksi hâlde ek isteklere ayrılacak KV cache belleğini tüketir. Döngü başına daha çok kabul edilen token, sistem genelinde daha çok token/sn anlamına gelmeyebilir.

---

## 4. Mimari Karşılaştırma Tablosu

| Kriter | Ayrı taslak model | Medusa | EAGLE-3 | MTP | N-gram / prompt lookup | Suffix decoding |
|---|---|---|---|---|---|---|
| **Taslakçı nedir?** | Aynı ailenin küçük modeli | Hedef üstünde çoklu başlık + ağaç dikkati | Gizli durumları okuyan tek katman | Modelin kendi MTP modülü | Bağlamdan dizi eşleşmesi | Sonek ağacı araması |
| **Taslak maliyeti / adım** | Yüksek (tam bir küçük modelin γ geçişi) | Düşük (başlıklar tek geçişte) | Çok düşük (tek katman) | Düşük (modelin kendi modülü) | Neredeyse sıfır (tablo araması) | Neredeyse sıfır (ağaç araması) |
| **Ek bellek** | Taslak ağırlıkları + taslak KV cache | Başlık ağırlıkları | Küçük başlık + az miktar KV | Modelde zaten var | Sabit küçük tablo | Önceki yanıtların sonek ağacı |
| **Eğitim gereği** | Yok (hazır kardeş model) | Başlık eğitimi | Taslakçı eğitimi (hazır checkpoint'ler yaygın) | Ön eğitimde gelir | Yok | Yok |
| **Kayıpsızlık** | Evet (standart kabul kuralıyla) | Typical acceptance kullanılırsa hayır | Evet | Evet (gevşek kabul kapalıyken) | Evet | Evet |
| **Tokenizer şartı** | Hedefle aynı olmalı | Hedefe bağlı | Hedefe bağlı | Hedefe bağlı | Yok | Yok |
| **En iyi rejim** | Lokal, batch 1, küçük/büyük oran çok yüksekse | Batch 1 | Düşük-orta eşzamanlılık, genel amaçlı | MTP'li modeller (DeepSeek-V3, Qwen3-Next vb.) | Kod düzenleme, alıntı ağırlıklı RAG | Tekrarlayan ajan döngüleri |
| **Motor desteği** | vLLM, SGLang (STANDALONE), TensorRT-LLM (Draft/Target), llama.cpp | TensorRT-LLM, SGLang/eski vLLM sürümleri | vLLM, SGLang, TensorRT-LLM, llama.cpp (`draft-eagle3`) | vLLM (ör. `qwen3_next_mtp`), SGLang, TensorRT-LLM (`MTPDecodingConfig`), llama.cpp (`draft-mtp`) | vLLM, SGLang, llama.cpp (`ngram-simple`, `ngram-cache` vb.); TensorRT-LLM'de NGram kullanımdan kalkıyor | vLLM |

> **Not:** TensorRT-LLM dokümanı, Draft/Target yönteminde taslak ve hedefin **aynı tokenizer ile eğitilmiş** olması gerektiğini, aksi hâlde kabul oranının çok düşük ve performansın kötü olacağını açıkça yazar. Aynı dokümanın güncel sürümü NGram yöntemini kullanımdan kalkacak (deprecated) olarak işaretler; MTP tarafında tek MTP katmanlı "MTP-Eagle" yolu dinamik taslak ağacını yalnızca greedy decoding ile destekler.

---

## 5. Yük Altında Gerçek Ölçüm: "En Yüksek Kabul Oranı ≠ En Hızlı Servis"

Aralık 2026'da yayımlanan bağımsız bir çalışma, vLLM 0.33.0 ile tek bir A100-SXM4-40GB üzerinde **Qwen3-8B**'yi (BF16 ve FP8) 1, 8, 32 ve 128 eşzamanlı istek altında, greedy decoding ve prefix caching kapalıyken 82 koşuda ölçtü. İş yükleri: Spider SQL (1.034 istem) ve MT-Bench (80 istem).

**MT-Bench, çıktı token/sn (c1 / c8 / c32 / c128):**

| Kurulum | Token/sn | Baz çizgiye göre | Medyan TPOT (c1 / c128) | Kazancın bittiği yük |
|---|---|---|---|---|
| BF16, speculative yok | 76 / 554 / 1.891 / 4.722 | 1,00× | 13 / 22 ms | — |
| BF16 + EAGLE-3, k=3 | 154 / 1.027 / 3.007 / 4.424 | 2,03 / 1,86 / 1,59 / 0,94× | 6 / 25 ms | ~112 eşzamanlı istek |
| BF16 + EAGLE-3, k=1 | 123 / – / – / 5.011 | 1,62 / – / – / 1,06× | 8 / 22 ms | 128'de hâlâ kazançlı |
| BF16 + n-gram, k=3 | 91 / 602 / 1.782 / 2.593 | 1,19 / 1,09 / 0,94 / 0,55× | 11 / 45 ms | ~18 eşzamanlı istek |
| BF16 + ayrı taslak (Qwen3-0.6B), k=3 | 47 / 325 / 1.174 / 3.245 | 0,62 / 0,59 / 0,62 / 0,69× | 20 / 28 ms | Hiçbir yükte kazanç yok |
| FP8 + EAGLE-3, k=3 | 221 / 1.414 / 2.862 / 3.626 | 1,88 / 1,72 / 1,10 / 0,79× (FP8 baz çizgisine göre) | 4 / 31 ms | ~50 eşzamanlı istek |

Çıkarımlar:

1. **Taslak maliyeti kabul oranını yener.** Qwen3-0.6B, kampanyadaki en yüksek ortalama kabul uzunluğuna ulaştı (Spider'da adım başına 3,22 token, kabul oranı 0,738; MT-Bench'te 2,70) ama her adımda 28 katmanlı modeli üç kez çalıştırmak, doğrulamanın kazandırdığından fazlasını yedi. EAGLE-3'ün kabul uzunluğu daha düşüktü (Spider 2,19, MT-Bench 2,30) ama tek katmanlı olduğu için kazandı. Bu, Bölüm 3.2'deki formülde **c** teriminin neden önemli olduğunun canlı kanıtıdır.
2. **k, eşzamanlılığa göre ayarlanmalı.** k=5 yaklaşık 48 eşzamanlı istekte baz çizginin altına düştü (c128'de 0,75×); k=1 ise c128'de bile 1,06× verdi.
3. **Kuantizasyon kırılma noktasını öne çeker.** FP8 ağırlık trafiğini yarıya indirip KV cache kapasitesini 133.760'tan 179.696 token'a çıkardı ve tek istekte 4 ms TPOT'a ulaştı; ancak GPU hesaplama tavanına daha erken vardığı için EAGLE-3'ün kazancı MT-Bench'te ~112 yerine ~50 eşzamanlı istekte bitti. Kabul oranı değişmedi (0,435 vs 0,434).
4. **"Kayıpsız" pratikte ne demek?** Varsayılan kernel'lerle EAGLE-3 çıktıları baz çizgiyle Spider'da 1.034 istemin 1.012'sinde token-token aynıydı; bu sapma oranı, speculative kapalı modelin farklı batch boyutlarında kendisiyle karşılaştırılmasındaki sapmayla aynıydı. `VLLM_BATCH_INVARIANT=1` açıldığında 1.034/1.034 eşleşme sağlandı. SQL çalıştırma doğruluğu tüm koşularda %67,8–68,9 bandında kaldı (istatistiksel olarak anlamlı fark yok). Yani sapmanın kaynağı speculative decoding değil, batch'e bağlı kayan nokta toplama sırasıdır.

---

## 6. Maliyet ve Gecikme Hesabı

### 6.1 1.000 token'lık yanıt süresi

Bölüm 5'teki medyan TPOT değerleriyle, prefill hariç, yalnızca decode süresi:

| Senaryo | TPOT | 1.000 token decode süresi |
|---|---|---|
| BF16, tek istek, speculative yok | 13 ms | ~13 sn |
| BF16 + EAGLE-3 k=3, tek istek | 6 ms | ~6 sn |
| FP8 + EAGLE-3 k=3, tek istek | 4 ms | ~4 sn |
| BF16, 128 eşzamanlı, speculative yok | 22 ms | ~22 sn |
| BF16 + EAGLE-3 k=3, 128 eşzamanlı | 25 ms | ~25 sn (daha kötü) |

Teorik model ile karşılaştırma (Bölüm 3.2): TPOT 25 ms olan bir servis, α = 0,8, γ = 4, c = 0,05 ile ~2,8× hızlanırsa 1.000 token için decode süresi ~25 sn'den ~9 sn'ye iner. Bu yalnızca bellek-bağımlı (düşük eşzamanlı) rejimde geçerlidir.

### 6.2 Milyon çıktı token'ı başına GPU maliyeti

Aynı çalışmanın varsaydığı A100 saatlik fiyatı **0,816 $/saat** ile, maliyet = saatlik fiyat ÷ (token/sn × 3.600) × 10⁶:

| Yük | Speculative yok | EAGLE-3 (en iyi k) | Tasarruf |
|---|---|---|---|
| c1 | 76 tok/sn → ~2,98 $/M | k=3, 154 tok/sn → ~1,47 $/M | ~%51 |
| c32 | 1.891 tok/sn → ~0,120 $/M | k=3, 3.007 tok/sn → ~0,075 $/M | ~%37 |
| c128 | 4.722 tok/sn → ~0,048 $/M | k=1, 5.011 tok/sn → ~0,045 $/M | ~%6 |

Ders: speculative decoding'in **maliyet** etkisi en çok düşük kullanımlı (az eşzamanlı) servislerde büyüktür; zaten dolu çalışan bir batch servisinde kazanç tek haneli yüzdelere iner ya da negatife döner. **Gecikme** hedefiniz varsa (ör. sohbet arayüzü), düşük-orta yükte en güçlü kaldıraçlardan biridir.

---

## 7. Lokal Model Ailesi Örneği: Qwen

- **Hazır EAGLE-3 başlıkları:** Hugging Face'te Qwen3 ailesi için çok sayıda topluluk ve kurum taslakçısı bulunur (ör. Qwen3-8B için RedHatAI speculator.eagle3, Qwen3-14B, Qwen3-4B ve Qwen3-235B-A22B-Instruct-2507 için EAGLE-3 checkpoint'leri). Bölüm 5'teki ölçüm RedHatAI'nin Qwen3-8B EAGLE-3 başlığıyla yapılmıştır.
- **Taslakçı kalitesi değişkendir:** Qwen3-235B-A22B-Instruct-2507 için yayımlanan bir EAGLE-3 model kartı, temperature 0'da ortalama kabul uzunluğunu (τ, K=7) MT-bench / HumanEval / GSM8K için kendi modelinde 3,18 / 4,42 / 4,65, iki başka kamuya açık checkpoint'te ise 2,64 / 4,03 / 4,43 ve 2,56 / 3,52 / 3,78 olarak raporlar. Aynı hedef model için taslakçı seçimi, MT-bench'te τ'yu ~%25 değiştirebiliyor. Kod ve matematik, sohbetten belirgin şekilde daha yüksek τ veriyor.
- **MTP yolu:** Qwen3-Next yerleşik MTP içerir; vLLM tarifi `--speculative-config '{"method": "qwen3_next_mtp", "num_speculative_tokens": 2}'` ile etkinleştirmeyi gösterir. Ayrı taslakçı indirmeye gerek yoktur.
- **Ayrı taslak model tuzağı:** Qwen3-0.6B → Qwen3-8B eşleşmesi aynı tokenizer'ı paylaştığı için "doğal" görünür, ancak Bölüm 5'te her yükte yavaşlattı. Oran (taslak/hedef parametre) ancak çok büyük hedeflerde (ör. 0,6B → 32B+) lehinize döner; bunu kendi donanımınızda ölçmeden açmayın.

### 7.1 Motor bazında yapılandırma

```bash
# vLLM: EAGLE-3 başlığı ile, düşük-orta eşzamanlılık için
vllm serve Qwen/Qwen3-8B \
  --speculative-config '{"method": "eagle3", "model": "RedHatAI/Qwen3-8B-speculator.eagle3", "num_speculative_tokens": 3}'

# vLLM: Qwen3-Next yerleşik MTP
vllm serve Qwen/Qwen3-Next-80B-A3B-Instruct --tensor-parallel-size 4 \
  --speculative-config '{"method": "qwen3_next_mtp", "num_speculative_tokens": 2}'

# llama.cpp: aynı aileden küçük taslak model
llama-server -m target.gguf -md draft.gguf --spec-type draft-simple

# llama.cpp: model gerektirmeyen n-gram (kod düzenleme, alıntı)
llama-server -m target.gguf --spec-type ngram-simple --spec-draft-n-max 64

# llama.cpp: EAGLE-3 taslakçısı (GGUF'a dönüştürülmüş)
llama-server -m Qwen3-4B.gguf -md Qwen3-4B-eagle3.gguf --spec-type draft-eagle3
```

- **vLLM:** `speculative_config` içinde `method` ve `num_speculative_tokens` verilir. Dokümandaki yöntem seçim tablosu: EAGLE ve MTP düşük QPS'te yüksek, yüksek QPS'te orta-yüksek kazanç; ayrı taslak model yüksek / orta; n-gram düşük-orta. Doküman speculative decoding'i "orta-düşük QPS, bellek-bağımlı iş yükleri" için konumlar.
- **SGLang:** `--speculative-algorithm` (EAGLE, EAGLE3, NGRAM, STANDALONE vb.); EAGLE için taslak derinliği, adım başına dallanma (topk) ve doğrulanacak toplam taslak token sayısı ayarlanır. Ek model yoksa NGRAM.
- **llama.cpp:** `--spec-type` virgülle ayrılmış liste alır (`draft-simple`, `draft-eagle3`, `draft-mtp`, `ngram-simple`, `ngram-cache` vb.); verilmezse tür taslak modelden algılanır. Taslak uzunluğu `--spec-draft-n-max` ile sınırlanır.
- **Ölçüm:** Her zaman hem **ortalama kabul uzunluğunu** hem de **uçtan uca token/sn**'yi, hedef eşzamanlılık seviyenizde ölçün.

---

## 8. Hata Modları ve Anti-Pattern'ler

| # | Anti-pattern | Belirti | Neden olur? | Çözüm |
|---|---|---|---|---|
| 1 | **Kabul oranına göre taslakçı seçmek** | Yüksek α ama düşük token/sn | Taslak adım maliyeti (c) yüksek | Uçtan uca token/sn ölç; tek katmanlı başlıkları (EAGLE/MTP) tercih et |
| 2 | **Sabit, büyük k** | Yük arttıkça baz çizginin altına düşüş | Reddedilen her taslak token başka isteğin hesaplamasını çalar | k'yı eşzamanlılığa göre ayarla (yüksek yükte k=1) veya adaptif speculative kullan |
| 3 | **Tokenizer uyuşmazlığı** | α çok düşük, belirgin yavaşlama | Taslak ve hedef farklı sözlük kullanıyor | Aynı aileden taslak ya da modelden bağımsız n-gram |
| 4 | **VRAM taşması** | Lokal kurulumda hız negatife döner | Taslak ağırlıkları + taslak KV, hedefin bir kısmını CPU'ya iter | Taslağı küçült, taslak batch'ini düşür, MoE uzmanlarını CPU'ya al |
| 5 | **Yüksek temperature** | α düşer | Örnekleme çeşitliliği tahmin edilebilirliği azaltır | Yaratıcı uç noktalarda kapat ya da k'yı düşür |
| 6 | **Kısa yanıtlar** | Ölçülebilir kazanç yok, TTFT artar | Kurulum/ilk taslak maliyeti geri ödenmez | Sınıflandırma, kısa tool-call yanıtlarında kapat |
| 7 | **Gevşek kabul eşiğiyle sessiz kalite kaybı** | Benchmark'ta hızlı, kalite metriklerinde hafif düşüş | Typical acceptance / relaxed acceptance dağılımı değiştirir | Varsayılan (kayıpsız) eşikte kal; açarsan eval ile doğrula |
| 8 | **Domain dışı taslakçı** | Genel sohbette iyi, kodda veya Türkçe metinde düşük α | Taslakçı başka veri dağılımıyla eğitilmiş | Kendi trafiğinden örneklerle τ ölç; gerekirse taslakçıyı kendi verinle eğit |
| 9 | **Tek istekli benchmark ile karar** | Üretimde vaat edilen hız gelmiyor | Batch rejimi farklı | Hedef eşzamanlılık seviyende (ör. p50 ve p95 yük) test et |
| 10 | **"Çıktı değişti, speculative bozuk" sanmak** | Baz çizgiyle birkaç token farkı | Batch'e bağlı kayan nokta toplama sırası | Batch-invariant mod ile karşılaştır; görev doğruluğunu ölç |

---

## 9. Rehber #001 ile Etkileşim: Prefix Caching + Speculative Decoding

- İkisi **farklı fazları** hedefler: prefix caching prefill'i (TTFT), speculative decoding decode'u (TPOT) kısaltır; birlikte kullanılabilirler (vLLM'de MTP tarifi `--enable-prefix-caching` ile birlikte de verilir).
- **Bellek rekabeti:** Taslak KV ve taslak ağırlıkları, prefix cache'e ayrılabilecek KV bloklarından yer. Uzun ortak sistem istemi olan servislerde, ayrı taslak model yerine tek katmanlı başlık seçmek cache isabetini korur.
- **Ölçüm tuzağı:** Bölüm 5'teki ölçümler prefix caching **kapalıyken** yapıldı; cache açıkken TTFT farkları değişir. Kendi ölçümünüzde iki özelliği ayrı ayrı ve birlikte test edin.
- **N-gram ile sinerji:** RAG'de alıntı yoğun yanıtlar, bağlamdaki belge parçalarını kelimesi kelimesine tekrar eder; prompt lookup bu durumda düşük yükte ucuz bir kazançtır, ama Bölüm 5'e göre yaklaşık 6–18 eşzamanlı istek üstünde zarara döner.

---

## 10. Karar Akışı (Özet)

1. Ortalama eşzamanlılığın yüksek mi (≈50+ istek/GPU) ve hedefin maliyet mi? → Speculative'i kapalı başlat; yalnızca k=1 EAGLE/MTP dene.
2. Model yerleşik MTP içeriyor mu? → Önce MTP (k=1–2).
3. Hedef model için hazır EAGLE-3 başlığı var mı? → EAGLE-3, k=3; yük arttıkça k'yı düşür.
4. Çıktı girdiyi büyük ölçüde tekrar ediyor mu (kod düzenleme, alıntı)? → N-gram / suffix; yalnızca düşük yükte.
5. Lokal, tek kullanıcı, çok büyük hedef + aynı ailede çok küçük model? → Ayrı taslak model; VRAM'i ve token/sn'yi ölç.

---

## 11. Üretim Kontrol Listesi

### Ne zaman kullanmalı?

- Decode (TPOT) gecikmesi kullanıcı deneyimine doğrudan yansıyor: uzun reasoning çıktıları, kod üretimi, uzun yanıtlı sohbet.
- Ortalama eşzamanlılık düşük–orta (lokal servis, tek kullanıcı, iç araçlar) ve GPU decode sırasında bellek-bağımlı çalışıyor.
- Çıktı girdiyi büyük ölçüde tekrar ediyor (kod düzenleme, RAG alıntısı, JSON/tool call şablonları) — n-gram/suffix için ideal.
- Hedef model yerleşik MTP içeriyor veya hazır, iyi eğitilmiş bir EAGLE-3 başlığı var.
- Kayıpsız (varsayılan) kabul kuralında kalıp çıktı dağılımını korumak istiyorsunuz.

### Ne zaman kaçınmalı?

- Yüksek eşzamanlılık (≈50+ istek/GPU) ve hedef toplam verim/maliyet — kazanç küçülür, sabit büyük k ile zarara döner.
- Yanıtlar çok kısa (sınıflandırma, tek satırlık tool call yanıtları) — taslak maliyeti geri ödenmez.
- Yüksek temperature'lı yaratıcı uç noktalar — kabul oranı düşer.
- Taslak ve hedef farklı tokenizer kullanıyor ya da taslak model VRAM'i taşırıyor.
- Ölçüm altyapınız yok: kabul uzunluğunu ve uçtan uca token/sn'yi hedef yükte ölçemiyorsanız açmayın.

### Yayına alma kontrolleri

- [ ] Yöntem, Bölüm 10'daki karar akışına göre seçildi (MTP → EAGLE-3 → n-gram/suffix → ayrı taslak model).
- [ ] Ortalama kabul uzunluğu (τ) ve uçtan uca token/sn, **kendi trafiğinizden** örneklerle ve hedef eşzamanlılıkta (p50 ve p95 yük) ölçüldü.
- [ ] k (num_speculative_tokens) yük seviyesine göre ayarlandı; yüksek yükte k=1 veya adaptif mod.
- [ ] Kabul eşiği varsayılan (kayıpsız) değerde; gevşek kabul açıldıysa görev eval'i ile doğrulandı.
- [ ] Taslak ağırlıkları + taslak KV dahil VRAM bütçesi kontrol edildi; prefix cache kapasitesi (Rehber #001) korunuyor.
- [ ] Prefix caching açık ve kapalı kombinasyonları ayrı ayrı test edildi.
- [ ] Speculative açık/kapalı arasında görev doğruluğu karşılaştırıldı (token düzeyinde küçük farklar batch-invariant mod ile ayrıştırıldı).
- [ ] Panelde kabul oranı, TPOT ve token/sn izleniyor; düşüşte otomatik kapatma veya k düşürme kuralı var.

---

## Doğrulanmış Kaynaklar

Aşağıdaki iddialar birincil kaynaklarda kontrol edilmiştir; tüm bağlantılar 30 Aralık 2026 tarihinde erişilebilir durumdaydı. Rakamlar kaynakların yayın anındaki sürümlerine aittir; motor bayrakları hızlı değiştiği için kurulumdan önce kendi sürümünüzün dokümanına bakın.

| İddia | Doğrulama |
|---|---|
| DeepSeek-V3 MTP: ikinci token kabul oranı %85–90, ~1,8× TPS | Teknik raporun ilgili bölümünde birebir yer alıyor |
| vLLM yöntem listesi ve QPS'e göre seçim tablosu | Resmî dokümanda (EAGLE, MTP, draft model, n-gram, suffix ve yenileri) |
| llama.cpp `--spec-type` değerleri | Resmî speculative dokümanında (`draft-simple`, `draft-eagle3`, `draft-mtp`, `ngram-*`) |
| TensorRT-LLM tokenizer şartı, NGram'ın kullanımdan kalkması | Resmî speculative decoding dokümanında |
| Bölüm 5'teki A100 / Qwen3-8B ölçümleri | Yayımlanan blog yazısındaki tablolar ve açık veri setiyle tutarlı |

- Leviathan, Kalman, Matias (2022). *Fast Inference from Transformers via Speculative Decoding* (arXiv:2211.17192). https://arxiv.org/abs/2211.17192
- Li ve ark. (2024). *EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty* (arXiv:2401.15077). https://arxiv.org/abs/2401.15077
- Li ve ark. (2025). *EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test* (arXiv:2503.01840). https://arxiv.org/abs/2503.01840
- Cai ve ark. (2024). *Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads* (arXiv:2401.10774). https://arxiv.org/abs/2401.10774 · https://github.com/FasterDecoding/Medusa
- DeepSeek-AI (2024). *DeepSeek-V3 Technical Report* (arXiv:2412.19437), MTP bölümü. https://arxiv.org/abs/2412.19437
- vLLM — *Speculative Decoding* dokümantasyonu. https://docs.vllm.ai/en/latest/features/spec_decode/
- vLLM Recipes — *Qwen3-Next Usage Guide* (MTP yapılandırması). https://docs.vllm.ai/projects/recipes/en/latest/Qwen/Qwen3-Next.html
- SGLang — *Speculative Decoding* dokümantasyonu. https://docs.sglang.io/docs/advanced_features/speculative_decoding
- TensorRT-LLM — *Speculative Sampling* dokümantasyonu. https://nvidia.github.io/TensorRT-LLM/advanced/speculative-decoding.html
- llama.cpp — *Speculative Decoding* dokümanı (`--spec-type` seçenekleri). https://github.com/ggml-org/llama.cpp/blob/master/docs/speculative.md
- Hugging Face blog — *Highest Acceptance Rate Is Not Fastest Serving: 82 A100 vLLM Runs* (Aralık 2026). https://huggingface.co/blog/ZuhalSicim/speculative-decoding-under-load-a100
- Hugging Face — RedHatAI Qwen3-8B EAGLE-3 speculator. https://huggingface.co/RedHatAI/Qwen3-8B-speculator.eagle3
- Hugging Face model kartı — SGLang EAGLE3 Qwen3-235B-A22B-Instruct-2507 (kabul uzunluğu karşılaştırması). https://huggingface.co/lmsys/SGLang-EAGLE3-Qwen3-235B-A22B-Instruct-2507-SpecForge-Meituan
- PrimaLabs — *Speculative decoding under load* (Ekim 2026). https://www.primalabs.ai/blog/speculative-decoding-under-load
