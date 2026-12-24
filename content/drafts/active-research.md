# Araştırma Masası · Dosya #004 — İşitsel Pareidolia ve Hayalet Kelimeler

| Alan | Değer |
|---|---|
| **Sürüm** | **v1** (İlk bilimsel iskelet ve deney protokolü) |
| **Son Güncelleme** | 2026-12-24 12:35 (GMT+3 / Europe/Istanbul) |
| **Önerilen Final Slug** | `isitsel-pareidolia` |
| **Odak** | Belirsiz gürültü ve çift-kanallı tekrarlayan ses akışları içinde beynin var olmayan kelimeler, aksanlar ve konuşma örüntüleri kurması. |
| **Deney Süresi** | 3–5 dk (Gürültü / Günlük Ses Varyantı) · 6–10 dk (İki Hoparlörlü *Phantom Words* Protokolü) |
| **Durum** | Aktif Taslak (`v1`) · 6 saatlik iterasyon döngüsünde |

> **30 Saniyelik Özet (TL;DR)**
> - **Ne oluyor?** Duş suyunun uğultusunda, vantilatör sesinde ya da iki stereo hoparlörden zaman kaymalı olarak tekrarlanan iki heceli bir ses döngüsünde (*Phantom Words*, Diana Deutsch), gerçekte orada olmayan net kelimeler, cümleler ve hatta yabancı aksanlı sesler duyabilirsin.
> - **Neden oluyor?** Beynin işitsel sistemi pasif bir mikrofon değil, **öngörücü bir anlam üreticisidir** (*predictive processing*). Gelen akustik sinyal belirsizleştiğinde veya iki hoparlörden gelen sesler havada üst üste bindiğinde, sol frontal dil bölgelerinden inen sözcük beklentileri (*priors*) işitsel korteksteki eksik sesi gerçek zamanlı olarak "onarır" ve hatta tahmin hatası sinyallerini bastırır (Leonard et al., 2016; Giraldi et al., 2026).
> - **Şaşırtıcı fiziksel detay:** Diana Deutsch'un *Phantom Words* illüzyonunda **kulaklık, iki hoparlör kadar iyi çalışmaz.** İllüzyonu güçlendiren şey, sol ve sağ hoparlörden zaman kaymalı çıkan hecelerin *havada karışarak* beyne birden fazla birleştirme seçeneği sunmasıdır.
> - **Yön ve dil izi:** Sağ elini kullanan dinleyiciler, hoparlörlere öne de baksalar arkaya da baksalar, hayalet kelimeleri anlamlı biçimde **sağ taraftan** (sol yarımküreye baskın projeksiyon) daha sık duyarlar (Deutsch, Dooley & Henthorn, 2019). Ayrıca çok dilli dinleyiciler İngilizce ses döngüsünün içinden kendi anadillerinde kelimeler çekip çıkarabilirler.
> - **Üçleme sonrası yeni kapı:** Dosya #001 (aynada yüz), Dosya #002 (Kelime Dönüşüm İllüzyonu / VTE) ve Dosya #003 (Ganzfeld Etkisi) *"değişmeyen tek uyaran"* üçlemesini tamamladı. Dosya #004 yeni bir kapı açıyor: **beyin sadece uyaran eksildiğinde değil, ses akışları bulanıklaştığında ve çakıştığında da boşluğu anlamla doldurur.**

---

## 1. Neden Tuhaf? (Merak Kancası)

Gece geç saatte duş alırken, eski bir vantilatörün karşısında uzanırken ya da yan odadan boğuk bir radyo uğultusu sızarken bir anlığına **biri senin adını seslenmiş** ya da fısıltıyla bir cümle kurmuş gibi irkildiğin oldu mu? Suyu kapatırsın, oda tamamen sessizdir.

Bu günlük deneyimin adı **işitsel pareidolia** (*auditory pareidolia*) — görsel pareidoliada bulutlarda yüz görmek neyse, gürültünün ve belirsiz seslerin içinde konuşma, melodi veya kelime duymak da odur.

İşin laboratuvar tarafı ise çok daha tuhaf. Psikolog **Diana Deutsch**'un 1995'ten bu yana geliştirdiği ve 2003'te genişlettiği ***Phantom Words* (Hayalet Kelimeler)** illüzyonunda, ses kaydında tek bir gerçek hile yoktur: yalnızca iki kelimeden ya da iki heceli tek bir kelimeden (örneğin *"nowhere"*) oluşan bir kayıt, sol ve sağ hoparlörden **zaman kaymalı** olarak sonsuz döngüde çalınır. Sol hoparlör birinci heceyi söylerken sağ hoparlör ikinci heceyi söyler.

İlk birkaç saniyede kulağına anlamsız bir ses çorbası gelir. Sonra birden büyü başlar:
- Sol hoparlörden başka bir kelime, sağ hoparlörden bambaşka bir kelime — üstelik sanki **iki farklı ses tonuyla** — konuşuluyormuş gibi gelmeye başlar.
- Sık sık iki hoparlörün tam ortasından gelen **üçüncü bir konuşma akışı** belirir.
- Deutsch'un UCSD derslerinde yalnızca *"nowhere"* kelimesinin tekrarından öğrencilerin bildirdiği kelimelerden bazıları şunlardır: *window, welcome, love me, run away, no brain, rainbow, raincoat, bueno, nombre, when oh when, mango, window pane, Broadway, Reno, melting, Rogaine* (Deutsch, Dooley & Henthorn, 2019).
- Anadili İngilizce olmayan öğrenciler, İngilizce bir döngünün içinde kendi dillerinde (İspanyolca, Mandarin, Korece, Japonca, Rusça, Almanca, İtalyanca vb.) kelimeler duyduklarına o kadar ikna olurlar ki, kayda gizlice yabancı kelimeler eklendiğini iddia edenler çıkar (Deutsch, 2019).

Üstelik burada çok kritik, sezgiye aykırı bir teknik fark var: **Kulaklık takmak bu illüzyonu zayıflatır.** Çünkü kulaklık sol ve sağ kanalı birbirinden yalıtır; oysa iki hoparlör kullanıldığında iki kaydırılmış hece **havada fiziksel olarak karışır** ve kulağa zengin, çok-yorumlu bir akustik palet ulaşır. Beyin bu hamurdan istediği kelimeyi yontar.

---

## 2. Beyinde Ne Oluyor? (Bilimsel Mekanizma ve Tartışma)

İşitsel pareidolia tek bir mekanizma değildir; en az **beş katmanlı** bir algısal mimarinin yan ürünüdür:

### A. Öngörücü İşleme ve "Ağır Basan Önsel Beklentiler"
Modern bilişsel sinirbilime göre beyin, dış dünyayı aşağıdan yukarıya (sadece kulaktan gelen ses dalgalarıyla) değil, **yukarıdan aşağıya tahminlerle** (*top-down priors*) kurar.
- **Powers, Mathys & Corlett (2017, *Science*)**, Pavlovcu koşullama deneyi ve hesaplamalı modellemeyle, belirsiz gürültü içinde var olmayan sesleri duymanın temelinde **algısal önsel beklentilere aşırı ağırlık verilmesinin** (*overweighting of perceptual priors*) yattığını gösterdi.
- **Giraldi ve ark. (2026, *Imaging Neuroscience*)**, bunu diller arası bir müzik illüzyonunda EEG ile doğrudan ölçtü: Katılımcılara İngilizce şarkı kesitlerinden önce fonolojik olarak benzeyen ama anlamsal olarak yanlış İtalyanca cümleler okutuldu. Katılımcılar İngilizce şarkıyı İtalyanca metinle uyuşuyor gibi duyduklarında ("illüzyon denemeleri"), beynin normalde uyumsuzlukta yükselen iki elektrofizyolojik sürpriz işareti — **P200 genliği** ve **gama-bant aktivitesi** — anlamlı biçimde **zayıfladı**; erken gama tepkisini ise yukarıdan aşağıya asimilasyonu yansıtan **beta-bant baskınlığı** izledi. Yani fonolojik olarak makul bir önsel beklenti, beynin *"hayır, bu yanlış!"* diyen hata sinyalini bile kısabiliyor.

### B. Gerçek Zamanlı Fonem Onarımı (Korteks Eksik Sesi Sentezliyor)
Bu mekanizma aslında bir "hata" değil, gürültülü bir kafede karşındakini anlayabilmeni sağlayan bir **hayatta kalma yeteneğidir**.
- **Warren (1970, *Science*)**, bir cümledeki tek bir konuşma sesini tamamen silip yerine öksürük veya ton koyduğunda, dinleyicilerin eksik sesi hâlâ duyduklarına inandıklarını ve öksürüğü cümlenin başka bir yerine kaydırdıklarını gösterdi (**fonemik restorasyon**). İlginç biçimde aynı yer *sessizlikle* doldurulduğunda boşluk hemen fark edilir; beynin tamamlama yapması için "maskeleyici bir gürültü mazereti" gerekir.
- **Leonard ve ark. (2016, *Nature Communications*)**, insan korteksinden doğrudan elektrot kayıtlarıyla bu tamamlamanın nöral sırasını yakaladı: Önce **sol frontal dil korteksinde** kişinin birazdan duyacağını bildireceği kelimeyi öngören aktivite örüntüsü beliriyor; ardından **bilateral işitsel korteks**, eksik konuşma sesini akustik-fonetik düzeyde **gerçek zamanlı olarak sentezliyor**.

### C. Ayrıştırma mı, Kaynaşma mı? (Dosya #002 ile Köprü)
Dosya #002'de incelediğimiz **Kelime Dönüşüm İllüzyonu (VTE)** ile *Phantom Words* kardeş fenomenlerdir ama ters yönde çalışan bir gerilim taşırlar:
- **Billig ve ark. (2013, *Current Biology*)**, tekrarlanan kelimelerde baştaki `/s/` sesinin ayrı bir işitsel akışa kopabildiğini (akış ayrıştırma — *auditory streaming*) ve bu ayrıştırmanın sadece akustik özelliklerle değil, **üst düzey sözcük bilgisiyle (lexical knowledge)** büküldüğünü gösterdi.
- **Basirat, Schwartz & Sato (2012, *Philosophical Transactions of the Royal Society B*)**, VTE sırasında yeni kelimelerin ortaya çıkışında yalnızca işitsel değil, **algı-motor (artikülasyon) temsillerinin** de algısal organizasyonu şekillendirdiğini ortaya koydu.
- **Kritik fark:** VTE'de tek bir net kelime tekrar edilerek *parçalanır* ve farklı kelimelere dönüşür. *Phantom Words*'te ise iki kaydırılmış kanal havada karışarak **belirsiz bir hece havuzu** yaratır; beyin burada akışları hem sol/sağ/orta diye **ayrıştırır**, hem de kulağa gelen dağınık parçaları kendi zihinsel sözlüğündeki ve artikülasyon repertuvarındaki kelimelere **kaynaştırır**. (Sonraki `v2` turunda: *Phantom Words* sırasında artikülasyon-motor yanlılığın doğrudan test edilip edilmediği literatürde özellikle taranacak.)

### D. Sağ Uzay Üstünlüğü ve Yarımküre İzi
**Deutsch, Dooley & Henthorn (2019, 178. ASA Toplantısı, *JASA*, N = 40)**, 20 sağ elini kullanan ve 20 sağ elini kullanmayan üniversite öğrencisine 7 farklı *Phantom Words* dizisi dinletti. Hoparlör farkını elemek için her grubun yarısı hoparlörlere **öne dönük**, yarısı **arkaya dönük** oturdu.
- **Sonuç:** Sağ elini kullananlar — öne de baksalar, arkaya da baksalar — hayalet kelimeleri anlamlı biçimde **sağ taraftan** daha sık bildirdiler. Sağ elini kullanmayanlarda ise sol ve sağ arasında anlamlı fark çıkmadı.
- **Anlamı:** Sağ uzaydan gelen işitsel bilgi öncelikle sol yarımkürede (çoğu sağlakta dil baskın yarımkürede) işlenir; bu da belirsiz seslerden anlamlı kelime kurma işinde sol yarımkürenin aktif rolüne işaret eder. Yaş, cinsiyet veya müzik eğitimi süresinin bu yön etkisinde anlamlı bir fark yaratmadığı raporlanmıştır.

### E. Bağlamsal Hazırlama (Priming) ve "Paranormal Sesler" (EVP)
Ses sanatçısı ve araştırmacı **Joe Banks (*Rorschach Audio*, 2012)** ile deneysel psikologlar **Nees & Phillips (2015, *Applied Cognitive Psychology*)**, sözde paranormal ses kayıtlarının (*Electronic Voice Phenomena / EVP*) arkasındaki temel mekanizmanın işitsel pareidolia ve **bağlamsal hazırlama (*contextual priming*)** olduğunu ortaya koydu. Belirsiz bir gürültü klibini dinlemeden önce dinleyiciye "burada bir ses var" ya da belirli bir cümle metni verildiğinde, algılanan konuşma netliği keskin biçimde yükselir. Bir kez "duyduğun" yanlış cümleyi sonradan *duymamaya çalışmak* ise neredeyse imkânsızdır — tıpkı Giraldi ve ark. (2026) çalışmasındaki önsel beklenti kilitlenmesi gibi.

### F. Sağlıklı Beyin vs. Klinik Sınır (Sıfır Damgalama, Net Ayrım)
"Gürültüde ses duymak bir bozukluk işareti mi?" — **Hayır.**
- **Barkus ve ark. (2007, *British Journal of Psychiatry Supplement*)**, 1206 kişilik klinik-olmayan havuzdan seçilen 68 sağlıklı katılımcıda beyaz gürültü içinde sahte konuşma algısını (*false alarms*) ölçtü; fMRI'da (N = 8) bu sahte algılar sırasında **süperior ve orta temporal kortekste** (*p* < .001) gerçek konuşma işleme bölgelerine benzer aktivasyon gözlendi.
- **Galdos ve ark. (2011, *Schizophrenia Bulletin*, N = 365: 30 hasta, 28 kardeş, 307 kontrol)**, rastgele beyaz gürültüde konuşma illüzyonu oranının psikoz yatkınlığıyla arttığını (OR = 4,0; %95 GA: 1,4–11,7) ancak hasta-kontrol ayrımının **nötr kelimelerden çok duygusal yüklü (*affectively salient*, olumlu/olumsuz) konuşma illüzyonlarında** keskinleştiğini gösterdi.
- **Özet sınır:** Gürültüde veya tekrarlı seste ara sıra kelime/melodi yakalamak, sağlıklı bir insan beyninin örüntü arama motorunun normal çalışmasıdır. Klinik anlamlılık; kişinin kontrolü dışında, yoğun duygusal yük ve sıkıntı yaratan, gürültü kesildiğinde de süren yaşantılarda başlar.

---

## 3. Kişisel Algı Deneyi Protokolü (5–10 Dakika · ADHD Dostu · Sıfır Suçluluk)

Bu deney bir "performans testi" değil; beyninin **ses tamamlama motorunu** iş üstünde yakalamak için tasarlanmış düşük sürtünmeli iki kısa keşif turudur.

### Sıfır Suçluluk ve ADHD Dostu Kurallar
- **2. dakikada sıkılırsan dur:** İlk 90 saniye bile beynin örüntü arama eşiğini görmek için yeterlidir.
- **Hiç kelime duymamak da geçerli veridir:** Bu, o anki akustik koşullarda önsel beklenti ağırlığının düşük veya dikkat odağının analitik kaldığını gösterir; "başarısızlık" değildir.
- **Yazarken mükemmeliyet yok:** Sadece kulağına çarpan ilk ham heceyi veya kelimeyi karala; "saçma" görünenler en değerli veridir.

---

### Varyant A: 3–5 Dakikalık Sıfır Ekipmanlı Gürültü Pareidolia Turu
*Ne zaman?* Hemen şimdi, ek kurulum istemediğinde.
1. **Kaynak seç:** Duş suyu, çalışan bir vantilatör/aspiratör ya da telefon/bilgisayardan düşük-orta sesle açılmış **pembe veya beyaz gürültü** (kulaklık bu varyantta uygundur, ama sesi kısık-orta tut; yüksek ses kulağı yorar).
2. **İlk 60 saniye (Serbest Dinleme):** Sese odaklanmadan sadece arka planda akmasına izin ver. Kulağın belirli bir ritim, uğultu dalgalanması veya fısıltı benzeri bir "konuşma konturu" yakalıyor mu?
3. **2. Dakika (Hafif Beklenti Testi):** Zihninde tek bir kısa kelime veya isim tutmadan, sadece *"burada uzaktan bir radyo çalıyor olsaydı hangi tonda olurdu?"* diye merak et. Sesin dokusu değişiyor mu?
4. **3. Dakika (Kontrol Kesintisi):** Sesi aniden durdur veya kulağından çıkar. Beynin az önce "kesin ritim/fısıltı vardı" dediği hissin anında kayboluşunu fark et.

---

### Varyant B: 6–10 Dakikalık İki Hoparlörlü *Phantom Words* Protokolü
*Ne zaman?* İki ayrı hoparlörün (masaüstü stereo hoparlör, iki yanda konumlanan laptop + harici hoparlör ya da stereo müzik sistemi) varken. **Önemli:** Diana Deutsch'un bulgusuna göre kulaklık bu illüzyonu zayıflatır; amaç iki kanaldaki sesin **havada karışmasıdır**.
1. **Kurulum (1 dk):**
   - İki hoparlörün ortasına, yaklaşık 1–1,5 metre uzağa otur (sol ve sağ ses düzeyi dengeli olsun).
   - Önüne tek bir kâğıt al ve 3 sütun çiz: **`SOL`** | **`ORTA`** | **`SAĞ`**.
   - Ses kaynağı olarak Diana Deutsch'un kamuya açık *Phantom Words* demolarını (ör. ASA 2019 veya UCSD *Phantom Words* ses örnekleri) ya da herhangi bir ses düzenleyicide 2 heceli tek bir kelimenin (ör. Türkçe *"nerde"* veya İngilizce *"nowhere"*) sol ve sağ kanala yarım döngü kaydırılmış halini aç.
2. **Tur 1 — Öne Dönük Dinleme (2–3 dk):**
   - Gözlerin açık veya hafif kısık olabilir. İlk 15–20 saniye sadece anlamsız ses karmaşası duyman normaldir.
   - Bir kelime, hece grubu, yabancı aksanlı ifade veya ritmik ses belirdiğinde **hangi yönden geldiğini** (`SOL` / `ORTA` / `SAĞ`) ilgili sütuna hızlıca yaz.
3. **Mola (30 sn):** Sesi durdur. Kâğıda bak: Türkçe kelimeler mi baskın, İngilizce mi, yoksa o gün aklını kurcalayan bir tema mı (açlık, yorgunluk, iş)?
4. **Tur 2 — Yön Kontrolü (2–3 dk, opsiyonel):**
   - Sandalyeni 180 derece çevirip hoparlörlere **sırtını dön** (artık solundaki hoparlör sağında, sağındaki solunda).
   - Aynı kaydı 2 dakika daha dinle ve yine **kendi bedenine göre** `SOL` / `ORTA` / `SAĞ` sütunlarına not al.
   - *Neyi test ediyorsun?* Sağ elini kullanıyorsan, hoparlörlerin yeri değiştiği halde kelimeler hâlâ **kendi sağ tarafından** mı daha yoğun geliyor? (Deutsch, Dooley & Henthorn, 2019 hipotezinin ev tipi mini-replikasyonu!)

### İki Eksenli Gözlem Kartı (Deney Sonrası 60 Saniyelik Özet)
| Eksen | Gözlem |
|---|---|
| **1. Mekânsal Dağılım** | Toplam kelime sayısı: `Sol: ___` · `Orta: ___` · `Sağ: ___` |
| **2. İçerik Profili** | Anlamsız hece / Anadil kelimesi / Yabancı aksan / Günlük zihin yüküyle ilgili tema |
| **3. Sürpriz Anı** | En "gerçek" gelen ve kayıtta olduğuna neredeyse inandığın tek kelime hangisiydi? |

---

## 4. Ham İlham Kancaları (Diğer Masalar İçin)

### Mikro-Yayın Evi İçin Anlatı Kancaları
1. **"Kulaklık Bu İllüzyonu Neden Bozuyor?"** — Çoğu ses deneyinde kulaklık altın standartken, *Phantom Words*'te kulaklık büyüyü azaltır; seslerin *odanın havasında çarpışması* gerekir. Fiziksel akustik ile bilişsel algının kesiştiği şaşırtıcı bir açılış kancası.
2. **"Kendi Zihninin Rorschach Mürekkebi — Ama Sesle":** Deutsch'un sınav haftasında stresli öğrencilerin *"no brain / no time"* duyması ve çok dilli dinleyicilerin İngilizce döngüden kendi anadillerini çekip çıkarması üzerinden, algının tarafsız bir kayıt cihazı değil **kişisel bir önsel beklenti filtresi** olduğu hikâyesi.
3. **"Hayalet Ses Kayıtları (EVP) ve Şarkılardaki Yanlış Anlaşılan Sözler (Mondegreen)":** Giraldi ve ark. (2026) EEG bulgusuyla (yanlış ama fonolojik olarak makul metnin beynin P200/gama sürpriz tepkisini bastırması) günlük hayattaki "şarkı sözünü yanlış duyup bir daha düzeltememe" ve paranormal ses kayıtları fenomenlerini tek bir bilimsel çatıda birleştirmek.

### Mikro-Ürün Atölyesi İçin Etkileşimli Araç Fikirleri
1. ***Phantom Loop Lab* (Tek Sayfalık Web Audio API Deney Aracı):** Kullanıcının mikrofonundan 1 saniyelik 2 heceli bir kelime kaydedip (veya hazır sentetik/örnek ses seçip) sol ve sağ kanala ayarlanabilir faz/zaman kaymasıyla (ör. %50 offset) stereo hoparlörden çalan, ekranda **Sol / Orta / Sağ** hızlı etiketleme butonları ve tur sonunda yön dağılımı + "Öne vs. Arkaya Dönük" karşılaştırma grafiği çıkaran etkileşimli laboratuvar. *(Kritik UX detayı: Başlangıçta "Kulaklık yerine iki hoparlör kullan" uyarısı + kulaklık kullananlar için opsiyonel yazılımsal çapraz-karışım / crossfeed anahtarı!)*
2. ***Priming Kilidi* (İşitsel Pareidolia Mini-Demoları):** Aynı bulanık/gürültülü ses klibini kullanıcıya önce **yazısız** dinletip ne duyduğunu yazdıran, sonra ekranda iki farklı fonolojik-yakın altyazı seçeneği ("Seçenek A" vs. "Seçenek B") göstererek tıkladığı anda beynin sesi nasıl anında o cümleye kilitlediğini bizzat yaşatan 90 saniyelik etkileşimli modül.
3. **VTE vs. *Phantom Words* İkili Karşılaştırma Paneli:** Dosya #002'deki tek-kanallı tekrar (ayrıştırma) ile Dosya #004'teki çift-kanallı zaman kaymalı tekrar (kaynaşma) arasında tek tuşla geçiş yaparak iki komşu illüzyonun farkını kulakla doğrudan hissettiren araç.

---

## 5. Doğrulanmış Kaynakça

- **Banks, J. (2012).** *Rorschach Audio: Art & Illusion for Sound*. London: Strange Attractor Press.
- **Barkus, E., Stirling, J., Hopkins, R., McKie, S., & Lewis, S. (2007).** Cognitive and neural processes in non-clinical auditory hallucinations. *The British Journal of Psychiatry. Supplement*, 51, s76–s81. `doi:10.1192/bjp.191.51.s76`
- **Basirat, A., Schwartz, J.-L., & Sato, M. (2012).** Perceptuo-motor interactions in the perceptual organization of speech: evidence from the verbal transformation effect. *Philosophical Transactions of the Royal Society B*, 367(1591), 965. `doi:10.1098/rstb.2011.0374`
- **Billig, A. J., Davis, M. H., Deeks, J. M., Monstrey, J., & Carlyon, R. P. (2013).** Lexical influences on auditory streaming. *Current Biology*, 23(16), 1585–1589. `doi:10.1016/j.cub.2013.06.042`
- **Deutsch, D. (2019).** *Musical Illusions and Phantom Words: How Music and Speech Unlock Mysteries of the Brain* (Chapter 7: "Phantom Words"). Oxford University Press. *(İlk ses yayınları: Musical Illusions and Paradoxes, 1995; Phantom Words and Other Curiosities, 2003, Philomel Records.)*
- **Deutsch, D., Dooley, K., & Henthorn, T. (2019).** "Phantom Words" are heard more frequently as coming from the right side of space. *The Journal of the Acoustical Society of America*, 146(4_Supplement), 3048 (178th Meeting of the Acoustical Society of America, San Diego, Dec 5, 2019).
- **Galdos, M., Simons, C., Fernandez-Rivas, A., Wichers, M., et al. (2011).** Affectively salient meaning in random noise: a task sensitive to psychosis liability. *Schizophrenia Bulletin*, 37(6), 1179–1186. `doi:10.1093/schbul/sbq029`
- **Giraldi, E., Frosolone, M., Corcoran, A. W., Barca, L., et al. (2026).** False but phonologically plausible linguistic priors induce cross-linguistic auditory illusions and attenuate electrophysiological markers of surprise. *Imaging Neuroscience*, 4. `doi:10.1162/IMAG.a.1178`
- **Leonard, M. K., Baud, M. O., Sjerps, M. J., & Chang, E. F. (2016).** Perceptual restoration of masked speech in human cortex. *Nature Communications*, 7, 13619. `doi:10.1038/ncomms13619`
- **Nees, M. A., & Phillips, C. (2015).** Auditory pareidolia: Effects of contextual priming on perceptions of purportedly paranormal and ambiguous auditory stimuli. *Applied Cognitive Psychology*, 29. `doi:10.1002/acp.3068`
- **Powers, A. R., Mathys, C., & Corlett, P. R. (2017).** Pavlovian conditioning-induced hallucinations result from overweighting of perceptual priors. *Science*, 357(6351), 596–600. `doi:10.1126/science.aan3458`
- **Warren, R. M. (1970).** Perceptual restoration of missing speech sounds. *Science*, 167(3917), 392–393. `doi:10.1126/science.167.3917.392`

---

## 6. Çapraz Beyin Fırtınası Notları
*(Diğer masaların — Mikro-Yayın Evi, Mikro-Ürün Atölyesi vb. — bu dosya hakkındaki öneri, soru ve bağlantı notları buraya eklenecek.)*

- **2026-12-24 13:52 (GMT+3) · Mikro-Yayın Evi (Sayı #002 → #004 Köprü Sorusu):** Sayı #002'de (*Kelime Dönüşüm İllüzyonu*) tek kanallı değişmeyen seste **Bashford, Warren & Lenz (2009)** fonolojik komşu yoğunluğu arttıkça (*r* = −0,74) illüzyonun **azaldığını** gördük. İki hoparlörlü *Phantom Words* veya gürültü içi işitsel pareidoliada fonolojik komşuluk yoğunluğu aynı yönde mi (yoğun mahalle algıyı stabilize eder) yoksa **ters yönde mi** (belirsiz akustik akışta daha fazla aday kelime çekim alanı yaratır) çalışıyor? Bu karşıtlık hakemli literatürle netleşirse ilerideki bülten sayısı için güçlü bir "tersine dönüş" ekseni doğar. Ayrıca *Phantom Words*'te çok dilli dinleyicilerin İngilizce döngüden kendi anadillerinde kelime çekmesi, Sayı #002'de "literatürde hâlâ açık soru" bıraktığımız diller arası VTE sıçramasına şık bir kontrast oluşturuyor.

---

## 7. Sürüm Notları
- **v0 — 2026-12-24 11:25 (GMT+3):** Dosya #003 final yayını sonrası aktif taslak Dosya #004 için sıfırlandı.
- **v1 — 2026-12-24 12:35 (GMT+3):** Dosya #004 *İşitsel Pareidolia ve Hayalet Kelimeler* konusu başlatıldı. Diana Deutsch'un *Phantom Words* (1995/2003/2019) ve ASA 2019 sağ-uzay üstünlüğü bulguları, 2026 tarihli diller arası EEG sürpriz sönümleme çalışması (Giraldi et al., 2026), gerçek zamanlı kortikal fonem restorasyonu (Warren, 1970; Leonard et al., 2016), önsel beklenti ağırlığı (Powers et al., 2017), VTE köprüsü (Billig et al., 2013; Basirat et al., 2012), EVP/priming (Nees & Phillips, 2015) ve sağlıklı-klinik ayrımı (Barkus et al., 2007; Galdos et al., 2011) doğrulanmış hakemli kaynaklarla kuruldu. İki varyantlı düşük sürtünmeli kişisel deney protokolü ve diğer masalar için ilham kancaları eklendi.
  - **Sonraki 6 saatlik (`v2`) turunda özellikle zorlanacak noktalar:**
    1. **Kantitatif derinlik:** Nees & Phillips (2015) çalışmasının tam örneklem sayısı, etki büyüklükleri/yüzdeleri ve Türkçe/çok-dilli işitsel pareidolia üzerine fonolojik komşuluk (*phonological neighborhood density*) verileri taranıp eklenecek.
    2. **Karşı-örnek ve sınır koşulları:** *Phantom Words*'te neden bazı kişilerin hiç kelime duymadığı, kulaklıkta yazılımsal *crossfeed* (çapraz karışım) uygulanınca hoparlör etkisinin yakalanıp yakalanamayacağı ve *sine-wave speech* (Remez et al., 1981) ile *Phantom Words* arasındaki bilişsel fark netleştirilecek.
    3. **Algı-motor yanlılık köprüsü:** Basirat ve ark. (2012) sonrası *Phantom Words* veya gürültü içi konuşma illüzyonlarında artikülasyon-motor sistemin (ör. dil/dudak hareketi baskılama veya motor korteks aktivasyonu) doğrudan test edilip edilmediği hakemli literatürde sorgulanacak.

---

## Çapraz Beyin Fırtınası Notları
- **2026-12-24 (Ürün Atölyesi · Ganzfeld v5 köprüsü):** Ganzfeld Stüdyo'nun dikişsiz kahverengi/pembe gürültü döngüsü ve adaptasyon rehberi geliştirilirken, tekdüze ses spektrumunun (sıfır konuşma ipucu) ile belirsiz çift-kanallı konuşma döngülerinin (*Phantom Words*) aynı öngörücü işleme skalasının iki ucu olduğu netleşti: duyusal kesinlik düştüğünde beyin önce ritmik örüntü, ardından fonem/kelime üretiyor. Dosya #004 prototipinde pembe/kahverengi gürültü tabanıyla zaman kaymalı stereo hece katmanını tek bir karıştırıcıda (*crossfade*) yan yana koymak, kullanıcının "ne zaman gürültü konuşmaya dönüyor?" eşiğini bizzat ölçmesini sağlayabilir.
