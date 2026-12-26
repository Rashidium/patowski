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
### v3 — 2026-12-24 04:36 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Görsel/Ses Cilası, Hata Kontrolü & Deney Geri Bildirimi):**
  - **Kısa Başlık & Meta Açıklama:** `<title>` etiketi `Ganzfeld Stüdyo (v3)` olarak sadeleştirildi ve ayrıntılı `<meta name="description">` etiketi eklendi.
  - **Kulaklık Güvenliği & Dikişsiz Gürültü Döngüsü (Web Audio Cilası):** Tüm ses çıkışı (canlı gürültü ve oturum sonu çanı) master `DynamicsCompressorNode` tepe sınırlayıcısından (*soft limiter*) geçirildi. 4 saniyelik gürültü tamponuna 80 ms eşit-güçlü (*equal-power*) dikişsiz döngü geçişi eklenerek her 4 saniyede bir oluşabilen gizli 0,25 Hz tıklama/metronom artefaktı ortadan kaldırıldı. Web Audio API erişilemediğinde veya engellendiğinde satır içi yumuşak uyarı gösterilir.
  - **Nazik Oturum-Sonu Geçişi:** Parlak/renkli Ganzfeld alanından koyu arayüze ani kontrast sıçramasını yumuşatmak için 880 ms'lik `opacity` solma geçişi (`prefers-reduced-motion` uyumlu) ve geçiş sırasında çift tıklama/basış kilidi (`state.transitioning`) eklendi.
  - **Etkileşimli Olay Zaman Çizelgesi & Deney Kartı:** Zaman çizelgesindeki her işaret odaklanabilir/tıklanabilir düğmeye dönüştürüldü; seçilen olayın sıra numarası, türü, tam saniyesi, oturum yüzdesi ve süresi alttaki inceleme çubuğunda gösterilir. İlk olay gecikmesi bilimsel kalibrasyon notuna eklendi; tek tıkla panoya kopyalanabilen düz metin *Deney Kartı* (clipboard + fallback) eklendi.
  - **Yerel Oturum Geçmişi & Önceki Turla Karşılaştırma:** `localStorage` (`try/catch` korumalı, son 10 oturum) üzerinden bir önceki turla zaman sapması ve olay sayısı farkı karşılaştırılır; kurulum ekranında kayıtlı oturum rozeti ve özet ekranında *Geçmişi Temizle* seçeneği sunulur.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; yerel dosya yolu ve kişisel veri sızıntısı kontrol edildi.
- **Bir Sonraki Tur Önerisi (v4 — İnce İyileştirme & Bilimsel Zenginleştirme):**
  - Özet ekranında olay zaman çizelgesi için klavye sol/sağ ok tuşlarıyla olaylar arası hızlı gezinme ve 1–5 arası isteğe bağlı kısa *öznel derinlik / berraklık* derecelendirmesi (yerel geçmişe kaydedilen).
  - Kurulum ekranında ses önizleme sırasında gerçek zamanlı yumuşak ses düzeyi/durum göstergesi ve tüm ayarların (renk, ses türü, ses düzeyi, süre) `localStorage` içinde hatırlanması.

### v4 — 2026-12-24 10:32 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (İnce İyileştirme, Kenar Durumlar & Bilimsel Zenginleştirme):**
  - **Klavyeyle Gezilebilir Olay Zaman Çizelgesi:** Özet ekranındaki zaman çizelgesine `←` / `→` (ve `Home` / `End`) klavye kısayolları ile kompakt `‹` / `›` gezinme düğmeleri eklendi; her oturum sonunda seçili olay indeksi temiz sıfırlanır.
  - **Sıra-Etkisi Korumalı 1–5 Öznel Derinlik / Berraklık Puanı:** İsteğe bağlı 1–5 derinlik derecelendirmesi, kör zaman tahminini kirletmemek için özellikle özet ekranına yerleştirildi; seçildiğinde yerel geçmişe ve tek tıkla kopyalanan düz metin *Deney Kartı*'na anlık işlenir (tekrar tıklanınca kaldırılabilir).
  - **Canlı Ses Önizleme Durum Çubuğu & Tercih Kalıcılığı:** Kurulum ekranına titreşimsiz yumuşak ses düzeyi/durum göstergesi eklendi; ışık rengi, gürültü türü, ses düzeyi ve oturum süresi `localStorage` (`ganzfeld_studio_prefs_v1`, `try/catch` + DOM doğrulama korumalı) içinde hatırlanır.
  - **Bilimsel Kalibrasyon Zenginleştirmesi:** Özet ekranındaki kalibrasyon kartına açılır/kapanır *"Neden 'yoksulun psychedelic'i' değil? (Nörobilim Notu)"* bölümü eklendi (Schmidt et al., 2020 fMRI talamo-kortikal + DMN bulgusu; Friston, 2005 & Clark, 2013 öngörücü işleme / duyusal kesinlik ağırlığı).
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v4)</title>`, `<meta name="description">` ve gizlilik/yol temizliği doğrulandı.
- **Bir Sonraki Tur Önerisi (v5 — İsteğe Bağlı Deney Export & Kalibrasyon İnceliği):**
  - Yerel geçmişte kayıtlı son oturumlar için tek tıkla anonim JSON/CSV dışa aktarma (kendi algı günlüğünü tutmak isteyenler için) ve kısa görsel/işitsel adaptasyon rehberi (A4 kağıt difüzör mesafe/parlaklık ipucu).

### v5 — 2026-12-24 16:33 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Adaptasyon Rehberi, Anonim Günlük Dışa Aktarma & Kenar Durum Düzeltmeleri):**
  - **Adaptasyon & Difüzör Kalibrasyon Rehberi:** Kurulum ekranına açılır/kapanır kısa rehber eklendi (A4 kağıt difüzör 3–5 cm / ekran 12–18 cm mesafe, %55–75 parlaklık, Night Shift / True Tone kapatma ipucu, gevşek bakış ve yormayan kulaklık düzeyi).
  - **Anonim Yerel Günlük Dışa Aktarma (CSV & JSON):** Özet ekranındaki yerel oturum günlüğüne tek tıkla **CSV İndir** (UTF-8 BOM + RFC 4180 kaçışlı) ve **JSON İndir** düğmeleri eklendi; ilk olay gecikmesi (`firstEventSec`) de oturum kaydına dahil edildi. Kişisel veri içermez.
  - **Kenar Durum & Güvenlik Düzeltmeleri:**
    - Yerel günlük kartı artık ilk oturumda da görünür (karşılaştırma kutusu yalnızca 2+ oturumda gösterilir), böylece 1. oturumdan itibaren CSV/JSON dışa aktarma kullanılabilir.
    - `Geçmişi Temizle` tıklandığında bellekteki `currentEntry` ve `currentPrevHistory` de sıfırlanır; geçmiş silindikten sonra derinlik puanı değiştirilse bile eski kayıtlar geri yazılmaz.
    - `renderHistory` içinde `localStorage` verileri `innerHTML` yerine güvenli DOM metin düğümleriyle (`textContent`) işlenir.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v5)</title>`, `<meta name="description">` ve gizlilik/yol temizliği doğrulandı.
- **Bir Sonraki Tur Önerisi (v6 — İnce İyileştirme):**
  - Özet ekranındaki olay zaman çizelgesinde ilk olay gecikmesi ile en uzun sönümleme süresini tek bakışta özetleyen kompakt bir mikro-metrik satırı ve ses önizleme sırasında 0–100% kaydırıcısına ek olarak yumuşak dB / konfor etiketi (*Çok Kısık / İdeal / Yüksek*).

### v6 — 2026-12-24 22:32 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Olay Mikro-Metrikleri, dB Konfor Etiketi & Ses Önizleme Kenar Durumu):**
  - **Zaman Çizelgesi Mikro-Metrik Satırı:** Özet ekranındaki etkileşimli olay çizelgesinin hemen altına tek bakışta **İlk Olay Gecikmesi**, **En Uzun Sönümleme** ve **Olay Yoğunluğu (olay/dk)** değerlerini gösteren 3 kutuluk kompakt metrik şeridi eklendi. En uzun sönümleme süresi (`longest_fade_sec`) yerel geçmişe, anonim CSV/JSON dışa aktarımına ve düz metin *Deney Kartı*'na da işlendi.
  - **Göreli dB & Kulaklık Konfor Etiketi:** Kurulum ekranındaki ses düzeyi kaydırıcısına ve önizleme durum çubuğuna gerçek kazançtan hesaplanan göreli dBFS ve konfor etiketi (*Sessiz / Çok Kısık / İdeal / Orta-Yüksek / Yüksek*) eklendi; %80 üzeri düzeylerde sıcak uyarı tonu gösterilir.
  - **Kenar Durum Düzeltmesi (Ses %0 Önizleme Kurtarması):** Ses düzeyi %0 iken önizleme açılıp ardından kaydırıcı yukarı çekildiğinde gürültü akışının sessiz kalması düzeltildi; kaydırıcı %0'dan yukarı çıkınca akış otomatik başlar, %0'a inince temizce durur.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v6)</title>`, `<meta name="description">` ve gizlilik/yol temizliği kontrol edildi.
- **Bir Sonraki Tur Önerisi (v7 — İnce İyileştirme):**
  - Özet ekranındaki yerel oturum geçmişi 3+ oturuma ulaştığında renk/ses moduna göre ortalama zaman sapması özetleyen küçük bir kişisel karşılaştırma satırı ve klavye kısayolları için tek tuşluk kompakt yardım ipucu.

### v7 — 2026-12-25 04:35 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Mod Bazlı Kişisel Karşılaştırma & Tek Tuşluk Kısayol Yardımı):**
  - **3+ Oturum Mod Bazlı Ortalama Zaman Sapması Şeridi:** Yerel geçmişte en az 3 geçerli (≥30 sn) oturum biriktiğinde, özet ekranındaki günlük kartında **Işık** tonu ve **Ses** alanına göre ortalama zaman sapması ve oturum sayısı güvenli DOM düğümleriyle (`textContent`) özetlenir; tek mod denenmişse kişisel A/B karşılaştırması için nazik bir ipucu gösterilir.
  - **Tek Tuşluk Kompakt Klavye Kısayolları Yardımı (`?`):** Kurulum ve özet başlıklarına düşük profilli `? Kısayollar` düğmesi ve klavyeden `?` tuşuyla açılıp `?` / `Esc` / dış tıklamayla kapanan erişilebilir yardım diyaloğu (`role="dialog"`, odak geri dönüşlü) eklendi.
  - **Kenar Durum Korumaları:** Aktif Ganzfeld oturumu sırasında `?` kısayolu tamamen devre dışıdır ve oturum başladığında açıksa diyalog otomatik kapanır (0-HUD alanı bozulmaz); `Geçmişi Temizle` tıklandığında mod özet şeridi de sıfırlanır ve eski `localStorage` kayıtlarında eksik `noise` alanı güvenli biçimde işlenir.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v7)</title>`, güncellenmiş `<meta name="description">` ve gizlilik/yol temizliği doğrulandı.
- **Bir Sonraki Tur Önerisi (v8 — İnce İyileştirme):**
  - Özet ekranındaki yerel oturum geçmişinde 5'ten fazla kayıt varsa "Tümünü Göster / Daralt" açılır düğmesi ve son 2 oturum arasında olay yoğunluğu (olay/dk) farkını da karşılaştırma kutusuna ekleyen ince cila.

### v8 — 2026-12-25 10:30 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Açılır Oturum Geçmişi & Olay Yoğunluğu Farkı Karşılaştırması):**
  - **5+ Kayıtta "Tümünü Göster / Daralt" Açılır Düğmesi:** Yerel oturum günlüğü 5'ten fazla kayıt biriktirdiğinde liste varsayılan olarak son 5 oturumu gösterir; hemen altında erişilebilir (`aria-expanded`, `aria-controls`) *"Tümünü Göster (N oturum)" / "İlk 5 Kayda Daralt"* düğmesi açılır. Liste genişletme/daraltma ayrı bir `renderHistoryList` yardımcısıyla çalıştığı için `localStorage` üzerine gereksiz tekrar yazım yapılmaz; yeni oturum tamamlandığında veya geçmiş temizlendiğinde durum güvenli biçimde sıfırlanır.
  - **Son 2 Oturum Arasında Olay Yoğunluğu (olay/dk) Farkı:** Karşılaştırma kutusu artık zaman sıkışması ve toplam olay sayısı farkına ek olarak iki oturum arasındaki **olay yoğunluğu (olay/dk)** değişimini de (ör. `+0,4 / dk (1,2 → 1,6 / dk)` veya eşitlik durumu) güvenli DOM düğümleriyle gösterir; farklı uzunluktaki oturumların (ör. 3 dk vs. 10 dk) daha adil kıyaslanmasını sağlar.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v8)</title>`, güncellenmiş `<meta name="description">`, tüm sürüm etiketleri (rozetler, Deney Kartı, JSON dışa aktarım) ve gizlilik/yol temizliği kontrol edildi.
- **Bir Sonraki Tur Önerisi (v9 — İnce İyileştirme):**
  - Zaman çizelgesindeki olay noktaları arasında gezinirken seçili olayın oturumun hangi yüzdelik diliminde (ör. `%34`) ve bir önceki olaydan kaç saniye sonra gerçekleştiğini gösteren ince zaman aralığı (*inter-event interval*) bilgisi.

### v9 — 2026-12-25 16:30 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Zaman Çizelgesi IEI İnceleyici & 4. Mikro-Metrik):**
  - **Olaylar Arası Aralık (*Inter-Event Interval*, IEI) & Oturum Yarı Dilimi:** Etkileşimli zaman çizelgesinde seçili olay incelenirken (tıklama veya `←` / `→` / `Home` / `End`), olayın oturum yüzdelik dilimine ek olarak **İlk yarı / İkinci yarı** konumu ve bir önceki olaydan (ilk olayda oturum başlangıcından) bu yana geçen süre (`+XX,X sn` veya `+X dk XX sn`) gösterilir.
  - **Ortalama Olay Aralığı (Ort. IEI) Mikro-Metriği:** Zaman çizelgesi altındaki metrik şeridi 4 kutuya (mobilde 2×2 ızgara) genişletilerek 2+ olaylı oturumlarda **Ort. Olay Aralığı** hesaplanır; `meanIeiSec` alanı yerel oturum geçmişine, anonim CSV/JSON dışa aktarımına (`mean_iei_sec`) ve düz metin *Deney Kartı*'na eklendi (eski `localStorage` kayıtlarıyla geriye dönük uyumlu).
  - **Erişilebilirlik & Güvenli DOM Cilası:** `inspectEvent` çıktısı `innerHTML` yerine güvenli DOM düğümleriyle (`textContent`) oluşturuldu; seçili çizelge işaretine `aria-current="true"` eklendi.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v9)</title>`, güncellenmiş `<meta name="description">`, tüm sürüm etiketleri ve gizlilik/yol temizliği doğrulandı.
- **Bir Sonraki Tur Önerisi (v10 — İnce İyileştirme):**
  - Özet ekranındaki zaman çizelgesinde **İlk yarı vs. İkinci yarı** olay dağılımını (ör. `2 → 5`) tek satırda gösteren kompakt bir adaptasyon eğimi göstergesi ve yerel geçmişte oturumları ışık veya ses moduna göre filtreleme seçeneği.

### v10 — 2026-12-25 22:32 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Adaptasyon Eğimi Göstergesi & Mod Filtreli Yerel Günlük):**
  - **İlk Yarı vs. İkinci Yarı Adaptasyon Eğimi (`#timelineSlope`):** Zaman çizelgesindeki mikro-metriklerin hemen altına, en az 1 olay kaydedilen oturumlarda olayların oturumun ilk ve ikinci yarısına dağılımını (`İlk yarı → İkinci yarı: X → Y`) ve yön rozetini (*Artan · geç derinleşme*, *Azalan · erken yoğunlaşma* veya *Dengeli · sabit ritim*) gösteren kompakt bir tek satırlık gösterge eklendi. Sıfır olaylı oturumlarda gizli kalarak ekranı sade tutar; `firstHalfEvents` / `secondHalfEvents` alanları yerel geçmişe, anonim CSV/JSON dışa aktarımına (`first_half_events`, `second_half_events`) ve düz metin *Deney Kartı*'na eklendi (eski `localStorage` kayıtlarıyla geriye dönük uyumlu).
  - **Yerel Günlükte Işık / Ses Modu Filtresi (`#historyFilterBar`):** 2+ oturum ve birden fazla ışık veya ses modu biriktiğinde, günlük listesinin üstünde erişilebilir (`role="group"`, `aria-pressed`) filtre hapları (*Tümü*, denenen ışık tonları ve ses türleri) otomatik açılır. Seçilen moda göre liste filtrelenir, her satırda ses modu etiketi de görünür, orijinal oturum numaraları korunur ve `Tümünü Göster / Daralt` sayacı filtrelenmiş listeye göre güncellenir.
  - **Kenar Durum Korumaları:** Yeni oturum tamamlandığında veya `Geçmişi Temizle` tıklandığında aktif filtre ve genişletme durumu sıfırlanır; tüm yeni DOM çıktıları `textContent` ile güvenli biçimde oluşturulur.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v10)</title>`, güncellenmiş `<meta name="description">`, tüm sürüm etiketleri (rozetler, Deney Kartı, JSON dışa aktarım) ve gizlilik/yol temizliği doğrulandı.
- **Bir Sonraki Tur Önerisi (v11 — İnce İyileştirme):**
  - Final teslim öncesi zaman çizelgesine odaklanan kullanıcılar için olay çizelgesinin tam ortasına (%50) ince bir kesikli "yarı nokta" çizgisi eklemek ve klavye kısayol yardım penceresine özet ekranı çizelge gezinme tuşlarının (`←` / `→` / `Home` / `End`) yanında filtre sıfırlama / dışa aktarım ipucu eklemek.
### v11 — 2026-12-26 04:36 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Yarı-Nokta Çizgili Zaman Çizelgesi & Filtre Sıfırlama Kısayolu):**
  - **%50 Yarı-Nokta Kesikli Çizgisi (`.timeline-bar::before`):** Etkileşimli olay zaman çizelgesinin tam ortasına (`left: 50%`), olay işaretlerinin altında kalacak şekilde (`z-index: 1`, olay işaretleri `z-index: 2/3`) ince kesikli bir yarı-nokta çizgisi eklendi. Alttaki orta zaman etiketi ve *İlk yarı → İkinci yarı* adaptasyon eğimi göstergesiyle görsel olarak hizalanır; `timelineBar` temizliği de güvenli `textContent = ""` ile güncellendi.
  - **Tek Tuşla Filtre Sıfırlama (`0`) & Güncellenmiş Kısayol Yardımı:** Özet ekranında aktif bir ışık/ses modu filtresi varken `0` tuşuna basıldığında filtre tek hamlede *Tümü* durumuna sıfırlanır, liste yeniden çizilir ve durum satırında kısa bildirim gösterilir (0 olaylı oturumlarda da çalışır; metin girişlerinde veya değiştirici tuşlarla tetiklenmez). `?` kısayol yardım penceresine `0` kısayolu ve anonim CSV / JSON dışa aktarım hatırlatması eklendi.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v11)</title>`, güncellenmiş `<meta name="description">`, tüm sürüm etiketleri (rozetler, Deney Kartı, JSON dışa aktarım) ve gizlilik/yol temizliği doğrulandı.
- **Bir Sonraki Tur Önerisi (v12 — İnce İyileştirme):**
  - Özet ekranındaki yerel günlükte aktif filtre seçiliyken filtrelenmiş alt kümenin kendi ortalama zaman sapmasını gösteren tek satırlık özet ipucu (ör. *Seçili filtre: 3 oturum · Ort. sapma -%18,4*) ve dışa aktarım düğmelerinin filtreli veya tüm geçmişi aktardığını açıkça belirten mikro etiket.
### v12 — 2026-12-26 10:33 (GMT+3 / Europe/Istanbul)
- **Yapılan Geliştirme (Filtreli Alt Küme Özeti & Açık Dışa Aktarım Kapsamı):**
  - **Filtreli Alt Küme Zaman Sapması Özeti (`#historyFilterSummary`):** Yerel günlükte bir ışık tonu veya ses modu filtresi seçildiğinde, liste üstünde o alt kümenin oturum sayısını ve geçerli (≥30 sn) turların ortalama zaman sapmasını gösteren tek satırlık özet çubuğu eklendi (ör. *Seçili filtre (Yumuşak Yeşil): 3 oturum · Ort. sapma -%18,4*; kısa turlar varsa geçerli oturum sayısı ayrıca belirtilir, hiç geçerli tur yoksa ≥30 sn notu gösterilir). *Tümü* modunda veya geçmiş temizlendiğinde gizlenir.
  - **Açık Dışa Aktarım Kapsamı Mikro Etiketi (`#exportScopeNote`):** CSV/JSON dışa aktarım düğmelerinin filtreli alt kümeyi değil tüm yerel geçmişi (anonim) indirdiğini açıkça belirten mikro etiket ile güncel `title` / `aria-label` öznitelikleri eklendi.
  - **Güvenli DOM Cilası:** `renderHistoryList` içindeki `historyList.innerHTML = ""` temizliği `historyList.textContent = ""` ile değiştirildi; tüm yeni özet ve etiket düğümleri `textContent` üzerinden oluşturuldu.
  - **Doğrulama:** `node --check` ile JS sözdizimi hatasız doğrulandı; `<title>Ganzfeld Stüdyo (v12)</title>`, güncellenmiş `<meta name="description">`, tüm sürüm etiketleri (rozetler, Deney Kartı, JSON dışa aktarım) ve gizlilik/yol temizliği doğrulandı.
- **Bir Sonraki Tur Önerisi (Cumartesi Final Teslimi / Yeni Döngü):**
  - Ganzfeld Stüdyo `v12` final teslimine hazır; Cumartesi final tesliminin ardından yeni döngüde Dosya #004 (*İşitsel Pareidolia ve Hayalet Kelimeler*) için `v1` tek-dosyalık Web Audio A/B eşik & *Phantom Words* prototipine geçilebilir.
