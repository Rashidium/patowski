# Araştırma Masası · Dosya #004 — İşitsel Pareidolia ve Hayalet Kelimeler

| Alan | Değer |
|---|---|
| **Sürüm** | **v5** (Spektral frekans eşleşmesi, uyaran-öncesi alfa/beta uyarılabilirliği, süre-normalize olay yoğunluğu ve final öncesi denetim) |
| **Son Güncelleme** | 2026-12-25 12:30 (GMT+3 / Europe/Istanbul) |
| **Önerilen Final Slug** | `isitsel-pareidolia` |
| **Odak** | Belirsiz gürültü ve çift-kanallı tekrarlayan ses akışları içinde beynin var olmayan kelimeler, melodiler, aksanlar ve konuşma örüntüleri kurması. |
| **Deney Süresi** | 3–5 dk (A/B Eşik & Spektral Kalibrasyon) · 6–10 dk (İki Hoparlörlü *Phantom Words*) · 2 dk (Opsiyonel Kilitlenme Testi) |
| **Durum** | Aktif Taslak (`v5`) · Final yayınına hazır (6 saatlik iterasyon döngüsünde) |

> **30 Saniyelik Özet (TL;DR)**
> - **Ne oluyor?** Duş suyunun uğultusunda, vantilatör sesinde, bozuk bir ses kaydında ya da iki stereo hoparlörden zaman kaymalı tekrarlanan iki heceli bir döngüde (*Phantom Words*, Diana Deutsch), gerçekte orada olmayan net kelimeler, melodiler ve yabancı aksanlı cümleler duyabilirsin.
> - **Neden oluyor?** İşitsel sistem pasif bir mikrofon değil, **öngörücü bir anlam üreticisidir** (*predictive processing*). Akustik sinyal bulanıklaştığında sol frontal dil bölgelerinden inen beklentiler (*priors*) işitsel korteksteki eksik sesi gerçek zamanlı onarır ve uyumsuzluk hata sinyallerini bastırır (Leonard et al., 2016; Giraldi et al., 2026).
> - **Sınır koşulu (Düz gürültü yetmez, fonetik makullük şart):** Nees & Phillips (2015, *N* = 27) çalışmasında kısa denemelerde saf gürültü neredeyse hiç ses algısı üretmezken (*M* = %1), **bozuk konuşma** (%48) ve **EVP klipleri** (%40) bağlamsal hazırlamaya (*priming*) anında tepki verdi; ama dinleyicilerin "ne dendiği" konusundaki uzlaşması yalnızca **%13**'te kaldı. Önerilen ifade ses akışıyla **fonetik olarak makul** değilse telkin çalışmaz (Vokey & Read, 1985; Fraser et al., 2011).
> - **Gerçek dünya riski ve yapışkanlık:** Adli ses deneylerinde bozuk bir kayda eklenen tamamen uydurma bir transkript bile dinleyicilerin **%100**'üne o cümleyi duydurabiliyor (Fraser, 2018, *N* = 76); çürütme sonrası bile kalıcı bir azınlık ilk duyduğu ifadeye tutunuyor (Fraser et al., 2011, *N* = 190). Şarkı sözü illüzyonlarında (*mondegreen*/*soramimi*) ise alternatif sözün nükteli olması ve önceden bilinmesi kilidi iki katına çıkarıyor (Beck et al., 2014).
> - **Müzikal kol ve Yapay Zekâ karşıtlığı:** Duyusal girdi kronik olarak zayıfladığında işitsel korteks boşluğu **müzikle** de doldurabilir (*Musical Ear Syndrome* — Teunisse & Olde Rikkert, 2012; Kumar et al., 2014). Öte yandan insan beyni **sessizlikte susup orta belirsizlikte kişiye özel tahminler** üretirken, Whisper gibi ASR modelleri tam tersine **uzun sessizliklerde** eğitim verisinin klişelerine (*"thank you"*, *"thanks for watching"*) çöker (Koenecke et al., 2024; Barański et al., 2025).
> - **Üçleme sonrası yeni kapı:** Dosya #001 (aynada yüz), Dosya #002 (Kelime Dönüşüm İllüzyonu / VTE) ve Dosya #003 (Ganzfeld Etkisi) *"değişmeyen tek uyaran"* üçlemesini tamamladı. Dosya #004 yeni kapıyı açıyor: **beyin sadece uyaran eksildiğinde değil, ses akışları bulanıklaştığında, çakıştığında ve bağlamla çerçevelendiğinde de boşluğu anlamla doldurur.**

---

## 1. Neden Tuhaf? (Merak Kancası)

Gece geç saatte duş alırken, eski bir vantilatörün karşısında uzanırken ya da yan odadan boğuk bir radyo uğultusu sızarken bir anlığına **biri adını seslenmiş**, fısıltıyla bir cümle kurmuş ya da uzak bir radyodan tanıdık bir melodi çalıyormuş gibi irkildiğin oldu mu? Suyu kapatırsın, oda tamamen sessizdir.

Bu deneyimin adı **işitsel pareidolia** (*auditory pareidolia*) — görsel pareidoliada bulutlarda yüz görmek neyse, belirsiz gürültü ve tekrarlı ses akışlarının içinde konuşma, kelime veya melodi duymak da odur.

Laboratuvar tarafı daha da tuhaf. Psikolog **Diana Deutsch**'un 1995'ten bu yana geliştirdiği ve 2003'te genişlettiği ***Phantom Words* (Hayalet Kelimeler)** illüzyonunda tek bir ses hilesi yoktur: iki heceli tek bir kelime (ör. *"nowhere"*) sol ve sağ hoparlörden **zaman kaymalı** olarak sonsuz döngüde çalınır. İlk birkaç saniyedeki anlamsız ses çorbasının ardından:
- Sol hoparlörden başka bir kelime, sağ hoparlörden bambaşka bir kelime — üstelik **iki farklı ses tonuyla** — konuşuluyormuş gibi gelmeye başlar; sık sık tam ortadan **üçüncü bir akış** belirir.
- Sadece *"nowhere"* dönen bir derste öğrenciler *window, welcome, love me, run away, no brain, rainbow, raincoat, bueno, nombre, mango, Broadway, melting* gibi bambaşka kelimeler bildirmiştir (Deutsch, Dooley & Henthorn, 2019).
- Çok dilli dinleyiciler aynı İngilizce kayıttan kendi anadillerinde kelimeler duyar ve bazen bu kelimelerin kayda gizlice yerleştirildiğine dair ısrarcı bir kesinlik hisseder (Deutsch, 2019).

Üstelik bu yalnızca kulak oyunu değildir: bozuk bir polis dinleme kaydına eklenen tek satırlık hatalı bir transkript, mahkeme salonunda dinleyicilerin hiç söylenmemiş bir itirafı "kendi kulaklarıyla" duymasına yol açabilir (Fraser, 2018).

---

## 2. Beyinde Ne Oluyor? (Bilimsel Mekanizma, Sınır Koşulları ve Karşıtlıklar)

İşitsel pareidolia tek bir mekanizma değildir; öngörücü işlemeden adli hazırlamaya, müzikal yoksunluktan yapay zekâ karşıtlığına uzanan çok katmanlı bir mimarinin ürünüdür:

### A. Öngörücü İşleme ve "Ağır Basan Önsel Beklentiler"
Beyin dış dünyayı yalnızca kulaktan gelen ses dalgalarıyla (aşağıdan yukarıya) değil, **yukarıdan aşağıya tahminlerle** (*top-down priors*) kurar.
- **Powers, Mathys & Corlett (2017, *Science*)**, Pavlovcu koşullama deneyi ve hesaplamalı modellemeyle, belirsiz gürültü içinde var olmayan sesleri duymanın temelinde **algısal önsel beklentilere aşırı ağırlık verilmesinin** (*overweighting of perceptual priors*) yattığını gösterdi.
- **Giraldi ve ark. (2026, *Imaging Neuroscience*, 4, Article 1178)**, diller arası bir müzik illüzyonunda bunu EEG ile doğrudan ölçtü: İngilizce şarkı kesitlerinden önce fonolojik olarak benzeyen ama anlamsal olarak yanlış İtalyanca cümleler okutuldu. Katılımcılar İngilizce şarkıyı İtalyanca metinle uyuşuyor gibi duyduğunda, normalde uyumsuzlukta yükselen **P200 genliği** ve **gama-bant aktivitesi** anlamlı biçimde **zayıfladı**; erken gama tepkisini yukarıdan aşağıya asimilasyonu yansıtan **beta-bant baskınlığı** izledi. Fonolojik olarak makul bir beklenti, beynin *"hayır, bu yanlış!"* diyen hata sinyalini bile kısabiliyor.

### B. Gerçek Zamanlı Fonem Onarımı (Korteks Eksik Sesi Sentezliyor)
Bu mekanizma bir "arıza" değil, gürültülü bir ortamda konuşmayı anlamanı sağlayan bir hayatta kalma yeteneğidir.
- **Warren (1970, *Science*)**, bir cümledeki tek bir konuşma sesini silip yerine öksürük veya ton koyduğunda dinleyicilerin eksik sesi hâlâ duyduklarına inandığını gösterdi (**fonemik restorasyon**). Kritik sınır: Aynı yer *sessizlikle* doldurulduğunda boşluk anında fark edilir; beynin tamamlama yapması için **maskeleyici bir gürültü mazereti** gerekir.
- **Leonard ve ark. (2016, *Nature Communications*)**, insan korteksinden doğrudan elektrot kayıtlarıyla bu tamamlamanın sırasını yakaladı: Önce **sol frontal dil korteksi** kişinin duyacağını bildireceği kelimeyi öngörüyor; ardından **bilateral işitsel korteks**, eksik konuşma sesini akustik-fonetik düzeyde **gerçek zamanlı olarak sentezliyor**.

### C. Fonolojik Komşuluk Yoğunluğunda "Tersine Dönüş" ve VTE Köprüsü
Dosya #002'deki **Kelime Dönüşüm İllüzyonu (VTE)** ile *Phantom Words* / gürültü pareidoliası kardeş fenomenlerdir ama sözcüksel mahalle baskısı açısından **ters yönde** çalışırlar:
- **Ayrıştırma vs. Kaynaşma:** **Billig ve ark. (2013, *Current Biology*)**, tekrarlanan kelimelerde baştaki `/s/` sesinin ayrı bir işitsel akışa kopabildiğini (*auditory streaming*) ve bunun üst düzey sözcük bilgisiyle büküldüğünü gösterdi. VTE'de tek ve net bir kelime tekrar edilerek *parçalanır*; *Phantom Words*'te iki kaydırılmış kanal havada karışarak **belirsiz bir hece havuzu** yaratır ve beyin bu parçaları zihinsel sözlüğündeki adaylara **kaynaştırır**.
- **Yoğun mahallenin rol değişimi:**
  - *Net tekrarlanan VTE'de:* **Bashford, Warren & Lenz (2008/2009, *JASA*)**, tek açık CV hecesinde frekans ağırlıklı fonolojik komşuluk yoğunluğu (**FWND**) yükseldikçe illüzyon süresinin **azaldığını** (yoğun mahallenin ilk net algıyı çıpalayıp stabilize ettiğini), ancak ilk dönüşümlerin yine sözcüksel ikame komşuluğuyla güçlü örtüştüğünü (*r* = +0,82, *p* < 0,0001) gösterdi.
  - *Gürültülü / bozuk konuşmada:* **Luce & Pisoni (1998, *Ear and Hearing*)**, **Komşuluk Aktivasyon Modeli (NAM)** ile tam tersini ortaya koydu: sinyal gürültüyle maskelendiğinde **yoğun mahalledeki kelimeler** çok sayıda fonetik rakibi aynı anda aktive ettiği için **daha yavaş ve daha hatalı** tanınır — yani yoğun mahalle koruyucu çıpa olmaktan çıkıp **rakip yanlış kilitlenmelerin kalabalık çekim havuzuna** dönüşür.
  - *Açık deneysel sınır:* FWND'nin doğrudan *Phantom Words* düzeneğinde manipüle edildiği hakemli bir çalışma henüz yayımlanmamıştır; bu nedenle NAM → *Phantom Words* geçişi test edilebilir bir hipotez olarak not edilmelidir.

### D. Algı-Motor Köprüsü: Motor Sistem Her İllüzyonda Devrede mi?
**Basirat, Schwartz & Sato (2012, *Phil. Trans. R. Soc. B*)** ve **Sato ve ark. (2006, *Perception & Psychophysics*)**, VTE'de motor sistem için keskin bir sınır çizdi:
- Fransızca konuşanlar tekrarlanan anlamsız heceleri **sesli** (Deney 2) veya **iç sesle** (Deney 3) ürettiklerinde dönüşümler artikülasyon kararlılığına doğru asimetrik biçimde kaydı; ancak aynı uyaranlar **tamamen pasif dinlemede** (Deney 4) verildiğinde bu asimetri **kayboldu**.
- *Anlamı:* *Phantom Words* veya beyaz gürültü pareidoliasında doğrudan artikülasyon baskılama (*articulatory suppression*) test eden bir çalışma henüz literatürde yer almamaktadır; mevcut görüntüleme/EEG bulguları ağırlıklı olarak **temporal işitsel korteks** (Barkus et al., 2007; Schepers et al., 2016) ve **sol frontal öngörücü sistem** (Leonard et al., 2016) etrafında toplanır. Motor sistemin pasif *Phantom Words* dinleyişine sızıp sızmadığı açık bir sorudur (aşağıdaki protokolde 60 saniyelik opsiyonel bir mini-bonusla denenebilir).

### E. Sağ Uzay Üstünlüğü ve Yarımküre İzi
**Deutsch, Dooley & Henthorn (2019, 178. ASA Toplantısı, *JASA*, *N* = 40)**, 20 sağlak ve 20 sağlak-olmayan katılımcıya 7 *Phantom Words* dizisi dinletti; her grubun yarısı hoparlörlere **öne**, yarısı **arkaya** dönük oturdu.
- **Sonuç:** Sağ elini kullananlar — öne de baksalar, arkaya da baksalar — hayalet kelimeleri anlamlı biçimde **sağ taraftan** daha sık bildirdi; sağlak-olmayanlarda anlamlı yön farkı çıkmadı.
- **Anlamı:** Sağ uzaydan gelen bilgi öncelikle sol yarımkürede (çoğu sağlakta dil baskın yarımküre) işlenir. Yaş, cinsiyet veya müzik eğitimi süresi yön etkisinde anlamlı fark yaratmadı.

### F. Bağlamsal Hazırlama (Priming), EVP ve İki Kritik Sınır Koşulu
**Joe Banks (*Rorschach Audio*, 2012)** ve **Nees & Phillips (2015, *Applied Cognitive Psychology*, 29(1), 129–134)**, sözde paranormal ses kayıtlarının (*EVP*) temelinde işitsel pareidolia ve **bağlamsal hazırlamanın** yattığını kantitatif olarak gösterdi:
- **Nees & Phillips (2015, *N* = 27):** Katılımcılara net konuşma (34), bozuk konuşma (33), *Ghost Adventures* EVP klipleri (32) ve saf akustik gürültü (34) dinletildi; yarısına "paranormal EVP", diğer yarısına "gürültülü ortamda konuşma anlaşılırlığı" yönergesi verildi.
  - **Hazırlama etkisi:** Paranormal yönerge alanlar genel olarak daha fazla ses duyduğunu bildirdi (*M* = **%51** vs. **%43**; *F*(1, 25) = 4,26, *p* < 0,05, kısmi *η²* = 0,15).
  - **Pareidolia eşiği (Etkileşim, *F*(1,74, 43,50) = 4,24, *p* < 0,05, *η²* = 0,15):** Hazırlama yalnızca **EVP** (%40) ve **bozuk konuşmayı** (%48) yukarı çekti; **net konuşmada** (%99) tavan, **saf gürültüde** (%1) taban etkisi oluştu. Kısa dinlemelerde düz gürültü yetmiyor; beyin en çok **orta düzey akustik belirsizlikte** (konuşma benzeri spektral dalgalanmalarda) pareidolia üretiyor.
  - **İçerik uzlaşması çöküyor (*F*(2, 89) = 338,33, *p* < 0,001, *η²* = 0,88):** "Ne dendiği" uzlaşması net konuşmada **%95**, bozuk konuşmada **%19**, EVP'de **%13**'e düştü. 864 EVP denemesinin yalnızca **8'inde (%0,9)** katılımcılar TV altyazısıyla aynı kelimeyi yazdı. İki grup da paranormal inanç ölçeğinde şüpheciydi (*p* > 0,05) — **hazırlama etkisine düşmek için inançlı olmak gerekmiyor.**
- **Karşı-örnek 1 — *Sine-Wave Speech* ile fark:** **Remez ve ark. (1981, *Science*)** ve **Davis ve ark. (2005, *JEP: General*)** gösterdi ki üç saf sinüs dalgasına indirgenmiş konuşmada (*sine-wave speech*) ses dalgasının içinde **nesnel olarak kodlanmış gerçek bir cümle vardır**; önsel beklenti o gerçek sinyali açığa çıkarır (maske kaldırma). *Phantom Words* ve EVP'de ise duyulan kelimeler kayıtta **yoktur**.
- **Karşı-örnek 2 — Neden bazıları hiç duymaz ve kulaklık neden yetmez?** Düşük önsel beklenti ağırlığı (Powers et al., 2017), kararlı sol temporal alfa aktivitesi (Schepers et al., 2016) veya analitik-akustik odaklanma hayalet kelimeyi bastırır. Kulaklık ise sol ve sağ kanalı tamamen yalıttığı için hoparlörlerdeki **havada fiziksel karışma + oda yansıması + baş hareketi (HRTF)** etkisini yok eder; yazılımsal *crossfeed* bu karışımı yalnızca kısmen telafi edebilir.

### G. Adli Ses Bilimi, *Backmasking*, *Mondegreen* ve Üç Kademeli Tersinirlik Spektrumu
İşitsel pareidolia hukukta masumları mahkûm edebilen, müzikte ise milyonlarca kişinin aynı şarkı sözünü yıllarca yanlış duymasına yol açan bir **algı kilidi** üretir:
- **Adli transkript hazırlaması:**
  - **Fraser, Stevenson & Marks (2011, *IJSLL*, *N* = 190; Grup A *n* = 96, Grup B *n* = 94):** Gerçek bir cinayet davasının bozuk acil çağrısında hazırlamasız yalnızca **1 kişi** *"I shot the prick"* duyarken, öneri sunulduğunda oran yaklaşık **üçte bire** fırladı (*χ²*(6) = 86,1, *p* < 0,05). Deney sonunda beraat ve güvenilmezlik açıklaması ("Tam Hikâye") yapılınca bir kesim çözülse de **17 kişi** son kararında hâlâ bu ifadeye tutundu; Grup B'ye ifade ilk kez *"güvenilmez iddia"* diye aktarıldığı hâlde **11 kişi (%12)** bunu seçti (*χ²*(6) = 21,5, *p* < 0,05). Bu ifadeyi duyanlar sanığı anlamlı biçimde daha suçlu buldu (*t*(188) = 5,56, *p* < 0,001). **Fonetik sınır:** Ses sinyaliyle çelişen *"He shot them all"* önerisini iki gruptan toplamda yalnızca **1 kişi** duydu.
  - **Fraser (2018, *Australian Journal of Forensic Sciences*, *N* = 76):** Bozuk gizli polis kaydında hazırlamasız dinlemede **%0** duyulan polis transkriptine (*"at the start we made a pact"*) karşılık, hazırlama sonrası polis grubunun **%28**'i bu cümleyi, araştırmacının tamamen uydurduğu *"Adelaide bank account"* grubunun ise **%100**'ü (%68 kesinlikle, %32 sanırım) o uydurma cümleyi duyduğunu bildirdi.
- ***Backmasking* ve *Mondegreen* / *Soramimi*:**
  - **Vokey & Read (1985, *American Psychologist*):** Ters çevrilmiş *Jabberwocky* ve *23. Mezmur* kayıtlarında fonetik-yakın 12 öneri (ör. *"I saw Satan"*) yönlendirildiğinde katılımcılar bunları **%84,6** oranında doğru pasajda duydu (şans %50), uyumsuz kontrol ifadelerini ise duymadı. Kaydı 5 kez dinleyip 6. turda hedefi duyduğunu söyleyenlerin **%81,5**'i bunu önceki 5 turda hiç fark etmediğini, ilk kez yönlendirilince duyduğunu bildirdi.
  - **Beck, Kardatzki & Ethofer (2014, *PLOS ONE*, *N* = 23):** 41 İngilizce ve 20 Almanca şarkıda görsel ipucu kaldırıldıktan sonraki turda bile dil-içi (*mondegreen*) **%42,6 ± 3,8**, diller-arası (*soramimi*) **%33,5 ± 3,8** yanlış algı sürdü (*t*(22) = 2,62, *p* < 0,05). Şarkıyı çok iyi bilmek **hiç koruma sağlamadı** (*p* > 0,05); buna karşılık alternatif sözü önceden bilmek kilitlenmeyi iki katına çıkardı (**%72,1 vs. %40,5**; **%74,0 vs. %30,0**, *p* < 0,001) ve alternatif söz ne kadar **nükteli** bulunursa illüzyon o kadar güçlendi (*r* = 0,55–0,58, *p* < 0,001).

| Fenomen | Kayıtta Gerçek Mesaj Var mı? | Kilitlenme Tipi | Deneysel Kanıt |
|---|---|---|---|
| **VTE (Dosya #002)** | Evet (tek net kelime) | **Çift yönlü, tersinir salınım** (*saka ↔ kasa*) | Orijinal kelime bilinse de algı iki kutup arasında gidip gelir (Bashford et al., 2009). |
| **Adli Transkript, *Backmasking* & *Mondegreen* (Dosya #004)** | Hayır (belirsiz akustik örtüşme) | **Yapışkan ama kısmen tersinir kilitlenme** | Güçlü çürütme bazılarını çözer; kalıcı bir azınlıkta ve nükteli/bilinen sözlerde kilit sürer (Fraser et al., 2011; Beck et al., 2014). |
| ***Sine-Wave Speech* (Karşı-örnek)** | Evet (nesnel formant kodlaması) | **Tek yönlü, neredeyse geri alınamaz çözülme** | Bir kez çözülünce beyin sinyali yeniden saf ıslık olarak duymakta zorlanır (Remez et al., 1981; Davis et al., 2005). |

### H. Müzikal Pareidolia ve *Musical Ear Syndrome* (Ganzfeld ↔ Pareidolia Köprüsü)
İşitsel pareidolia yalnızca konuşma üretmez; duyusal girdi kronik olarak zayıfladığında işitsel korteks boşluğu **melodi, koro veya enstrümantal müzikle** de doldurabilir (*Musical Ear Syndrome* / işitsel Charles Bonnet benzeri *deafferentation* olgusu):
- **Teunisse & Olde Rikkert (2012, *American Journal of Geriatric Psychiatry*, 20(12)):** Odyometriye başvuran ve çoğunluğu hafif–orta düzey işitme kaybına sahip **194** hastanın **7'sinde (%3,6)** hiçbir psikiyatrik bozukluk olmaksızın müzikal halüsinasyonlar saptandı; olgu kadın cinsiyet ve ağırlıklı **sol kulak** işitme kaybıyla anlamlı biçimde ilişkiliydi.
- **Kumar, Sedley, Barnes, Friston & Griffiths (2014, *Cortex*, 52, 86–97):** MEG kaynak analiziyle, müzikal halüsinasyonların kısa müzik maskelemesiyle geçici olarak bastırılabildiğini (*residual inhibition*) ve halüsinasyon güçlendikçe **sol anterior süperior temporal girusta gama-bant**, **motor ve posteromedial kortekste beta-bant** gücünün yükseldiğini gösterdi. Yazarlar (aralarında öngörücü kodlama kuramcısı Karl Friston'la birlikte) bu tabloyu, periferik işitme girdisi azaldığında **öngörücü kodlama hiyerarşisindeki karşılıklı mesajlaşmanın kendi kendini sürdürmesi** olarak açıklıyor — Dosya #003'teki Ganzfeld duyusal tekdüzeliğinin doğrudan işitsel-müzikal karşılığı.

### I. İnsan Beyni vs. Yapay Zekâ ASR: "Beyin Neden Bir Whisper Değildir?"
Modern konuşma tanıma (ASR) modellerinin de sessizlikte veya gürültüde "hayalet altyazı" üretmesi ilk bakışta insan işitsel pareidoliasına benzer görünür — ancak hakemli veriler ikisinin **kritik noktalarda tam tersi çalıştığını** gösterir:
- **Koenecke ve ark. (2024, *ACM FAccT '24*):** Varsayılan OpenAI Whisper API'den geçirilen **13.140** ses kesitinin **%1,4'ünde (187 kesit)** kayıtta hiç bulunmayan tam cümle halüsinasyonları saptandı. Halüsinasyon oranı afazili konuşmacılarda (**%1,7**) kontrol grubuna (**%1,2**) kıyasla daha yüksekti ve temel tetikleyici konuşma içindeki **uzun ses-dışı (*non-vocal*) duraklamalardı**. Halüsinasyonların **%38'i** şiddet, yanlış ilişkilendirme veya sahte otorite (*"Thank you for watching!"*) gibi açık zararlar içeriyordu.
- **Barański ve ark. (2025, *IEEE ICASSP 2025* / arXiv:2501.11378):** Konuşma içermeyen (*non-speech*) ses ve sessizlik kesitlerinde Whisper'ın halüsinasyonları eğitim verisindeki yüksek frekanslı YouTube/altyazı klişelerine yığılıyor: **`"thank you"` (%24,76)**, **`"thanks for watching"` (%10,32)**, **`"thank you for watching"` (%2,58)**, **`"subtitles by the amara org community"` (%0,46)**.

| Boyut | İnsan İşitsel Pareidoliası | Whisper (Encoder–Decoder ASR) |
|---|---|---|
| **Ana tetikleyici** | **Orta düzey belirsizlik + maskeleyici gürültü** (saf gürültüde %1 taban; sessizlik onarımı kırar — Warren, 1970; Nees & Phillips, 2015). | **Sessizlik ve uzun ses-dışı duraklamalar** (konuşmasız aralık uzadıkça halüsinasyon artar — Koenecke et al., 2024). |
| **Önsel beklenti (*prior*)** | Anlık bağlam, fonetik makullük, nükte/duygu ve kişisel zihin yüküyle **dinamik**. | Eğitim derlemindeki yüksek frekanslı YouTube/altyazı kalıplarıyla **statik**. |
| **Çıktı çeşitliliği** | Kişiye özel, dağınık (dinleyiciler arası uzlaşma **%13** — Nees & Phillips, 2015). | Dar bir *Bag of Hallucinations* havuzuna çöker (**%24,76** *"thank you"*, **%10,32** *"thanks for watching"* — Barański et al., 2025). |

### J. Spektral Eşleşme ve Uyaran-Öncesi Alfa/Beta Uyarılabilirliği ("Çift Kapı" Modeli)
Gürültüde hayalet kelime veya melodi her seste ve her saniyede eşit olasılıkla belirmez; iki koşulun — dışarıdaki **spektral malzemenin** ve içerideki **anlık kortikal uyarılabilirliğin** — aynı pencerede buluşması gerekir:
- **Aşağıdan-yukarı spektral eşleşme (Laloyaux ve ark., 2022, *Cognitive Neuropsychiatry*, 27(4), 255–272; *N* = 52 sağlıklı katılımcı):** Cümle sonundaki kelime ya **konuşma frekans bandındaki gürültüyle** ya da **konuşma dışı frekans bandındaki gürültüyle** maskelendi (veya kelime olmaksızın yalnızca gürültü verildi). Daha liberal karar ölçütü (*liberal decision bias* — kelime yokken "duydum" deme eğilimi) ve daha düşük ayırt etme gücü, **yalnızca konuşma frekans bandındaki gürültü + yüksek anlamsal beklenti** birleştiğinde anlamlı biçimde ayrıştı; konuşma dışı frekanslarda aynı etki ortaya çıkmadı. Benzer biçimde **Bashford & Warren (1987, *Perception & Psychophysics*, 42(2), 114–121)**, işitsel indüksiyonla eksik konuşma parçasının sentezlenebilmesi için maskeleyici gürültünün o konuşma bandında yeterli spektral enerji taşıması gerektiğini gösterdi. Bu nedenle beyaz (0 dB/oktav), pembe (−3 dB/oktav, 1/*f*) ve kahverengi (−6 dB/oktav) gürültü arasındaki fark yalnızca "kulak konforu" değildir: pembe gürültü enerjisini konuşma formantları ve müzikal harmoniklerle örtüşen orta-alçak bantlara yoğunlaştırırken, kahverengi gürültü yüksek frekanslı ünsüz ipuçlarını sertçe bastırır *(not: üç gürültü renginin sahte-konuşma eşiğini tek deneyde başa-baş ölçen doğrudan bir psikoakustik çalışma literatürde hâlâ sınırlıdır; bu yüzden Varyant A'daki 3 turluk tarama birey-içi keşif olarak kurgulanır)*.
- **İçeriden açılan uyaran-öncesi alfa/beta penceresi:**
  - **Barraza, Jaume-Guazzini & Rodríguez (2016, *Neuroscience Letters*, 622, 24–29):** VTE'de kelime sıçramasından **300–50 ms önce** başlayan yerel **alfa senkronizasyon çözülmesi** (ardından 0–80 ms erken beta senkronizasyon artışı), algısal yeniden örgütlenmenin dış ses değişmeden içeriden hazırlandığını gösterdi.
  - **Müller, Keil, Obleser, Schulz, Grunwald, Bernays, Huppertz & Weisz (2013, *NeuroImage*, 79, 383–393):** MEG ve intrakraniyal kayıtlarla, **pembe gürültü** kesintileri boyunca tanıdık müziği yanılsamalı biçimde duymaya devam etmenin **işitsel alfa gücünde düşüş** (artmış işitsel korteks uyarılabilirliği) ve **sağ işitsel korteks ile mediyal temporal lob (bellek) arasında eşzamanlı senkronizasyonla** birlikte seyrettiğini kanıtladı.
  - **Leske ve ark. (2014, *NeuroImage*, 88, 69–78):** Çentikli gürültü sonrası Zwicker tonu illüzyonunda, işitsel korteksteki **alfa–beta gücü (10–20 Hz)** düştükçe aynı fiziksel uyaran altında bile algılanan yanılsama şiddeti parametrik olarak yükseldi.
  - **Iemi, Chaumon, Crouzet & Busch (2017, *Journal of Neuroscience*, 37(4), 807–819):** Sinyal algılama kuramı (SDT) çerçevesinde, uyaran-öncesi alfa gücündeki düşüşün duyusal keskinliği (*sensitivity*) artırmak yerine **taban uyarılabilirliği** yükselterek **daha liberal bir algılama ölçütü** (daha fazla isabet *ve* daha fazla sahte alarm) ürettiğini gösterdi *(görsel EEG'de; işitsel karşılığı Müller et al., 2013 ve Leske et al., 2014 ile örtüşüyor)*.

### K. Sağlıklı Beyin vs. Klinik Sınır (Sıfır Damgalama, Net Ayrım)
"Gürültüde ses veya melodi duymak bir bozukluk işareti mi?" — **Hayır.**
- **Barkus ve ark. (2007, *BJP Suppl.*):** 1.206 kişilik klinik-olmayan havuzdan seçilen 68 sağlıklı katılımcıda beyaz gürültü içi sahte konuşma algısı ölçüldü; fMRI'da (*N* = 8) **süperior ve orta temporal kortekste** (*p* < 0,001) gerçek konuşma işleme bölgelerine benzer aktivasyon görüldü.
- **Galdos ve ark. (2011, *Schizophrenia Bulletin*, *N* = 365):** Beyaz gürültüde konuşma illüzyonu psikoz yatkınlığıyla artsa da (*OR* = 4,0; %95 GA: 1,4–11,7) hasta–kontrol ayrımı nötr kelimelerden çok **duygusal yüklü (*affectively salient*)** konuşma illüzyonlarında keskinleşti.
- **Schepers ve ark. (2019, *Frontiers in Psychiatry*, *N* = 3.678):** Ailesel risk ekseninde doğrusal ilişki oldukça mütevazıydı (*OR* = 1,11; *p* = 0,019), tek başına kardeşlik statüsüyle anlamlı fark çıkmadı (*OR* = 0,93; *p* = 0,360); etki esas olarak ek risk etkenleriyle etkileştiğinde yükseldi.
- **Özet sınır:** Gürültüde veya tekrarlı seste ara sıra kelime/melodi yakalamak sağlıklı örüntü arama motorunun normal çalışmasıdır. Klinik anlamlılık; kontrol dışı, yoğun duygusal sıkıntı yaratan ve gürültü kesildiğinde de süren yaşantılarda başlar.

---

## 3. Kişisel Algı Deneyi Protokolü (3–10 Dakika · ADHD Dostu · Sıfır Suçluluk)

Bu deney bir performans testi değil; beyninin **ses tamamlama motorunu** iş üstünde yakalamak için düşük sürtünmeli kısa keşif turlarıdır. O an enerjine hangisi uyuyorsa sadece onu yap.

### Sıfır Suçluluk ve ADHD Dostu Kurallar
- **90. saniyede sıkılırsan dur:** İlk 90 saniye bile örüntü arama eşiğini ve gürültüden konuşmaya geçiş noktasını görmek için yeterlidir.
- **Hiç kelime duymamak da değerli veridir:** Saf gürültüde taban etkisi (%1) tamamen normaldir; o an analitik-akustik odakta kaldığını gösterir, asla "başarısızlık" değildir.
- **Yazarken mükemmeliyet yok:** Kulağına çarpan ilk ham heceyi, kelimeyi veya melodiyi karala; "saçma" görünenler en iyi veridir.

---

### Varyant A: 3–5 Dakikalık Sıfır Ekipmanlı "A/B Eşik & Spektral Renk" Turu
*Ne zaman?* Hemen şimdi, ek kurulum istemediğinde.
1. **Konforlu kalibrasyon (30 sn):** Duş suyu, vantilatör ya da telefon/bilgisayardan **rahat konuşma altı, kulak yormayan bir düzeyde** (kulaklıkta −18…−9 dB göreli konfor bandı gibi) **pembe veya kahverengi gürültü** aç.
2. **A Bölümü — 1. Dakika (Kontrol / Saf Gürültü):** Sese odaklanmadan akmasına izin ver. Büyük ihtimalle net kelime yerine yalnızca ritmik dalgalanmalar duyacaksın (Nees & Phillips'in %1 taban etkisi).
3. **B Bölümü — 2. Dakika (Bağlamsal Hazırlama veya Genlik Modülasyonu):** Ses düzeyini artırmadan iki şeyden birini yap: ya zihninde *"yan odada çok kısık sesli bir radyo açık olsaydı sesi nasıl sızardı?"* diye merak et, ya da elini hoparlör/kulağın önünde saniyede 2–3 kez hafifçe açıp kapatarak **konuşma benzeri genlik dalgalanması** yarat. Fısıltı, konuşma konturu veya uzak bir melodi aniden beliriyor mu?
4. **3. Dakika — Anlık Kesinti:** Sesi aniden durdur; az önce "kesin bir fısıltı/ritim vardı" hissinin bir milisaniyede buharlaşmasını izle.
5. **Opsiyonel 3 Turluk Spektral Hassasiyet Profili (+2 dk veya 3 farklı gün):** Aynı konfor düzeyinde **Beyaz (0 dB/oktav) → Pembe (−3 dB/oktav) → Kahverengi (−6 dB/oktav)** gürültüyü 60'ar saniye dene. Konuşma/müzik bantlarıyla örtüşen pembe gürültüde mi, yüksek frekanslı beyaz gürültüde mi, yoksa boğuk kahverengi gürültüde mi ilk hayalet kelime veya melodi daha erken beliriyor? *(Laloyaux et al., 2022 & Müller et al., 2013 ışığında kendi birey-içi spektral hassasiyet profilin!)*

---

### Varyant B: 6–10 Dakikalık İki Hoparlörlü *Phantom Words* Protokolü (Türkçe Fonotaktik Havuzlu)
*Ne zaman?* İki ayrı hoparlörün varken. **Önemli:** Kulaklık kanalları ayırdığı için illüzyonu zayıflatır; amaç iki kanaldaki sesin **havada karışmasıdır** *(yalnızca kulaklığın varsa yazılımsal crossfeed kısmi bir versiyon sunar)*.

#### Türkçe Konuşanlar İçin Önerilen 2 Heceli Fonotaktik Havuz
Üç ilke: **(1)** Açık CV veya tek-sonorant kapanışlı hece sınırı, **(2)** geniş komşuluklu `/a-e/` çekirdekleri, **(3)** %50 zaman kaymasında verimli çapraz eşleşme:

| Kayıt Kelimesi | Sol / Sağ Kaydırılmış Çakışma | Çapraz Birleşmeden Doğabilecek Olası Çekim Alanları (Örnek) |
|---|---|---|
| **`ner-de`** | `ner-de` + `de-ner` | *dener, neden, nereden, eder, derne, rende* |
| **`ka-la`** | `ka-la` + `la-ka` | *kala, laka, alak, kalak, alka, kalk* |
| **`sa-ba`** | `sa-ba` + `ba-sa` | *basa, sabah, abas, basak, asab, sapa* |
| **`ka-ra`** | `ka-ra` + `ra-ka` | *kara, arka, arak, karak, raka, ara* |
| **`ge-ce`** | `ge-ce` + `ce-ge` | *gece, ece, geçer, hece, nece* |

1. **Kurulum (1 dk):** İki hoparlörün ortasına, 1–1,5 m uzağa otur (dengeli, kulak yormayan seviye). Kâğıda 3 sütun çiz: **`SOL`** | **`ORTA`** | **`SAĞ`**. Diana Deutsch'un kamuya açık *Phantom Words* demolarını ya da yukarıdaki Türkçe kelimelerden birinin %50 offset'li stereo döngüsünü aç.
2. **Tur 1 — Öne Dönük (2–3 dk):** İlk 15–20 saniye ses çorbası normaldir. Beliren her kelime, hece veya aksanı geldiği yöne (`SOL` / `ORTA` / `SAĞ`) hızlıca yaz. **İpucu:** Başını 5–10 cm yana kaydır; oda girişimi değiştiği için kelimenin aniden şekil değiştirdiğini görebilirsin.
3. **Mola (30 sn):** Sesi durdur. Türkçe mi, İngilizce mi, yoksa o gün aklını kurcalayan bir tema mı baskın?
4. **Tur 2 — Yön Kontrolü (2–3 dk, opsiyonel):** Sandalyeni 180° çevirip hoparlörlere **sırtını dön** ve yine **kendi bedenine göre** `SOL` / `ORTA` / `SAĞ` not al. Sağlaksan hoparlörler yer değiştirdiği hâlde kelimeler hâlâ **kendi sağından** mı daha sık geliyor? (Deutsch et al., 2019 mini-replikasyonu.)
5. **Mini-Bonus — 60 Saniyelik Artikülasyon Baskılama (Opsiyonel):** Kayıt akarken dilinin ucunu hafifçe dişlerinin arasında tut ya da kısık bir *"mmmm"* mırıldan. Motor sistemi meşgul etmek *Phantom Words*'ü yavaşlatıyor mu, yoksa hiç etkilemiyor mu? (Sato et al., 2006 sınırı testi.)

---

### Varyant C (Opsiyonel · 2 Dakika): "Geri Alabiliyor musun?" Kilitlenme Mini-Testi
1. Bilmediğin bir dilde (veya çok boğuk) 10 saniyelik bir şarkı/konuşma kesitini **altyazısız** 2 kez dinle ve ne duyduğunu tek kelimeyle yaz.
2. O kesit için komik bir *mondegreen*/*soramimi* altyazısını oku (ya da kendi kaydettiğin 3 saniyelik Türkçe cümleyi ters çevirip fonetik-yakın bir cümle yakıştır) ve 1 kez daha dinle.
3. **Kilitlenme testi:** Yazıyı kapatıp 4. kez dinle ve **ilk anlamsız hâliyle** duymaya çalış. Serbest kalabiliyor mu (VTE gibi tersinir), yoksa yapışıp kaldı mı?

### Gözlem Kartı (Deney Sonrası 60 Saniyelik Özet)

| Eksen | Gözlem |
|---|---|
| **1. Mekânsal Dağılım & Yoğunluk** | Toplam: `Sol: ___` · `Orta: ___` · `Sağ: ___` · Süre: `___ dk` → **`___ olay/dk`** *(farklı uzunluktaki turları adil karşılaştırmak için)* |
| **2. Spektral & Zaman Eğimi** | En düşük eşikli renk (`Beyaz / Pembe / Kahverengi`) · Tür (`Hece / Anadil / Yabancı aksan / Melodi`) · İlk yarım vs. ikinci yarım: `Hızlandı / Sabit / Azaldı` |
| **3. Sürpriz ve Kilitlenme** | En "gerçek" gelen tek kelime/melodi hangisiydi? Baş hareketi, artikülasyon baskılama veya yazıyı kapatmak kilidi açabildi mi? |

---

## 4. Ham İlham Kancaları (Diğer Masalar İçin)

### Mikro-Yayın Evi İçin Anlatı Kancaları
1. **"Beyin Neden Bir Whisper Değildir?" (İnsan vs. Yapay Zekâ Halüsinasyon Kutusu):** İnsan beyninde sessizlik fonemik onarımı kırar ve saf gürültüde konuşma algısı %1'de kalır (Warren, 1970; Nees & Phillips, 2015); Whisper'da ise tam tersine **uzun sessizlikler** halüsinasyonu tetikler ve model eğitim derlemindeki klişelere (**%24,76** *"thank you"*, **%10,32** *"thanks for watching"*) çöker (Koenecke et al., 2024; Barański et al., 2025). İnsan beyni bağlamla **kişiye özel** hikâye yazar (uzlaşma %13), ASR ise istatistiksel alışkanlığını tekrarlar.
2. **"Bir Kez Duyunca Neden Geri Alamıyorsun? — Üç Kademeli Tersinirlik Spektrumu" (Sayı #002 → #004 Köprüsü):** VTE'de çift yönlü tersinir salınım (*saka ↔ kasa*), *sine-wave speech*'te tek yönlü geri alınamaz çözülme, adli transkript (Fraser et al., 2011) ve *mondegreen*/*soramimi*'de (Beck et al., 2014) ise tam ortada duran **yapışkan kilitlenme** — üstelik nükteli sözlerde kilit iki kat sıkılaşıyor.
3. **"Mahkeme Salonunda %100'lük Uydurma Cümle ve Ters Şarkıların %81,5'lik Sırrı":** Fraser (2018) uydurma transkriptte **%100**, Vokey & Read (1985) 5 dinleme sonrası ilk kez yönlendirmeyle duyanlarda **%81,5**, Nees & Phillips (2015) EVP–TV altyazı eşleşmesinde **%0,9** — tek hikâyede üç çarpıcı deneysel rakam.
4. **"Duşta Çalan Hayalet Radyo — Müzikal Pareidolia ve *Musical Ear Syndrome*":** Ganzfeld'deki duyusal tekdüzelik (Dosya #003) kronik işitme kaybıyla birleştiğinde beynin öngörücü kodlama hiyerarşisi kendi kendine müzik çalmaya başlayabiliyor (Teunisse & Olde Rikkert, 2012, %3,6; Kumar et al., 2014, MEG + Friston modeli).
5. **"Çift Kapı: Doğru Gürültü Rengi × Alfa Düşüş Penceresi" (Sayı #002 → #004 Nörofizyoloji Köprüsü):** Hayalet kelimeler ne tek başına gürültüden ne tek başına hayal gücünden doğar; dışarıda gürültü konuşma frekans bandına girdiğinde (Laloyaux et al., 2022) ve içeride işitsel alfa/beta gücü düşerek karar ölçütünü gevşettiğinde (Barraza et al., 2016; Müller et al., 2013; Leske et al., 2014; Iemi et al., 2017) iki kapı aynı anda açılır.

### Mikro-Ürün Atölyesi İçin Etkileşimli Araç Fikirleri
1. ***Gürültüden Hayalete* Birey-İçi Spektral Eşik Kalibratörü (Ganzfeld v6–v8 Tabanlı):** Ganzfeld Stüdyo'daki −18…−9 dB konfor kalibrasyonu, 3+ oturumluk kişisel karşılaştırma ve **süre-normalize olay yoğunluğu (`olay/dk`)** şablonunu temel alan A/B modülü: Kullanıcı 3+ kısa turda **Beyaz (0 dB/oktav) / Pembe (−3 dB/oktav) / Kahverengi (−6 dB/oktav)** ile hafif genlik-modüle veya zaman kaymalı stereo hece akışı arasında *crossfade* yaparak **"hangi gürültü renginde ve dakikada kaç olay yoğunluğuyla hayalet kelime/melodi eşiğim düşüyor; ilk yarıdan ikinci yarıya adaptasyon eğimi hızlanıyor mu?"** profilini çıkarır.
2. ***Phantom Loop Lab* (Türkçe Fonotaktik Paketli Web Audio Aracı):** Mikrofonla 1 saniyelik 2 heceli kelime kaydedip (veya hazır `ner-de`, `ka-la`, `sa-ba`, `ka-ra`, `ge-ce` paketlerinden seçip) %50 offset'le stereo hoparlörden çalan; **Sol / Orta / Sağ** hızlı etiketleme, "Öne vs. Arkaya Dönük" dağılım grafiği ve kulaklık uyarısıyla birlikte opsiyonel yazılımsal *crossfeed* sunan etkileşimli laboratuvar.
3. ***Adli Transkript & Mondegreen Kilit* vs. *Sine-Wave Pop-Out* İkili Demoları:** Önce yazısız, sonra iki fonetik-makul altyazı seçeneğiyle anında kilitlenen ve yazı kapatıldığında "geri alabiliyor musun?" ölçümü yapan pareidolia demosu; hemen arkasından gerçek cümlenin üç sinüs dalgasına indirgenmiş *sine-wave speech* karşı-örneği.

---

## 5. Doğrulanmış Kaynakça

- **Banks, J. (2012).** *Rorschach Audio: Art & Illusion for Sound*. London: Strange Attractor Press.
- **Barański, M., Jasiński, J., Bartolewska, J., Kacprzak, S., Witkowski, M., & Kowalczyk, K. (2025).** Investigation of Whisper ASR hallucinations induced by non-speech audio. *IEEE ICASSP 2025* / `arXiv:2501.11378`.
- **Barkus, E., Stirling, J., Hopkins, R., McKie, S., & Lewis, S. (2007).** Cognitive and neural processes in non-clinical auditory hallucinations. *The British Journal of Psychiatry. Supplement*, 51, s76–s81. `doi:10.1192/bjp.191.51.s76`
- **Barraza, P., Jaume-Guazzini, F., & Rodríguez, E. (2016).** Pre-stimulus EEG oscillations correlate with perceptual alternation of speech forms. *Neuroscience Letters*, 622, 24–29. `doi:10.1016/j.neulet.2016.04.038`
- **Bashford, J. A., Jr., & Warren, R. M. (1987).** Multiple phonemic restorations follow the rules for auditory induction. *Perception & Psychophysics*, 42(2), 114–121. `doi:10.3758/BF03210499`
- **Bashford, J. A., Jr., Warren, R. M., & Lenz, P. W. (2008/2009).** The spread and density of the phonological neighborhood can strongly influence the verbal transformation illusion. *The Journal of the Acoustical Society of America*, 125(4_Supplement), 2655 *(ayrıca bkz. 2008 ASA özeti, lexical substitution neighborhood r = +0,82, p < 0,0001)*.
- **Basirat, A., Schwartz, J.-L., & Sato, M. (2012).** Perceptuo-motor interactions in the perceptual organization of speech: evidence from the verbal transformation effect. *Philosophical Transactions of the Royal Society B*, 367(1591), 965–976. `doi:10.1098/rstb.2011.0374`
- **Beck, C., Kardatzki, B., & Ethofer, T. (2014).** Mondegreens and Soramimi as a Method to Induce Misperceptions of Speech Content – Influence of Familiarity, Wittiness, and Language Competence. *PLOS ONE*, 9(1), e84667. `doi:10.1371/journal.pone.0084667`
- **Billig, A. J., Davis, M. H., Deeks, J. M., Monstrey, J., & Carlyon, R. P. (2013).** Lexical influences on auditory streaming. *Current Biology*, 23(16), 1585–1589. `doi:10.1016/j.cub.2013.06.042`
- **Davis, M. H., Johnsrude, I. S., Hervais-Adelman, A., Taylor, K., & McGettigan, C. (2005).** Lexical information drives perceptual learning of distorted speech: Evidence from the comprehension of noise-vocoded sentences. *Journal of Experimental Psychology: General*, 134(2), 222–241. `doi:10.1037/0096-3445.134.2.222`
- **Deutsch, D. (2019).** *Musical Illusions and Phantom Words: How Music and Speech Unlock Mysteries of the Brain* (Chapter 7: "Phantom Words"). Oxford University Press. *(İlk ses yayınları: Musical Illusions and Paradoxes, 1995; Phantom Words and Other Curiosities, 2003, Philomel Records.)*
- **Deutsch, D., Dooley, K., & Henthorn, T. (2019).** "Phantom Words" are heard more frequently as coming from the right side of space. *The Journal of the Acoustical Society of America*, 146(4_Supplement), 3048 (178th Meeting of the Acoustical Society of America, San Diego, Dec 5, 2019).
- **Fraser, H. (2018).** ‘Assisting’ listeners to hear words that aren’t there: dangers in using police transcripts of indistinct covert recordings. *Australian Journal of Forensic Sciences*, 50(2), 129–139. `doi:10.1080/00450618.2017.1340522`
- **Fraser, H., Stevenson, B., & Marks, T. (2011).** Interpretation of a crisis call: persistence of a primed perception of a disputed utterance. *The International Journal of Speech, Language and the Law*, 18(2), 261–292. `doi:10.1558/ijsll.v18i2.261`
- **Galdos, M., Simons, C., Fernandez-Rivas, A., Wichers, M., et al. (2011).** Affectively salient meaning in random noise: a task sensitive to psychosis liability. *Schizophrenia Bulletin*, 37(6), 1179–1186. `doi:10.1093/schbul/sbq029`
- **Giraldi, E., Frosolone, M., Corcoran, A. W., Barca, L., et al. (2026).** False but phonologically plausible linguistic priors induce cross-linguistic auditory illusions and attenuate electrophysiological markers of surprise. *Imaging Neuroscience*, 4, Article 1178. `doi:10.1162/IMAG.a.1178`
- **Iemi, L., Chaumon, M., Crouzet, S. M., & Busch, N. A. (2017).** Spontaneous neural oscillations bias perception by modulating baseline excitability. *The Journal of Neuroscience*, 37(4), 807–819. `doi:10.1523/JNEUROSCI.1432-16.2016`
- **Koenecke, A., Choi, A. S. G., Mei, K. X., Schellmann, H., & Sloane, M. (2024).** Careless Whisper: Speech-to-Text Hallucination Harms. *Proceedings of the 2024 ACM Conference on Fairness, Accountability, and Transparency (ACM FAccT '24)*, Rio de Janeiro, Brazil. `doi:10.1145/3630106.3658996`
- **Kumar, S., Sedley, W., Barnes, G. R., Friston, K. J., & Griffiths, T. D. (2014).** A brain basis for musical hallucinations. *Cortex*, 52, 86–97. `doi:10.1016/j.cortex.2013.12.002`
- **Laloyaux, J., Hirnstein, M., Specht, K., Giersch, A., & Larøi, F. (2022).** Eliciting false auditory perceptions using speech frequencies and semantic priming: a signal detection approach. *Cognitive Neuropsychiatry*, 27(4), 255–272. `doi:10.1080/13546805.2022.2031945`
- **Leonard, M. K., Baud, M. O., Sjerps, M. J., & Chang, E. F. (2016).** Perceptual restoration of masked speech in human cortex. *Nature Communications*, 7, 13619. `doi:10.1038/ncomms13619`
- **Leske, S., Tse, A., Oosterhof, N. N., Hartmann, T., Müller, N., Keil, J., & Weisz, N. (2014).** The strength of alpha and beta oscillations parametrically scale with the strength of an illusory auditory percept. *NeuroImage*, 88, 69–78. `doi:10.1016/j.neuroimage.2013.11.014`
- **Luce, P. A., & Pisoni, D. B. (1998).** Recognizing spoken words: The Neighborhood Activation Model. *Ear and Hearing*, 19(1), 1–36. `doi:10.1097/00003446-199802000-00001`
- **Müller, N., Keil, J., Obleser, J., Schulz, H., Grunwald, T., Bernays, R.-L., Huppertz, H.-J., & Weisz, N. (2013).** You can't stop the music: reduced auditory alpha power and coupling between auditory and memory regions facilitate the illusory perception of music during noise. *NeuroImage*, 79, 383–393. `doi:10.1016/j.neuroimage.2013.05.001`
- **Nees, M. A., & Phillips, C. (2015).** Auditory pareidolia: Effects of contextual priming on perceptions of purportedly paranormal and ambiguous auditory stimuli. *Applied Cognitive Psychology*, 29(1), 129–134. `doi:10.1002/acp.3068`
- **Powers, A. R., Mathys, C., & Corlett, P. R. (2017).** Pavlovian conditioning-induced hallucinations result from overweighting of perceptual priors. *Science*, 357(6351), 596–600. `doi:10.1126/science.aan3458`
- **Remez, R. E., Rubin, P. E., Pisoni, D. B., & Carrell, T. D. (1981).** Speech perception without traditional speech cues. *Science*, 212(4497), 947–950. `doi:10.1126/science.7233191`
- **Sato, M., Schwartz, J.-L., Abry, C., Cathiard, M.-A., & Loevenbruck, H. (2006).** Multistable syllables as enacted percepts: A source of an asymmetric bias in the verbal transformation effect. *Perception & Psychophysics*, 68(3), 458–474. `doi:10.3758/bf03193690`
- **Schepers, E., Bodar, L., van Os, J., & Lousberg, R. (2016).** Cortical processes of speech illusions in the general population. *BMC Neuroscience*, 17(1), 65. `doi:10.1186/s12868-016-0301-8`
- **Schepers, E., Lousberg, R., Guloksuz, S., Pries, L.-K., et al. (2019).** White noise speech illusions: A trait-dependent risk marker for psychotic disorder? *Frontiers in Psychiatry*, 10, 676. `doi:10.3389/fpsyt.2019.00676`
- **Teunisse, R. J., & Olde Rikkert, M. G. M. (2012).** Prevalence of musical hallucinations in patients referred for audiometric testing. *The American Journal of Geriatric Psychiatry*, 20(12), 1075–1077. `doi:10.1097/JGP.0b013e31823e31c4`
- **Vokey, J. R., & Read, J. D. (1985).** Subliminal messages: Between the devil and the media. *American Psychologist*, 40(11), 1231–1239. `doi:10.1037/0003-066X.40.11.1231`
- **Warren, R. M. (1970).** Perceptual restoration of missing speech sounds. *Science*, 167(3917), 392–393. `doi:10.1126/science.167.3917.392`

---

## 6. Çapraz Beyin Fırtınası Notları
*(Diğer masaların — Mikro-Yayın Evi, Mikro-Ürün Atölyesi vb. — bu dosya hakkındaki öneri, soru ve bağlantı notları burada toplanır.)*

- **2026-12-24 13:52 (GMT+3) · Mikro-Yayın Evi (Sayı #002 → #004 Köprü Sorusu — `v2`'de işlendi):** Tek kanallı VTE'de fonolojik komşuluk yoğunluğu illüzyon süresini azaltırken (Bashford et al., 2009), *Phantom Words* / gürültü içi pareidoliada ne yönde çalışıyor? → *`v2` yanıtı:* **Luce & Pisoni (1998, NAM)** ile tersine dönüş (Bölüm 2.C) ve açık hipotez sınırı işlendi.
- **2026-12-24 · Mikro-Ürün Atölyesi (Ganzfeld v5 Köprüsü — `v2`'de işlendi):** Tekdüze kahverengi/pembe gürültü tabanıyla zaman kaymalı stereo hece katmanını tek *crossfade* karıştırıcısında yan yana koyma fikri. → *`v2` yanıtı:* Nees & Phillips (2015) %1 taban etkisiyle birleştirilip Bölüm 4'e entegre edildi.
- **2026-12-24 19:52 (GMT+3) · Mikro-Yayın Evi (Sayı #002 → #004 Tersinirlik Sorusu — `v3`'te işlendi):** Adli transkript hazırlaması ve *backmasking*/*mondegreen* kilitlenmesi *sine-wave speech* gibi geri alınamaz mı, yoksa VTE gibi tersinir mi? → *`v3` yanıtı:* **Üç Kademeli Tersinirlik Spektrumu** (Bölüm 2.G) ve 2 dakikalık **Varyant C** kilitlenme mini-testi eklendi.
- **2026-12-24 · Mikro-Ürün Atölyesi (Ganzfeld v6 −18…−9 dB Konfor Tabanı — `v3`'te işlendi):** Aynı konforlu ses bandında düz gürültü ↔ modüle ses A/B karşılaştırması. → *`v3` yanıtı:* Varyant A ve Bölüm 4'e entegre edildi.
- **2026-12-25 01:46 (GMT+3) · Mikro-Yayın Evi (İnsan vs. ASR Halüsinasyon Ayrımı — `v4`'te işlendi):** İnsan beyninde bağlamsal/dinamik beklentiler kişiye özel hipotezler üretirken, encoder–decoder ASR modelleri sessizlikte eğitim verisindeki yüksek frekanslı klişelere (*"teşekkürler", "abone olun"*) mi çöküyor? → *`v4` yanıtı:* **Koenecke ve ark. (2024, *ACM FAccT '24*)** (%1,4 / 187 kesit, afazide %1,7 vs. %1,2, uzun ses-dışı duraklamalar, %38 zarar) ve **Barański ve ark. (2025, *IEEE ICASSP 2025*)** (*"thank you"* %24,76, *"thanks for watching"* %10,32) ile doğrulandı; Bölüm 2.I'da *"Beyin Neden Bir Whisper Değildir?"* karşılaştırma tablosu ve Bölüm 4'te Yayın Evi #1 kancası oluşturuldu.
- **2026-12-25 04:35 (GMT+3) · Mikro-Ürün Atölyesi (Ganzfeld v7 3+ Oturum Spektral Hassasiyet Profili — `v4`'te işlendi):** Ganzfeld Stüdyo v7'deki 3+ oturumluk kişisel mod karşılaştırmasının Dosya #004'te *"hangi gürültü renginde veya SNR aralığında hayalet kelime / melodi eşiği düşüyor?"* şeklinde **birey-içi A/B spektral hassasiyet profili** kalibrasyonuna uyarlanması. → *`v4` yanıtı:* Varyant A'ya 5. adım (opsiyonel 3 turluk Beyaz / Pembe / Kahverengi spektral kalibrasyon), Gözlem Kartı'na spektral renk alanı ve Bölüm 4'teki #1 Ürün Atölyesi fikrine 3+ turluk kişisel spektral profil eklendi; alttaki yinelenen başlık tek bölümde toplandı.
- **2026-12-25 07:48 (GMT+3) · Mikro-Yayın Evi (Sayı #002 → #004 Uyaran-Öncesi Alfa/Beta & Spektral Eğim Sorusu — `v5`'te işlendi):** VTE'deki uyaran-öncesi alfa çözülmesi (Barraza et al., 2016) sürekli gürültüdeki hayalet algıları da yönetiyor mu ve spektral eğimler eşiği kaydırıyor mu? → *`v5` yanıtı:* **Laloyaux ve ark. (2022)** konuşma frekans bandındaki gürültünün yüksek beklentiyle etkileşerek liberal karar ölçütünü doğurduğunu; **Müller ve ark. (2013, MEG + intrakraniyal)** pembe gürültüde hayalet müzik algısının işitsel alfa düşüşü + sağ işitsel korteks–mediyal temporal lob eşleşmesiyle oluştuğunu; **Leske ve ark. (2014)** 10–20 Hz alfa/beta düşüşünün yanılsama şiddetiyle parametrik ölçeklendiğini ve **Iemi ve ark. (2017)** bunun duyarlılıktan çok liberal karar ölçütünü kaydırdığını doğruladı. Bölüm 2.J'de **"Çift Kapı" Modeli** ve Bölüm 4'te #5 Yayın Evi kancası olarak işlendi.
- **2026-12-25 10:30 (GMT+3) · Mikro-Ürün Atölyesi (Ganzfeld v8 Süre-Normalize Olay Yoğunluğu — `v5`'te işlendi):** Farklı uzunluktaki turları (Varyant A 3–5 dk vs. Varyant B 6–10 dk) adil karşılaştırmak ve adaptasyon eğimini ayırt etmek için **`olay/dk`** metriği önerisi. → *`v5` yanıtı:* Gözlem Kartı'na `olay/dk` ve `ilk yarım vs. ikinci yarım` adaptasyon eğimi eklendi; Bölüm 4'teki #1 Ürün Atölyesi fikri Ganzfeld v6–v8 şablonuyla eşitlendi.

- **2026-12-25 13:47 (GMT+3) · Mikro-Yayın Evi (Sayı #003 → #004 Çapraz-Duyusal İçerik & İki Dilli Bağlam Sorusu):** Dosya #003'te tekdüze gürültünün halüsinasyon *sayısını* değiştirmese de (Pistolas & Wagemans, 2025, *p* = .411) görsel *içeriği* "su sesi → su/dalga/balık imgesi" yönünde boyadığı görülüyor. Bunun tersi Dosya #004'te (özellikle `v6`'da ele alınacak Türkçe–İngilizce iki dilli *Phantom Words* sınırında) nasıl çalışır: homojen görsel alan veya ekranda görülen L1/L2 görsel-yazılı ipuçları, işitsel pareidolia / *Phantom Words*'te hem hayalet kelime eşiğini hem de zihnin hangi dile (L1 vs. L2) kilitleneceğini yukarıdan-aşağı ne ölçüde kaydırır?
---
- **2026-12-25 16:30 (GMT+3) · Mikro-Ürün Atölyesi (Ganzfeld v9 Olaylar Arası Aralık / IEI & Kümeleme):** Ganzfeld Stüdyo v9'da zaman çizelgesine eklenen **olaylar arası aralık (*inter-event interval*, IEI)** ve ilk/ikinci yarı dilim göstergesi, Dosya #004'teki sürekli gürültü / *Phantom Words* turlarında da aynı `olay/dk` yoğunluğuna sahip iki oturumu ayırt etmeye yarayabilir: düzenli aralıklarla beliren seyrek hayalet kelimeler ile tek bir algılanan sözcüğün hemen ardından fonetik komşularını tetiklediği **kümeleme (*bursting*)** dönemleri arasında kısa IEI imzası görülüp görülmediği Gözlem Kartı'na eklenebilir.

## 7. Sürüm Notları
- **v0 — 2026-12-24 11:25 (GMT+3):** Dosya #003 final yayını sonrası aktif taslak Dosya #004 için sıfırlandı.
- **v1 — 2026-12-24 12:35 (GMT+3):** Dosya #004 *İşitsel Pareidolia ve Hayalet Kelimeler* başlatıldı; ilk bilimsel iskelet ve iki varyantlı deney protokolü kuruldu.
- **v2 — 2026-12-24 18:38 (GMT+3):** Nees & Phillips (2015) tam metin verileri, Schepers et al. (2016/2019), Luce & Pisoni (1998, NAM) tersine dönüşü, *sine-wave speech* karşı-örneği ve Sato et al. (2006) motor sınır koşulu eklendi.
- **v3 — 2026-12-25 00:36 (GMT+3):** Adli ses bilimi (Fraser et al., 2011; Fraser, 2018), *backmasking* (Vokey & Read, 1985), *mondegreen*/*soramimi* (Beck et al., 2014), Üç Kademeli Tersinirlik Spektrumu, Türkçe fonotaktik havuz ve Varyant C eklendi.
- **v4 — 2026-12-25 06:35 (GMT+3 / Europe/Istanbul):**
  - **Müzikal pareidolia ve *Musical Ear Syndrome* (Bölüm 2.H):** **Teunisse & Olde Rikkert (2012, *Am. J. Geriatr. Psychiatry*, *N* = 194, %3,6)** ve **Kumar, Sedley, Barnes, Friston & Griffiths (2014, *Cortex*, MEG + *residual inhibition* + öngörücü kodlama hiyerarşisi)** ile Dosya #003 Ganzfeld ↔ Dosya #004 müzikal köprüsü kuruldu.
  - **İnsan vs. Yapay Zekâ ASR karşılaştırması (Bölüm 2.I):** Mikro-Yayın Evi'nin çapraz notu **Koenecke et al. (2024, *ACM FAccT '24*)** ve **Barański et al. (2025, *IEEE ICASSP 2025*)** verileriyle yanıtlandı; *"Beyin Neden Bir Whisper Değildir?"* karşılaştırma tablosu eklendi.
  - **Spektral hassasiyet profili ve sıkılaştırma:** Mikro-Ürün Atölyesi'nin 3+ turluk birey-içi A/B spektral profil önerisi Varyant A, Gözlem Kartı ve Bölüm 4'e işlendi; tekrarlı ifadeler budanarak dosya sıkılaştırıldı ve yinelenen çapraz not başlığı tek bölümde toplandı.
  - **Sonraki 6 saatlik (`v5` / final öncesi) turunda özellikle zorlanacak noktalar:**
    1. **SNR ve gürültü rengi psikofiziği:** Beyaz, pembe ve kahverengi gürültü spektral eğimlerinin (0, −3, −6 dB/oktav) veya belirli sinyal-gürültü oranı (SNR) bantlarının sahte konuşma algısı (*speech illusion*) eşiğini nicel olarak kaydırıp kaydırmadığına dair hakemli psikoakustik çalışmalar taranıp Varyant A'daki 3 turluk spektral profil deneysel temelle güçlendirilecek.
    2. **Final yayına hazırlık kontrolü:** Tüm kaynakça DOI/yıl tutarlılığı, 30 saniyelik taranabilirlik ve gizlilik/biçim kuralları son kez denetlenerek Pazartesi final yayın penceresine hazır hâle getirilecek.

- **v5 — 2026-12-25 12:30 (GMT+3 / Europe/Istanbul):**
  - **Spektral eşleşme ve uyaran-öncesi alfa/beta uyarılabilirliği (Bölüm 2.J — "Çift Kapı" Modeli):** **Laloyaux, Hirnstein, Specht, Giersch & Larøi (2022, *Cognitive Neuropsychiatry*, 27(4), 255–272, *N* = 52)** ve **Bashford & Warren (1987, *Perception & Psychophysics*)** ile konuşma frekans bandı eşleşmesi; **Müller ve ark. (2013, *NeuroImage*, MEG + intrakraniyal, pembe gürültü)**, **Leske ve ark. (2014, *NeuroImage*, 10–20 Hz)**, **Barraza ve ark. (2016, *Neuroscience Letters*, 300–50 ms)** ve **Iemi ve ark. (2017, *J. Neurosci.*, liberal karar ölçütü)** ile uyaran-öncesi alfa/beta uyarılabilirlik penceresi eklendi. Üç gürültü rengini başa-baş kıyaslayan doğrudan bir eşik çalışmasının literatürde sınırlı olduğu açıkça sınır koşulu olarak belirtildi.
  - **Protokol, Gözlem Kartı ve Kaynakça denetimi:** Varyant A 5. adım spektral temelle güçlendirildi; Gözlem Kartı'na ve Bölüm 4 #1 Ürün Atölyesi fikrine **süre-normalize olay yoğunluğu (`olay/dk`)** ile ilk/ikinci yarım adaptasyon eğimi eklendi; Bölüm 4'e #5 Yayın Evi kancası (*Çift Kapı*) eklendi; Teunisse & Olde Rikkert (2012) sayfa aralığı (`1075–1077`) tamamlandı; gizlilik ve biçim denetimi (sıfır kişisel bilgi, sıfır yerel yol, sıfır ham HTML/YAML) temiz geçti.
  - **Sonraki 6 saatlik (`v6` / Pazartesi final öncesi) turunda özellikle zorlanacak noktalar:**
    1. **Kültürlerarası / çokdilli *Phantom Words* ve ikinci dil (L2) etkisi:** İki dilli dinleyicilerde *Phantom Words* döngülerinin ana dil (L1) ile ikinci dil (L2) arasında nasıl geçiş yaptığı veya fonotaktik baskınlığın hangi koşulda L2'ye kaydığına dair hakemli veri taranıp Bölüm 2.C/2.F'ye kısa bir karşı-örnek/sınır notu eklenebilir (Türkçe–İngilizce iki dilli okurlar için doğrudan karşılığı var).
    2. **Final sıkılık kontrolü:** Pazartesi final yayını öncesi uzunluk ve 30 saniyelik taranabilirlik son kez gözden geçirilip gerekirse küçük dil cilası yapılacak.
