# Otomatik sorular, yumuşak bitiş ve dizek

1/2/3/4 Ses egzersizine girildiğinde mikrofon hazırlanır ve ilk soru çalar. Doğru tamamlanan sorudan iki saniye sonra yeni soru çalar. Normal egzersizde yanlış/süresi dolmuş yanıtta tekrar çalışma kontrolleri korunur; sınavın soru sayımı ve sonuç davranışı değişmez. Durdur, çıkış ve arka plana geçiş otomatik akışı iptal eder. Çalışma ±45, sınav ±35 cent; kararlılık 800 ms, cevap süresi 12 saniyedir.

Bütün tek ses/iki ses/akor oynatmalarına kaydın sınırı içinde 250 ms'ye kadar ek bitiş kuyruğu ve kosinüs-kare biçimli sönüm uygulanır. Özgün dosyalar ve ses perdesi değiştirilmez. Mikrofon, sesin sönümü tamamlanmadan açılmaz.

Diziler artık tek bir ses bağlamında birden fazla nota kaynağı kullanır. Notalar çalmadan önce hazırlanır. 1× hızda nota başlangıçları 2,04 saniye aralıklıdır; önceki 1,02 saniyenin iki katıdır. 3× hızda 0,68 saniyeye iner. Önceki nota, sonraki başlarken yaklaşık 450 ms sönmeye devam eder. Aynı anda en çok iki notanın geçişi için ses seviyesi dengelenir. Durdurma bütün etkin sesleri kapatır.

Dizi ekranında nota adı/metin aralığı yerine sol anahtarlı dizekte etkin notanın yeri gösterilir. Do Majör çıkış Do4–Re4–Mi4–Fa4–Sol4–La4–Si4–Do5, iniş Do5–Si4–La4–Sol4–Fa4–Mi4–Re4–Do4'tür. Kromatik ve minörlerin kendi nota dizilimleri korunur. Diyezler ve gereken ek çizgiler gösterilir. Erişilebilir nota adı yalnız ekran okuyucu içindir.

Kontrol: 47 birim testi ve TypeScript; 1/2/3/4 Ses'te butonsuz ilk soru, mikrofon, sonraki soru ve iptal; ±45/±35 ayrımı; gerçek piyano verisiyle dizi başlangıç zamanları, örtüşme, 1× perde hızı, sıfıra sönüm, Do Majör çıkış/iniş dizek sırası ve küçük ekran kontrolleri. OfflineAudioContext ile son ses örneklerinin sıfıra indiği doğrulanmıştır. iOS/Android paketleme de kontrol edilmiştir; yeni fiziksel mikrofon testi yapılmamıştır.

Do Majör'ün iki yönlü seçeneği artık tam 8 çıkış + 8 iniş, toplam 16 ayrı nota çalar; Do5 iki kez yeniden başlatılır. Sol anahtarı, Steinberg Bravura'nın gClef vektöründen alınmıştır (SIL OFL 1.1); lisans public/licenses/bravura-ofl.txt içinde ve web dağıtımında bulunur. Kaynak: https://github.com/steinbergmedia/bravura.


## 24 Ekim: çalışma akışı
Do Majör ve üç La minör iki yönlü çalmada tepe notasını iniş başlangıcında tekrarlar. Diziler Durdur veya ekrandan çıkışa kadar döner. Dinleme çalışmalarında 2/3/4 nota dizekte gösterilir; ilk üç tekrarın notaları son nota girene kadar sürer ve birlikte yumuşak sönümlenir. İki ses çalışmasında cevap bitince iki saniyede sıradaki çifte geçilir; üç/dört seste mevcut otomatik geçiş korunur, çalışma bitişinde otomatik tamamlanır. Sonraki çift/akor düğmeleri dinleme çalışmalarından kaldırıldı. Mikrofon soru çalınmadan hazırlanır.

## Ses çıkışıyla eşzamanlı dizek ve tekrar geçişleri
Dizekteki değişim Web Audio çıkış saatinden hesaplanır; kayıttaki saldırı öncesi boşluk da hesaba katılır. Çıkış saati olmayan cihazlarda mevcut gecikme bilgileri kullanılır. Durdurma/çıkış bekleyen görselleri iptal eder. Yeniden başlatma ilk notaya döner, nota değişiminde SVG nota gövdesi ve ek çizgiler birlikte yenilenir. İnici Do Majör ve üç La minörün tüm basamakları tarayıcıda kontrol edildi.

Dinleme çalışmasının ilk üç tekrarı tek çalma oturumunda devam eder. Her tekrar ayrı bir nota grubu olarak sürdürülür; bitişte 0,65 saniye ek kuyruk ve 0,9 saniyelik yumuşak sönüm, sonraki tekrarın başlangıcıyla örtüşür. Bu davranış iki, üç ve dört ses çalışmalarına uygulanır. Durdur ve sayfadan çıkış sesleri ve bekleyen görselleri iptal eder.

Tuner, soru çalarken de gerçek mikrofon frekansını gösterir. Soru ve ardından gelen bir saniyelik sönüm beklemesinde sesler değerlendirilmez. Ses çıkışını etkileyebilen mikrofon işleme kapalıdır; soru çalarken erken cevap için kulaklık kullanılmalıdır.


Yanlış cevap sonrası 1/2 Ses ekranlarında ve cevap verirken Tekrar dinle erişilebilir. Yeniden dinleme mevcut oturumu ve otomatik geçişi iptal edip aynı soruyu yeniden başlatır. İki/üç/dört seste yanlış ses sonrası elle sıradaki aşamaya geçme ilgili tek nota kaydını çalar, ardından mikrofonla devam eder; doğru aşamalardaki kesintisiz otomatik ilerleme korunur. İptalden sonra mikrofon/çalıcı durdurma işlemleri tamamlanmadan yeni oturum başlatılmaz.


## Seviye, bekleme ve teorik yazım
Müzik öğretmenliği etiketi İleri Seviye oldu. Oktav/ses ayarları kaldırıldı; lise Do4–Do5, öğretmenlik ve konservatuvar La3–Mi5 hedef aralıklarını kullanır. Kayıtların başlangıç ses yüksekliği ortak RMS hedefine getirilir, tepe sınırı korunur; ilk çalım ve tekrar aynı kazancı kullanır. Tarayıcı çözümlenmiş kayıtları sınırlı bir önbellekte tutar; tekrar çalımı mikrofon başlangıcını beklemez. Fiziksel cihaz ses rotası ve ses düğmeleri uygulamadan bağımsızdır.

İki/üç/dört ses dinleme çalışmalarında ilk üç tekrardan sonra cevap ekranı açılır; dördüncü birlikte çalımı oynatır; çalım bittikten bir saniye sonra tuner dinlemeye ve değerlendirmeye başlar.

Dizek, frekanstan otomatik diyez üretmek yerine bağlama uygun nota yazımını kullanır. İki ses kayıtlarının bütün yazımları ses ve diatonik aralık mesafesiyle doğrulandı; k6 Sol–Re♯ metadata adı Sol–Mi♭ olarak düzeltildi, kayıt dosyası değişmedi. Üç/dört ses akorları aralık zincirlerine göre hecelenir. Küçük üçlü Do–Mi♭, eksik yedili Do–Mi♭–Sol♭–Si♭♭ olarak görünür; değiştirici işaretlerle birlikte nota başının dizek basamağı da düzelir. Tuner hedefle eşsesli seste aynı yazımı kullanır.

Akor gruplarından çalışma/egzersize girerken liste kaydırma konumu saklanır. Geri dönüşte içerik yeniden yerleştirildikten sonra önceki konum geri yüklenir; üçüncü/dördüncü ses grupları için geçerlidir. 7. grubun ikinci çevriminden geri dönüş tarayıcıda doğrulanır.


## Soru sonrası güvenli dinleme başlangıcı
1/2/3/4 ses egzersizleri ve dinleme çalışmalarında tuner, soru çalımının tamamlanmasından 1000 ms sonra etkinleşir. Bekleme sırasında mikrofon örnekleri nota/progress/sonuç üretmez. UI sönüm beklemesini gösterir. 12 saniyelik süre bekleme bittiğinde başlar; doğru sesler arasındaki kesintisiz geçiş korunur. Durdur, tekrar dinleme, çıkış ve arka plan bekleyen açılışı iptal eder.


## Başlangıca göre bir saniye
Kullanıcı düzeltmesi: bekleme ses bitişine göre değil, sesin gerçekten çalmaya başladığı ana göredir. Çalıcı onStart olayı verir; tuner bu andan 1000 ms sonra değerlendirmeye başlar. Dosya indirme/çözümleme süresi bu saniyeye dahil edilmez. 12 saniyelik cevap süresi tuner açılınca başlar. Soru sesi sürüyor olsa bile bu anda dinleme açılır; hoparlörden mikrofona sızıntı mümkündür. Önceki bitiş sonrası bekleme davranışı bu sürümle kaldırılmıştır.

## Süre dolunca tek tek dinleme
Üç ve dört ses egzersizi/dinleme çalışmasında bir sesin süresi dolunca “Sesleri tek tek dinle” düğmesi çıkar. Aynı akorun bütün notaları kalından inceye ayrı ayrı, yumuşak sönümle çalınır. Bu yardım sırasında cevap değerlendirilmez; tüm notalar bitince bir saniye beklenir ve akoru baştan cevaplama başlar. Durdurma/çıkış kalan sesleri iptal eder. Son seste başarısızlıkta çalışma otomatik ilerlemez; yardım düğmesi kullanılabilir kalır. Sınavlara yardım eklenmez. Küçük ekranda sıradaki ses/yeni akor düğmeleri yan yana tutulur.

## Güncel bekleme: başlangıçtan 2 saniye

Kullanıcının son isteğiyle ANSWER_DELAY_MS=2000 oldu. 1/2/3/4 sesin soru çalımı
başlangıcından iki saniye sonra tuner değerlendirmeye açılır. Bekleme sesin
bitişinden itibaren hesaplanmaz. Mikrofon açılması/indirme süresi bu başlangıç
olayının yerine geçmez. Tam 12 saniyelik cevap bütçesi korunur. Aynı soru içindeki
sesler arası kesintisiz geçişe yeni bekleme eklenmez. Tarayıcıda dört ses türünün
başlangıç beklemesi, erken örneklerin sayılmaması ve 12 saniyelik süre doğrulandı.

## Son güncelleme: başlangıçtan 3 saniye

ANSWER_DELAY_MS=3000. Kullanıcının son isteğiyle 1/2/3/4 sesin soru başlangıcına
bağlı beklemesi 3 saniye oldu. 12 saniyelik cevap bütçesi ve aynı sorunun sesleri
arasındaki kesintisiz geçiş korunur. Dört türün açılış gecikmesi doğrulandı.

## Son kullanıcı ayarı: başlangıçtan 4 saniye

ANSWER_DELAY_MS=4000. 1/2/3/4 ses soru çalımı başlangıcına göre 4 saniye bekler.
Tam 12 saniyelik cevap süresi ve sesler arasındaki kesintisiz geçiş korunur.
Dört ses türünde erken örneklerin değerlendirilmediği ve açılış zamanı doğrulandı.

## Son kullanıcı ayarı: başlangıçtan 5 saniye

ANSWER_DELAY_MS=5000. 1/2/3/4 ses soru başlangıcından 5 saniye sonra değerlendirmeye
başlar. 12 saniyelik cevap süresi bu anda başlar. Sesler arasındaki kesintisiz
geçiş, bekleme iptali ve tekrar dinleme davranışı korunur.
