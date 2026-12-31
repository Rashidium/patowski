# AI Kalıpları · Rehber #003 — Hibrit Arama ve Reranking: BM25 + Dense + RRF + Cross-Encoder ile RAG Geri Getirmesini Güçlendirmek

*Anlamsal (dense) aramanın kaçırdığı tam eşleşmeleri BM25 ile yakalayıp iki listeyi Reciprocal Rank Fusion ile birleştiren, ardından cross-encoder reranker ile en iyi parçaları seçen; RAG'de "doğru belge hiç gelmedi" hatasını katmanlı biçimde azaltan geri getirme kalıbı.*

| Alan | Değer |
|---|---|
| **Sürüm** | v1 (Tur 1 — ilk taslak) |
| **Son Güncelleme** | 2026-12-31 |
| **Önerilen Final Slug** | hybrid-search-rrf-reranking |
| **Odak** | RAG mimarileri · hibrit arama (sparse + dense) · rank fusion · reranking · contextual retrieval · geri getirme token ekonomisi |
| **Durum** | Taslak — Tur 2'de mimari karşılaştırma, maliyet/gecikme hesabı ve hata modları eklenecek |

> **30 Saniyelik Özet (TL;DR)**
> - **Sorun:** Embedding (dense) arama anlamı iyi yakalar ama `TS-999` gibi hata kodlarını, ürün kodlarını, özel isimleri ve nadir terimleri kaçırabilir. BM25 ise tam tersini yapar: kelimeyi bulur, eş anlamlıyı bulamaz.
> - **Fikir:** İki aramayı **paralel** çalıştır, sonuç listelerini **skorla değil sırayla** birleştir (RRF, varsayılan k = 60), birleşik listenin üst 50–150 adayını bir **cross-encoder reranker** ile yeniden sırala, modele yalnızca en iyi K parçayı ver.
> - **Kanıt 1 (BEIR, 2021):** 18 veri setinde sıfır-atış testte 2021 dönemi dense modellerin çoğu BM25'i geçemedi; DPR ortalamada BM25'in %47,7 gerisinde kaldı. En büyük kazanç **BM25 + cross-encoder reranker** ile geldi (+%11).
> - **Kanıt 2 (MIRACL, 18 dil):** BM25 0,393, dense mDPR 0,415, **hibrit 0,578** nDCG@10. Çok dilli (Türkçe dahil) senaryolarda hibrit aramanın farkı çarpıcıdır.
> - **Kanıt 3 (Anthropic Contextual Retrieval):** top-20 geri getirme hata oranı 5,7% → 3,7% (contextual embeddings), → 2,9% (+ contextual BM25, −%49), → **1,9%** (+ reranking, −%67).
> - **Altın kural:** Kazançlar **üst üste biner** (BM25 + dense + bağlamsallaştırma + reranking), ama her katman gecikme ve maliyet ekler. Kendi soru setinde recall@K ölçmeden katman ekleme.

---

## 1. Neden Önemli?

RAG sisteminde cevap kalitesinin tavanını **geri getirme (retrieval)** belirler: doğru parça bağlama hiç girmediyse en güçlü model bile ya "bilmiyorum" der ya da halüsinasyon üretir. Üretimde görülen tipik şikâyetler:

1. **"Hata kodunu yazıyorum, alakasız doküman geliyor."** Embedding, `ERR_4012` ile `ERR_4021`'i neredeyse aynı vektöre koyar; BM25 ise token düzeyinde ayırır.
2. **"Ürün adını Türkçe soruyorum, İngilizce doküman gelmiyor."** BM25 dil sınırını aşamaz; çok dilli dense model aşar.
3. **"Doğru belge 30. sırada, modele ilk 5'i gidiyor."** İlk aşama aramalar hızlıdır ama kaba sıralar; reranker bu sıralamayı düzeltir.
4. **"Parça tek başına anlamsız."** "Gelir bir önceki çeyreğe göre %3 arttı" cümlesi hangi şirket, hangi çeyrek bilgisini taşımaz; bu bağlam eksikliği hem BM25'i hem embedding'i yanıltır.

Hibrit arama + reranking bu dört sorunun her birine ayrı bir katmanla cevap verir.

---

## 2. Temel Mekanizma

### 2.1 Dört katmanlı boru hattı

| Katman | Ne yapar? | Güçlü olduğu yer | Zayıf olduğu yer |
|---|---|---|---|
| **1a. Sparse (BM25)** | Terim frekansı + ters doküman frekansı + uzunluk normalizasyonu ile tam kelime eşleşmesi | Kodlar, kimlikler, özel isimler, nadir teknik terimler | Eş anlamlılar, parafraz, diller arası sorgu |
| **1b. Dense (embedding + ANN)** | Sorgu ve parçayı aynı vektör uzayına gömüp kosinüs/iç çarpım benzerliğiyle en yakın komşuları bulur | Anlamsal benzerlik, doğal dil soruları, çok dillilik | Tam eşleşme, alan dışı veriye genelleme |
| **2. Füzyon (RRF)** | İki sıralı listeyi sıra pozisyonlarına göre tek listeye birleştirir | Skor ölçeklerinin uyumsuzluğunu yok sayar, ayar gerektirmez | Skorlardaki "ne kadar emin" bilgisini atar |
| **3. Reranker (cross-encoder)** | Sorgu ve aday parçayı **birlikte** modele verip doğrudan alaka skoru üretir | En yüksek sıralama doğruluğu | Aday başına bir model geçişi — pahalı, yalnızca üst N aday için |

Kilit fikir: **ucuz ama yüksek recall'lı** aşamalar (BM25, ANN) geniş bir ağ atar; **pahalı ama yüksek precision'lı** aşama (reranker) yalnızca bu dar aday kümesinde çalışır.

### 2.2 Bi-encoder ve cross-encoder farkı

- **Bi-encoder (embedding modeli):** Sorgu ve parça **ayrı ayrı** vektöre çevrilir. Parça vektörleri indeksleme anında bir kez hesaplanır; sorgu anında sadece sorgu gömülür. Hızlıdır ama sorgu–parça etkileşimini göremez.
- **Cross-encoder (reranker):** Sorgu ve parça **tek girdi** olarak birleştirilir; dikkat (attention) katmanları iki metin arasında token düzeyinde etkileşim kurar. Önceden hesaplanamaz; her (sorgu, aday) çifti için bir ileri geçiş gerekir.
- Örnek: Qwen3-Reranker, sorgu+dokümanı bir talimat şablonuna koyup son token'da "yes" ve "no" logit'lerini karşılaştırır; alaka skoru P("yes") olur.

### 2.3 Reciprocal Rank Fusion (RRF)

Cormack, Clarke ve Büttcher (SIGIR 2009) tarafından önerilen formül:

```
RRF(d) = Σ  1 / (k + rank_i(d))      (her arama listesi i için; varsayılan k = 60)
```

- Bir doküman bir listede yoksa o listeden katkı almaz.
- Skorlar değil **sıralar** kullanıldığı için BM25'in sınırsız skorları ile kosinüs benzerliğinin [−1, 1] aralığı arasında normalizasyon gerekmez.
- k büyüdükçe sıralar arası fark düzleşir (alt sıradakilerin etkisi artar); k küçüldükçe üst sıradakiler baskınlaşır. OpenSearch 2.19 ve Elasticsearch gibi motorlar RRF'yi yerleşik sunar; OpenSearch dokümanında rank constant'ın en az 1 olması gerektiği ve varsayılanın 60 olduğu belirtilir.

### 2.4 Contextual Retrieval (bağlamsallaştırılmış parçalar)

Anthropic'in önerdiği ön işleme adımı: her parça için, **tüm belgeyi** ve parçayı küçük bir LLM'e verip 50–100 token'lık "bu parça belgenin neresinde, neyi anlatıyor" açıklaması üretilir; bu açıklama parçanın başına eklenir ve hem embedding hem BM25 indeksi bu zenginleştirilmiş metinden oluşturulur.

```
Önce : "The company's revenue grew by 3% over the previous quarter."
Sonra: "This chunk is from an SEC filing on ACME corp's performance in Q2 2023;
        the previous quarter's revenue was $314 million. The company's revenue
        grew by 3% over the previous quarter."
```

Belge her parça için tekrar gönderildiğinden bu adım **prompt caching** ile ucuzlar (Rehber #001'deki prefix caching'in doğrudan uygulaması).

---

## 3. Sayısal Örnekler

### 3.1 RRF elle hesap (k = 60)

| Doküman | BM25 sırası | Dense sırası | RRF katkısı | RRF skoru | Birleşik sıra |
|---|---|---|---|---|---|
| D1 | 1 | 5 | 1/61 + 1/65 = 0,01639 + 0,01538 | **0,03178** | 2 |
| D2 | 3 | 2 | 1/63 + 1/62 = 0,01587 + 0,01613 | **0,03200** | 1 |
| D3 | — | 1 | 1/61 | 0,01639 | 3 |
| D4 | 2 | — | 1/62 | 0,01613 | 4 |

Doğru sıralama: D2 (0,03200) > D1 (0,03178) > D3 (0,01639) > D4 (0,01613). **Ders:** İki listede de "iyi ama birinci değil" olan D2, yalnızca bir listede birinci olan D3'ü geçer. RRF **tutarlılığı ödüllendirir**. Bu, hem kelime hem anlam olarak ilgili parçaların öne çıkması demektir.

### 3.2 Contextual Retrieval katman katman (Anthropic, top-20, 1 − recall@20)

| Yapılandırma | Hata oranı | Göreli azalma |
|---|---|---|
| Standart embedding | %5,7 | — |
| Contextual embeddings | %3,7 | −%35 |
| Contextual embeddings + contextual BM25 | %2,9 | −%49 |
| + Reranking (ilk 150 aday → en iyi 20) | %1,9 | −%67 |

Ölçüm: kod tabanları, kurgu, ArXiv ve bilim makaleleri üzerinde ortalama; en iyi embedding yapılandırması (Gemini Text 004) ile.

### 3.3 Çok dilli geri getirme (MIRACL, 18 dil, nDCG@10)

| Yöntem | nDCG@10 |
|---|---|
| BM25 | 0,393 |
| mDPR (dense) | 0,415 |
| Hibrit (BM25 + mDPR) | **0,578** |

Tek başına iki yöntem birbirine yakınken birleşim ~%40 göreli kazanç sağlar: hatalarının **örtüşmediğinin** en net göstergesi.

### 3.4 Lokal model ailesi: Qwen3 Embedding ve Reranker

| Model | Parametre | Bağlam | Not |
|---|---|---|---|
| Qwen3-Embedding-0.6B / 4B / 8B | 0,6–8B | 32K | 8B, MTEB çok dilli liderlik tablosunda 5 Haziran 2025 itibarıyla 70,58 ile 1. sırada |
| Qwen3-Reranker-0.6B | 0,6B | 32K | MTEB-R 65,80 (BGE-reranker-v2-m3: 57,03) |
| Qwen3-Reranker-4B | 4B | 32K | MTEB-R 69,76, MTEB-Code 81,20 |
| Qwen3-Reranker-8B | 8B | 32K | MTEB-R 69,02, MMTEB-R 72,94 |

Reranker skorları, Qwen3-Embedding-0.6B ile getirilen ilk 100 aday üzerinde ölçülmüştür. Model kartı, görev talimatı (instruction) eklemenin çoğu görevde %1–5 iyileştirme sağladığını ve çok dilli kullanımda talimatın İngilizce yazılmasını önerir. Böylece tamamen lokal bir hibrit yığın kurulabilir: BM25 (ör. Postgres full-text veya OpenSearch) + Qwen3-Embedding + Qwen3-Reranker-0.6B.

### 3.5 Token ekonomisi: bir sorgunun kaba bütçesi (örnek hesap)

Varsayımlar: parça 400 token, sorgu 30 token, reranker'a 150 aday, modele 20 parça.

| Kalem | Hesap | Token |
|---|---|---|
| Reranker girdisi | 150 × (400 + 30) | ~64.500 (reranker modelinde, LLM'de değil) |
| LLM bağlamı | 20 × 400 | ~8.000 input token |
| Alternatif: reranker yok, 50 parça "garanti olsun" diye | 50 × 400 | ~20.000 input token |

Reranker, ana LLM'e giden input token'ı küçültmenin en etkili yoludur: daha az ama daha doğru parça. Bedeli reranker çağrısının gecikmesi ve maliyetidir (Tur 2'de gerçek fiyat ve ms değerleriyle hesaplanacak).

Bağlamsallaştırmanın tek seferlik maliyeti: Anthropic, 800 token parça, 8K token belge, 50 token talimat ve parça başına 100 token bağlam varsayımıyla, prompt caching kullanarak **milyon belge token'ı başına 1,02 $** hesaplamıştır (Claude 3 Haiku ile, yayın tarihindeki fiyatlarla).

---

## 4. Minimal Uygulama İskeleti (yalancı kod)

```python
def hybrid_retrieve(query, k_rrf=60, n_first=100, n_rerank=150, top_k=20):
    sparse = bm25_index.search(query, limit=n_first)        # [(doc_id, score)]
    dense  = vector_index.search(embed(query), limit=n_first)

    fused = {}
    for results in (sparse, dense):
        for rank, (doc_id, _) in enumerate(results, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (k_rrf + rank)

    candidates = sorted(fused, key=fused.get, reverse=True)[:n_rerank]
    scored = reranker.score(query, [chunks[c] for c in candidates])  # cross-encoder
    return [c for c, _ in sorted(zip(candidates, scored), key=lambda x: -x[1])][:top_k]
```

Postgres kullanan ekipler için tek veritabanında hibrit arama mümkündür: `tsvector` + `ts_rank` ile sparse, pgvector ile dense sorgu iki CTE olarak yazılır ve RRF SQL içinde hesaplanır (pgvector-python deposunda hazır örnek vardır).

---

## 5. Ne Zaman Gerekmez?

- **Bilgi tabanı küçükse:** Anthropic, 200.000 token'dan (~500 sayfa) küçük bir bilgi tabanının doğrudan prompt'a konabileceğini, prompt caching ile bunun hızlı ve ucuz olduğunu not eder. RAG kurmadan önce "her şeyi bağlama koy + önbellekle" seçeneğini değerlendir.
- **Sorgular tamamen kod/kimlik araması ise:** Sadece BM25 (veya düz `LIKE`/trigram) yeterli olabilir.
- **Gecikme bütçesi çok darsa (<100 ms):** Reranker'ı kaldır veya aday sayısını 20–30'a indir; ölç.

---

## 6. Sonraki Tur İçin Derinleştirme Notları (Tur 2)

- [ ] **Mimari karşılaştırma tablosu:** RRF vs. ağırlıklı doğrusal kombinasyon (min-max / z-score normalizasyon) vs. öğrenilmiş füzyon; SPLADE (öğrenilmiş sparse) ve ColBERT (late interaction) nerede durur? BEIR'de ColBERT +%2,5, BM25 + cross-encoder +%11.
- [ ] **Motor karşılaştırması:** Elasticsearch/OpenSearch RRF, Postgres (tsvector + pgvector), Qdrant/Weaviate/Milvus hibrit sorgu API'leri — kurulum karmaşıklığı ve özellik matrisi.
- [ ] **Maliyet/gecikme hesabı:** Barındırılan reranker API fiyatları (Cohere, Voyage, Jina) ile lokal Qwen3-Reranker-0.6B'nin GPU'da 150 aday için ms cinsinden gecikmesi; bağlamsallaştırmanın güncel model fiyatlarıyla maliyeti.
- [ ] **Hata modları ve anti-pattern'ler:** Türkçe için yanlış analizör (eklemeli dil, kök bulma), BM25'in stop-word / tokenizer uyumsuzluğu, embedding modeli değişince yeniden indeksleme unutulması, RRF'de k'yı körlemesine 60 bırakmak, reranker'a fazla uzun parça verip kesilmesi, "top_k'yı artır" refleksiyle bağlam şişirme, eval seti olmadan katman eklemek.
- [ ] **Değerlendirme:** recall@K, nDCG@10, MRR; küçük bir altın soru seti (50–200 soru) ile katman başı ablation nasıl yapılır.
- [ ] **Rehber #001 bağlantısı:** Contextual Retrieval'da belge prefix'inin önbelleklenmesi; vLLM/SGLang prefix caching ile lokal bağlamsallaştırma maliyeti.

---

## Kaynaklar (Tur 3'te doğrulanacak)

- Anthropic — Introducing Contextual Retrieval: https://www.anthropic.com/research/contextual-retrieval
- Cormack, Clarke, Büttcher (2009) — Reciprocal Rank Fusion outperforms Condorcet and individual rank learning methods, SIGIR: https://dl.acm.org/doi/10.1145/1571941.1572114
- OpenSearch — Introducing reciprocal rank fusion for hybrid search (2.19): https://opensearch.org/blog/introducing-reciprocal-rank-fusion-hybrid-search/
- Thakur ve ark. (2021) — BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models, NeurIPS Datasets & Benchmarks (özet: https://www.azcunadynamics.com/blog/beir-benchmark)
- Zhang ve ark. (2025) — Qwen3 Embedding (arXiv:2506.05176) ve model deposu: https://github.com/QwenLM/Qwen3-Embedding
- pgvector-python — hibrit arama RRF örneği: https://github.com/pgvector/pgvector-python/tree/master/examples/hybrid_search
