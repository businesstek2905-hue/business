# Temel Tartımlar

31 Ekim 2026 tarihinde gönderilen dokuz görsel aynı sırada yeniden çizilmiştir: dörtlük; iki sekizlik; sekizlik ve iki onaltılık; iki onaltılık ve sekizlik; dört onaltılık; onaltılık-sekizlik-onaltılık; noktalı sekizlik-onaltılık; onaltılık-noktalı sekizlik; sekizlik üçleme. Her şekil bir dörtlük vuruş sürer; üçleme aralıkları tam 1/3 olarak korunur.

Ritim Çalışmaları → Temel Tartımlar altında her şekil ayrı seçilir. Dört vuruş hazırlık, bir vuruşluk örnek, dört vuruş hazırlık, bir vuruşluk dokunma cevabı vardır. Tempo 60–120 BPM; dokunma alanı her zaman görünür. Yalnızca cevap aralığındaki dokunuşlar sayılır ve örnekle aynı kısa vuruş sesiyle duyurulur. Mikrofon kullanılmaz. %100 doğru yanıttan 2 saniye sonra sonraki tartım aynı tempoda otomatik başlar. Yanlış sonuçta tekrar denenebilir; son tartımda durur. Durdurma, geri dönüş, arka plan ve ekran değişimi sesi ve bekleyen ilerlemeyi iptal eder.

Nota şekilleri SVG olarak çizilir; nota değerleri, nokta, kısmi ikinci bağ ve üçleme işareti korunur. Ses ve nota vurgusu aynı ses saati başlangıcına bağlanır. Yerel ritim sesi kısa sönümlü bir vuruştur; bu yüklemede yeni ses kaydı verilmemiştir.

## Kısa sayım ve cevap işareti

İlk sesli başlangıçta 4 vuruş sayılır. Aynı bölümde sonraki tartımlar ve tekrar denemeler 2 hazırlık vuruşuyla başlar. Cevap öncesindeki sayım her zaman 2 vuruştur: cevap alanı çerçeveyle belirir, “Hazır ol · 2 → 1” gösterilir. İlk cevap vuruşunda “Başla” yazısı ile hafif metronom sesi aynı ses saati üzerinde başlar. Cevap bekleme ve puanlama başlangıcı bu işaretle aynıdır. Hazırlık sırasında dokunmak puanlanmaz.

## İlk dokunuşla cevap (güncel)

Cevap öncesindeki sayım ve otomatik başlama işareti kaldırıldı. Referans tartımın ardından sınırsız beklenir. İlk geçerli dokunuş cevap zamanını sıfırlar; sonraki dokunuşlar buna göre değerlendirilir. İlk dokunuştan bir vuruş süresi ve 120 ms değerlendirme payı sonra sonuç çıkar. İlk dokunuştan önce zaman aşımı ve puan kaybı yoktur. Sadece örneği dinlemeden önceki ilk 4 / sonraki 2 hazırlık vuruşu kalır. Hazır bekleme sırasında animasyon döngüsü durur; ilk dokunuşta tekrar başlar.

## Yüklenen tartım sesi

Tartım örneği ve dokunma geri bildirimi, kullanıcının “Adsız 6 - 31.10.2026 23.27.mp3” kaydından hazırlanmış aynı PCM örneğini kullanır. Orijinal kaynak assets/rhythm/original-hit.mp3 olarak korunur. Başlangıçtaki 23.424 ms boşluk çıkarılmış, 420 ms doğal sönüm korunmuş, yalnızca son 40 ms yumuşatılmıştır. Stereo ve perde korunur; tepe .85 seviyesine normalize edilir. Hazırlık metronomunun mevcut 1100 Hz kısa sesi değişmez. Web ve native ilk oynatmadan önce örneği bir kez çözer, dokunmada hazır tamponu kullanır. Decode/indirme başarısızlığında kayıt yerine başka ses çalınmaz; yeniden deneme hatası gösterilir.

Tarayıcı kontrolü: metronom 90 ms mono tampon, tartım/dokunma 420 ms stereo kayıt tamponu; farklı tampon kimlikleri; dokunma ve tekrar çalmada aynı kayıt, playbackRate=1, tek dosya indirmesi, ilk dokunuşla puanlama ve yeniden başlatma doğrulandı.

Dokunma gecikmesi: React Native Web PressResponder varsayılan 50 ms başlangıç beklemesi, ritim dokunma alanında delayPressIn=0 ile kaldırıldı. Native sürümde unstable_pressDelay=0 kullanılır. Kaydın hazır tamponu pointer/touch başlangıcında, parmak bırakılmadan çalınır; geri bildirimdeki ek 2 ms ileri zamanlama kaldırılmıştır. Web AudioContext latencyHint=interactive ile açılır. Hoparlör ve Bluetooth donanımının fiziksel çıkış gecikmesi tarayıcı testiyle ölçülmüş değildir.

## Tempo esnekliği ve sonuç görselleri — 1 Kasım 2026
Cevap, örnek tempoya göre ±%20 BPM aralığında tek bir ortak tempo üzerinden değerlendirilir. Tartımın göreli nota süreleri korunur; eksik ve fazla vuruşlar puanı düşürmeye devam eder. Cevap penceresi en yavaş kabul edilen tempoya göre uzatılır. Temel tartımlarda cevap sırasındaki nota vurgusu kullanıcının vuruşunu izler.

%80–89 küçük, %90–99 daha büyük, %100 taç ve daha çok konfeti içeren en büyük kutlamayı gösterir. %80 altı üzgün yüz ve yeniden deneme teşviki gösterir. Hareket azaltma tercihi desteklenir. Başarılı cevaplarda iki saniyelik otomatik geçiş korunur; sonuçlar dört dilde sunulur.

Doğrulama: 74 test; 100 tartımda 60/120 BPM ve tempo aralığının iki ucunda küçük zamanlama sapmaları; eksik/fazla ve yanlış oranlı cevaplar; mobil görünümde yavaş cevap, %80/%90/%100, başarısız tekrar ve otomatik geçiş.

### Son güncelleme
Tempo esnekliği kullanıcı isteğiyle ±%40 BPM oldu (süre çarpanı 1/1.4–1/0.6). Yavaş cevap penceresi aynı sınırı izler. Sonuç illüstrasyonları yumuşak renk geçişi, hafif gölge, yanaklar ve daha sıcak göz/ağız ifadeleriyle yenilendi; düşük puanda gözyaşı yerine destekleyici, hafif üzgün ifade kullanılır.

Tam vuruş sayısına ulaşan başarılı cevapta bekleme penceresinin tamamı beklenmez: son dokunuştan 180 ms sonra sonuç değerlendirilir, ardından 800 ms kutlama gösterilip sıradaki soru otomatik başlar. Eksik vuruşlarda yavaş tempo penceresi korunur.

## Telefon dokunuş sesi — 2 Kasım 2026
Samsung A13'te duyulan gecikme bildirimi sonrası web dokunma alanı doğrudan pointerdown kullanan, touch-action:none ayarlı erişilebilir HTML button oldu. Fare bırakma ve dokunma sonundaki click tekrar ses üretmez; klavye/yardımcı teknoloji click desteği korunur. Native alan anlık onPressIn kullanır.

Ses, ritim değerlendirmesinden önce başlatılır. Örnek kayıt ve ortak çıkış kazancı önceden hazırlanır; sıradaki ses kaynağı dokunuştan önce bağlıdır. Dinleme/cevap sırasında duyulmayacak düzeyde döngü çıkışı hazır tutar; Durdur/geri/arka plan/sonuç tüm kaynakları kapatır. Kayıt tınısı ve .5 çıkış kazancı korunur.

Chrome dokunma simülasyonu, 6 kat CPU yavaşlatma: pointerdown sonrası yaklaşık 1 ms içinde start komutu, parmak bırakılmadan bir kez çalma. Bu, fiziksel Samsung hoparlörü veya Bluetooth gecikmesi ölçümü değildir. Ritim cevabı, ±%40 tempo, sonuç ve otomatik geçiş tarayıcı testleri de geçti.


## Değerlendirme ve sus aralığı düzeltmesi — 5 Kasım 2026
Puan = max(0, 100 × (doğru eşleşen vuruş − fazla/hatalı vuruş) / beklenen sesli vuruş), yuvarlanır. Böylece yanlış yere vurmak hem eksik hedef hem fazladan dokunuş olarak puanı düşürür. Eski max(beklenen,dokunulan) paydası, sık/rastgele dokunuşun tesadüfi eşleşmelerle geçmesine yol açabiliyordu. Başarı eşiği %80 ve tek genel tempo esnekliği ±%40 korunur. Yerel tolerans artık min(90 ms, bir vuruşun %10'u, en kısa yazılı sürenin %25'i).

Erken sonuç yalnızca %100 ve eksiksiz cevapta yapılır; ardından yeni bir hatalı dokunuş gelirse erken sonuç beklemesi kaldırılır. Eksik/fazla vuruş bulunan cevap, cevap penceresi bitince değerlendirilir. Son sus varsa onun süresi beklenmeye devam eder.

2. seviyenin 100 görselinde suslara, noktalı sembollere ve tek sekizlik/onaltılık bayraklarına yatay boşluk ayrıldı; özellikle nota grubu sonu ile sonraki susun çakışması giderildi.
