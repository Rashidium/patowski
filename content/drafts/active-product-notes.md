# Aktif Ürün Geliştirme Günlüğü

- **Aktif Prototip:** *Hayalet Sesler Lab* (`v1`) — İşitsel Pareidolia ve *Phantom Words* Etkileşimli Algı Deneyi
- **Önceki Teslim:** `2026-12-26-ganzfeld-studyo.html` (*Ganzfeld Stüdyo*, v12)

## Sürüm Notları

- **v1 — 2026-12-26 16:35 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** Dosya #004 (*İşitsel Pareidolia ve Hayalet Kelimeler*) üzerine dış bağımlılıksız, tek-dosyalık temel mekanik prototipi oluşturuldu:
    - **Mod A — Gürültüden Hayalete (Spektral & Zarf Eşiği):** Web Audio API ile gerçek zamanlı Beyaz (0 dB/okt), Pembe (−3 dB/okt) ve Kahverengi (−6 dB/okt) gürültü üretimi; Düz kontrol (%1 taban) / ~5 Hz konuşma zarfı / ~2 Hz ritim nabzı genlik modülasyonu, 300–3400 Hz konuşma bandı fısıltı filtresi ve −18…−9 dB konfor seviyesi ayarı.
    - **Mod B — Phantom Words (Stereo Hece Döngüsü):** Türkçe fonotaktik 2 heceli havuz (`ner-de`, `ka-la`, `sa-ba`, `ka-ra`, `ge-ce`, `no-where`) için 3-formantlı (F1–F3) Web Audio sentez motoru, ayarlanabilir stereo zaman kayması (%0–%80 offset), döngü hızı ve kulaklıklar için yazılımsal *crossfeed* seçeneği.
    - **Anlık Algı Kayıtçısı & Yerel Günlük:** Canlı osiloskop, **Anlık Kesinti** durdurma mekaniği, `SOL / ORTA / SAĞ` yön + `Kelime / Melodi` hızlı etiketleme, `olay/dk` ve ilk algı süresi hesabı; 0 olaylı kontrol turlarını da koruyan `localStorage` oturum günlüğü.
  - **Doğrulama:** `<script>` bloğu `node --check` ile sözdizimi doğrulamasından hatasız geçti.
  - **Bir Sonraki Tur Önerisi (v2):** Klavye kısayolları (`Space` başlat/durdur, `1/2/3` Sol/Orta/Sağ anlık işaretleme), dokunmatik/mobil düzen optimizasyonu, kulaklık/hoparlör yönlendirme testi ve isteğe bağlı mikrofonla 1 saniyelik kendi 2-heceli kaydını döngüye alma desteği.
