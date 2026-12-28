# AI Kalıpları · Rehber #001 — KV Cache ve Prefix Caching: Token Maliyetini ve İlk Token Gecikmesini Nasıl Kırar?

*Uzun sistem prompt'ları, araç tanımları ve çok turlu ajan döngülerinde aynı bağlamı her istekte baştan hesaplamamak için KV cache mekanizması, PagedAttention, RadixAttention ve güncel prompt caching ekonomisi.*

| Alan | Değer |
|---|---|
| **Sürüm** | v1 |
| **Son Güncelleme** | 2026-12-28 (Pazartesi, Europe/Istanbul) |
| **Önerilen Final Slug** | `kv-cache-ve-prefix-caching` |
| **Odak** | Prefill–decode ayrımı, KV cache bellek yönetimi (PagedAttention ve RadixAttention) ve prefix caching ile girdi token maliyetini %90–95 düşürme kalıpları. |
| **Durum** | Aktif taslak · Rehber #001 · Tur 1 |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** Bir LLM her yeni token üretirken önceki tüm token'ların Key (K) ve Value (V) matrislerine bakar. KV cache olmasa her üretim adımında tüm bağlam baştan hesaplanırdı; **prefix caching** olmasa da her yeni API çağrısında aynı sistem prompt'u ve araç şeması yeniden işlenirdi.
> - **İki faz, iki darboğaz:** **Prefill** (girdiyi işleme) hesaplama ağırlıklıdır ve İlk Token Süresi'ni (TTFT) belirler; **decode** (çıktıyı tek tek üretme) bellek bant genişliği ağırlıklıdır.
> - **Lokal servis katmanı:** vLLM'in **PagedAttention**'ı KV cache bellek israfını %60–80 bandından **%4'ün altına** indirerek verimi 2–4 kat artırır (Kwon ve ark., 2023). SGLang'in **RadixAttention**'ı ise ortak ön ekleri bir radix ağacında tutarak çok çağrılı iş yüklerinde 6,4 kata kadar throughput artışı sağlar (Zheng ve ark., 2024).
> - **API ekonomisi (Aralık 2026):** OpenAI (GPT-5.6 ve sonrası) ve Anthropic modellerinde önbelleğe yazma normal girdinin **1,25×**'i, önbellekten okuma ise **0,05×–0,10×** (%90–95 indirim) seviyesindedir. 1,25× yazma maliyeti daha **ilk cache hit'te** kendini amorti eder.
> - **Altın kural:** Prompt'un tepesine zaman damgası, rastgele ID veya kullanıcıya özel değişken koymak tüm ön ek eşleşmesini bozar. Statik katmanlar her zaman en üstte, dinamik içerik en altta olmalıdır.

---

## 1. Neden Önemli? (Ajan ve RAG Uygulamalarındaki Gizli Fatura)

Modern bir yapay zekâ uygulamasında tek bir kullanıcı sorusu neredeyse hiçbir zaman tek bir kısa prompt değildir. Tipik bir ajan döngüsünde her adımda modele şu bloklar tekrar tekrar gider:

1. Uzun bir sistem yönergesi (2.000–8.000 token)
2. Araç (tool/function) şemaları (3.000–15.000 token)
3. Sabit referans belgeleri veya kod tabanı özeti (10.000–80.000 token)
4. Büyüyen konuşma geçmişi ve son kullanıcı mesajı

10 turlu bir ajan oturumunda, her turda 50.000 token'lık sabit bağlamı yeniden göndermek toplamda 500.000 girdi token'ı demektir. **Prefix caching** devreye girdiğinde bu sabit ön ekin KV tensörleri bir kez hesaplanır, sonraki 9 turda doğrudan önbellekten okunur. Sonuç hem faturada **%90–95'e varan indirim** hem de uzun bağlamlarda **TTFT'de (Time-To-First-Token) %70'e varan düşüştür**.

---

## 2. Mekanizma: Prefill, Decode ve KV Cache

Bir Transformer modeli isteği iki farklı fazda işler:

| Faz | Ne Yapar? | Darboğaz | Kullanıcıya Etkisi |
|---|---|---|---|
| **Prefill** | Tüm girdi token'larını paralel işler ve ilk KV cache'i üretir | GPU hesaplama (FLOPs) | İlk token'ın görünme süresi (**TTFT**) |
| **Decode** | Her adımda 1 yeni token üretir; önceki KV cache'i okuyup sonuna ekler | GPU bellek bant genişliği | Token akış hızı (**TPOT / token/sn**) |

KV cache bu iki faz arasındaki köprüdür: prefill sırasında her katman ve her attention başlığı için hesaplanan Key–Value vektörleri GPU belleğinde (VRAM) saklanır. Decode sırasında model önceki token'ları yeniden geçmek yerine sadece yeni üretilen token'ın K/V vektörünü hesaplayıp mevcut cache'e ekler.

Ancak KV cache küçümsenmeyecek kadar büyüktür. Kwon ve ark. (2023) bir 13B modelde A100 GPU belleğinin yaklaşık %65'inin model ağırlıklarına, **yaklaşık %30'unun ise dinamik KV cache'e** gittiğini; OPT-13B için 2.048 token'lık tek bir dizinin yaklaşık **1,6 GB** KV cache kapladığını gösterir.

---

## 3. Lokal Servis Kalıpları: PagedAttention ve RadixAttention

Lokal veya kendi sunucunda (Qwen, Llama, DeepSeek vb.) model çalıştırırken KV cache yönetimi iki ana yenilikle çözülür:

- **PagedAttention (vLLM — Kwon ve ark., 2023):** Klasik işletim sistemi sanal bellek (paging) mantığını KV cache'e uygular. Her istek için bitişik dev bellek blokları ayırmak yerine cache'i sabit boyutlu küçük bloklara (varsayılan 16 token) böler. Önceki sistemlerde parçalanma (fragmentation) yüzünden KV cache belleğinin yalnızca **%20,4–38,2'si** verimli kullanılabilirken, PagedAttention israfı **%4'ün altına** indirir ve benzer gecikmede **2–4×** daha yüksek verim (throughput) sağlar.
- **RadixAttention (SGLang — Zheng ve ark., 2024):** Bir istek bittiğinde KV cache'i çöpe atmak yerine hem prompt hem üretim geçmişini bir **radix ağacında (prefix tree)** tutar ve bellek dolduğunda en az kullanılan yaprakları LRU politikasıyla boşaltır. Örneğin 800 token'lık ortak ön eke ve 200'er token'lık farklı kuyruğa sahip 3 istek, prefix caching olmadan `3 × 1.000 = 3.000` token belleği kaplarken RadixAttention ile `800 + 3 × 200 = 1.400` token (%53 tasarruf) ile çalışır. Çok çağrılı iş yüklerinde **6,4 kata kadar throughput artışı** ve **%50–99 cache hit oranı** raporlanmıştır.

---

## 4. API Katmanında Prefix Caching Ekonomisi (Aralık 2026)

Aralık 2026 itibarıyla büyük bulut sağlayıcılarının girdi fiyatlandırması üç parçaya ayrılır: **normal girdi**, **cache yazma (write)** ve **cache okuma (read)**.

| Sağlayıcı | Eşleşme Biçimi | Yazma Çarpanı | Okuma Çarpanı (İndirim) | Saklama Süresi (TTL) |
|---|---|---|---|---|
| **Anthropic (Claude 5.5 / 5.6)** | Açık kesme noktaları (en fazla 4) veya otomatik | 1,25× (5 dk) · 2,0× (1 sa) | 0,05×–0,10× (%90–95 indirim; Fable/Mythos'ta 0,025×) | 5 dk (her kullanımda yenilenir) veya 1 saat |
| **OpenAI (GPT-5.6 / GPT-6.x)** | Otomatik ön ek eşleşmesi + isteğe bağlı işaretleme | 1,25× (30 dk) · 2,5× (12 sa, Responses API) | 0,05×–0,10× (%90–95 indirim) | En az 30 dk veya 12 saat |

### Somut Maliyet Hesabı (100.000 Token'lık Sabit Bağlam)
Normal girdisi **2,00 $/1M token**, cache yazması **2,50 $/1M**, cache okuması **0,10 $/1M** (%95 indirim) olan bir modelde (ör. Claude Sonnet 5.5/5.6 veya GPT-6.1/6.2 Sol):

- **Cache olmadan 10 çağrı:** `10 × 0,20 $ = 2,00 $`
- **Cache ile 10 çağrı:** `1 × 0,25 $ (yazma) + 9 × 0,01 $ (okuma) = 0,34 $` (**%83 net tasarruf**)
- **Başabaş noktası (break-even):** `N = (1,25 - 1,00) / 0,95 ≈ 0,26 hit`. Yani 5 dk / 30 dk TTL'de **daha 1. tekrarda** kâra geçilir. 2,0× yazma maliyetli 1 saatlik TTL'de ise başabaş noktası `1,05 hit` (2. tekrar) olur.

---

## 5. Prompt Mimarisinde Altın Sıralama (Anti-Pattern'lerden Kaçınma)

Prefix caching **baştan sona bire bir token eşleşmesi** ister. Tek bir karakterin değiştiği noktadan sonraki tüm token'lar önbelleği kaçırır (cache miss).

```text
[1. En Sabit]  Sistem yönergesi + sabit rol kuralları
[2. Sabit]     Araç (tool) tanımları — her çağrıda aynı sırada!
[3. Yarı Sabit] Paylaşılan referans doküman / kod tabanı özeti   <-- Cache kırılım noktası
[4. Dinamik]   Konuşma geçmişi (sadece sona eklenen turlar)
[5. En Dinamik] Güncel zaman damgası, kullanıcı sorusu, istek ID'si
```

**Sık yapılan 3 hata:**
1. **Sistem prompt'unun başına `Şu anki saat: 18:36:12` koymak:** Her saniye/dakika ön ek değişir, hit oranı sıfıra düşer.
2. **Araç (tool) listesini dinamik sırada veya her turda farklı alt küme ile göndermek:** JSON anahtar sırasının bile değişmesi ön eki kırar.
3. **RAG parçalarını sistem prompt'unun içine gömmek:** Sorguya göre değişen chunk'lar sabit katmanların üstüne çıkarsa tüm sabit bağlamı bozar.

---

## 6. Tur 2 ve Tur 3 İçin Derinleştirme Notları (Taslak)

- **Tur 2 (12:00):** Lokal KV cache bellek boyutu formülü (`2 × katman × KV_head × head_dim × bağlam × precision`), GQA/MLA (Qwen2.5/3 ve DeepSeek) mimarilerinin KV cache'i nasıl küçülttüğü, FP8/INT4 KV cache quantization etkileri ve `prompt_cache_key` yönlendirme deseni eklenecek.
- **Tur 3 (15:00):** Üretim kontrol listesi (ne zaman 5 dk vs. 1 sa TTL seçmeli, çok kiracılı sistemlerde izolasyon, cache hit oranı izleme metrikleri) eklenip metin sadeleştirilecek.

---

## Kaynaklar

- Kwon, W. ve ark. (2023). *Efficient Memory Management for Large Language Model Serving with PagedAttention* (SOSP '23 / arXiv:2309.06180). https://arxiv.org/html/2309.06180
- Zheng, L. ve ark. (2024). *Fast and Expressive LLM Inference with RadixAttention and SGLang* (LMSYS / arXiv:2312.07104). https://www.lmsys.org/blog/2024-01-17-sglang/
- SGLang Documentation — *RadixAttention Concepts*. https://sgl-project-sglang-93.mintlify.app/concepts/radix-attention
- ApiBurnRate (2026). *Prompt Caching Cost Savings Guide: OpenAI, Anthropic & Google Math Breakdown*. https://apiburnrate.com/guides/prompt-caching-cost-savings/
- ColdAI (2026). *Prompt Caching Pricing: OpenAI, Anthropic and Gemini* (22 Aralık 2026). https://coldai.org/publications/blog/prompt-caching-pricing-openai-anthropic-gemini/
- PPC Land (2026). *Prompt caching* (28 Aralık 2026). https://ppc.land/prompt-caching/
