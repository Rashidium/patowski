# AI Kalıpları · Rehber #005 — Lokal Modellerde Quantization: GGUF, AWQ, GPTQ ve FP8 Arasında Doğru Seçim

*Model ağırlıklarını (ve bazen aktivasyonlarını) 16 bitten 8 veya 4 bite indirerek aynı donanıma daha büyük model, daha uzun bağlam ve daha fazla eşzamanlı istek sığdıran; doğru format seçilirse doğruluğun ~%99'unu koruyan inference maliyet kalıbı.*

| Alan | Değer |
|---|---|
| **Sürüm** | v1 (Tur 1 taslağı) |
| **Son Güncelleme** | 2027-01-02 |
| **Önerilen Final Slug** | local-llm-quantization-gguf-awq-gptq-fp8 |
| **Odak** | Post-training quantization (PTQ) · weight-only vs weight+activation · GGUF k-quant ve imatrix · AWQ · GPTQ · FP8 (W8A8) · Qwen/Llama aileleri · vLLM ve llama.cpp |
| **Durum** | Taslak — Tur 2'de karşılaştırma tabloları ve maliyet hesabı derinleşecek |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** 8B parametreli bir model BF16'da yalnızca ağırlıklar için ~16 GB ister; üstüne KV cache binince 16–24 GB'lık tüketici GPU'ları hızla doluyor. LLM decode aşaması ise hesaplama değil **bellek bant genişliği** sınırlıdır: her token için tüm ağırlıklar bellekten okunur.
> - **Fikir:** Ağırlıkları daha az bitle sakla. Daha küçük model = daha az bellek okuması = daha hızlı decode + KV cache'e daha fazla yer.
> - **Kanıt 1 ("Give Me BF16 or Give Me Death?", ACL 2025):** Llama-3.1 ailesinde (8B/70B/405B) 500 binin üzerinde değerlendirme: **FP8 (W8A8-FP) pratikte kayıpsız**, iyi ayarlanmış INT8 (W8A8-INT) %1–3 kayıp, **INT4 weight-only (W4A16-INT) 8 bitle yarışır**. Open LLM Leaderboard V1 ortalamasında 8 bit formatlar %99,75, W4A16 %99,36 geri kazanım sağlıyor.
> - **Kanıt 2 (Qwen3 quantization çalışması, 2025):** Qwen3, 4 bit ve üzerinde rekabetçi kalıyor; ancak **3 bit ve altında** önceki nesillere (Llama 3) göre daha sert bozuluyor. Qwen3-14B 4-bit GPTQ'da MMLU'da yalnızca ~%1 kaybederken Qwen3-0.6B aynı ayarda ~%10 kaybediyor.
> - **Altın kural:** Tek kullanıcılı/düşük eşzamanlılıklı lokal kullanımda **4 bit weight-only** (GGUF Q4_K_M/Q5_K_M, AWQ, GPTQ); yüksek eşzamanlılıklı sunucuda (continuous batching) Hopper/Ada GPU varsa **FP8 W8A8**. Küçük modeli (≤3B) ve 3 bit altını ise ölçmeden kullanma.

---

## 1. Neden Önemli?

Lokal veya self-hosted model çalıştıran her ekip aynı üç duvara çarpar:

1. **Sığdırma duvarı:** Model + KV cache + aktivasyonlar VRAM'e sığmıyorsa model ya hiç çalışmaz ya da CPU'ya taşarak 10 kat yavaşlar.
2. **Bant genişliği duvarı:** Tek istekli decode'da GPU'nun hesaplama birimleri çoğunlukla boştur; darboğaz ağırlıkları HBM/GDDR'den okumaktır. Ağırlık boyutunu yarıya indirmek, kabaca token/s'yi ikiye yaklaştırır.
3. **Maliyet duvarı:** 70B bir model BF16'da ~140 GB ağırlık ister (en az 2×80 GB GPU). 4 bitte ~35–40 GB'a iner; tek 48 GB kart veya tek 80 GB kart + bolca KV cache alanı demektir.

Quantization bu üç duvarı aynı anda iter. Ama "4 bit her zaman yeterli" varsayımı, yanlış format, yanlış model boyutu veya yanlış iş yükünde sessiz kalite kayıplarına yol açar.

---

## 2. Temel Mekanizma

### 2.1 Quantization nedir?

Her ağırlık bloğu için bir **ölçek (scale)** ve gerekirse **sıfır noktası (zero-point)** hesaplanır; ağırlıklar bu ölçekle küçük tam sayılara (ör. 4 bitte −8…7) yuvarlanır. Inference sırasında ağırlıklar çekirdek (kernel) içinde anında geri ölçeklenir (dequantize).

```
w_q = round(w / s) + z        (saklama: 4 bit tam sayı)
w  ≈ s · (w_q − z)            (hesaplama anında geri dönüş)
```

Blok ne kadar küçükse (ör. 32 veya 128 ağırlık) ölçek o kadar yerel olur ve hata azalır; ama her blok için ölçek saklamak bit/ağırlık (bpw) maliyetini artırır.

### 2.2 İki büyük aile

| Aile | Ne quantize edilir? | Kazanç | Tipik format |
|---|---|---|---|
| **Weight-only (WxA16)** | Yalnızca ağırlıklar; hesaplama 16 bitte | Bellek + bant genişliği → **decode hızlanır** | GGUF Q4_K_M, AWQ, GPTQ (W4A16) |
| **Weight + activation (WxAx)** | Ağırlıklar ve aktivasyonlar | Ayrıca matris çarpımı düşük hassasiyette → **prefill ve yüksek batch hızlanır** | FP8 W8A8, INT8 W8A8 (SmoothQuant + GPTQ) |

Kritik sezgi: **Düşük batch'te darboğaz bellek okuması**, weight-only kazandırır. **Yüksek batch'te darboğaz hesaplama**, W8A8 kazandırır. "Give Me BF16" makalesinin vLLM ölçümleri tam olarak bunu söyler: W4A16 senkron (tek akış) kurulumlarda en maliyet-etkin, W8A8 ise asenkron continuous batching'de baskın.

### 2.3 Dört ana yöntem — tek cümlede

- **GPTQ (2022):** Yaklaşık ikinci dereceden (Hessian) bilgiyle katman katman yuvarlama hatasını telafi eder. Makaleye göre 175B modeli ~4 GPU saatinde 3–4 bite indirir; A100'de ~3,25×, A6000'de ~4,5× uçtan uca hızlanma raporlar.
- **AWQ (2023, MLSys 2024 en iyi makale):** "Ağırlıkların hepsi eşit önemde değil" fikri: aktivasyon istatistiğine göre en önemli ~%1 kanalı bulur ve bunları eşdeğer bir ölçekleme dönüşümüyle korur. Geri yayılım veya yeniden yapılandırma gerektirmez, kalibrasyon setine aşırı uyum riski düşüktür.
- **GGUF k-quants (llama.cpp):** Süper blok + alt blok ölçekli karışık formatlar (Q2_K…Q6_K, Q8_0). "_M/_S/_L" ekleri, hassas tensörlere (ör. attention çıktısı, FFN down) daha yüksek bit veren **karışım** profilleridir. `--imatrix` ile kalibrasyon verisinden **önem matrisi** çıkarılıp yuvarlama buna göre optimize edilir. CPU, Apple Silicon ve tüketici GPU'sunda tek dosyayla çalışır.
- **FP8 (E4M3) W8A8:** Ağırlık ve aktivasyonlar 8 bit kayan noktada; Hopper (H100) ve Ada (L40S, RTX 40xx) tensor çekirdeklerinde donanım desteği var. Kalibrasyon ihtiyacı düşük, doğruluk kaybı pratikte sıfır.

### 2.4 Bit/ağırlık hesabı (basit örnek)

Q8_0 formatında 32 ağırlıklık her blok 32 bayt int8 + 2 bayt fp16 ölçek = 34 bayt saklar → 34×8/32 = **8,5 bpw**. Q4_K_M gibi karışık formatlarda ortalama yaklaşık 4,8–4,9 bpw civarındadır (karışım profiline göre değişir; Tur 2'de resmi kaynakla doğrulanacak).

---

## 3. Sayısal Örnekler

### 3.1 Ağırlık belleği — kaba hesap (yalnızca ağırlıklar, KV cache hariç)

Formül: `bellek ≈ parametre sayısı × bpw / 8`

| Model boyutu | BF16 (16 bpw) | Q8_0 / FP8 (~8–8,5 bpw) | ~4,85 bpw (Q4_K_M sınıfı) |
|---|---|---|---|
| 8B | ~16 GB | ~8–8,5 GB | ~4,9 GB |
| 14B | ~28 GB | ~14–15 GB | ~8,5 GB |
| 32B | ~64 GB | ~32–34 GB | ~19,4 GB |
| 70B | ~140 GB | ~70–74 GB | ~42 GB |

**Çıkarım:** 24 GB'lık bir kart 32B modeli BF16'da hiç taşıyamaz; 4 bit sınıfında ise ~19 GB ağırlıkla birlikte birkaç GB KV cache'e yer kalır. (KV cache hesabı için Rehber #001'e bakın; KV cache'in de ayrıca FP8'e indirilebileceği Tur 2'de işlenecek.)

### 3.2 Decode hızı — bant genişliği sezgisi

Tek istekli decode'da üst sınır kabaca: `token/s ≈ bellek bant genişliği / okunan ağırlık baytı`.

Örnek: ~1 TB/s bant genişliğine sahip bir kartta 8B model:
- BF16 (~16 GB): teorik tavan ≈ 1000 / 16 ≈ **~62 token/s**
- 4 bit sınıfı (~4,9 GB): teorik tavan ≈ 1000 / 4,9 ≈ **~200 token/s**

Gerçek değerler dequantize maliyeti, kernel verimliliği ve KV cache okuması nedeniyle tavanın altında kalır; ama **oran** sezgisi sağlamdır. (Bu bir hesap örneğidir, ölçüm değildir.)

### 3.3 Doğruluk — yayımlanmış sonuçlar

| Kaynak | Model | Format | Bulgu |
|---|---|---|---|
| Give Me BF16… (ACL 2025) | Llama-3.1 8B/70B/405B | W8A8-FP (FP8) | Pratikte kayıpsız; 8B'de Leaderboard V1 geri kazanım %99,31 |
| Give Me BF16… | Llama-3.1 ailesi | W8A8-INT | %1–3 kayıp (iyi ayarlanmışsa) |
| Give Me BF16… | Llama-3.1 ailesi | W4A16-INT | Leaderboard V1 ortalama %99,36 geri kazanım; en düşük görev TruthfulQA (8B'de %96,88) |
| Give Me BF16… | Llama-3.1 ailesi | GPTQ vs AWQ | Basit bir GPTQ varyantı gerçek dünya görevlerinde AWQ'yu geçti |
| Qwen3 çalışması (2025) | Qwen3-14B | 4-bit GPTQ | MMLU'da ~%1 düşüş |
| Qwen3 çalışması | Qwen3-0.6B | 4-bit GPTQ | MMLU'da ~%10 düşüş |
| Qwen3 çalışması | Qwen3 ailesi | w4a8 / ≤3 bit | Aktivasyon quantization'ı ve ultra düşük bit belirgin bozulma; Llama 3'e göre daha hassas |

**Dikkat çeken ders:** Daha yoğun ön eğitimle "sıkıştırılmış" yeni nesil modeller (Qwen3 gibi) daha az fazlalık taşıdığı için agresif quantization'a **daha duyarlı** olabilir. Eski nesil için geçerli "Q3 de idare eder" folkloru yeni modellere taşınmamalı.

---

## 4. Karar Akışı (v1 taslak)

1. **Donanım nedir?**
   - CPU / Apple Silicon / karışık CPU+GPU → **GGUF** (llama.cpp, Ollama, LM Studio).
   - NVIDIA Hopper/Ada + vLLM/SGLang, çok kullanıcı → **FP8 W8A8**.
   - NVIDIA Ampere (A100, RTX 30xx) + vLLM → **W4A16 (GPTQ/AWQ, Marlin kernel)** veya **INT8 W8A8**.
2. **Eşzamanlılık?** Tek kullanıcı/ajan → weight-only 4 bit. Yüksek batch → W8A8.
3. **Model boyutu?** ≥14B → 4 bit genelde güvenli. ≤3B → 8 bit veya Q5/Q6 tercih et, 4 biti ölç.
4. **Görev hassasiyeti?** Kod, matematik, uzun bağlam ve tool calling 4 bitte ilk bozulan yerlerdir → kendi eval setinle (Rehber #004'teki şema uyumu dahil) doğrula.
5. **Hazır checkpoint mı, kendin mi?** Resmi/güvenilir kaynaktan hazır quant (ör. model sahibinin AWQ/FP8 sürümü) varsa önce onu kullan; kendin üretiyorsan GGUF'ta `--imatrix` kullan ve **16 bitten** quantize et (`--allow-requantize` ile quantize edilmişi yeniden quantize etmek kaliteyi ciddi düşürür — llama.cpp dokümantasyonu bunu açıkça uyarır).

---

## 5. Sonraki Tur İçin Derinleştirme Notları

- [ ] **Mimari karşılaştırma tablosu:** GGUF vs AWQ vs GPTQ vs FP8 vs NVFP4/MXFP4 — desteklenen donanım, motor (llama.cpp / vLLM / SGLang / TensorRT-LLM), kalibrasyon ihtiyacı, üretim süresi.
- [ ] **GGUF k-quant bpw ve kalite tablosu:** Q4_K_M, Q5_K_M, Q6_K, Q8_0 için resmi bpw değerleri ve KL divergence / perplexity farkları (llama.cpp kaynaklarından doğrula).
- [ ] **Maliyet/gecikme hesabı:** Aynı 32B model için tek 24 GB kart (4 bit) vs tek 80 GB kart (FP8) vs 2×GPU (BF16): $/1M token ve eşzamanlı kullanıcı kapasitesi.
- [ ] **KV cache quantization:** FP8 KV cache ve llama.cpp `-ctk/-ctv` seçenekleri; bağlam uzunluğu kazancı ve kalite riski.
- [ ] **Hata modları / anti-pattern'ler:** Quantize edilmişi yeniden quantize etmek, perplexity'ye tek metrik olarak güvenmek, küçük modelde 4 bit, chat template/tokenizer uyuşmazlığı, MoE modellerde uzman (expert) başına hassasiyet farkı, yanlış kalibrasyon verisi (İngilizce kalibrasyonla Türkçe iş yükü).
- [ ] **Türkçe iş yükü notu:** Çok dilli kalibrasyon verisinin imatrix/AWQ kalitesine etkisine dair kanıt ara.
- [ ] **MoE özel durumu:** Qwen3-30B-A3B gibi MoE modellerde toplam vs aktif parametre; bellek toplam parametreye, hız aktif parametreye göre ölçeklenir.

---

## Kaynaklar (v1 — Tur 3'te doğrulanacak)

- Kurtic vd., "Give Me BF16 or Give Me Death"? Accuracy-Performance Trade-Offs in LLM Quantization, ACL 2025 — arXiv:2411.02355
- Zheng vd., An Empirical Study of Qwen3 Quantization, 2025 — arXiv:2505.02214
- Lin vd., AWQ: Activation-aware Weight Quantization for LLM Compression and Acceleration — arXiv:2306.00978
- Frantar vd., GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers — arXiv:2210.17323
- llama.cpp `llama-quantize` dokümantasyonu (ggml-org/llama.cpp, tools/quantize)
