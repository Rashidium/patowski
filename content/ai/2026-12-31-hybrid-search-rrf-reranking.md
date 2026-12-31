# AI Kalıpları · Rehber #003 — Hibrit Arama ve Reranking: BM25 + Dense + RRF + Cross-Encoder ile RAG Geri Getirmesini Güçlendirmek

*Anlamsal (dense) aramanın kaçırdığı tam eşleşmeleri BM25 ile yakalayıp iki listeyi Reciprocal Rank Fusion ile birleştiren, ardından cross-encoder reranker ile en iyi parçaları seçen; RAG'de "doğru belge hiç gelmedi" hatasını katmanlı biçimde azaltan geri getirme kalıbı.*

| Alan | Değer |
|---|---|
| **Yayın Tarihi** | 2026-12-31 |
| **Odak** | RAG mimarileri · hibrit arama (sparse + dense) · rank fusion · reranking · contextual retrieval · geri getirme token ekonomisi |
| **Seviye** | Orta–İleri · RAG ve arama altyapısı mühendisliği |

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

Tek başına iki yöntem birbirine yakınken birleşim ~%40 göreli kazanç sağlar: hatalarının **örtüşmediğinin** en net göstergesi. Not: MIRACL taban çizgisindeki hibrit, RRF değil **skor interpolasyonu** (BM25 + mDPR skorlarının birleşimi) kullanır; aynı set recall@100'de de 0,787 / 0,788 → 0,889 sıçraması gösterir.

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

Reranker, ana LLM'e giden input token'ı küçültmenin en etkili yoludur: daha az ama daha doğru parça. Bedeli reranker çağrısının gecikmesi ve maliyetidir; gerçek fiyatlarla hesap Bölüm 7'dedir.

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

### 4.1 Postgres'te tek sorguda hibrit RRF (tsvector + pgvector)

```sql
-- Şema: Türkçe kök bulma için 'turkish' metin arama yapılandırması
ALTER TABLE chunks ADD COLUMN tsv tsvector
  GENERATED ALWAYS AS (to_tsvector('turkish', content)) STORED;
CREATE INDEX ON chunks USING gin (tsv);
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);

-- Sorgu: $1 = kullanıcı metni, $2 = sorgu embedding'i
WITH sparse AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank_cd(tsv, q) DESC) AS r
  FROM chunks, websearch_to_tsquery('turkish', $1) AS q
  WHERE tsv @@ q
  ORDER BY r LIMIT 100
),
dense AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY dist) AS r
  FROM (SELECT id, embedding <=> $2 AS dist
        FROM chunks ORDER BY embedding <=> $2 LIMIT 100) t
)
SELECT id,
       COALESCE(1.0 / (60 + s.r), 0) + COALESCE(1.0 / (60 + d.r), 0) AS rrf
FROM sparse s FULL OUTER JOIN dense d USING (id)
ORDER BY rrf DESC
LIMIT 100;   -- bu 100 aday reranker'a gider
```

Notlar: Dense alt sorgusu `ORDER BY ... LIMIT` biçiminde yazıldığı için HNSW indeksini kullanabilir; pencere fonksiyonu dış sorguda kalır. `turkish` yapılandırması Snowball kök bulucusunu kullanır; "İ/ı" küçük harf dönüşümünün veritabanı yerel ayarına (locale) bağlı olduğunu kendi verinde test et.

### 4.2 Başlangıç reçetesi (küçük ekip, etiketli veri yok)

| Karar | Varsayılan | Ne zaman değiştir? |
|---|---|---|
| Sparse | BM25 / Postgres `turkish` tsvector | Kod/kimlik ağırlıklı korpusta ayrıca trigram ekle |
| Dense | Çok dilli embedding (ör. Qwen3-Embedding-0.6B, İngilizce görev talimatıyla) | Recall@100 hedefin altındaysa daha büyük model |
| Füzyon | RRF, k = 60, liste başına 100 aday | 20–50 etiketli soru olunca CC (α) dene |
| Reranker | Cross-encoder, üst 100 aday (barındırılan API'de faturalama birimine eşit) | p95 aşılıyorsa 25–30 adaya in |
| Modele giden | 5–20 parça | Cevap kalitesi ölçümüne göre |
| Güvenlik ağı | Reranker'a sert zaman aşımı; aşılırsa füzyon sırası | — |
| Ölçüm | Bölüm 9'daki ablation tablosu | Her model/parametre değişikliğinde |

---

## 5. Ne Zaman Gerekmez? (Hızlı Eleme)

- **Bilgi tabanı küçükse:** Anthropic, 200.000 token'dan (~500 sayfa) küçük bir bilgi tabanının doğrudan prompt'a konabileceğini, prompt caching ile bunun hızlı ve ucuz olduğunu not eder. RAG kurmadan önce "her şeyi bağlama koy + önbellekle" seçeneğini değerlendir.
- **Sorgular tamamen kod/kimlik araması ise:** Sadece BM25 (veya düz `LIKE`/trigram) yeterli olabilir.
- **Gecikme bütçesi çok darsa (<100 ms):** Reranker'ı kaldır veya aday sayısını 20–30'a indir; ölç.

---

## 6. Mimari Karşılaştırma

### 6.1 Füzyon yöntemleri: RRF mi, ağırlıklı skor mu?

| Yöntem | Formül / fikir | Ayar ihtiyacı | Ne zaman seç? |
|---|---|---|---|
| **RRF** | Σ 1 / (k + sıra) | k (varsayılan 60), isteğe bağlı liste ağırlıkları | Etiketli soru yokken hızlı ve güvenli başlangıç |
| **Konveks kombinasyon (CC)** | α · norm(dense) + (1 − α) · norm(BM25) | α ve normalizasyon (min-max, z-score) | 20–50 etiketli soru toplayabiliyorsan |
| **DBSF (Qdrant)** | Her listenin skorlarını ortalama ± 3σ aralığına göre normalize edip toplar | Yok (sorgu başına istatistik) | Skor büyüklüğünü korumak ama ayar yapmamak istiyorsan |
| **Öğrenilmiş füzyon / reranker** | Adayları cross-encoder veya LTR modeli yeniden sıralar | Model seçimi, aday sayısı | Kalite tavanına çıkmak gerektiğinde, füzyonun üstüne |

Kritik bulgu: Bruch, Gai ve Ingber'in füzyon fonksiyonları analizi (ACM TOIS, arXiv:2210.11934) yaygın kanının aksine **RRF'nin parametrelerine duyarlı** olduğunu, **CC'nin hem alan içi hem alan dışı testlerde RRF'yi geçtiğini** ve CC'nin tek parametresi α'nın **az sayıda etiketli soruyla** ayarlanabildiğini gösterir. Pratik sonuç: RRF ile başla, küçük bir altın set oluşur oluşmaz CC'yi dene ve ikisini aynı sette ölç.

### 6.2 Geri getirme ailesi: sparse, dense, late interaction, cross-encoder

| Aile | Örnek | Doküman temsili | Sorgu anı maliyeti | Depolama | Konumu |
|---|---|---|---|---|---|
| Klasik sparse | BM25 | Ters indeks (terim → doküman) | Çok düşük | Düşük | 1. aşama |
| Öğrenilmiş sparse | SPLADE | Ters indeks, model tarafından genişletilmiş terim ağırlıkları | Düşük–orta | Düşük–orta | 1. aşama, BM25 yerine/yanında |
| Dense bi-encoder | Qwen3-Embedding, BGE-M3 | Parça başına tek vektör | Düşük (ANN) | Orta | 1. aşama |
| Late interaction | ColBERT | Parça başına **token başına** vektör | Orta | Yüksek | 1. aşama veya hafif reranker |
| Cross-encoder | Qwen3-Reranker, bge-reranker-v2-m3 | Önceden hesaplanmaz | Aday başına tam ileri geçiş | Yok | 2. aşama |
| LLM reranker | Genel amaçlı LLM'e liste sıralatma | Önceden hesaplanmaz | En yüksek | Yok | Yalnızca çevrimdışı / düşük hacim |

BEIR'deki tablo bu sıralamayı doğrular: ColBERT BM25'e göre yaklaşık +%2,5, BM25 + cross-encoder yaklaşık +%11 ortalama kazanç getirmiştir. ColBERT'in avantajı, doküman token vektörlerinin indeksleme anında bir kez hesaplanmasıdır; bedeli token düzeyinde vektör saklamanın depolama yüküdür.

### 6.3 Motor / veritabanı karşılaştırması

| Motor | Hibrit nasıl kurulur? | Yerleşik füzyon | Not |
|---|---|---|---|
| **Elasticsearch** | `rrf` retriever altında `standard` (BM25) + `knn` retriever'ları | RRF (`rank_constant` ≥ 1, varsayılan 60; `rank_window_size` liste başına aday) | `knn` için `k`, `rank_window_size`'dan büyükse sonuçlar kırpılır |
| **OpenSearch** (2.19+) | Hybrid query + search pipeline | RRF ve normalizasyonlu skor kombinasyonu | Rank constant ≥ 1, varsayılan 60 |
| **Qdrant** | Query API'de `prefetch` (sparse + dense alt sorgular) + ana sorgu | `rrf` ve `dbsf` (DBSF v1.11'den beri) | v1.20+ sürümünde full-text indeks üzerinden BM25 skorlaması; prefetch'ler 64 seviyeye kadar iç içe |
| **Weaviate** | `hybrid` sorgusu | Sıra tabanlı ve göreli skor füzyonu | `alpha` = 1 saf vektör, 0 saf anahtar kelime |
| **Postgres** | `tsvector` (sparse) + pgvector (dense) iki CTE | Yok — RRF SQL'de elle | Tek veritabanı, tek işlem; Türkçe için `turkish` metin arama yapılandırması kullanılmalı |

Seçim kuralı: zaten Postgres kullanıyorsan ve korpus birkaç milyon parçanın altındaysa yeni bir sistem ekleme; ölçek, çok kiracılılık veya gelişmiş analizör ihtiyacı başladığında arama motoruna geç.

---

## 7. Maliyet ve Gecikme Hesabı

### 7.1 Barındırılan reranker fiyatlandırma modelleri

| Sağlayıcı | Faturalama birimi | Liste fiyatı (Aralık 2026) | Dikkat |
|---|---|---|---|
| Cohere Rerank 3.5 | "Search": 1 sorgu + en fazla 100 doküman | OpenRouter listesinde arama başına 0,002 $ | Sorgu dahil 500 token'ı aşan doküman otomatik bölünür, her parça ayrı doküman sayılır |
| Voyage rerank-3 | Token: (sorgu token × doküman sayısı) + doküman token toplamı | 1M token başına 0,05 $ (rerank-3-lite: 0,02 $); ilk 200M token ücretsiz | Uzun sorgu her dokümanla çarpılır |
| Lokal Qwen3-Reranker-0.6B | GPU saati | Donanım maliyeti | Ücretsiz ama kapasite planlaması ve operasyon yükü sende |

### 7.2 Örnek hesap: bir sorgu için reranker gerçekten kâr eder mi?

Varsayımlar Bölüm 3.5 ile aynı: 150 aday × 400 token, sorgu 30 token, modele 20 parça. Ana LLM input fiyatı **örnek olarak** 1M token başına 1 $ alınmıştır (kendi modelinin fiyatını koy).

| Kalem | Hesap | Sorgu başına |
|---|---|---|
| Voyage rerank-3 | (30 × 150) + (150 × 400) = 64.500 token × 0,05 $ / 1M | ≈ 0,0032 $ |
| Cohere Rerank 3.5 | 150 doküman → 2 search unit × 0,002 $ | ≈ 0,004 $ |
| LLM input tasarrufu | 50 parça yerine 20 parça = 12.000 token × 1 $ / 1M | ≈ 0,012 $ |
| **Net (Voyage ile)** | 0,012 − 0,0032 | **≈ +0,0088 $ kazanç** |

1 milyon sorguda: reranker ≈ 3.200–4.000 $, LLM input tasarrufu ≈ 12.000 $. Üstelik daha az ama daha alakalı bağlam genellikle cevap kalitesini de artırır. Hesap tersine döner mi? LLM çok ucuzsa (ör. 0,10 $ / 1M input) tasarruf 0,0012 $'a düşer ve reranker yalnızca **kalite** için savunulabilir. Kural: reranker'ı maliyet değil önce kalite metriğiyle gerekçelendir, maliyet hesabını ikinci filtre yap.

Aday sayısı kaldıracı: Cohere'de 100 ve 101 aday arasındaki fark faturayı **ikiye katlar**. Aday sayısını faturalama birimine göre seç (100, 200…), 150 gibi ara değerler bedava değildir.

### 7.3 Gecikme bütçesi

| Aşama | Tipik davranış | Kontrol kolu |
|---|---|---|
| BM25 + ANN (paralel) | Genellikle on milisaniyeler; ikisi paralel çalıştığı için toplam ≈ yavaş olanı | ANN parametreleri (ef, nprobe), liste boyu |
| Füzyon | İhmal edilebilir (bellek içi sıralama) | — |
| Cross-encoder | Aday sayısıyla **doğrusal** büyür | Aday sayısı, parça uzunluğu, model boyu, batch |
| Barındırılan API | Ağ + kuyruk; gecikme bölgeye ve sağlayıcıya göre değişir, kendi bölgende p95 ölç | Bölge, zaman aşımı, yedek yol |

Temsili bir saha ölçümü (birincil kaynak değildir; bir blog yazısından, 1M parça, tek A10 GPU, 500 sorgu; yazar "kesin değil, şekil olarak okuyun" uyarısıyla): ilk aşama tek başına nDCG 0,58; bge-reranker-v2-m3 ile top-100 → 0,71 (p50 ≈ 140 ms, p95 ≈ 320 ms); top-25 → 0,69 (p50 ≈ 45 ms, p95 ≈ 110 ms); ColBERT → 0,70 (≈ 35 / 90 ms); LLM rerank top-50 → 0,72 (≈ 700 / 1900 ms). Okuma: **en büyük sıçrama "reranker yok → herhangi bir reranker"** geçişidir; top-100'den top-25'e inmek 2 nDCG puanına karşılık gecikmeyi ~3 kat düşürür; LLM rerank kalitede az farkla kazanır, gecikmede bir büyüklük mertebesi kaybeder.

Üretim kalıbı: reranker çağrısına **sert zaman aşımı** koy (ör. p95 hedefinin altında) ve aşılırsa füzyon sırasıyla devam et. Kalite biraz düşer ama arama kutusu asla donmaz.

---

## 8. Üretimdeki Hata Modları ve Anti-Pattern'ler

| # | Belirti | Kök neden | Çözüm |
|---|---|---|---|
| 1 | "İstanbul" araması "istanbul" belgelerini bulmuyor | Türkçe olmayan küçük harf dönüşümü: genel Unicode kuralında "İ" → "i̇" (i + birleşik nokta), "I" → "i" | Türkçe'ye özel lowercase filtresi (Elasticsearch `turkish` analizörü `turkish_lowercase` içerir); Postgres'te `turkish` yapılandırması |
| 2 | "faturamı", "faturanın" sorguları "fatura" belgesini kaçırıyor | Eklemeli dilde kök bulma yok | Türkçe stemmer veya morfolojik analizör; dense katman bu açığı kısmen kapatır |
| 3 | "ACME'nin" ile "ACME" eşleşmiyor | Kesme işareti token'ın parçası kalıyor | Apostrophe token filtresi / ön işleme |
| 4 | Embedding modeli güncellendi, alaka aniden çöktü | Eski vektörlerle yeni sorgu vektörleri farklı uzayda | Model sürümünü indeks meta verisine yaz; model değişince **tam yeniden indeksleme**, mavi-yeşil indeks geçişi |
| 5 | Reranker doğru parçayı hiç görmüyor | İlk aşama recall'ı düşük; reranker geri getirmez, yalnızca yeniden sıralar | Önce recall@100'ü ölç; aday listesini ve sparse katmanı güçlendir |
| 6 | Uzun parçalarda reranker skorları anlamsız | Parça reranker'ın maksimum uzunluğunda sessizce kesiliyor | Parça boyunu reranker limitine göre ayarla; Cohere'de 500 token üstü otomatik bölünür ve faturaya yansır |
| 7 | "top_k'yı 50'ye çıkaralım, kaçmasın" | Bağlam şişirme: input token maliyeti ve "lost in the middle" etkisi | Recall sorununu geri getirmede çöz, bağlamda değil; reranker ile küçük top_k |
| 8 | RRF'den sonra kalite beklenenden düşük | k'yı ve liste boylarını körlemesine varsayılanda bırakmak; bir liste çok kötüyse onu da eşit ağırlıkla katmak | Liste ağırlıkları veya CC dene; zayıf listeyi ölçüp gerekirse çıkar |
| 9 | Contextual Retrieval faturası beklenenden yüksek | Belge prefix'i önbelleğe alınmıyor; her parça için belge yeniden faturalanıyor | Belgeyi prompt'un **başına** sabit koy, parçayı sona; prefix caching'i doğrula (Rehber #001) |
| 10 | Katmanlar eklendi ama kimse iyileşmeyi kanıtlayamıyor | Eval seti yok | Bölüm 9'daki ablation'ı her değişiklikte çalıştır |

---

## 9. Değerlendirme: Katman Başına Ablation

1. **Altın set:** 50–200 gerçek kullanıcı sorusu; her biri için doğru parça kimlikleri. Kod/kimlik soruları, Türkçe ekli sorular ve parafrazlar dengeli dağılsın.
2. **Metrikler:** recall@100 (ilk aşamanın tavanı), recall@20 ve nDCG@10 (modele gidenin kalitesi), MRR (ilk doğru cevabın sırası), p50/p95 gecikme, sorgu başına maliyet.
3. **Ablation sırası:** BM25 → dense → BM25 + dense (RRF) → + CC (α ayarlı) → + reranker (top-25 / top-100) → + contextual retrieval. Her satır tek bir değişiklik içersin.
4. **Karar kuralı:** Bir katman, nDCG@10'da anlamlı iyileşme getirmiyorsa veya p95 bütçesini aşıyorsa eklenmez.

| Konfigürasyon | recall@100 | nDCG@10 | p95 | $/1K sorgu |
|---|---|---|---|---|
| (kendi ölçümlerini doldur) | | | | |

---

## 10. Üretim Kontrol Listesi

### Ne zaman kullanmalı?

- Sorgularda kodlar, ürün/hata kimlikleri, özel isimler veya nadir teknik terimler doğal dil sorularıyla karışık geliyor — tek başına dense ya da tek başına BM25 birini kaçırıyor.
- Çok dilli (ör. Türkçe soru, İngilizce doküman) veya Türkçe gibi eklemeli bir dilde arama yapılıyor; MIRACL'deki gibi iki yöntemin hataları örtüşmüyor.
- Bilgi tabanı tek bir prompt'a sığmayacak kadar büyük (≈200K token üzeri) ve büyümeye devam ediyor.
- Doğru parça genellikle ilk 50–100 adayda var ama ilk 5'e giremiyor — reranker'ın tam olarak çözdüğü sorun.
- Parçalar bağlamsız okunduğunda anlamını yitiriyor (finansal raporlar, sözleşmeler, uzun teknik dokümanlar) — contextual retrieval adayı.

### Ne zaman kaçınmalı?

- Bilgi tabanı küçük: önce "hepsini bağlama koy + prompt caching" (Rehber #001) seçeneğini dene.
- Sorgular tamamen kimlik/kod araması: BM25 veya trigram tek başına yeterli; dense ve reranker yalnızca gecikme ekler.
- p95 gecikme bütçesi çok dar (<100 ms) ve aday listesini küçültmek de yetmiyor: reranker'ı kaldır, yalnızca RRF ile kal.
- Altın soru seti ve recall@K ölçümü yok: hangi katmanın işe yaradığını bilemezsin; önce değerlendirme altyapısını kur.
- İlk aşama recall@100 düşük: reranker eklemek bunu düzeltmez; önce parçalama, tokenizer/analyzer ve embedding modelini düzelt.

### Yayına alma kontrolleri

- [ ] 50–200 gerçek sorudan oluşan altın set hazır; kod/kimlik, Türkçe ekli ve parafraz soruları dengeli.
- [ ] Bölüm 9'daki ablation tablosu kendi verinle dolduruldu; her katman nDCG@10 kazancı ve p95 maliyetiyle gerekçelendirildi.
- [ ] BM25 tarafında dile uygun analyzer (Türkçe için küçük harf/İ-ı dönüşümü ve kök bulma) seçildi ve test edildi.
- [ ] RRF k değeri (varsayılan 60) ve her alt sorgunun aday sayısı (ör. 50–100) belgelendi; ağırlıklı skor füzyonu kullanılıyorsa skorlar normalize edildi.
- [ ] Reranker'a giden aday sayısı ve maksimum parça uzunluğu gecikme bütçesine göre sınırlandı; reranker zaman aşımında RRF sırasına düşen bir yedek yol var.
- [ ] Embedding ve reranker model sürümleri indeks meta verisinde; model değişince tam yeniden indeksleme planı hazır.
- [ ] Contextual retrieval kullanılıyorsa bağlam üretimi prompt caching ile yapılıyor ve indeksleme maliyeti hesaplandı.
- [ ] Panelde recall@K (örneklem), sıfır sonuçlu sorgular, reranker gecikmesi ve sorgu başına maliyet izleniyor.

---

## Doğrulanmış Kaynaklar

Aşağıdaki sayılar birincil kaynaklarda kontrol edilmiştir: Contextual Retrieval hata oranları (%5,7 → %3,7 → %2,9 → %1,9) ve 1,02 $ / milyon belge token'ı; BEIR ortalama farkları (DPR −%47,7, ColBERT +%2,5, BM25 + cross-encoder +%11); MIRACL ortalamaları (0,393 / 0,415 / 0,578); Qwen3-Reranker MTEB-R ve MMTEB-R skorları ile Qwen3-Embedding-8B'nin 70,58 skoru; Voyage rerank-3 (0,05 $ / 1M token, 200M ücretsiz) ve Cohere "search unit" tanımı. Bölüm 7.3'teki gecikme rakamları temsili bir blog ölçümüdür; kendi donanımında yeniden ölçülmeden kapasite planlamasında kullanılmamalı. Fiyatlar Aralık 2026 itibarıyladır ve değişebilir.

- Anthropic — Introducing Contextual Retrieval: https://www.anthropic.com/research/contextual-retrieval
- Cormack, Clarke, Büttcher (2009) — Reciprocal Rank Fusion outperforms Condorcet and individual rank learning methods, SIGIR: https://dl.acm.org/doi/10.1145/1571941.1572114
- Bruch, Gai, Ingber — An Analysis of Fusion Functions for Hybrid Retrieval (arXiv:2210.11934): https://arxiv.org/abs/2210.11934
- OpenSearch — Introducing reciprocal rank fusion for hybrid search (2.19): https://opensearch.org/blog/introducing-reciprocal-rank-fusion-hybrid-search/
- Elasticsearch — Reciprocal rank fusion: https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion
- Elasticsearch — Language analyzers (turkish): https://www.elastic.co/guide/en/elasticsearch/reference/8.9/analysis-lang-analyzer.html
- Qdrant — Hybrid Queries (prefetch, RRF, DBSF): https://qdrant.tech/documentation/concepts/hybrid-queries/
- Weaviate — Hybrid search: https://docs.weaviate.io/weaviate/search/hybrid
- Cohere — Pricing (Rerank search tanımı): https://cohere.com/pricing
- OpenRouter — Cohere Rerank v3.5 fiyat ve gecikme: https://openrouter.ai/cohere/rerank-v3.5/pricing
- Voyage AI — Pricing (rerankers): https://docs.voyageai.com/docs/pricing
- Rerankers and the Latency Budget (temsili ölçüm, birincil kaynak değil; DEV Community): https://dev.to/gabrielanhaia/rerankers-and-the-latency-budget-when-cross-encoders-are-worth-it-3efc
- Thakur ve ark. (2021) — BEIR, NeurIPS Datasets & Benchmarks (arXiv:2104.08663): https://arxiv.org/abs/2104.08663
- Zhang ve ark. (2022) — Making a MIRACL (arXiv:2210.09984): https://arxiv.org/abs/2210.09984
- Qwen3-Reranker-0.6B model kartı: https://huggingface.co/Qwen/Qwen3-Reranker-0.6B
- Zhang ve ark. (2025) — Qwen3 Embedding (arXiv:2506.05176) ve model deposu: https://github.com/QwenLM/Qwen3-Embedding
- pgvector-python — hibrit arama RRF örneği: https://github.com/pgvector/pgvector-python/tree/master/examples/hybrid_search
