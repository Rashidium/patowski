# Aktif Ürün Geliştirme Günlüğü

- **Aktif Prototip:** Durmuş Saat Testi (kronostaz ölçer) — kaynak: Araştırma Masası Dosya #005
- **Önceki Teslim:** `2026-12-30-hayalet-sesler-lab.html` (*Hayalet Sesler Lab*, v16)
- **Güncel Sürüm:** v1

## Sürüm Notları

- **v1 (2026-12-30 16:35 GMT+3) — Temel mekanik:** Sağda 1-2-3-4 sayan sayaç, solda fiksasyon işareti. İki koşul: Sıçrayış (Boşluk'a basarken gözü sayaca sıçrat) ve Sabit Bakış. İlk rakam süresi 600/800/1000/1200/1400 ms'den (her biri 2 kez, karışık sırada) seçiliyor, sonraki rakamlar 1000 ms. Kullanıcı ilk rakamın "daha kısa/daha uzun" göründüğünü işaretliyor (←/→ ya da düğme). Koşul sonunda yüzde tablosu ve doğrusal interpolasyonla PSE; iki koşul varsa fark (kronostaz tahmini) gösteriliyor. JS sözdizimi `node --check` ile doğrulandı.
  - **Sonraki tur önerisi (v2):** Dokunmatik/mobil uyum (sayaç ve fiksasyonun dikey yerleşimi, büyük dokunma alanları), fiksasyon işaretinin kaybolmasıyla tetiklenen "sıçra" ipucu, deneme sayısı seçimi ve tuş tekrarlarına karşı kilit.
