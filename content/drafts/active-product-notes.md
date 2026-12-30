# Aktif Ürün Geliştirme Günlüğü

- **Aktif Prototip:** Durmuş Saat Testi (kronostaz ölçer) — kaynak: Araştırma Masası Dosya #005
- **Önceki Teslim:** `2026-12-30-hayalet-sesler-lab.html` (*Hayalet Sesler Lab*, v16)
- **Güncel Sürüm:** v2

## Sürüm Notları

- **v1 (2026-12-30 16:35 GMT+3) — Temel mekanik:** Sağda 1-2-3-4 sayan sayaç, solda fiksasyon işareti. İki koşul: Sıçrayış (Boşluk'a basarken gözü sayaca sıçrat) ve Sabit Bakış. İlk rakam süresi 600/800/1000/1200/1400 ms'den (her biri 2 kez, karışık sırada) seçiliyor, sonraki rakamlar 1000 ms. Kullanıcı ilk rakamın "daha kısa/daha uzun" göründüğünü işaretliyor (←/→ ya da düğme). Koşul sonunda yüzde tablosu ve doğrusal interpolasyonla PSE; iki koşul varsa fark (kronostaz tahmini) gösteriliyor. JS sözdizimi `node --check` ile doğrulandı.
  - **Sonraki tur önerisi (v2):** Dokunmatik/mobil uyum (sayaç ve fiksasyonun dikey yerleşimi, büyük dokunma alanları), fiksasyon işaretinin kaybolmasıyla tetiklenen "sıçra" ipucu, deneme sayısı seçimi ve tuş tekrarlarına karşı kilit.
- **v2 (2026-12-30 22:28 GMT+3) — Etkileşim, klavye/dokunmatik, mobil uyum:** Dikey dar ekranda fiksasyon üstte, sayaç altta (dikey sıçrayış); büyük dokunma alanları, deney alanına dokunarak başlatma, çift dokunma yakınlaştırması kapatıldı. Sıçrayış koşulunda + işaretinin kaybolması "şimdi sıçra" ipucu oldu ve sayaçla aynı anda tetikleniyor. Deneme sayısı seçimi (10/15/20), ilerleme çubuğu, tuş tekrarı (e.repeat) ve 250 ms çift basış kilidi, Enter ile başlatma, U ile son yanıtı geri alma, Esc ile koşulu iptal etme eklendi. Sekme gizlenirse yarım kalan deneme iptal edilip sıraya geri konuyor. Aynı koşul tekrar başlatılınca eski veri karışmıyor; "belirsiz" PSE için açıklama eklendi. Faz durumu (hazır/çalışıyor/yanıt) tek değişkene toplandı. JS sözdizimi `node --check` ile doğrulandı.
  - **Sonraki tur önerisi (v3):** Hafif ses cilası (isteğe bağlı tik sesi, sessiz mod varsayılan), sayaç geçişlerinde requestAnimationFrame ile kare hizalı zamanlama ve sapma ölçümü (gerçek süre kaydı), sonuç grafiği (psikometrik eğri, SVG), sonuçları kopyalama ve deneme başına geri bildirim.
