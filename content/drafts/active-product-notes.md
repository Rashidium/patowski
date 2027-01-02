# Aktif Ürün Geliştirme Günlüğü

- **Aktif Prototip:** Fırça Metronomu (Lastik El İllüzyonu · Araştırma Dosyası #006)
- **Önceki Teslim:** `2027-01-02-durmus-saat-testi.html` (*Durmuş Saat Testi*, v12)
- **Güncel Sürüm:** v1

## Sürüm Notları

### v1 — 2027-01-02 16:36 (Europe/Istanbul)
- **Yapılan:** Temel mekanik kuruldu. Partnerli eldiven sürümü için iki tonlu ritim aracı: pes ton = gerçek el, tiz ton = sahte el; her 2 saniyede bir çift vuruş. Senkron turda tonlar aynı anda, asenkron turda ~1 sn kaymış (araştırma dosyası 2-C/2-J). Yazı-tura ile tur sırası, önceden kilitlenen "his var" eşiği (1–4), tur süresi (60/90/120 sn), her turdan sonra iki cümlelik 0–10 puan, puana bakmadan "turu sil" kutusu, sonuçta senkron − asenkron fark ve önceden seçilen kurala göre karar. Görsel: iki renkli yanıp sönen ped + geri sayım. Web Audio yoksa yalnızca görsel ipucuyla çalışır. JS sözdizimi `node --check` ile doğrulandı.
- **Sonraki tur önerisi (v2):** Klavye kısayolları (Boşluk = başlat/durdur, ok tuşları = puan), dokunmatik için büyük hedefler ve dikey telefon düzeni; ekran kilidini önlemek için Wake Lock (destek varsa); gecikme seçeneği (300 / 600 / 1000 ms) ve "tık kalibrasyonu" fikri.
