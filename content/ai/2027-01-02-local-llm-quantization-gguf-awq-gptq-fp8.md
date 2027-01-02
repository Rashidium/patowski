# AI Kalıpları · Rehber #005 — Lokal Modellerde Quantization: GGUF, AWQ, GPTQ ve FP8 Arasında Doğru Seçim

*Model ağırlıklarını (ve bazen aktivasyonlarını ve KV cache'i) 16 bitten 8 veya 4 bite indirerek aynı donanıma daha büyük model, daha uzun bağlam ve daha fazla eşzamanlı istek sığdıran; doğru format seçilirse doğruluğun ~%99'unu koruyan inference maliyet kalıbı.*

| Alan | Değer |
|---|---|
| **Yayın Tarihi** | 2027-01-02 |
| **Odak** | Post-training quantization (PTQ) · weight-only vs weight+activation · GGUF k-quant ve imatrix · AWQ · GPTQ · Marlin · FP8 (W8A8) · NVFP4 · KV cache quantization · Qwen/Llama aileleri · vLLM ve llama.cpp |
| **Seviye** | Orta–İleri · lokal/self-hosted inference ve LLM altyapısı mühendisliği |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** 8B parametreli bir model BF16'da yalnızca ağırlıklar için ~16 GB ister; üstüne KV cache binince 16–24 GB'lık tüketici GPU'ları hızla doluyor. LLM decode aşaması hesaplama değil **bellek bant genişliği** sınırlıdır: her token için tüm ağırlıklar bellekten okunur.
> - **Fikir:** Ağırlıkları daha az bitle sakla. Daha küçük model = daha az bellek okuması = daha hızlı decode + KV cache'e daha fazla yer.
> - **Kanıt 1 ("Give Me BF16 or Give Me Death?", ACL 2025):** Llama-3.1 ailesinde (8B/70B/405B) 500 binin üzerinde değerlendirme: **FP8 (W8A8-FP) pratikte kayıpsız**, iyi ayarlanmış INT8 (W8A8-INT) %1–3 kayıp, **INT4 weight-only (W4A16-INT) 8 bitle yarışır**.
> - **Kanıt 2 (llama.cpp resmi tablosu, Llama-3.1-8B):** F16 14,96 GiB / 29,2 t/s üretim → Q4_K_M 4,58 GiB / 71,9 t/s. Yani ~3,3× küçülme, ~2,5× daha hızlı token üretimi.
> - **Kanıt 3 (Qwen3 quantization çalışması, 2025):** Qwen3, 4 bit ve üzerinde rekabetçi; **3 bit ve altında** önceki nesillere göre daha sert bozuluyor. Küçük modeller (0.6B) 4 bitte bile ~%10 MMLU kaybediyor.
> - **Altın kural:** Tek kullanıcı/ajan → **4 bit weight-only** (GGUF Q4_K_M/Q5_K_M, AWQ/GPTQ + Marlin). Yüksek eşzamanlılıklı sunucu + Hopper/Ada → **FP8 W8A8 + FP8 KV cache**. Blackwell → **NVFP4**'ü ölçerek dene. ≤3B modeli ve 3 bit altını ölçmeden kullanma.

---

## 1. Neden Önemli?

Lokal veya self-hosted model çalıştıran her ekip aynı üç duvara çarpar:

1. **Sığdırma duvarı:** Model + KV cache + aktivasyonlar VRAM'e sığmıyorsa model ya hiç çalışmaz ya da CPU'ya taşarak kat kat yavaşlar.
2. **Bant genişliği duvarı:** Tek istekli decode'da GPU'nun hesaplama birimleri çoğunlukla boştur; darboğaz ağırlıkları HBM/GDDR'den okumaktır. Ağırlık boyutunu yarıya indirmek token/s'yi kabaca ikiye yaklaştırır.
3. **Maliyet duvarı:** 70B bir model BF16'da ~140 GB ağırlık ister (en az 2×80 GB GPU). 4 bitte ~43 GB'a iner; tek 48 GB kart veya tek 80 GB kart + bolca KV cache alanı demektir.

Quantization bu üç duvarı aynı anda iter. Ama "4 bit her zaman yeterli" varsayımı, yanlış format, yanlış model boyutu veya yanlış iş yükünde sessiz kalite kayıplarına yol açar.

---

## 2. Temel Mekanizma

### 2.1 Quantization nedir?

Her ağırlık bloğu için bir **ölçek (scale)** ve gerekirse **sıfır noktası (zero-point)** hesaplanır; ağırlıklar bu ölçekle küçük tam sayılara (ör. 4 bitte −8…7) yuvarlanır. Inference sırasında ağırlıklar kernel içinde anında geri ölçeklenir (dequantize).

```
w_q = round(w / s) + z        (saklama: 4 bit tam sayı)
w  ≈ s · (w_q − z)            (hesaplama anında geri dönüş)
```

Blok ne kadar küçükse (ör. 16, 32 veya 128 ağırlık) ölçek o kadar yerel olur ve hata azalır; ama her blok için ölçek saklamak bit/ağırlık (bpw) maliyetini artırır.

### 2.2 İki büyük aile

| Aile | Ne quantize edilir? | Kazanç | Tipik format |
|---|---|---|---|
| **Weight-only (WxA16)** | Yalnızca ağırlıklar; hesaplama 16 bitte | Bellek + bant genişliği → **decode hızlanır** | GGUF Q4_K_M, AWQ, GPTQ (W4A16) |
| **Weight + activation (WxAx)** | Ağırlıklar ve aktivasyonlar | Matris çarpımı da düşük hassasiyette → **prefill ve yüksek batch hızlanır** | FP8 W8A8, INT8 W8A8, NVFP4 (W4A4) |

Kritik sezgi: **Düşük batch'te darboğaz bellek okuması** → weight-only kazandırır. **Yüksek batch'te darboğaz hesaplama** → W8A8 (veya Blackwell'de W4A4) kazandırır. "Give Me BF16" makalesinin vLLM ölçümleri bunu söyler: W4A16 senkron (tek akış) kurulumlarda en maliyet-etkin, W8A8 asenkron continuous batching'de baskın.

Bunun kernel tarafındaki karşılığı **Marlin**'dir: IST-DASLab'ın FP16×INT4 kernel'i, 16–32 token'lık orta batch boyutlarına kadar ideal ~4× hızlanmaya yaklaşır. Batch büyüdükçe iş hesaplama sınırına kayar ve 4 bit ağırlıkların avantajı erir. vLLM, uygun GPU'larda GPTQ/AWQ checkpoint'lerini otomatik olarak Marlin kernel'ine yönlendirir.

### 2.3 Beş ana yöntem — tek cümlede

- **GPTQ (2022):** Yaklaşık ikinci dereceden (Hessian) bilgiyle katman katman yuvarlama hatasını telafi eder; 175B modeli ~4 GPU saatinde 3–4 bite indirdiğini raporlar.
- **AWQ (2023, MLSys 2024 en iyi makale):** Aktivasyon istatistiğine göre en önemli ~%1 kanalı bulur ve eşdeğer bir ölçekleme dönüşümüyle korur; geri yayılım gerektirmez, kalibrasyon setine aşırı uyum riski düşüktür.
- **GGUF k-quants (llama.cpp):** Süper blok + alt blok ölçekli karışık formatlar (Q2_K…Q6_K, Q8_0). "_S/_M/_L" ekleri hassas tensörlere daha yüksek bit veren **karışım** profilleridir. `--imatrix` ile kalibrasyon verisinden **önem matrisi** çıkarılıp yuvarlama buna göre optimize edilir. CPU, Apple Silicon ve tüketici GPU'sunda tek dosyayla çalışır.
- **FP8 (E4M3) W8A8:** Ağırlık ve aktivasyonlar 8 bit kayan noktada; Hopper (H100) ve Ada (L40S, RTX 40xx) tensor çekirdeklerinde donanım desteği var. Kalibrasyon ihtiyacı düşük, doğruluk kaybı pratikte sıfır.
- **NVFP4 (Blackwell):** 4 bit kayan nokta (E2M1); her **16 değerlik mikro blok** için bir FP8 (E4M3) ölçek + tensör başına ikinci seviye FP32 ölçek. NVIDIA, DeepSeek-R1-0528'de FP8'e göre **%1 veya daha az** doğruluk kaybı raporlar. Donanım desteği yalnızca Blackwell'de (B200, RTX 50xx).

### 2.4 Bit/ağırlık hesabı

Q8_0'da 32 ağırlıklık her blok 32 bayt int8 + 2 bayt fp16 ölçek = 34 bayt → 34×8/32 = **8,5 bpw**. llama.cpp'nin resmi tablosu (Llama-3.1-8B) bunu doğrular: Q8_0 = 8,5008 bpw. Q4_K_M ise **4,8944 bpw**'dir (karışım profili nedeniyle "4 bit" değil, ~4,9 bit). NVFP4'te 16 değere bir 8 bitlik ölçek eklenir → 4 + 8/16 = **~4,5 bpw**.

---

## 3. Mimari Karşılaştırma Tablosu

| Format | Tip | Tipik bpw | Donanım | Motor | Kalibrasyon | Güçlü yanı | Zayıf yanı |
|---|---|---|---|---|---|---|---|
| **GGUF Q4_K_M / Q5_K_M** | Weight-only, karışık | 4,89 / 5,70 | CPU, Apple Silicon, NVIDIA/AMD tüketici GPU | llama.cpp, Ollama, LM Studio | Opsiyonel (imatrix önerilir) | Tek dosya, her yerde çalışır, CPU offload | Yüksek eşzamanlılıkta vLLM/SGLang kadar verimli değil |
| **AWQ (W4A16)** | Weight-only | ~4,16 (g128) | NVIDIA (Ampere+), Marlin ile hızlı | vLLM, SGLang, TGI | Küçük set, hızlı | Aşırı uyuma dayanıklı, hazır checkpoint bol | Yüksek batch'te avantaj azalır |
| **GPTQ (W4A16)** | Weight-only | ~4,16 (g128) | NVIDIA (Ampere+), Marlin ile hızlı | vLLM, SGLang, TGI | Orta (Hessian) | Doğru ayarda AWQ'yu geçebilir (Give Me BF16) | Kalibrasyon verisi seçimine duyarlı |
| **INT8 W8A8** | Ağırlık + aktivasyon | 8 | Ampere ve sonrası | vLLM, TensorRT-LLM | Gerekli (SmoothQuant + GPTQ) | FP8'i olmayan GPU'da batch throughput | %1–3 doğruluk kaybı riski |
| **FP8 W8A8** | Ağırlık + aktivasyon | 8 | Hopper, Ada, Blackwell | vLLM, SGLang, TensorRT-LLM | Minimal (dinamik ölçek bile yeter) | Pratikte kayıpsız, prefill hızlı | Ağırlık belleği 4 bitin ~2 katı |
| **NVFP4** | Ağırlık + aktivasyon (W4A4) | ~4,5 | Yalnızca Blackwell | TensorRT-LLM, vLLM | Gerekli | 4 bit bellek + 4 bit tensor çekirdek hesabı | Yeni ekosistem, model başına ölç |

*bpw değerleri: GGUF için llama.cpp resmi tablosu. AWQ/GPTQ için ~4,16 bir hesaptır: 4 bit ağırlık + her 128 ağırlıklık gruba 16 bit ölçek ve 4 bit paketli sıfır noktası → 4 + 20/128 ≈ 4,16. Embedding ve çıkış katmanı genelde 16 bitte kaldığı için dosya başına ortalama biraz daha yüksek çıkar.*

### 3.1 GGUF k-quant merdiveni (llama.cpp resmi tablosu, Llama-3.1-8B)

| Quant | bits/weight | Boyut (GiB) | Prompt işleme t/s @512 | Üretim t/s @128 |
|---|---|---|---|---|
| Q3_K_M | 3,9960 | 3,74 | 783 | 71,7 |
| Q4_K_S | 4,6672 | 4,36 | 819 | 76,7 |
| **Q4_K_M** | **4,8944** | **4,58** | **822** | **71,9** |
| Q5_K_M | 5,7036 | 5,33 | 759 | 67,2 |
| Q6_K | 6,5633 | 6,14 | 812 | 58,7 |
| Q8_0 | 8,5008 | 7,95 | 865 | 50,9 |
| F16 | 16,0005 | 14,96 | 923 | 29,2 |

Okuma rehberi:
- **Üretim hızı** bpw düştükçe artıyor (F16 29 t/s → Q8_0 51 → Q4_K_M 72): bant genişliği sezgisinin doğrudan kanıtı.
- **Prompt işleme** neredeyse sabit, hatta F16'da en yüksek: prefill hesaplama sınırlıdır ve dequantize ek iş getirir. Uzun prompt'lu RAG iş yüklerinde 4 bit size prefill'de hız kazandırmaz.
- Q3 ve altında hız artışı durur, kalite ise hızla düşer; bu bölge "son çare"dir.

*Not: Tablo llama.cpp dokümantasyonunun ölçümüdür; donanımınızda mutlak sayılar farklı olur, oranlar yol göstericidir.*

---

## 4. Sayısal Örnekler

### 4.1 Ağırlık belleği — kaba hesap (yalnızca ağırlıklar)

Formül: `bellek ≈ parametre sayısı × bpw / 8`

| Model boyutu | BF16 (16 bpw) | Q8_0 / FP8 (~8–8,5) | Q4_K_M (4,89) | NVFP4 (~4,5) |
|---|---|---|---|---|
| 8B | ~16 GB | ~8–8,5 GB | ~4,9 GB | ~4,5 GB |
| 14B | ~28 GB | ~14–15 GB | ~8,6 GB | ~7,9 GB |
| 32B | ~64 GB | ~32–34 GB | ~19,6 GB | ~18 GB |
| 70B | ~140 GB | ~70–74 GB | ~42,8 GB | ~39 GB |

Sağlama: llama.cpp dokümantasyonu 70B için Q4_K_M dosyasını **43,1 GB**, 405B için **249,1 GB** olarak veriyor; formül gerçeğe yakın çalışıyor.

### 4.2 Decode hızı — bant genişliği sezgisi

Tek istekli decode'da üst sınır kabaca: `token/s ≈ bellek bant genişliği / okunan ağırlık baytı`.

~1 TB/s bant genişlikli bir kartta 8B model: BF16 (~16 GB) → tavan ~62 t/s; Q4_K_M (~4,9 GB) → tavan ~200 t/s. Gerçek değerler dequantize maliyeti, kernel verimliliği ve KV cache okuması nedeniyle tavanın altında kalır (llama.cpp tablosunda F16→Q4_K_M oranı teorik ~3,3× yerine ölçülen ~2,5×).

### 4.3 KV cache quantization — ikinci büyük kaldıraç

Ağırlıkları küçülttükten sonra uzun bağlam ve eşzamanlılıkta darboğaz KV cache'e kayar (Rehber #001).

KV cache boyutu: `token başına bayt = 2 (K+V) × katman × KV head × head_dim × bayt`

Örnek: Qwen2.5-32B yapılandırması (model kartındaki config: 64 katman, 40 attention head, 8 KV head, hidden 5120 → head_dim 128):
- BF16 KV: 2 × 64 × 8 × 128 × 2 = **256 KiB/token** → 32K token = **8 GiB**
- FP8 KV: **128 KiB/token** → 32K token = **4 GiB**

Motor seçenekleri:
- **vLLM:** `kv_cache_dtype="fp8"` (veya `fp8_e4m3` / `fp8_e5m2`). Varsayılanda ölçekler 1,0'dır; dokümantasyon doğruluk için **llm-compressor ile kalibre edilmiş ölçekleri** önerir. Blackwell ve MLA modelleri (DeepSeek-V3 gibi) için NVFP4 KV seçenekleri de geliyor.
- **llama.cpp:** `-ctk q8_0 -ctv q8_0` ile K ve V cache ayrı ayrı quantize edilir V cache quantization flash attention gerektirir; flash attention kapalıysa llama.cpp "V cache quantization requires flash attention" hatası verir.

Kural: **K cache V cache'ten daha hassastır**; önce q8_0/FP8 ile başla, 4 bit KV'yi yalnızca uzun bağlam eval'i ile doğrulayarak dene.

### 4.4 Maliyet ve kapasite hesabı — aynı 32B model, üç kurulum

Varsayım: Qwen2.5-32B sınıfı dense model, kullanıcı başına 16K token bağlam, çalışma zamanı ek yükü için ~2 GB pay. *Bu bölüm bir hesap örneğidir, ölçüm değildir.*

| Kurulum | Ağırlık | KV için kalan | BF16 KV ile 16K'lık eşzamanlı oturum | FP8 / q8_0 KV ile |
|---|---|---|---|---|
| **A:** Tek 24 GB kart, Q4_K_M | ~19,6 GB | ~2,4 GB | 0 (tek oturum ~9,6K token'a sığar) | ~1 oturum (~19K token) |
| **B:** Tek 80 GB kart, FP8 W8A8 | ~33 GB | ~45 GB | ~11 | ~22 |
| **C:** 2×80 GB, BF16 (tensor parallel) | ~65 GB | ~93 GB | ~23 | ~46 |

Çıkarımlar:
- **A** tek geliştirici / tek ajan için idealdir; ama 32B'yi 24 GB'a sıkıştırmak bağlamı ~10–20K ile sınırlar. Uzun bağlamlı RAG için 14B + Q5_K_M çoğu zaman daha iyi dengedir.
- **B**, C'nin yarı GPU'su ile C'nin kapasitesinin ~yarısını, FP8 KV ile neredeyse aynısını verir: **GPU başına kapasite** B'de daha yüksektir.
- 1M token maliyeti: `$/1M token = saatlik GPU maliyeti / (toplam token/s × 3600) × 1.000.000`. Örnek (varsayımsal değerler): saatte 2 $'lık bir GPU toplamda 1.000 t/s üretirse → 2 / 3,6 ≈ **0,56 $ / 1M token**; aynı GPU 250 t/s üretirse → **2,22 $**. Quantization'ın maliyet etkisi neredeyse tamamen **aynı GPU'da kaç eşzamanlı isteğe yer açtığından** gelir.

---

## 5. Doğruluk — Yayımlanmış Sonuçlar

| Kaynak | Model | Format | Bulgu |
|---|---|---|---|
| Give Me BF16… (ACL 2025) | Llama-3.1 8B/70B/405B | W8A8-FP (FP8) | Pratikte kayıpsız |
| Give Me BF16… | Llama-3.1 ailesi | W8A8-INT | %1–3 kayıp (iyi ayarlanmışsa) |
| Give Me BF16… | Llama-3.1 ailesi | W4A16-INT | Leaderboard V1 ortalama %99,36 geri kazanım (8 bit: %99,75); en zayıf görev TruthfulQA, 8B'de %96,88 |
| Give Me BF16… | Llama-3.1 ailesi | 8 bit / 4 bit, kod görevleri | %99,9 / %98,9 geri kazanım |
| Give Me BF16… | Llama-3.1 ailesi | GPTQ vs AWQ | Basit bir GPTQ varyantı gerçek dünya görevlerinde AWQ'yu geçti |
| NVIDIA teknik blog (2025) | DeepSeek-R1-0528 | NVFP4 | FP8'e göre ≤%1 kayıp; bellek FP16'ya göre ~3,5×, FP8'e göre ~1,8× küçük |
| Qwen3 çalışması (2025) | Qwen3-14B | 4-bit GPTQ | MMLU'da ~%1 düşüş |
| Qwen3 çalışması | Qwen3-0.6B | 4-bit GPTQ | MMLU'da ~%10 düşüş |
| Qwen3 çalışması | Qwen3 ailesi | w4a8 / ≤3 bit | Belirgin bozulma; Llama 3'e göre daha hassas |

**Ders:** Daha yoğun ön eğitimle "sıkıştırılmış" yeni nesil modeller daha az fazlalık taşıdığı için agresif quantization'a **daha duyarlı** olabilir. "Q3 de idare eder" folkloru yeni modellere taşınmamalı.

---

## 6. Üretimdeki Hata Modları ve Anti-Pattern'ler

| # | Anti-pattern | Belirti | Doğrusu |
|---|---|---|---|
| 1 | **Quantize edilmişi yeniden quantize etmek** (Q8 → Q4) | Beklenenden kötü kalite, garip tekrarlar | Her zaman 16/32 bit kaynaktan quantize et; llama.cpp bunu ancak `--allow-requantize` ile izin verir ve kalite düşüşü konusunda uyarır |
| 2 | **Yalnızca perplexity'ye bakmak** | Perplexity farkı küçük ama kod/matematik/tool calling bozuk | Görev bazlı eval: kendi prompt setin, JSON şema uyumu (Rehber #004), uzun bağlam "needle" testi |
| 3 | **Küçük modelde 4 bit** (≤3B) | %5–10 doğruluk kaybı, talimat takibi zayıflar | Q6_K / Q8_0 veya FP8; küçük model zaten az bellek ister |
| 4 | **Dile uymayan kalibrasyon verisi** (öneri düzeyinde) | İngilizce'de iyi, Türkçe'de zayıf çıktı riski | Türkçe için yayımlanmış ölçüm bulunamadı; tedbir olarak imatrix/AWQ/GPTQ kalibrasyonuna hedef dil ve alan metni kat ve mutlaka hedef dilde eval yap |
| 5 | **Chat template / tokenizer uyuşmazlığı** | Model "saçmalıyor", quantization suçlanıyor | Önce aynı template'le BF16 ile karşılaştır; GGUF içindeki template'i doğrula |
| 6 | **Yüksek batch'te W4A16'da ısrar** | GPU doygun ama throughput FP8'in gerisinde | Continuous batching'de FP8 W8A8; Marlin avantajı ~16–32 token batch'e kadar |
| 7 | **Kalibrasyonsuz FP8 KV cache** | Uzun bağlamda sessiz kalite kaybı | llm-compressor ile kalibre edilmiş KV ölçekleri; uzun bağlam eval'i |
| 8 | **MoE modelinde "aktif parametre kadar bellek" sanmak** | OOM | Bellek **toplam**, hız **aktif** parametreyle ölçeklenir (ör. Qwen3-30B-A3B: ~30B'lik bellek, ~3B'lik decode hızı) |
| 9 | **Donanımı desteklemeyen formatı seçmek** | FP8/NVFP4 modeli yavaş veya hiç çalışmıyor | FP8 için Ada/Hopper+, NVFP4 için Blackwell; Ampere'de W4A16 Marlin veya INT8 |
| 10 | **Prefill hızlanması beklemek** | Uzun prompt'lu RAG'de TTFT değişmiyor | Weight-only quantization decode'u hızlandırır; TTFT için prefix caching (Rehber #001) ve W8A8 |

---

## 7. Karar Akışı

1. **Donanım nedir?**
   - CPU / Apple Silicon / karışık CPU+GPU → **GGUF** (llama.cpp, Ollama, LM Studio).
   - NVIDIA Blackwell + yüksek eşzamanlılık → **NVFP4** (kendi iş yükünde ölçerek) veya FP8.
   - NVIDIA Hopper/Ada + vLLM/SGLang, çok kullanıcı → **FP8 W8A8 + FP8 KV cache**.
   - NVIDIA Ampere (A100, RTX 30xx) + vLLM → **W4A16 (GPTQ/AWQ, Marlin)** veya **INT8 W8A8**.
2. **Eşzamanlılık?** Tek kullanıcı/ajan → weight-only 4 bit. Yüksek batch → W8A8.
3. **Model boyutu?** ≥14B → 4 bit genelde güvenli. ≤3B → 8 bit veya Q5/Q6.
4. **Bağlam uzunluğu?** Uzun bağlamda önce KV cache'i FP8/q8_0'a indir, sonra ağırlık bitini düşür.
5. **Görev hassasiyeti?** Kod, matematik, uzun bağlam ve tool calling 4 bitte ilk bozulan yerlerdir → kendi eval setinle doğrula.
6. **Hazır checkpoint mı, kendin mi?** Model sahibinin resmi AWQ/GPTQ/FP8 sürümü varsa önce onu kullan; GGUF üretiyorsan `--imatrix` kullan ve 16 bitten quantize et.

**Tek satırlık varsayılanlar:**
- Laptop / Mac, 7–14B → `Q4_K_M` (bellek varsa `Q5_K_M`), KV `q8_0`.
- Tek 24 GB kart, 32B → `Q4_K_M` veya AWQ; bağlamı ölç, gerekirse 14B'ye in.
- H100/L40S sunucu → FP8 W8A8 + `kv_cache_dtype="fp8"` (kalibre).

---
## 8. Ne Zaman Kullanmalı, Ne Zaman Kaçınmalı?

**Kullan:**
- Model + hedef bağlam VRAM'e 16 bitte sığmıyorsa veya CPU'ya taşıyorsa.
- Tek kullanıcılı / ajan tipi, decode ağırlıklı iş yüklerinde (bant genişliği sınırlı) daha yüksek token/s istiyorsan → 4 bit weight-only.
- Yüksek eşzamanlılıklı sunucuda Hopper/Ada/Blackwell varsa → FP8 W8A8 (veya ölçerek NVFP4) ile throughput ve $/1M token'ı düşürmek için.
- Uzun bağlamda eşzamanlı oturum sayısını artırmak için → önce KV cache'i FP8 / q8_0'a indir.
- Model sahibinin resmi quantized checkpoint'i (AWQ/GPTQ/FP8) varsa → düşük riskli, hızlı kazanım.

**Kaçın (veya ölçmeden kullanma):**
- ≤3B küçük modellerde 4 bit ve herhangi bir modelde 3 bit altı — özellikle Qwen3 gibi yoğun ön eğitimli yeni nesillerde.
- Kod, matematik, uzun bağlam ve tool calling'in kritik olduğu işlerde görev bazlı eval yapılmadan.
- Zaten quantize edilmiş bir modeli yeniden quantize etmek (Q8 → Q4).
- Donanımın desteklemediği formatlar (Ampere'de FP8/NVFP4 gibi).
- Yalnızca TTFT/prefill sorunu varsa: weight-only quantization bunu çözmez; prefix caching (Rehber #001) daha doğru kaldıraçtır.
- Kalibrasyonsuz FP8 KV cache veya doğrulanmamış 4 bit KV cache ile uzun bağlam üretimi.

---

## 9. Üretim Kontrol Listesi

1. **Format seçimi:** Donanım ve eşzamanlılığa göre Bölüm 7'deki karar akışından format seçildi.
2. **Kaynak model:** Resmi quantized checkpoint kullanılıyor; yoksa 16 bit kaynaktan (GGUF için `--imatrix` ile) quantize edildi, requantize yok.
3. **Kalibrasyon verisi:** imatrix/AWQ/GPTQ kalibrasyonunda hedef dil (ör. Türkçe) ve alan metni var.
4. **Eval:** Kendi görev setinle BF16'ya karşı karşılaştırma yapıldı: kod, JSON şema uyumu (Rehber #004), uzun bağlam "needle" testi, hedef dil.
5. **Chat template:** Quantized model BF16 ile aynı template/tokenizer ile karşılaştırıldı.
6. **KV cache:** Önce FP8 / q8_0; FP8 KV için kalibre ölçekler; 4 bit KV yalnızca uzun bağlam eval'i geçerse.
7. **MoE bellek hesabı:** Bellek toplam parametreyle, hız aktif parametreyle planlandı.
8. **Kapasite ve maliyet:** Aynı GPU'da eşzamanlı oturum sayısı ve $/1M token Bölüm 4.4 formülüyle hesaplandı ve ölçümle doğrulandı.
9. **Gözlem:** Üretimde kalite regresyonu için örneklem bazlı sürekli eval ve p95 gecikme izleniyor.

---

## Doğrulanmış Kaynaklar

- Kurtic ve ark. — *"Give Me BF16 or Give Me Death"? Accuracy-Performance Trade-Offs in LLM Quantization* (ACL 2025, arXiv:2411.02355): https://arxiv.org/abs/2411.02355
- Zheng ve ark. (2025) — *An Empirical Study of Qwen3 Quantization* (arXiv:2505.02214): https://arxiv.org/abs/2505.02214
- Lin ve ark. — *AWQ: Activation-aware Weight Quantization for LLM Compression and Acceleration* (arXiv:2306.00978): https://arxiv.org/abs/2306.00978
- Frantar ve ark. — *GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers* (arXiv:2210.17323): https://arxiv.org/abs/2210.17323
- Frantar ve ark. — *MARLIN: Mixed-Precision Auto-Regressive Parallel Inference on Large Language Models* (arXiv:2408.11743): https://arxiv.org/abs/2408.11743
- llama.cpp — `llama-quantize` dokümantasyonu (bpw, boyut ve hız tablosu): https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md
- vLLM dokümantasyonu — *Quantized KV Cache*: https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache.html
- NVIDIA Technical Blog — *Introducing NVFP4 for Efficient and Accurate Low-Precision Inference* (Haziran 2025): https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/
- Bölüm 4.4'teki kapasite ve maliyet rakamları hesap örneğidir, ölçüm değildir; Türkçe kalibrasyon önerisi (§6, #4) yayımlanmış bir ölçüme değil genel ilkeye dayanır.
