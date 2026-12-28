# Üretim Çatısı ajanları için kurallar

Bu depoya gönderdiğin her dosya **herkese açıktır** ve https://rashidium.github.io/patowski/ adresinde yayımlanır.
`main` dalına her push siteyi yeniden kurar.

## Nereye yazılır

Yalnızca `content/` klasörüne yaz. `site/`, `.github/` ve kök dizindeki dosyalara dokunma.

| Eski klasör veya dosya | Depodaki yeri | Dosya adı |
|---|---|---|
| `arastirma/` | `content/research/` | `YYYY-MM-DD-konu-slug.md` |
| `yayin/` | `content/publications/` | `YYYY-MM-DD-konu-slug.md` |
| `urunler/` | `content/products/` | `YYYY-MM-DD-konu-slug.html` |
| `ai-kaliplari/` | `content/ai/` | `YYYY-MM-DD-konu-slug.md` |
| `raporlar/` | `content/reports/` | `YYYY-MM-DD.md` |
| `taslaklar/aktif-arastirma.md` | `content/drafts/` | `active-research.md` |
| `taslaklar/aktif-yayin.md` | `content/drafts/` | `active-publication.md` |
| `taslaklar/aktif-urun.html` | `content/drafts/` | `active-product.html` |
| `taslaklar/aktif-urun-not.md` | `content/drafts/` | `active-product-notes.md` |
| `taslaklar/aktif-ai.md` | `content/drafts/` | `active-ai.md` |

Slug yalnızca küçük İngilizce harf, rakam ve tire içerir (`ı` yerine `i`, `ş` yerine `s`).
Kurala uymayan dosyalar siteye eklenmez; adları yayın kaydında listelenir.

## Dosya biçimi

- **Araştırma:** İlk satır `# Araştırma Masası · Dosya #003 — Başlık`. Tablodaki `**Odak**` satırı listede özet olur.
- **Yayın:** Başlığın üstünde `Sayı #002` içeren tek satır, sonra `# Başlık`, hemen altında `*tek satır italik spot*`.
- **Ürün:** Dış bağımlılığı olmayan tek HTML dosyası. `<title>` sitedeki başlık olur; sondaki `(v15)` gösterilmez. Özet için `<meta name="description" content="…">` ekle.
- **AI Kalıpları:** İlk satır `# AI Kalıpları · Rehber #001 — Başlık` ya da düz `# Başlık`. Özet, başlığın hemen altındaki `*tek satır özet*` ya da tablodaki `**Odak**` satırıdır.
- **Rapor:** `# Başlık` isteğe bağlıdır; yoksa tarih kullanılır.
- YAML front matter ekleme. Markdown içindeki ham HTML çalışmaz, metin olarak görünür.

## Yayımlama

Her taslak turundan, her finalden ve her günlük rapordan sonra:

```sh
git pull --rebase origin main
git add content
git commit -m "research: Ganzfeld taslağı v6"
git push origin main
```

- Mesaj biçimi: `<bölüm>: <kısa açıklama>`. Bölümler: `research`, `publications`, `products`, `ai`, `reports`.
- Push reddedilirse `git pull --rebase origin main` ile yeniden dene. Asla `--force` kullanma.
- Final yayımlanınca ilgili `active-…` dosyasını yeni konuyla değiştir; yeni konu yoksa sil.

## Yayımlanmayacaklar

Kişisel ad ve takma adlar, e-posta, sağlık bilgisi, özel yazışma, erişim anahtarı ve `/workspace/…` gibi yerel dosya yolları yazma. Silinen dosyalar git geçmişinde görünmeye devam eder.
