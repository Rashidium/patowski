# AI Kalıpları · Rehber #001 — KV Cache ve Prefix Caching: Token Maliyetini ve İlk Token Gecikmesini Nasıl Kırar?

*Uzun sistem prompt'ları, araç tanımları ve çok turlu ajan döngülerinde aynı bağlamı her istekte baştan hesaplamamak için KV cache mekanizması, PagedAttention, RadixAttention ve güncel prompt caching ekonomisi.*

| Alan | Değer |
|---|---|
| **Yayın Tarihi** | 2026-12-29 |
| **Odak** | Prefill–decode ayrımı, KV cache bellek hesabı (GQA ve MLA), PagedAttention/RadixAttention ve API prefix caching ile girdi maliyetini %85–95 düşürme kalıpları. |
| **Seviye** | Orta–İleri · LLM servis ve ajan mühendisliği |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** Bir LLM her yeni token üretirken önceki tüm token'ların Key (K) ve Value (V) vektörlerine bakar. KV cache olmasa her adımda tüm bağlam baştan hesaplanırdı; **prefix caching** olmasa her yeni API çağrısında aynı sistem prompt'u ve araç şeması yeniden işlenirdi.
> - **İki faz, iki darboğaz:** **Prefill** hesaplama ağırlıklıdır ve İlk Token Süresi'ni (TTFT) belirler; **decode** bellek bant genişliği ağırlıklıdır.
> - **Lokal servis:** vLLM'in **PagedAttention**'ı KV cache israfını **%4'ün altına** indirir ve verimi 2–4× artırır; SGLang'in **RadixAttention**'ı ortak ön ekleri radix ağacında tutarak çok çağrılı iş yüklerinde 6,4×'e kadar throughput artışı raporlar.
> - **API ekonomisi (Aralık 2026, resmî dokümanlar):** Anthropic'te 5 dk cache yazma 1,25×, 1 saat 2×, okuma ve yenileme 0,1× (Sonnet/Opus 5.5–5.6'da 0,05×, bazı üst seviye modellerde 0,025×). OpenAI'da GPT-5.6 ve sonrası için 30 dk yazma 1,25×, 12 saat yazma 2,5×, okuma 0,1× (bazı GPT-6.x modellerinde 0,05×). Minimum önbelleklenebilir uzunluk OpenAI GPT-5.6+ için 1.024 token.
> - **Altın kural:** Prompt'un tepesine zaman damgası, rastgele ID veya kullanıcıya özel değişken koymak tüm ön ek eşleşmesini bozar. Statik katmanlar en üstte, dinamik içerik en altta.

---

## 1. Neden Önemli? (Ajan ve RAG Uygulamalarındaki Gizli Fatura)

Modern bir yapay zekâ uygulamasında tek bir kullanıcı sorusu neredeyse hiçbir zaman tek bir kısa prompt değildir. Tipik bir ajan döngüsünde her adımda modele şu bloklar tekrar tekrar gider:

1. Uzun bir sistem yönergesi (2.000–8.000 token)
2. Araç (tool/function) şemaları (3.000–15.000 token)
3. Sabit referans belgeleri veya kod tabanı özeti (10.000–80.000 token)
4. Büyüyen konuşma geçmişi ve son kullanıcı mesajı

10 turlu bir ajan oturumunda, her turda 50.000 token'lık sabit bağlamı yeniden göndermek toplamda 500.000 girdi token'ı demektir. **Prefix caching** devreye girdiğinde bu sabit ön ekin KV tensörleri bir kez hesaplanır, sonraki 9 turda doğrudan önbellekten okunur. Sonuç hem faturada **%85–95 bandında indirim** hem de uzun bağlamlarda **TTFT'de (Time-To-First-Token) belirgin düşüştür** (gecikme hesabı için bkz. 5.3).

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

## 4. KV Cache Bellek Hesabı: GQA ve MLA Neden Önemli?

Standart (GQA dahil) attention için token başına KV cache boyutu:

```text
KV bayt/token = 2 (K ve V) × katman sayısı × KV head sayısı × head_dim × eleman başına bayt
```

Hugging Face'teki resmî `config.json` değerleriyle BF16 (2 bayt) için hesap:

| Model | Katman | KV head | head_dim | KV / token | 32.768 token'lık bağlam |
|---|---|---|---|---|---|
| Qwen3-8B (GQA) | 36 | 8 | 128 | 144 KiB | ≈ 4,5 GiB |
| Qwen3-32B (GQA) | 64 | 8 | 128 | 256 KiB | ≈ 8,0 GiB |
| Qwen3-32B, FP8 KV cache | 64 | 8 | 128 | 128 KiB | ≈ 4,0 GiB |
| DeepSeek-V3 (MLA) | 61 | — (sıkıştırılmış latent: 512 + 64 RoPE) | — | ≈ 68,6 KiB | ≈ 2,1 GiB |

Okuma notları:
- **GQA (Grouped-Query Attention):** Qwen3-32B'nin 64 sorgu head'i olsa da yalnızca 8 KV head'i vardır; KV cache, her sorgu head'i için ayrı K/V tutan klasik MHA'ya göre 8 kat küçüktür.
- **MLA (Multi-head Latent Attention):** DeepSeek-V3 her katmanda K ve V'yi ayrı tutmak yerine 576 boyutlu tek bir sıkıştırılmış latent saklar (`61 × 576 × 2 bayt ≈ 70 KB/token`). 128K bağlamda bile ≈ 8,6 GiB'de kalır; aynı bağlam Qwen3-32B'de ≈ 32 GiB olurdu.
- **Pratik sonuç:** Lokal bir GPU'da "kaç eşzamanlı oturum sığar?" sorusunun cevabı ağırlıklardan sonra kalan VRAM ÷ (KV/token × ortalama bağlam) hesabıdır. Prefix caching bu bütçeyi paylaşılan ön ekleri bir kez tutarak büyütür; FP8 KV cache ise yarıya indirir (kalite etkisi modele göre ölçülmelidir).

---

## 5. API Katmanında Prefix Caching Ekonomisi (Aralık 2026, resmî fiyat sayfaları)

| Sağlayıcı | Eşleşme Biçimi | Yazma Çarpanı | Okuma Çarpanı | Minimum / Not | Kullanım Alanı (izleme) |
|---|---|---|---|---|---|
| **Anthropic** | Otomatik (`cache_control` üst düzey) veya en fazla 4 açık kesme noktası; `tools → system → messages` sırası | 1,25× (5 dk) · 2× (1 sa) | 0,1× (Sonnet/Opus 5.5–5.6'da 0,05×; bazı üst modellerde 0,025×); okuma TTL'yi ücretsiz yeniler | 20 bloklük geri bakış penceresi; minimumun altındaki prompt hata vermeden önbelleklenmez; Amazon Bedrock'ta otomatik cache yok, açık kesme noktası gerekir | `cache_creation_input_tokens`, `cache_read_input_tokens` |
| **OpenAI** | Varsayılan açık; GPT-5.6+'da cache yönlendirmesi otomatik, `prompt_cache_key` yalnızca müşteri bazlı ayrım ve muhasebe için; TTL `prompt_cache_options.ttl` ile seçilir | 1,25× (30 dk) · 2,5× (12 sa, Responses API) | 0,1× (GPT-6.1/6.2/6.3'ün bazı varyantlarında 0,05×) | GPT-5.6+ için en az 1.024 token | `usage.input_tokens_details.cached_tokens` |
| **DeepSeek API** | Otomatik, diskte; "best-effort", ön ek birimi tam eşleşmeli | Ayrı yazma ücreti yok | Hit/miss oranı ≈ 0,02× (`deepseek-flash`: 0,003 $ vs 0,15 $ / 1M, yoğun olmayan saat) · ≈ 0,033× (`deepseek-v4-pro`) | Cache birkaç saat–birkaç gün içinde temizlenir | `prompt_cache_hit_tokens`, `prompt_cache_miss_tokens` |

### 5.1 Maliyet Hesabı — 20 Adımlı Ajan Oturumu
Varsayım: 30.000 token sabit ön ek (sistem + araçlar + referans), Claude Sonnet 5.6 fiyatları (girdi 2 $/1M, 5 dk yazma 2,50 $/1M, okuma 0,10 $/1M — yani bu modelde okuma çarpanı 0,05×).

- **Cache olmadan:** `20 × 30.000 × 2 $/1M = 1,20 $`
- **5 dk cache ile:** `30.000 × 2,50 $/1M (0,075 $) + 19 × 30.000 × 0,10 $/1M (0,057 $) = 0,132 $` → **%89 tasarruf**
- **OpenAI resmî örneği (0,1× okuma):** 1 yazma + 9 okuma toplamı normal girdinin **2,15×**'i; cache olmadan **10×**.

### 5.2 Başabaş Noktası (kaç cache hit'te kâra geçilir?)
`hit sayısı = (yazma çarpanı − 1) / (1 − okuma çarpanı)`

| Senaryo | Hesap | Başabaş |
|---|---|---|
| 1,25× yazma, 0,1× okuma | 0,25 / 0,90 | 0,28 hit → ilk tekrarda kâr |
| 2× yazma (Anthropic 1 sa), 0,1× okuma | 1,00 / 0,90 | 1,11 hit → 2. tekrarda kâr |
| 2,5× yazma (OpenAI 12 sa), 0,1× okuma | 1,50 / 0,90 | 1,67 hit → 2. tekrarda kâr |

**TTL seçimi:** İstekler arası boşluk 5 dakikayı düzenli olarak aşıyor ama 1 saatin altındaysa, 5 dk cache her istekte yeniden **yazılır** (her seferinde 1,25×, hiç okuma yok). Bu durumda 1 saatlik TTL ikinci istekte kendini öder.

### 5.3 Gecikme Hesabı (örnek varsayımla)
Prefill süresi kabaca işlenen yeni token sayısıyla orantılıdır. **Örnek varsayım:** sunucu saniyede 10.000 token prefill ediyor. 52.000 token'lık bir istekte 50.000 token cache'ten gelirse yalnızca 2.000 token hesaplanır: TTFT'nin prefill kısmı ≈ 5,2 sn'den ≈ 0,2 sn'ye iner. Gerçek oran donanıma, modele ve kuyruk süresine bağlıdır; mutlaka kendi trafiğinizde ölçün.

---

## 6. Prompt Mimarisinde Altın Sıralama

Prefix caching **baştan itibaren bire bir token eşleşmesi** ister. Tek bir token'ın değiştiği noktadan sonrası cache miss olur.

```text
[1. En Sabit]   Sistem yönergesi + sabit rol kuralları
[2. Sabit]      Araç (tool) tanımları — her çağrıda aynı sırada ve aynı JSON anahtar sırasıyla
[3. Yarı Sabit] Paylaşılan referans doküman / kod tabanı özeti   <-- cache kesme noktası
[4. Dinamik]    Konuşma geçmişi (yalnızca sona eklenen turlar)
[5. En Dinamik] Güncel zaman, RAG parçaları, kullanıcı sorusu, istek ID'si
```

---

## 7. Üretimdeki Hata Modları ve Anti-Pattern'ler

| Belirti | Kök neden | Düzeltme |
|---|---|---|
| Hit oranı ≈ %0 | Prompt başında zaman damgası / istek ID'si | Dinamik alanları en sona taşı |
| Her istekte yeniden yazma ücreti | Kesme noktası her istekte değişen bloğa konmuş (Anthropic dokümanındaki tipik hata) | Kesme noktasını sabit kalan son bloğa koy |
| Uzun sohbette hit aniden kayboluyor | Anthropic'in 20 bloklük geri bakış penceresi aşıldı | Önceden ikinci bir kesme noktası ekle veya otomatik cache kullan |
| Cache alanları hep 0, hata yok | Prompt minimum önbelleklenebilir uzunluğun altında (OpenAI GPT-5.6+: 1.024 token; Anthropic Claude 5.x ailesi: 512 token, eski 4.x modellerde 1.024–4.096 token) | Ön eki birleştir; gerekirse sabit bağlamı genişlet |
| Lokal vLLM'de paylaşılan sistem prompt'una rağmen hit yok | İstekler farklı replikalara dağılıyor veya kısa ön ek bir KV bloğunu doldurmuyor | Prefix-aware yönlendirme; tek replikada iki kez gönderip doğrula |
| Hit oranı yüksek ama p99 TTFT kötü | Kuyruk süresi veya KV havuzu dolup sıcak bloklar tahliye ediliyor | Kuyruk süresini ve KV havuzu doluluğunu hit oranından ayrı izle |
| OpenAI'da cache hit var ama fatura beklenenden yüksek | GPT-6.2+ Responses API'de üst düzey `instructions` alanı `input`'tan sonra eklenir ve cache hit'te bile cache'siz fiyatlanır | Tekrar kullanılan yönergeleri ilk `developer` mesajına taşı; `instructions`'ı yalnızca isteğe özel kısa notlar için kullan |
| Araç listesi her turda farklı | Dinamik araç alt kümesi veya rastgele sıralama | Sabit, sıralı tam araç listesi; gerekirse araçları devre dışı bırakma talimatıyla yönet |
| Çok kiracılı sistemde gizlilik endişesi | Farklı kiracıların ortak önbellek havuzu | Kiracıya özgü cache anahtarı/izolasyonu kullan; paylaşılan ön eke kişisel veri koyma |

---

## 8. Lokal Servis: Prefix Caching'i Açma ve Doğrulama

```text
# vLLM — Automatic Prefix Caching (APC)
vllm serve Qwen/Qwen3-32B --enable-prefix-caching
# Python: LLM(model="Qwen/Qwen3-32B", enable_prefix_caching=True)

# SGLang — RadixAttention varsayılan olarak açıktır
python -m sglang.launch_server --model-path Qwen/Qwen3-32B
# Karşılaştırma için kapatmak: --disable-radix-cache
```

Bilinmesi gerekenler:
- vLLM yalnızca prompt başındaki **tam dolu blokların** en uzun önbellekli dizisini yeniden kullanır. Her bloğun hash'i kendinden önceki tüm token'ları kapsar; tek bir token farkı o bloğu ve sonrasındaki her bloğu yeniden hesaplatır.
- **Doğrulama testi:** Aynı uzun prompt'u aynı replikaya iki kez gönder; ikinci istekte TTFT belirgin düşmüyorsa ön ek eşleşmiyor, blok doldurulmuyor veya istekler farklı replikalara gidiyordur.
- Çok replikalı kurulumda round-robin yük dengeleme hit oranını replika sayısına bölebilir; **prefix-aware routing** (aynı ön eki aynı replikaya yönlendirme) kullan.

---

## 9. TTL Karar Ağacı (API)

```text
Aynı ön ek tekrar kullanılacak mı?
├─ Hayır → cache yazma (her yazma ≥1,25× ödetir)
└─ Evet → istekler arası tipik boşluk?
   ├─ < 5 dk (Anthropic) / < 30 dk (OpenAI GPT-5.6+) → varsayılan TTL (1,25× yazma)
   ├─ 5 dk – 1 sa (Anthropic) → 1 sa TTL (2× yazma; 2. tekrarda kâra geçer)
   └─ 30 dk – 12 sa (OpenAI, Responses API) → "12h" (2,5× yazma; 2. tekrarda kâra geçer)
```

Not: Anthropic'te her cache okuması TTL'yi ücretsiz yeniler; düzenli trafikte 5 dk TTL fiilen çok daha uzun yaşar. OpenAI'da TTL bir **asgari** süredir, silme garantisi değildir.

---

## 10. Üretim Kontrol Listesi

### Ne zaman kullanmalı?
- Aynı sistem yönergesi, araç şeması veya referans belge birçok istekte tekrar ediliyorsa (ajan döngüleri, kod asistanları, çok turlu sohbetler).
- Sabit ön ek, sağlayıcının minimum önbelleklenebilir uzunluğunun belirgin şekilde üzerindeyse.
- İstekler arası boşluk seçilen TTL içinde kalıyorsa ve başabaş hesabı (bölüm 5.2) en az birkaç tekrar öngörüyorsa.
- Lokal serviste çok sayıda istek ortak bir sistem prompt'u veya few-shot bloğu paylaşıyorsa.

### Ne zaman kaçınmalı?
- Her istek benzersizse ve ön ek tekrar etmiyorsa: yazma çarpanı (≥1,25×) saf ek maliyettir.
- Trafik seyrekse ve istekler arası boşluk en uzun TTL'yi bile aşıyorsa.
- Paylaşılan ön eke kişisel veya kiracıya özel veri girmesi gerekiyorsa: önce izolasyon, sonra cache.
- Lokal GPU'da KV havuzu zaten doluysa ve sıcak blokların tutulması yeni isteklerin kuyrukta beklemesine yol açıyorsa: önce kapasiteyi ve tahliye davranışını ölç.

### Yayına almadan önce

- [ ] Statik bloklar (sistem → araçlar → referans) en üstte, dinamik içerik en altta.
- [ ] Araç listesi ve JSON anahtar sırası her çağrıda bire bir aynı.
- [ ] Ön ek, sağlayıcının minimum önbelleklenebilir uzunluğunun üzerinde.
- [ ] Kullanım alanları (`cached_tokens`, `cache_read_input_tokens`, `prompt_cache_hit_tokens`) loglanıyor ve hit oranı panelde izleniyor.
- [ ] TTL, gerçek istekler arası boşluğa göre seçildi (bölüm 9).
- [ ] Çok kiracılı sistemde kiracı bazlı cache anahtarı veya izolasyon var; paylaşılan ön ekte kişisel veri yok.
- [ ] Lokal serviste prefix caching açık, prefix-aware routing yapılandırıldı, iki istekli doğrulama testi geçti.

---

## Doğrulanmış Kaynaklar

Fiyat çarpanları, TTL seçenekleri ve minimum uzunluk eşikleri 29 Aralık 2026 tarihinde sağlayıcıların resmî dokümanlarından doğrulanmıştır; fiyatlar sık değiştiği için üretim kararından önce güncel sayfaları kontrol edin.


- Kwon, W. ve ark. (2023). *Efficient Memory Management for Large Language Model Serving with PagedAttention* (SOSP '23 / arXiv:2309.06180). https://arxiv.org/abs/2309.06180
- Zheng, L. ve ark. (2024). *SGLang: Efficient Execution of Structured Language Model Programs* (arXiv:2312.07104). https://www.lmsys.org/blog/2024-01-17-sglang/
- Anthropic — *Prompt caching* dokümantasyonu (fiyat tablosu, otomatik cache, 20 blok geri bakış). https://docs.claude.com/en/docs/build-with-claude/prompt-caching
- OpenAI — *Prompt caching* kılavuzu (GPT-5.6+ yazma/okuma çarpanları, TTL seçenekleri). https://platform.openai.com/docs/guides/prompt-caching
- DeepSeek API — *Context Caching* ve *Models & Pricing*. https://api-docs.deepseek.com/guides/kv_cache/ · https://api-docs.deepseek.com/quick_start/pricing
- vLLM — *Automatic Prefix Caching*. https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html
- Qwen3-8B / Qwen3-32B ve DeepSeek-V3 model yapılandırmaları (Hugging Face `config.json`). https://huggingface.co/Qwen/Qwen3-32B · https://huggingface.co/deepseek-ai/DeepSeek-V3
