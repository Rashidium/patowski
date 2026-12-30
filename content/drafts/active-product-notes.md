# Aktif Ürün Geliştirme Günlüğü

- **Aktif Prototip:** *Hayalet Sesler Lab* (`v16`) — İşitsel Pareidolia ve *Phantom Words* Etkileşimli Algı Deneyi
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

- **v3 — 2026-12-27 04:36 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** Prototip **v3 (görsel/ses cilası, hata kontrolü, JS sözdizimi doğrulaması ve deney geri bildirimi)** seviyesine taşındı:
    - **Oturum Sonu Deney Özeti Kartı:** En az 10 saniyelik bir tur durdurulduğunda açılan modal kart; toplam olay, `olay/dk`, ilk algı gecikmesi, medyan olaylar arası aralık (IEI), aralık değişkenliği (CV — kümelenme/kilitlenme göstergesi) ve 1. yarı → 2. yarı olay sayısı (adaptasyon eğimi).
    - **Görsel Zaman Çizelgesi & Yön Dağılımı:** Olayların renk kodlu (SOL mavi / ORTA beyaz / SAĞ amber) oturum zaman çizelgesi, oturum ortası çizgisi ve yüzde dağılımlı stereo yön çubuğu.
    - **Bilimsel Yorum Satırları:** Kontrol koşulunda yanlış alarm taban oranı, erken ilk algıda beklenti etkisi, CV > 1 için algısal kilitlenme, yarılar arası artış/adaptasyon, Mod B'de yanlardan gelen algılar için Deutsch tarzı açıklama ve not edilen farklı kelimelerin listesi; tek oturumun kişisel ölçüm olmadığı uyarısı.
    - **Tıklamasız Ses Geçişleri:** Başlatmada ~120 ms üstel kazanç yükselişi, durdurmada ~60 ms sönüm ve ardından düğüm kapatma (token korumalı, hızlı yeniden başlatmada yeni sesi kesmez).
    - **Hata Kontrolü:** Web Audio desteklemeyen tarayıcıda veya ses motoru hatasında çökme yerine durum etiketi + açıklayıcı bildirim; mod değişiminde özet kartı açılmaz (yalnızca kayıt tutulur).
    - **Klavye:** Özet açıkken `Esc` / `Space` / `Enter` kartı kapatır, diğer kısayollar kart kapanana kadar devre dışı; arka plana tıklayarak da kapatılabilir.
    - Bilinçli tasarım kararı: işaretleme anına sesli "tık" geri bildirimi eklenmedi (dinlenen gürültüye yapı ekleyip ölçümü kirletirdi).
  - **Doğrulama:** `<script>` bloğu `node --check` ile sözdizimi doğrulamasından hatasız geçti; gizlilik denetiminde kişisel bilgi veya yerel yol bulunmadı.
  - **Bir Sonraki Tur Önerisi (v4):** "Kör geri bildirim" seçeneği (özet kartını çok turlu protokol bitene kadar gizleyip telkin kaynaklı yanlış alarm artışını önleme), kontrol ↔ ~5 Hz zarf turlarını yan yana karşılaştıran mini A/B tablo ve özetin panoya düz metin olarak kopyalanması.

- **v4 — 2026-12-27 10:40 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v3 sonrası önerilen üç ince iyileştirme eklendi:
    - **Kör Geri Bildirim Modu:** Yerel günlük kartında anahtar (tercih `localStorage`'da kalır). Açıkken tur sonu özet kartı açılmaz, yalnızca "tur kaydedildi" bildirimi çıkar ve A/B tablosu gizlenir — çok turlu protokolde sonuçları görmenin yanıt eşiğini kaydırmasını (telkin kaynaklı yanlış alarm artışı) önlemek için.
    - **Koşul Karşılaştırması (A/B) Tablosu:** Kayıtlı turları Kontrol / ~5 Hz zarf / ~2 Hz ritim / Phantom Words koşullarına göre toplar (tur, dakika, havuzlanmış olay/dk, boş tur oranı); "Zarf − Kontrol" farkını ve her koşulda en az 2 tur yoksa oynaklık uyarısını gösterir. Yeni kayıtlara `cond` alanı eklendi; eski kayıtların koşulu mod açıklamasından çıkarılır (geriye uyumlu).
    - **Özeti Kopyala:** Özet kartından düz metin özet panoya kopyalanır (Clipboard API, güvenli olmayan bağlamda `execCommand` yedeği).
    - Bilimsel arka plana "Kör geri bildirim & telkin" ve "A/B karşılaştırmasını okumak (koşul sırasını karıştırma)" maddeleri eklendi; geçmiş temizlenince A/B tablosu da yenilenir.
  - **Doğrulama:** `<script>` bloğu `node --check` ile sözdizimi doğrulamasından hatasız geçti; gizlilik denetiminde kişisel bilgi veya yerel yol bulunmadı. `<title>` ve `<meta name="description">` güncellendi.
  - **Bir Sonraki Tur Önerisi (v5):** Kontrol/zarf turlarını rastgele sırada otomatik dizen "4 turluk protokol sihirbazı" (koşul gizli, kör mod varsayılan açık), A/B tablosunun düz metin dışa aktarımı ve mobilde A/B tablosunun kart görünümüne dönüşmesi.

- **v5 — 2026-12-27 16:31 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v4 sonrası önerilen üç iyileştirme eklendi:
    - **4 Turluk Kör Protokol Sihirbazı:** 2 kontrol + 2 ~5 Hz zarf turunu rastgele seçilen dengeli bir sırada (A-B-B-A veya B-A-A-B) otomatik çalıştırır; tur süresi (60/90/120 sn) ve mola (10/20/30 sn) seçilebilir. Protokol boyunca koşul kontrolleri bulanıklaştırılıp kilitlenir, kör geri bildirim zorla açılır, Space/A/B/R ve sıfırlama devre dışı kalır; tur sonu, mola sonu ve protokol sonu gözü kapalı katılımcı için kısa sinyal sesi + titreşimle bildirilir (sinyaller yalnızca gürültü sustuktan sonra çalar, ölçümü kirletmez). Son turda tur tur sonuç tablosu, havuzlanmış "Zarf − Kontrol" farkı, yorum ve ilk iki ↔ son iki tur sıra etkisi kontrolü açılır; kullanıcının önceki kör mod tercihi geri yüklenir. İptal edilirse yarım tur kaydedilmez.
    - **A/B Düz Metin Dışa Aktarımı:** A/B kartına "Düz Metin Kopyala" düğmesi (kör mod açıkken kapalı); toplama mantığı `aggregateHistory()` / `abRate()` yardımcılarına ayrıldı.
    - **Mobil Kart Görünümü:** 760px altında A/B ve protokol sonuç tabloları `data-label` başlıklı yığılmış kartlara dönüşür.
    - Bilimsel arka plana "Dengeli Sıralama (v5 Protokolü)" maddesi eklendi (sıra etkileri ve talep özellikleri).
  - **Doğrulama:** `<script>` bloğu `node --check` ile sözdizimi doğrulamasından hatasız geçti; yeni DOM kimliklerinin tamamı HTML'de mevcut; gizlilik denetiminde kişisel bilgi veya yerel yol bulunmadı. `<title>` (v5) ve `<meta name="description">` güncellendi.
  - **Bir Sonraki Tur Önerisi (v6):** Protokol sonuçlarının ayrı bir "protokol geçmişi" olarak saklanıp birden çok protokolün yan yana gösterilmesi, Phantom Words için kendi-ses ↔ sentetik kör protokol varyantı ve sekme arka plana geçince protokolü otomatik duraklatma (visibilitychange).

- **v6 — 2026-12-27 22:37 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v5 sonrası önerilen iyileştirmelerden ikisi eklendi:
    - **Sekme Görünürlüğü Koruması (visibilitychange):** Protokol turu sürerken sekme gizlenirse tur kaydedilmeden sessizce durdurulur ve "geçersiz" sayılır; sekmeye dönünce 5 sn hazırlık sonrası aynı gizli koşul baştan çalınır. Mola sırasında sekme gizliyse geri sayım bekletilir (arka planda, dinlenmeyen bir tur başlamaz). Geçersiz tur sayısı protokol kaydına yazılır.
    - **Yerel Protokol Geçmişi:** Tamamlanan her protokol (tarih, A/B sırası, tur süresi, Zarf − Kontrol farkı, tekrar sayısı) `localStorage`'da saklanır (son 12) ve sihirbaz kartında renkli fark çubuklarıyla yan yana listelenir; altında ortalama fark, "kaç protokolde zarf > kontrol" işaret tutarlılığı yorumu ve temizle düğmesi (protokol sürerken kilitli) var.
    - Bilimsel arka plana "Sekme Gizlenince Geçersiz Tur" ve "Protokoller Arası Tutarlılık" maddeleri eklendi.
  - **Doğrulama:** `<script>` bloğu `node --check` ile sözdizimi doğrulamasından hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut; gizlilik denetiminde kişisel bilgi veya yerel yol bulunmadı. `<title>` (v6) ve `<meta name="description">` güncellendi.
  - **Bir Sonraki Tur Önerisi (v7):** Phantom Words için kendi-ses ↔ sentetik kör protokol varyantı ve protokol geçmişinin düz metin olarak panoya kopyalanması.

- **v7 — 2026-12-28 04:36 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v6 önerisinden geçmiş dışa aktarımı alındı ve bilimsel geri bildirim zenginleştirildi:
    - **Protokol Geçmişini Kopyala:** Protokol Geçmişi başlığına "Kopyala" düğmesi; tarih (UTC), A/B sırası, tur süresi, kontrol ve zarf olay/dk, Δ, tekrar sayısı, ortalama Δ ve işaret testi satırını düz metin olarak panoya kopyalar (güvenli bağlam yoksa textarea yedeği). Kör modda protokol sürerken kapalı.
    - **İşaret Testi:** Geçmiş özetine sıfır farklar hariç tek yönlü binom işaret testi p değeri eklendi; 5'ten az protokolde p'nin asla 0,05 altına inemeyeceği uyarısı ve anlamlı sonuçta bile beklenti etkisinin ayıklanamadığı notu.
    - Bilimsel arka plana "İşaret Testi (v7)" maddesi eklendi; `<title>` (v7) ve `<meta name="description">` güncellendi.
  - **Doğrulama:** `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut; yerel yol veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v8):** Araştırma notundaki *Yarı-Dikkat Modu* (isteğe bağlı basit görsel ikili görev, `dikkat: odaklı / yarı-dikkatli` etiketi ve iki ölçünün — olay/dk ile gerçek kelime oranı — yan yana gösterimi); kendi-ses ↔ sentetik kör varyant sonraki adaya ertelendi.

- **v8 — 2026-12-28 10:32 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v7 önerisindeki *Yarı-Dikkat Modu* eklendi:
    - **Görsel İkili Görev:** Yerel günlük kartında "Yarı-dikkat modu" anahtarı (tercih `localStorage`'da). Açıkken tur boyunca sağ üst köşede ~1,3 sn arayla rakamlar yanıp söner; dinleyici 7'leri aklından sayar (tuşa basmak gerekmez, işaretleme kanalı kirlenmez). Tur sonunda kaç 7 gösterildiği bildirimle söylenir (dikkat bölünmesinin gerçekleştiğini kontrol için). Tur ve protokol sürerken anahtar kilitli; mobilde küçülen kutu, `prefers-reduced-motion` desteği.
    - **Dikkat Etiketi:** Kayıtlara `att` (focus/semi), gösterilen hedef sayısı ve kelime notlu olay sayısı eklendi; günlükte "[yarı-dikkat]" etiketi. Eski kayıtlar odaklı sayılır (geriye uyumlu).
    - **İki Ölçü Yan Yana:** A/B kartının altında (ve düz metin dışa aktarımında) odaklı ↔ yarı-dikkatli turlar için olay/dk ve kelime notu oranı; 2 turdan az veya ses koşulları havuzlandığında uyarı.
    - Bilimsel arka plana "Yarı-Dikkat & Hayalet Algı (v8)" maddesi eklendi; `<title>` (v8) ve `<meta name="description">` güncellendi.
  - **Doğrulama:** `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut; yerel yol, e-posta veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v9):** Yarı-dikkat karşılaştırmasını aynı ses koşuluna (ör. yalnız ~5 Hz zarf) göre ayıran filtre ve protokol sihirbazına "odaklı/yarı-dikkatli" dengeli dizi seçeneği; kendi-ses ↔ sentetik kör varyant hâlâ adayda.

- **v9 — 2026-12-28 16:30 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v8 önerisindeki ses koşulu filtresi eklendi:
    - **Dikkat Karşılaştırması Filtresi:** A/B kartına "ses koşulu" seçici (Tümü / Kontrol / ~5 Hz zarf / ~2 Hz ritim / Phantom Words); seçim `localStorage`'da kalır. Odaklı ↔ yarı-dikkatli olay/dk ve kelime notu oranı yalnız seçilen koşulun turlarıyla hesaplanır; düz metin dışa aktarımı da filtreye uyar ("[yalnız …]" etiketi).
    - **Eşleşen Tur Sayımı:** Her ses koşulu için odaklı / yarı-dikkatli tur sayıları listelenir; iki dikkat durumunda da ≥2 tur olan koşullar ✓ ile işaretlenir.
    - **Karışık Koşul Uyarısı:** "Tümü" seçiliyken birden çok ses koşulu havuzlandıysa, ses etkisinin dikkat farkına karışabileceği ve filtreyle daraltma önerisi gösterilir.
    - Bilimsel arka plana "Karıştırıcı Değişken & Simpson Paradoksu (v9)" maddesi (tabakalama) eklendi; `<title>` (v9) ve `<meta name="description">` güncellendi.
  - **Doğrulama:** `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut; yerel yol, e-posta veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v10):** Protokol sihirbazına "odaklı/yarı-dikkatli" dengeli dizi seçeneği (ses koşulu sabit, dikkat durumu ABBA); kendi-ses ↔ sentetik kör varyant hâlâ adayda.


- **v10 — 2026-12-28 22:38 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v9 önerisindeki dikkat protokolü eklendi:
    - **Dikkat Protokolü (sihirbaz seçeneği):** Protokol sihirbazına "Karşılaştırma" seçici (Ses: kontrol ↔ ~5 Hz zarf / Dikkat: odaklı ↔ yarı-dikkatli). Dikkat seçilince ses 4 turun hepsinde ~5 Hz zarfa sabitlenir, yalnız dikkat durumu rastgele dengeli sırada (ABBA/BAAB) değişir; yarı-dikkat görsel görevi turlara göre otomatik açılır/kapanır, protokol bitince kullanıcının önceki yarı-dikkat tercihi geri yüklenir. Adım kutuları ve durum satırı aktif dikkat durumunu gösterir (tek-kör tasarım).
    - **Ayrı Dikkat Protokolü Geçmişi:** Dikkat protokolleri ses protokollerinden ayrı bir `localStorage` anahtarında (son 12) tutulur; Yarı − Odaklı farkı, ortalama Δ ve işaret testi özeti geçmiş kartında ayrı satırda. "Temizle" ikisini birden temizler. Turlar ayrıca normal A/B günlüğüne dikkat etiketiyle düşer (v9 filtresiyle uyumlu).
    - Bilimsel arka plana "Tabakalamadan Tasarıma (v10)" maddesi (karıştırıcıyı sabit tutma, algı ↔ rapor ayrımı, dikkatsizlik sağırlığı) eklendi; `<title>` (v10) ve `<meta name="description">` güncellendi.
  - **Doğrulama:** `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut; yerel yol, e-posta veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v11):** Yarı-dikkatli turlarda kullanıcının 7 sayımını girip gerçek sayıyla karşılaştıran ikili görev doğruluk kaydı (görevi gerçekten yapıp yapmadığının kontrolü); kendi-ses ↔ sentetik kör varyant hâlâ adayda.

- **v11 — 2026-12-29 04:36 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v10 önerisindeki ikili görev doğruluk kaydı eklendi:
    - **Önce Sayım, Sonra Gerçek:** Yarı-dikkatli bir tur (≥10 sn) bitince "Kaç tane 7 saydın?" kartı açılır; gerçek sayı artık kullanıcı sayısını girmeden önce gösterilmez (v8'deki tur sonu bildirimi yanıtı etkileyebiliyordu). Enter kaydeder, Esc / "Bilmiyorum" sayım olmadan geçer; 0–999 tam sayı doğrulaması, yeni tur başlarsa kart yanıtsız kapanır. Mobilde dokunmatik dostu boyutlar.
    - **Doğruluk Kaydı:** Kayıtlara kimlik (`id`) ve kullanıcı sayımı (`dc`) eklendi; doğruluk = 1 − |sayım − gerçek| / gerçek. Geçmiş tablosunda "[yarı-dikkat · 7: sayım/gerçek]" etiketi; eski kayıtlar geriye uyumlu.
    - **Dikkat Karşılaştırmasında Manipülasyon Kontrolü:** Dikkat satırına (ve düz metin dışa aktarımına) seçili ses koşulundaki ortalama ikili görev doğruluğu, sayımlı tur sayısı ve %70 altı tur sayısı eklendi; ortalama %70 altındaysa "yarı-dikkat etiketi şüpheli" uyarısı. Düşük doğruluklu turlar silinmez, yalnız işaretlenir.
    - Bilimsel arka plana "İkili Görev Doğruluğu & Manipülasyon Kontrolü (v11)" maddesi eklendi; `<title>` (v11) ve `<meta name="description">` güncellendi.
  - **Doğrulama:** `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut; yerel yol, e-posta veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v12):** Dikkat protokolü geçmişinde düşük ikili görev doğruluklu protokolleri ayrı işaretleme (ve isteğe bağlı "yalnız doğruluğu ≥%70 turlar" duyarlılık analizi görünümü); kendi-ses ↔ sentetik kör varyant hâlâ adayda.

- **v12 — 2026-12-29 10:38 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v11 önerisindeki protokol düzeyi doğruluk işareti ve duyarlılık analizi eklendi:
    - **Tur ↔ Kayıt Eşlemesi:** Protokol turları artık kaydedilen günlük kaydının kimliğini (`rid`) taşır; dikkat protokolü girdisine yarı-dikkatli turların kimlikleri (`ids`) yazılır. Böylece protokol bittikten sonra girilen son tur sayımı da geçmişe otomatik yansır (sayım kartı kapanınca dikkat geçmişi yeniden çizilir).
    - **Protokol Başına Doğruluk:** Dikkat geçmişinde son protokollerin Δ değeri yanında "[7: %xx]" etiketi; %70 altı ⚠ ile işaretlenir, sayımsız/eski protokoller "?" olarak sayılır ve özet satırında ≥%70 / düşük / sayımsız protokol sayıları gösterilir.
    - **Duyarlılık Analizi Görünümü:** Hatırlanan bir onay kutusu ortalama Δ ve işaret testini yalnız doğruluğu ≥%70 protokollerle yeniden hesaplar; yön korunuyor mu / işaret değişti mi yorumu verir, ana sonucun her zaman tüm veriyle raporlandığını hatırlatır. Panoya kopyalanan protokol geçmişi metnine dikkat protokolleri (tümü + duyarlılık) satırları eklendi. Mobilde 36 px dokunma yüksekliği.
    - Bilimsel arka plana "Duyarlılık Analizi (v12)" maddesi (ön kayıtlı dışlama kuralı, araştırmacı serbestlik dereceleri / çatallanan yollar bahçesi) eklendi; `<title>` (v12) ve `<meta name="description">` güncellendi.
  - **Doğrulama:** `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut; yerel yol, e-posta veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v13):** Ürün olgunlaştı — arayüz sadeleştirme turu (gelişmiş istatistik panellerini katlanabilir "Analiz" bölümüne toplama) veya kendi-ses ↔ sentetik kör varyant.

- **v13 — 2026-12-29 16:31 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v12 önerisindeki arayüz sadeleştirme turu:
    - **Katlanabilir Analiz Paneli:** Protokol geçmişi (işaret testi, dikkat protokolleri, duyarlılık analizi) protokol kartından, Koşul Karşılaştırması (A/B + dikkat filtresi) ana akıştan çıkarılıp tek bir `<details id="analysisPanel">` "Analiz" bölümünde toplandı. Tüm kimlikler korunduğu için hesaplama/çizim kodu değişmedi; panel kapalıyken de güncel kalır.
    - **Durum & Kısayol:** Aç/kapa tercihi localStorage'da hatırlanır; `N` tuşu paneli açar/kapatır (metin alanında ve deney özeti açıkken devre dışı). Özet satırında canlı "N tur" etiketi (günlük tablosundaki MutationObserver ile).
    - **Otomatik Açılma:** Protokol sonucu oluştuğunda, kör geri bildirim kapalıysa panel kendiliğinden açılır; kör mod açıkken kapalı kalır.
    - Mobilde panel kenar boşlukları daraltıldı, özet satırı 40 px dokunma yüksekliği. Bilimsel arka plana "Sade Arayüz & Bakma Yanlılığı (v13)" maddesi eklendi; `<title>` (v13) ve `<meta name="description">` güncellendi.
  - **Doğrulama:** `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut, yinelenen kimlik yok; yerel yol, e-posta veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v14):** Kendi-ses ↔ sentetik kör varyant (Mod B'de kayıtlı sesle sentetik döngüyü dengeli sırada karşılaştıran protokol türü) veya ilk açılışta 3 adımlı "Hızlı Başlangıç" kartı.

- **v14 — 2026-12-29 22:34 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v13 önerisindeki ilk açılış "Hızlı Başlangıç" kartı eklendi:
    - **3 Adımlı Kart:** (1) kulaklık + düşük ses + L → R stereo testi, (2) Boşluk ile başlat, duyunca 1/2/3 veya dokunmatik düğmeler, (3) 4 turluk kör protokol. Yalnız ilk açılışta görünür; "Anladım", × veya Esc ile kapanır ve localStorage'da hatırlanır. \`H\` / \`?\` kısayolu kartı yeniden açar/kapatır (metin alanlarında ve deney özeti açıkken devre dışı).
    - **Adım İlerlemesi:** Stereo test çalınınca 1. adım, ilk olay kaydında (günlük tablosu MutationObserver veya 1/2/3 tuşu) 2. adım, "Protokole git" ile 3. adım yeşil "tamam" olarak işaretlenir. "Stereo testi çal" ve "Protokole git" kısayol düğmeleri mevcut kontrolleri yeniden kullanır.
    - **Mobil & Erişilebilirlik:** Dar ekranda adımlar tek sütuna iner, düğmeler 40 px; kapatma düğmesinde aria-label; prefers-reduced-motion desteği. Başlıktaki eski "v3" rozeti "v14 · Hızlı Başlangıç" olarak düzeltildi.
    - Bilimsel arka plana "Talimat Çerçevesi & Telkin (v14)" maddesi eklendi (nötr talimat, talimatın uyaran kadar güçlü bir değişken olması); \`<title>\` (v14) ve \`<meta name="description">\` güncellendi.
  - **Doğrulama:** Tek \`<script>\` bloğu \`node --check\` ile hatasız geçti; tüm \`getElementById\` kimlikleri HTML'de mevcut, yinelenen kimlik yok; yerel yol, e-posta veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v15):** Talimat çerçevesi protokolü ("gizli mesaj var" ↔ "bu gürültüdür", aynı ses, dengeli ABBA sıra) veya kendi-ses ↔ sentetik kör varyant.

- **v15 — 2026-12-30 04:40 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v14 önerisindeki **Talimat Çerçevesi Protokolü** sihirbaza üçüncü protokol türü olarak eklendi:
    - **Sabit Ses, Değişen Talimat:** 4 turun hepsinde aynı ~5 Hz zarflı ses ve odaklı dinleme kullanılır; "Bu seste gizli bir mesaj/kelime olabilir." (A) ve "Bu yalnızca gürültüdür." (B) talimatları rastgele A-B-B-A veya B-A-A-B sırasıyla verilir. İlk turdan önce 5 sn okuma süresi vardır, sonraki talimat molada gösterilir; ekranda sabit kalan talimat bandı mobilde alt kontrol çubuğunun üzerinde durur. Protokol bitince önceki dikkat ve olay türü seçimi geri yüklenir.
    - **Kayıt & Analiz:** Her turda algı/dk, kelime/dk ve kelime oranı kaydedilir. Ayrı localStorage anahtarında son 12 protokol tutulur; çerçeve farkı (telkin − nötr) toplam algı ve kelime için hesaplanır, mevcut işaret testi yeniden kullanılır. Analiz paneline ayrı bölüm eklendi; protokol geçmişi ve A/B düz metin dışa aktarımlarına yeni veriler dahil edildi. Oturum günlüğünde yeni turlar talimat türüyle etiketlenir; eski kayıtlar aynen okunur.
    - Bilimsel arka plana atıfsız "Talimat Çerçevesi Protokolü (v15)" maddesi eklendi (beklenti/telkin, talep özellikleri, taşıma etkisi); başlık rozeti, `<title>` ve `<meta name="description">` v15 olarak güncellendi.
  - **Doğrulama:** Tek `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut, yinelenen kimlik yok; yerel yol, e-posta veya kişisel bilgi yok. 375 px mobil genişlikte başsız Chrome ile iki talimat sırası, geçersiz tur, iptal, 12 kayıt sınırı, eski/bozuk kayıtlar, dışa aktarım ve mevcut iki protokol denendi; JavaScript hatası ve yatay taşma görülmedi.
  - **Bir Sonraki Tur Önerisi (v16):** Talimat çerçevesi geçmişinde A ile başlayan ve B ile başlayan protokolleri karşılaştırarak taşıma etkisini gösteren isteğe bağlı analiz veya kendi-ses ↔ sentetik kör varyant.

- **v16 — 2026-12-30 10:38 (GMT+3 / Europe/Istanbul):**
  - **Yapılan Geliştirme:** v15 önerisindeki **Sıra / Taşıma (carryover) Analizi** talimat çerçevesi geçmişine eklendi:
    - **Başlangıç Sırasına Göre Ayrım:** Protokoller ilk turun talimatına göre (eski kayıtlarda `order` metninden) A-başlangıç (telkin) ve B-başlangıç (nötr) olarak gruplanır; her grubun ortalama çerçeve farkı (telkin − nötr) ve sıra farkı gösterilir. Her gruptan en az 2 protokol varsa yorum verilir: yön ters → "sıra/taşıma ile karışmış", büyüklük belirgin farklı → "taşıma olası", benzer → "belirgin iz yok (kanıt değil)". Başlangıç sıraları dengesizse uyarı çıkar.
    - **Yalnız İlk Turlar Karşılaştırması:** Önceki talimattan etkilenmemiş ilk turların protokoller arası telkin ↔ nötr algı/dk ortalaması ve farkı (gürültülü ama taşımaya karşı en temiz ölçü).
    - **Arayüz & Dışa Aktarım:** Analiz panelindeki talimat çerçevesi geçmişine aç/kapa durumu hatırlanan katlanabilir "Sıra / taşıma analizi" kutusu; düz metin protokol geçmişi dışa aktarımına aynı satırlar eklendi. Sırası okunamayan eski kayıtlar sayılır ama gruplanmaz.
    - Bilimsel arka plana "Sıra & Taşıma Etkisi Analizi (v16)" maddesi (asimetrik taşıma, ilk-tur karşılaştırması) eklendi; başlık rozeti, `<title>` (v16) ve `<meta name="description">` güncellendi.
  - **Doğrulama:** Tek `<script>` bloğu `node --check` ile hatasız geçti; tüm `getElementById` kimlikleri HTML'de mevcut; analiz fonksiyonu boş liste, dengeli/ters yönlü gruplar ve sırası okunamayan kayıtla node üzerinde denendi; yerel yol, e-posta veya kişisel bilgi yok.
  - **Bir Sonraki Tur Önerisi (v17):** Kendi-ses ↔ sentetik kör varyant veya protokol türlerinin tümünde ortak "ilk tur" karşılaştırması.

