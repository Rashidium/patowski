# AI Kalıpları · Rehber #002 — Speculative Decoding: Taslak Üret, Tek Geçişte Doğrula, Çıktıyı Değiştirmeden Hızlan

*Küçük bir "taslakçı"nın birkaç token önerip büyük modelin bunları tek ileri geçişte doğruladığı, çıktı dağılımını bozmadan decode hızını 2–3× (bazı benchmark'larda daha fazla) artıran inference kalıbı: klasik draft model, Medusa, EAGLE-3, MTP ve n-gram/suffix yöntemleri.*

| Alan | Değer |
|---|---|
| **Sürüm** | v1 (Tur 1 taslağı) |
| **Son Güncelleme** | 2026-12-30 |
| **Önerilen Final Slug** | speculative-decoding-eagle-mtp-ngram |
| **Odak** | Inference yöntemleri · decode gecikmesi (TPOT) · kabul oranı matematiği · vLLM/SGLang/llama.cpp yapılandırması · yük altında verim |
| **Durum** | Taslak — Tur 2'de karşılaştırma tabloları, maliyet/gecikme hesabı ve hata modları eklenecek |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** Decode fazında her token için modelin tüm ağırlıkları bellekten okunur; GPU hesaplama gücünün büyük kısmı boşta bekler (Rehber #001'deki prefill/decode ayrımı). Küçük batch'lerde darboğaz FLOPs değil bellek bant genişliğidir.
> - **Fikir:** Ucuz bir taslakçı γ adet token önerir; büyük (hedef) model bu γ token'ı **tek ileri geçişte** paralel doğrular. Kabul edilen ön ek korunur, ilk reddedilen noktada hedef modelin kendi token'ı kullanılır. Bir pahalı adımda birden fazla token çıkar.
> - **Kayıpsızdır:** Leviathan ve ark. (2022) speculative sampling kuralı, hedef modelin çıktı dağılımını **birebir korur**; T5-XXL üzerinde "aynı çıktılarla" 2–3× hızlanma raporlanmıştır.
> - **Güncel durum:** EAGLE-3 makalesi 6,5×'e kadar hızlanma ve EAGLE-2'ye göre ~1,4× iyileşme raporlar; SGLang dokümanında Llama-3.1-8B (MT-bench, 1× H100) için 158 → 244 (EAGLE-2) → 373 token/sn (EAGLE-3). DeepSeek-V3'ün yerleşik MTP modülüyle ikinci token kabul oranı %85–90, TPS ~1,8×.
> - **Altın kural:** Hızlanmayı belirleyen tek sayı **kabul oranı (α)**'dır ve iş yüküne bağlıdır. Yüksek eşzamanlılıkta kazanç küçülür; tek istekli benchmark üretim yükünü öngörmez.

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

| Yöntem | Taslakçı nedir? | Ek eğitim | Güçlü olduğu yer |
|---|---|---|---|
| **Klasik draft model** | Aynı tokenizer'lı küçük model (ör. aynı ailenin 0,5B–1,5B sürümü) | Gerekmez (hazır model) | Lokal servis; uygun küçük kardeş model varsa |
| **Medusa** | Hedef modelin üstüne eklenen birden fazla tahmin başlığı + ağaç dikkati | Başlıklar eğitilir | Batch 1; README'ye göre 2,2–3,6× (Medusa-2) |
| **EAGLE / EAGLE-2 / EAGLE-3** | Hedef modelin gizli durumlarını (feature) girdi alan tek katmanlı hafif taslakçı; EAGLE-2'den itibaren bağlama duyarlı dinamik taslak ağacı | Taslakçı eğitilir | Genel amaçlı; vLLM ve SGLang'de birinci sınıf destek |
| **MTP (Multi-Token Prediction)** | Modelin kendi önceden eğitilmiş ek tahmin modülleri (DeepSeek-V3 ve benzerleri) | Ön eğitimde gelir | Yerel MTP desteği olan modellerde en temiz seçenek |
| **N-gram / prompt lookup** | Bağlamda geçmiş token dizilerinden eşleşme | Gerekmez | Kod düzenleme, RAG'de alıntı, özetleme |
| **Suffix decoding** | Önceki yanıtlar dahil sonek ağacından eşleşme | Gerekmez | Tekrarlayan ajan çıktıları; vLLM'e göre yoğun trafikte iş yükü artırmadan orta kazanç |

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

## 4. İlk Yapılandırma Rehberi (Özet)

- **vLLM:** `speculative_config` içinde `method` (ör. `eagle3`, `mtp`, `ngram`, `suffix`) ve `num_speculative_tokens` (ör. 3) verilir. Yöntem seçimi için dokümandaki tablo: EAGLE ve MTP hem düşük hem yüksek QPS'te güçlü; suffix decoding ek model gerektirmez.
- **SGLang:** `--speculative-algorithm` (EAGLE, EAGLE3, NGRAM, STANDALONE vb.); EAGLE için taslak derinliği, adım başına dallanma (topk) ve doğrulanacak toplam taslak token sayısı ayarlanır. İş yükünde kabul oranı zamanla değişiyorsa dokümanın önerisi adaptif speculative decoding'dir; ek model yoksa NGRAM.
- **llama.cpp:** Aynı tokenizer'ı paylaşan küçük bir taslak model ile ya da model gerektirmeyen n-gram seçenekleriyle çalışır; yanlış eşleşen taslak model veya düşük kabul oranı hızlanma yerine yavaşlama getirebilir.
- **Ölçüm:** Her zaman hem **kabul oranını / ortalama kabul uzunluğunu** hem de **uçtan uca token/sn**'yi, hedef eşzamanlılık seviyenizde ölçün.

---

## 5. Sonraki Tur İçin Derinleştirme Notları (Tur 2 → v2)

1. **Mimari karşılaştırma tablosu:** Draft model vs Medusa vs EAGLE-3 vs MTP vs n-gram/suffix — bellek ek yükü, eğitim maliyeti, kayıpsızlık, motor desteği (vLLM/SGLang/llama.cpp/TensorRT-LLM).
2. **Maliyet/gecikme hesabı:** 1.000 token'lık yanıt için TPOT 25 ms → speculative ile kaç ms? GPU-saat başına token maliyeti ve eşzamanlılık 1/8/64 için kırılım noktası.
3. **Lokal model ailesi örneği:** Qwen ailesinde küçük-büyük kardeş eşleşmesi ve hazır EAGLE-3 taslakçılarının varlığı (doğrulanacak).
4. **Hata modları ve anti-pattern'ler:** Tokenizer uyuşmazlığı, yüksek temperature'da kabul düşüşü, yüksek QPS'te verim kaybı, taslakçının KV belleği çalması, gevşek kabul eşiğiyle sessiz kalite kaybı, domain dışı taslakçı (genel sohbet verisiyle eğitilmiş taslakçının kod/Türkçe metinde düşük α vermesi).
5. **Rehber #001 ile etkileşim:** Prefix caching + speculative decoding birlikte; taslakçının kendi KV cache'i ve prefix paylaşımı.
6. **Tur 3 doğrulama listesi:** DeepSeek-V3 MTP rakamlarını birincil kaynaktan (teknik rapor) teyit et; vLLM yöntem adlarının güncel sürümle eşleştiğini kontrol et.

---

## Kaynaklar

- Leviathan, Kalman, Matias — *Fast Inference from Transformers via Speculative Decoding* (arXiv:2211.17192)
- Li ve ark. — *EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty* (arXiv:2401.15077)
- Li ve ark. — *EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test* (arXiv:2503.01840)
- Cai ve ark. — *Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads* (arXiv:2401.10774) ve proje README'si
- DeepSeek-AI — *DeepSeek-V3 Technical Report* (arXiv:2412.19437), MTP bölümü
- vLLM dokümantasyonu — Speculative Decoding
- SGLang dokümantasyonu — Speculative Decoding
- PrimaLabs — *Speculative decoding under load*
