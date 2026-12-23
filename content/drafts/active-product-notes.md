# Aktif Ürün Geliştirme Günlüğü

- **Aktif Prototip:** **Ganzfeld Stüdyo — Homojen Duyusal Alan & Zaman Sıkışması Ölçer** (`aktif-urun.html`)
- **Kaynak Araştırma:** Dosya #003 — Ganzfeld Etkisi (`aktif-arastirma.md`)
- **Önceki Teslim:** `2026-12-23-aynadaki-yabanci.html` (*Aynadaki Yabancı — Algı & Yüz Solma Laboratuvarı*, v15).

## Sürüm Notları

### v1 — 2026-12-23 16:31 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Temel Mekanik):**
  - Sıfır dış bağımlılıklı, tek-dosyalık **Ganzfeld Stüdyo** prototipi oluşturuldu.
  - **0 Hz Sabit Difüzör Alanı:** Epilepsi güvenliği için tamamen titreşimsiz 5 sabit ton (*Yumuşak Yeşil*, *Sıcak Beyaz*, *Şeftali*, *Yumuşak Kırmızı*, *Sonic Mod*). Oturum başlayınca 2,5 sn sonra tüm metin solup kaybolarak sıfır-HUD tam ekran alanına geçer.
  - **Web Audio API Canlı Gürültü Motoru:** Harici ses dosyası olmadan *Kahverengi*, *Pembe*, *Beyaz Gürültü* ve *Sessizlik* seçenekleri, canlı önizleme, yumuşak fade-in/fade-out ve oturum sonu nazik harmonik bitiş çanı eklendi.
  - **Göz Kapalı Olay İşaretleme & Zaman Sıkışması Ölçümü:** Görsel geri bildirimsiz `Space` / dokunma kaydı (kısa basış = *imge/sis*, ≥350 ms basılı tutma = *sönümleme*). Oturum sonunda önce kör zaman tahmini ("Sence kaç dakika geçti?"), ardından gerçek süreyle sapma yüzdesi, yatay olay zaman çizelgesi ve sıfır-suçluluklu bilimsel kalibrasyon özeti (Pistolas & Wagemans, 2025; Kübel et al., 2021) gösterilir.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı.
- **Bir Sonraki Tur Önerisi (v2 — Etkileşim, Klavye/Dokunmatik & Mobil Uyum):**
  - Zaman tahmini kaydırıcısındaki **çıpalama yanlılığını (anchoring bias)** önlemek için ilk dokunuşa kadar gizli/nötr başlangıç değeri tasarımı.
  - Mobil uzun-basma kalkanı (`contextmenu` engelleme, `-webkit-touch-callout: none`), çoklu parmak/avuç içi koruması (`pointerId` `Set`), odak kaybı (`blur`/`visibilitychange`) güvenliği, iki aşamalı `Esc` çıkışı (iOS/Safari CSS tam ekran fallback), `Screen Wake Lock` ve iOS Safari `AudioContext.state === "interrupted"` kurtarması.

### v2 — 2026-12-23 22:33 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Etkileşim, Klavye/Dokunmatik & Mobil Uyum):**
  - **Çıpasız & Sabit Ölçekli Zaman Tahmini (Anti-Anchoring):** Oturum sonu *"Sence kaç dakika geçti?"* kaydırıcısındaki %80'lik başlangıç çıpası kaldırıldı; tutamaç ilk dokunuşa kadar gizlenir (`.unanchored`) ve tüm oturum sürelerinde sabit `0.2–20.0 dk` ölçeği kullanılarak *range-midpoint* sızıntısı önlenir. İlk dokunuş sonrası `±0.1 / ±0.5 dk` mobil ince ayar düğmeleri açılır.
  - **Mobil Uzun-Basma Kalkanı & Çoklu Parmak/Avuç İçi Koruması:** `contextmenu`, `selectstart`, `dragstart` engellemesi, `-webkit-touch-callout: none` ve `pointerId` `Set` + `Enter`/`Space` birleşik girdi takibi (`0 → 1` başlat, `1 → 0` bitir) + `setPointerCapture` eklendi.
  - **İki Aşamalı Güvenli Çıkış & Mobil Erişim:** `Esc` (veya tarayıcı tam ekrandan çıkışı) ilk basışta 3,2 sn'lik onay hapı açar, ikinci `Esc` / dokunuşta oturumu bitirir. Mobil için sağ üst güvenli alanda düşük opaklıklı (`0.14`) iki dokunuşlu *Bitir* düğmesi eklendi (olay kaydını kirletmez).
  - **Odak Kaybı, Wake Lock & iOS Safari Ses Kurtarma:** `blur` / `visibilitychange` anında asılı basışlar temizlenir; `Screen Wake Lock` asenkron token korumasıyla yönetilir; iOS Safari `AudioContext.state === "interrupted"` durumu otomatik uyandırılır.
  - **`< 30 sn` Erken Çıkış Kalkanı & Mobil/A11y Düzeni:** 30 saniye altı erken çıkışlar zaman sıkışması yüzdesinden izole edildi; `viewport-fit=cover`, `env(safe-area-inset-*)`, `100dvh`, `aria-pressed`, `focus-visible` ve `≤520px` 2 sütunlu mobil düzen eklendi.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı.
- **Bir Sonraki Tur Önerisi (v3 — Görsel/Ses Cilası, Hata Kontrolü & Deney Geri Bildirimi):**
  - Web Audio ses motorunda kulaklık güvenlik sınırı (*soft limiter / DynamicsCompressorNode*) ve seçilen renge göre nazik oturum-sonu geçiş animasyonu.
  - Özet ekranında olay zaman çizelgesi etkileşimli inceleme (dokunulan/üzerine gelinen olayın tam saniyesi ve süresi), oturum verisini panoya tek tıkla kopyalama (kısa bilimsel deney kartı) ve önceki turla karşılaştırma (`localStorage` yerel geçmiş).
