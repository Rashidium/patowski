# Aktif Ürün Geliştirme Günlüğü

- **Aktif Prototip:** *Hayalet Sesler Lab* (`v2`) — İşitsel Pareidolia ve *Phantom Words* Etkileşimli Algı Deneyi
- **Önceki Teslim:** `2026-12-26-ganzfeld-studyo.html` (*Ganzfeld Stüdyo*, v12)

## Sürüm Notları

- **v1 — 2026-12-26 16:35 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** Dosya #004 (*İşitsel Pareidolia ve Hayalet Kelimeler*) üzerine dış bağımlılıksız, tek-dosyalık temel mekanik prototipi oluşturuldu:
    - **Mod A — Gürültüden Hayalete (Spektral & Zarf Eşiği):** Web Audio API ile gerçek zamanlı Beyaz (0 dB/okt), Pembe (−3 dB/okt) ve Kahverengi (−6 dB/okt) gürültü üretimi; Düz kontrol (%1 taban) / ~5 Hz konuşma zarfı / ~2 Hz ritim nabzı genlik modülasyonu, 300–3400 Hz konuşma bandı fısıltı filtresi ve −18…−9 dB konfor seviyesi ayarı.
    - **Mod B — Phantom Words (Stereo Hece Döngüsü):** Türkçe fonotaktik 2 heceli havuz (`ner-de`, `ka-la`, `sa-ba`, `ka-ra`, `ge-ce`, `no-where`) için 3-formantlı (F1–F3) Web Audio sentez motoru, ayarlanabilir stereo zaman kayması (%0–%80 offset), döngü hızı ve kulaklıklar için yazılımsal *crossfeed* seçeneği.
    - **Anlık Algı Kayıtçısı & Yerel Günlük:** Canlı osiloskop, **Anlık Kesinti** durdurma mekaniği, `SOL / ORTA / SAĞ` yön + `Kelime / Melodi` hızlı etiketleme, `olay/dk` ve ilk algı süresi hesabı; 0 olaylı kontrol turlarını da koruyan `localStorage` oturum günlüğü.
  - **Doğrulama:** `<script>` bloğu `node --check` ile sözdizimi doğrulamasından hatasız geçti.
  - **Bir Sonraki Tur Önerisi (v2):** Klavye kısayolları (`Space` başlat/durdur, `1/2/3` Sol/Orta/Sağ anlık işaretleme), dokunmatik/mobil düzen optimizasyonu, kulaklık/hoparlör yönlendirme testi ve isteğe bağlı mikrofonla 1 saniyelik kendi 2-heceli kaydını döngüye alma desteği.

- **v2 — 2026-12-26 22:32 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** Prototip **v2 (etkileşim, klavye/dokunmatik desteği ve mobil uyum)** seviyesine taşındı:
    - **Klavye Kısayolları & Gözü Kapalı Kayıt:** `Space` (Başlat / Anlık Kesinti), `1/2/3` (Sol/Orta/Sağ anlık işaretleme + görsel flash), `K/M` (Kelime/Melodi geçişi), `A/B` (Mod A/B geçişi), `↑/↓` (±1 dB konfor seviyesi) ve `R` (sıfırla). Metin kutusu odaklıyken kısayollar otomatik devre dışı kalır (`Esc` ile çıkılır).
    - **Dokunmatik & Mobil Ergonomi:** `touch-action: manipulation`, büyük dokunma hedefleri, yüksek-DPI (`devicePixelRatio`) duyarlı osiloskop, hafif dokunsal geri bildirim (`navigator.vibrate`) ve `760px` altında yapışkan **Mobil Hızlı Kontrol Çubuğu** (Başlat/Durdur + Sol/Orta/Sağ).
    - **Çıkış Profili & L→R Stereo Kalibrasyon Testi:** Kulaklık / İki Hoparlör profil seçici (crossfeed önerisini otomatik ayarlar) ve görsel `L / R` ışıklı 440 Hz → 554 Hz stereo yön testi.
    - **İsteğe Bağlı 1 Saniyelik Doğal Ses Döngüsü (Mod B):** Tarayıcı belleğinde çalışan `0.9 sn` mikrofon kaydı, otomatik sessizlik kırpma + normalizasyon + kenar yumuşatma ile kullanıcının kendi 2-heceli sesini stereo offset'li *Phantom Words* döngüsüne alma (izin yoksa sentetik havuz sorunsuz devam eder).
    - **Sonradan Not Ekleme & Hata Düzeltme:** Olay satırlarına sonradan kelime notu ekleme (`✎`) ve hatalı basımı silme (`×`) eklendi; tüm metinler güvenli `textContent` ile işlenir.
  - **Doğrulama:** `<script>` bloğu `node --check` ile sözdizimi doğrulamasından hatasız geçti; gizlilik denetiminde kişisel bilgi veya yerel yol bulunmadı.
  - **Bir Sonraki Tur Önerisi (v3):** Görsel/ses cilası (stereo L/R faz göstergesi, canlı olaylar arası aralık / IEI kümeleme özeti, ilk yarı → ikinci yarı adaptasyon eğimi geri bildirimi), ses düğümlerinde yumuşak geçiş (click-free ramp) ve oturum sonu 60 saniyelik deney özeti kartı.
