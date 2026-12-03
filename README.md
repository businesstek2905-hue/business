# DuyDuy

Türkçe, mobil öncelikli müziksel işitme ve yetenek sınavı hazırlık uygulaması. React Native + Expo SDK 58 + TypeScript. Üç hazırlık alanı, çalışan tek ses ve k2’li aralık egzersizleri, canlı tuner ve cihazda saklanan ilerleme içerir.

## Çalıştırma

Node.js 22.13 veya üstü ve pnpm kullanın. Kilit dosyası depoya dahildir.

```sh
pnpm install
pnpm ios
# veya Android SDK / Android Studio kurulu makinede:
pnpm android
```

İlk native derleme cihazınıza development build kurar. Sonraki açılışlar:

```sh
pnpm start
```

**Expo Go desteklenmez:** React Native Audio API native kod içerir. iOS derlemesi için tam Xcode ve CocoaPods; Android için JDK ve Android SDK gerekir. Fiziksel cihazda mikrofon iznini verin. EAS geliştirme/önizleme profilleri `eas.json` içindedir; bu proje herhangi bir hesaba bağlanmadı veya yayımlanmadı.

Tarayıcı önizlemesi:

```sh
pnpm web
```

Web sürümü de gerçek mikrofon verisini Web Audio/getUserMedia üzerinden analiz eder. HTTPS veya localhost ve mikrofon izni gerekir. Üretim çıktısı `pnpm export:web` ile `dist/` altında oluşturulur.

## Dosya yapısı

```text
App.tsx                       Ana kabuk, navigasyon ve ilerleme durumu
src/
  audio/
    types.ts                  Bağımsız ses servis sözleşmesi
    service.ts                iOS/Android native PCM girişi
    service.web.ts            Tarayıcı mikrofon adaptörü
    recordings.ts             Yüklenen 20 MP3 kaydının nota eşlemesi
    playbackWindow.ts         Orijinali değiştirmeden sessiz kenarları atlama
  analysis/
    yin.ts                    YIN temel frekans analizi
    notes.ts                  Frekans, Türkçe nota, oktav ve cent
  engine/exercise.ts          Hedefler, aralıklar ve kararlılık kuralları
  hooks/useExercise.ts        Dinleme/çalma/değerlendirme yaşam döngüsü
  storage/progress.ts         Sürümlü yerel ilerleme verisi
  components/                Tuner, butonlar ve ortak görsel bileşenler
  screens/                   Ana sayfa, eğitimler, egzersiz ve gelişim
  theme/                     Ortak renkler ve stiller
tests/analysis.test.ts         Ses analizi ve egzersiz motoru testleri
```

## 1 Ses egzersiz davranışı

1. Hazırlık alanı ve ses aralığı seçilir: La3–La4 veya Do4–Mi5.
2. Rastgele seçilen kromatik nota kullanıcının sağladığı MP3 kayıtlarından çalınır. La3–Mi5 arasındaki 20 dosya `assets/piano/` içine değiştirilmeden kopyalanmıştır; orijinal dosya adları `manifest.json` içindedir. Çalma sırasında sessiz kenarlar atlanır, perdesi ve çalma hızı değiştirilmez. Bir önceki nota yeni soruda tekrarlanmaz.
3. Kullanıcı ayrıca mikrofon düğmesine basar. Piyano çalarken mikrofon açılmaz.
4. Native tarafta 16 kHz mono, 2048 örneklik gerçek PCM blokları alınır. YIN analizi yaklaşık 128 ms aralıklarla güncellenir. Web adaptörü donanım örnekleme hızını analiz hızına dönüştürür.
5. A4=440 Hz, 12 eşit aralıklı sistem kullanılır. Cent farkı `1200 × log2(algılanan / hedef)` ile hesaplanır. Nota ve oktav ayrıca gösterilir; tek ses ekranında varsayılan Bir oktav esnekliği aynı notayı bir oktav aşağıdan/yukarıdan kabul eder. Aynı oktav zorunlu seçeneği yalnızca hedef oktavı kabul eder.
6. RMS < 0,012 veya YIN güveni < 0,85 olan bloklar nota üretmez. Geçerli temel frekans aralığı 70–1000 Hz'dir.
7. En az 0,80 saniye kararlı ses gerekir. Ardışık ölçümlerde >30 cent sıçrama, tüm pencere içinde >40 cent yayılım, sessizlik veya veri aralığında >240 ms kesinti kararlılığı bozar. Pencerenin medyan frekansı değerlendirilir.
8. Seçili oktav kuralına göre hedefe ±35 cent içindeki sonuç doğrudur. Yanlış nota denemeyi erken bitirmez. Kullanıcı 12 saniye boyunca sesini düzeltebilir. Yalnızca doğru nota aralığında 0,80 saniye kararlılık başarı sayılır; süre dolunca deneme yanlış sayılır. Son yanlış ölçüm güncelse sonuçta gerçek frekansı gösterilir.
9. İzin reddi, donanım hatası, veri akışının kesilmesi, kullanıcı iptali ve uygulamanın arka plana geçmesi bir deneme olarak kaydedilmez. Sayfadan çıkarken mikrofon kapatılır.
10. Toplam/doğru sayaçları ve son 100 deneme AsyncStorage'da kalır. Depolama hatasında kullanıcıya tekrar kaydetme olanağı sunulur; hata çözülmeden yeni denemeler bekletilir.

## Native altyapı seçimi

`react-native-audio-api@0.13.6`, doğrudan ham PCM blokları sağlayan `AudioRecorder.onAudioReady` API'si için seçildi. Ses düzeyi ölçümü tek başına temel frekans analizi için yeterli değildir. Mikrofon örnekleri dosyaya yazılmaz; sunucuya gönderilmez. iOS için `measurement` kayıt modu, izin ve kesinti/rota değişikliği yönetimi uygulanmıştır. Arka planda kayıt özelliği açılmamıştır.

Kaynaklar:

- [React Native Audio API kurulumu ve Expo development build gereksinimi](https://docs.swmansion.com/react-native-audio-api/docs/fundamentals/getting-started/)
- [AudioRecorder ve ham ses veri callback'i](https://docs.swmansion.com/react-native-audio-api/docs/inputs/audio-recorder/)
- [AudioManager izin ve oturum yönetimi](https://docs.swmansion.com/react-native-audio-api/docs/system/audio-manager/)

## Doğrulama

```sh
pnpm typecheck
pnpm test
pnpm export:web
pnpm exec expo export --platform ios --platform android
```

Çalışma ortamında TypeScript kontrolü, 17 analiz/egzersiz/çalma testi, web derlemesi ve iOS/Android Hermes JavaScript paketleme kontrolü yapıldı. Tarayıcıda 390 px mobil görünüm, doğru/yanlış/sessizlik değerlendirmesi, izin reddi hata işleme ve sayfa yenilendikten sonra kayıtların korunması doğrulandı. Bu uçtan uca testte yalnızca test ortamına enjekte edilen sentetik Web Audio PCM akışı kullanıldı: önceki sentez sürümünde 130,816 Hz doğru, 146,839 Hz yaklaşık +200 cent yanlış ve sıfır genlikte sessizlik. Üç denemeden biri doğru kaydedildi ve tarayıcı uygulama hatası üretmedi. Headless tarayıcının gerçek mikrofon yakalama desteği yoktu; bu durum ayrıca uygulamada hata olarak gösterildi ve deneme sayılmadı.

**JavaScript paketlemesi ve sentetik PCM testleri, native uygulamanın derlenip fiziksel cihazda çalıştığının kanıtı değildir.** Bu ortamda tam Xcode, Android cihazı veya fiziksel mikrofon testi bulunmadığından native cihaz doğrulaması hâlâ gereklidir. Uygulamada simülasyon giriş modu veya sahte başarı verisi yoktur; sentetik giriş yalnızca dış test ortamında kullanıldı.

Fiziksel cihaz kabul kontrolü:

- İlk mikrofon isteğinde izin ver/reddet; kalıcı redde cihaz ayarlarından geri dön.
- Kulaklıkla hedef sesi çal, aynı notayı ve bir oktav üstünü söyle.
- Pes/tiz yönü, ±35 cent eşiği, 0,80 saniye kararlılık ve 12 saniye sessizlik davranışını kontrol et.
- Dinlerken ekranı kapat, arama al, kablolu/Bluetooth mikrofonu çıkar; ses akışı kapanmalı ve deneme sayılmamalı.
- Uygulamayı tekrar açınca sayaçların korunduğunu doğrula.

YIN tek sesli ve belirgin periyodik sinyaller içindir. Sesin insana ait olduğunu sınıflandırmaz; ortamda çalan başka bir tek sesli kaynak algılanabilir. Sessiz ortam ve kulaklık kullanımı önerilir. Native cihazlarda performans ve ses yönlendirme ölçümü yapılmadan mağaza sürümü olarak kabul edilmemelidir.

## Genişletme

Hazırlık alanları `engine/exercise.ts` içinde tanımlıdır. İlk sürümde üç alan aynı tek ses motorunu paylaşır; alanlara özel müfredat henüz uygulanmamıştır. Yeni çok ses/ezgi/ritim modülleri ayrı motorlar ve ekranlar olarak eklenebilir; mevcut ses servis sözleşmesi ve ilerleme modeli genişletilebilir. Henüz geliştirilmeyen modüller arayüzde açıkça belirtilir.

## Yüklenen kayıtlar

20 MP3 dosyası tarayıcıda çözümlendi ve nota/oktav eşleşmeleri kontrol edildi. Ölçülen medyan perdeler dosya adlarının teorik notasına yaklaşık +1,6 ile +17,4 cent yakın. Hedef değerlendirmesi A4=440 Hz eşit aralıklı sistemde kalır; kayıtlar yeniden akort edilmez. Kaydı bulunmayan notalar seçilmez. Native dosya çalma fiziksel cihazda ayrıca doğrulanmalıdır.

Kayıt entegrasyonu sonrası tarayıcı egzersiz akışı tekrar doğrulandı: yüklenen La3 kaydı çalındı; dış test ortamının 220 Hz PCM girişi doğru, yaklaşık 246,97 Hz girişi +200 cent yanlış ve sessizlik yanlış olarak kaydedildi. Sayfa yenilenince üç denemeden bir doğru sonucu korundu. Mikrofon test girdileri sentetiktir; yüklenen MP3 çalma akışı gerçektir.

## Kurulabilir PWA

`pnpm run build:pwa` komutu bağımsız modda çalışan manifesti, 192/512 px simgeleri, iOS ana ekran simgesini ve sürümlü service worker önbelleğini `dist/` içine hazırlar. Vercel yapılandırması bu komutu kullanır.

İlk çevrimiçi açılışta 45 dosya (20 tek ses ve 18 k2’li MP3 kaydı dahil) önbelleğe alınır. Bu işlem tamamlandıktan sonra uygulama internet olmadan yeniden açılabilir ve kayıtları çalabilir. Tarayıcı depolamayı silebilir; bu durumda önbelleğin yeniden hazırlanması için internet gerekir. Mikrofon için HTTPS (geliştirmede localhost) ve kullanıcı izni gereklidir.

Telefona kurulum: iPhone Safari'de Paylaş → Ana Ekrana Ekle; Android Chrome'da menü → Uygulamayı yükle / Ana ekrana ekle.

Doğrulama: tarayıcıda manifestin standalone modu, service worker denetimi, 20 MP3 kaydının önbelleği, çevrimdışı yeniden açılış ve çevrimdışı piyano çalma geçti; uygulama hatası oluşmadı. Fiziksel telefonda PWA kurulum/mikrofon kontrolü ayrıca yapılmalıdır.

Yayın durumu: Vercel production yayını READY. Adres: https://duyduy-inky.vercel.app . Proje: duyduy. Kullanıcının açık onayıyla Vercel giriş koruması kaldırılmıştır; uygulama ve manifest giriş yapmadan HTTP 200 ile erişilebilmektedir.

## Oktav değerlendirmesi

Tek ses ekranında varsayılan `Bir oktav esnekliği`, hedefin yalnızca bir oktav altı veya üstünü aynı nota olarak kabul eder. Örneğin hedef La4=440 Hz iken La3=220 Hz kabul edilir. Başka nota, ±35 cent dışı fark veya iki oktav farkı doğru sayılmaz. `Aynı oktav zorunlu` modu tam frekans farkını değerlendirir.

Mikrofon frekansı, nota adı ve oktavı değiştirilmez. Esnek modda tuner ve karar nota yakınlığı için düzeltilmiş cent farkını kullanır; ham cent farkı ve oktav farkı ayrıca görünür ve geçmişe yazılır. Eski sonuçlar yeniden puanlanmaz. Bu değişiklik değerlendirme kuralıdır; gerçek kullanıcının mikrofonunda oktav tespit hatası olduğunu kanıtlamaz veya analiz frekansını hedefe göre zorla değiştirmez.

## Anlık ses yönlendirmesi

Mikrofon dinlenirken seçili oktav kuralına göre fark −25 cent altındaysa Tizleştir, +25 cent üstündeyse Pesleştir gösterilir. Doğru aralıkta, sessizlikte ve dinleme bittikten sonra bu yönlendirme gösterilmez. Sentetik Web Audio girişiyle kalın, ince, sessiz ve kabul edilen oktav senaryoları tarayıcıda doğrulanmıştır.

## Düzeltme süresi

Deneme süresi mikrofon başladıktan sonra 12 saniyedir. Yanlış veya sessiz giriş başarı kararlılığını sıfırlar, denemeyi bitirmez. Doğru sesin 0,80 saniyelik kararlılığı sağlandığında hemen başarı verilir. Kullanıcı iptali veya mikrofon hatası deneme olarak sayılmaz.

## Çalışma kategorileri

Her hazırlık alanında aynı dört kategori bulunur: 1 Ses, 2 Ses (Aralık Duyma), 3 Ses (Akor Duyma), 4 Ses (Akor Duyma). Kategori tanımları `src/engine/topics.ts`, kategori seçimi `src/screens/CategoriesScreen.tsx` içindedir.

Yüklenen 20 MP3 yalnızca 1 Ses egzersizinde çalınır. 2 Ses içinde k2’li alt başlığı kullanılabilir. 3/4 Ses başlıkları henüz egzersiz veya ses kaydı içermez; hazırlanıyor durumundadır. Hazırlık alanı → kategori → 1 Ses akışı ve geri dönüşler korunur. Önceki ilerleme verileri değişmeden saklanır.

## Güzel Sanatlar Lisesi hedef aralığı

Güzel Sanatlar Lisesi alanında hedef notalar Do4–Do5 (MIDI 60–72) aralığına sabitlenir; iki uç nota dahil 13 kromatik kayıt kullanılabilir. Aralık hem nota seçim motorunda uygulanır hem de ekranda sabit olarak gösterilir. Diğer hazırlık alanlarının La3–La4 / Do4–Mi5 seçimleri korunur. Mikrofonun ölçüm aralığı ve seçili oktav esnekliği değişmez.

Bu kural için iki ek test ve tarayıcıda alt/üst uç nota seçimi, sabit aralık ekranı ve diğer hazırlık alanlarının seçenekleri doğrulandı.

## 2 Ses → k2’li (Küçük İkili)

Kullanıcının 18 eşzamanlı iki ses kaydı `assets/intervals/k2/` içinde, orijinalleri değiştirilmeden saklanır. Manifest nota/oktav çiftlerini ve asıl dosya adlarını içerir. Yüklenmeyen Sol4–La♭4 çifti oluşturulmaz. Güzel Sanatlar Lisesi’nde iki notası da Do4–Do5 içinde kalan 11 kayıt kullanılır; diğer hazırlık alanlarında 18 kayıt bulunur. Tek ses kayıtları yalnızca 1 Ses içinde çalınmaya devam eder.

Kayıt birlikte çalınır. Öğrenci önce kalın notayı, ardından ayrı mikrofon aşamasında ince notayı tek tek söyler. Her yanıt için 12 saniye ve doğru perdeyi 0,80 saniye kararlı tutma şartı geçerlidir. Kalın ses doğruysa mikrofon kapanmadan ince sese otomatik geçilir ve yeni 12 saniye başlar. İlk sesin süresi dolarsa İkinci sese geç düğmesiyle devam edilebilir. İkinci aşamada kayıt yeniden çalınmadan yanıt verilebilir; İki sesi tekrar dinle düğmesi yine aynı eşzamanlı kaydı çalar. Ayrı nota kaydı sentezlenmez.

Oktav esnekliği seçiliyse, başarılı ilk yanıtın oktav kayması ikinci yanıtta da korunur: Do4–Re♭4 için Do3–Re♭3 kabul edilebilir; Do3–Re♭4 kabul edilmez. Mikrofon frekansları değiştirilmeden gösterilir.

İki yanıt tamamlanınca toplam denemeye bir eklenir; yalnızca ikisi de doğruysa doğru sayacına bir eklenir. İlk aşamadaki süre dolması ikinci aşamayla devam etmeyi engellemez; bütün deneme yanlış olarak kaydedilir. Yarım bırakılan çalışma veya mikrofon hatası sayılmaz. Geçmişte iki yanıt ayrı görünür; eski 1 Ses kayıtları korunur.

Doğrulama: 17 birim testi ve TypeScript geçti. 18 MP3 çözümlendi; etiketlerdeki iki frekansın spektral bileşenleri kontrol edildi. Tarayıcıda gerçek MP3 çalma ve yalnızca test ortamına enjekte edilen sentetik Web Audio mikrofon verisiyle ardışık yanıt, ilk sesi uzatmanın ikinci sesi karşılamaması, tutarlı oktav, zaman aşımı, izin reddi ve kalıcı kayıt doğrulandı. Üç test denemesinden ikisi doğru kaydedildi. Mevcut 1 Ses akışı ayrıca test edildi. Çevrimdışı testte 45 dosya, 20 tek ses ve 18 aralık kaydı önbelleğe alındı; k2’li egzersizi internet olmadan açılıp çaldı. iOS/Android JavaScript paketlemesi geçti; fiziksel cihaz mikrofon testi ayrıca gereklidir. Uygulamada sentetik test mikrofonu veya sahte sonuç modu yoktur.


## 2 Ses → B2’li (Büyük İkili)

17 özgün eşzamanlı kayıt `assets/intervals/B2` içinde saklanır. Nota çiftleri iki yarım ses aralıklıdır; Si3–Do♯4 kaydında üst nota dördüncü oktavdadır. Lise yalnızca iki notası Do4–Do5 içinde kalan 11 kaydı, diğer hazırlık alanları 17 kaydı kullanır. Yüklenmeyen Si4–Do♯5 çifti oluşturulmaz. k2 ve B2 ayrı seçilir; geçmiş kayıtları aralık türünü doğru gösterir ve eski k2 geçmişi korunur.

Dinle → Cevap ver akışında öğrenci kalın sesi doğru söyleyince mikrofon kapanmadan ince sese geçilir; her ses için ayrı 12 saniye ve 0,80 saniye kararlılık gerekir. Tutarlı oktav kayması kuralı korunur. Bir tamamlanmış iki ses yanıtı tek deneme sayılır.

Doğrulama: TypeScript ve 18 birim testi geçti. 17 MP3 dosyası orijinalleriyle birebir aynı; tüm kayıtlar çözümlendi ve iki hedef frekans bileşeni doğrulandı. Tarayıcıda özgün MP3 çalma, test ortamındaki sentetik mikrofon verisiyle otomatik geçiş, yanlış ikinci sesin reddi ve B2 geçmişi doğrulandı. Bu test fiziksel cihaz mikrofon testi değildir. PWA 62 dosyayı (20 tek ses, 18 k2, 17 B2 MP3) önbelleğe alır.


## 2 Ses → k3’lü (Küçük Üçlü)

16 özgün kayıt değiştirilmeden `assets/intervals/k3` içinde saklanır. `4. oktav do#-mi.mp3` analizde Do4–Mi♭4 içerdiğinden manifestte `enabled: false` olarak işaretlenmiştir ve hiçbir egzersizde çalınmaz. Kalan 15 küçük üçlü çifti aktiftir. Lise için iki notası Do4–Do5 içinde kalan 8 kayıt kullanılır; diğer alanlarda 15 kayıt vardır. Yüklenmeyen Sol♯4–Si4 çifti üretilmez.

Dinle ve Cevap ver düğmeleri, kalın ses doğruysa kesintisiz ince sese geçiş, her nota için 12 saniye, 0,80 saniye kararlılık ve aynı oktav kayması kuralları korunur. Geçmişte k3’lü başlığı gösterilir; k2/B2 kayıtları eski adlarıyla görünür.

TypeScript ve 19 birim testi geçti. Özgün 16 dosya byte düzeyinde korundu. Tarayıcıda test ortamına enjekte edilen sentetik mikrofonla k3 otomatik geçiş, gerçek MP3 çalma ve sonuç geçmişi doğrulandı; bu fiziksel cihaz mikrofon testi değildir. PWA 77 dosyayı (20 tek ses, 18 k2, 17 B2, 15 k3 kaydı) önbelleğe alır.


## 2 Ses → B3’lü (Büyük Üçlü)

16 özgün B3 kaydı `assets/intervals/B3` altında değiştirilmeden saklanır. Tüm çiftler dört yarım ses aralıklıdır. Lise bölümünde iki notası Do4–Do5 içinde kalan 9 kayıt kullanılır; diğer bölümlerde 16 kayıt vardır. Dosya etiketleri gerçek frekans bileşenleriyle karşılaştırıldı. Si♭4–Re5 kaydında Re5 temel bileşeni daha zayıftır; doğru frekanstaki temel bileşen ve Re6 harmoniğiyle ayrıca doğrulandı. Diğer yüklemelerdeki onaylanmamış k3 Do♯–Mi kaydı hâlâ egzersiz dışındadır.

Dinle → Cevap ver, kalın sesten ince sese kesintisiz otomatik geçiş, her ses için 12 saniye, 0,80 saniye kararlılık ve tutarlı oktav kuralları korunur. Geçmiş B3’lü başlığıyla kaydedilir.

TypeScript ve 20 birim testi geçti. PWA 93 dosyayı (20 tek ses, 18 k2, 17 B2, 15 k3, 16 B3 MP3) önbelleğe alır. Testlerdeki sentetik mikrofon yalnızca tarayıcı doğrulama ortamında kullanılır; uygulama gerçek mikrofon verisini işler.


## 2 Ses → T4’lü (Tam Dörtlü)

15 özgün T4 kaydı `assets/intervals/t4` altında değiştirilmeden saklanır. Her çift beş yarım ses aralıklıdır. Lise bölümünde iki notası Do4–Do5 içinde kalan 8 kayıt; diğer bölümlerde 15 kayıt kullanılır. Etiketler iki hedef frekansla karşılaştırıldı. La4–Re5 kaydında zayıf Re5 temel bileşeni, doğru frekansı ve Re6 harmoniğiyle ayrıca doğrulandı.

Dinle → Cevap ver, kalın sesten ince sese kesintisiz otomatik geçiş, her ses için 12 saniye, 0,80 saniye kararlılık ve tutarlı oktav kuralları korunur. Geçmişte T4’lü gösterilir. Önceden dışlanan k3 Do♯–Mi dosyası hâlâ kullanılmaz.

TypeScript ve 21 birim testi geçti. PWA 108 dosyayı (20 tek ses, 18 k2, 17 B2, 15 k3, 16 B3 ve 15 T4 MP3) önbelleğe alır. Tarayıcı testlerindeki sentetik mikrofon sadece test ortamındadır; uygulama gerçek mikrofonla çalışır.


## 2 Ses → Triton (Artmış Dörtlü / Eksilmiş Beşli)

14 özgün kayıt `assets/intervals/triton` içinde saklanır. Önceden eksik alt notalı Fa♯4–Do5 kaydı kullanıcı tarafından yenilendi; yeni kayıtta Fa♯4 ve Do5 birlikte doğrulandı ve çift etkinleştirildi. 14 kayıt aktiftir. Lise iki notası Do4–Do5 içinde kalan 7 kaydı; diğer alanlar tüm 14 kaydı kullanır. Sol♯4–Re5 ve La♯4–Mi5 kayıtlarında zayıf üst notalar temel frekans ve oktav harmonikleriyle ayrıca doğrulandı.

Dinle → Cevap ver, otomatik ince sese geçiş, her ses için 12 saniye ve aynı oktav kayması kuralları korunur. Geçmiş Triton başlığıyla kaydedilir. TypeScript ve 22 birim testi geçti. Yeni Fa♯4–Do5 ile otomatik geçiş ve sonuç kaydı test mikrofonuyla doğrulandı. Bu fiziksel cihaz mikrofon testi değildir; uygulama gerçek mikrofon kullanır. PWA 122 dosyayı (20 tek ses, 18 k2, 17 B2, 15 k3, 16 B3, 15 T4 ve 14 Triton MP3) önbelleğe alır.


## 2 Ses → T5’li (Tam Beşli)

13 özgün kayıt `assets/intervals/t5` içinde değiştirilmeden saklanır. Tüm çiftler yedi yarım sestir. Lise iki notası Do4–Do5 içinde kalan 6 kaydı; diğer bölümler 13 kaydı kullanır. Etiketler gerçek frekanslarla karşılaştırıldı. La4–Mi5 kaydındaki zayıf Mi5 temel bileşeni ve Mi6 bileşeni ayrıca incelenerek doğrulandı.

Dinle → Cevap ver, kalın sesten ince sese kesintisiz geçiş, her ses için 12 saniye, 0,80 saniye kararlılık ve tutarlı oktav kayması korunur. Sonuç geçmişi T5’li başlığıyla görünür. TypeScript ve 23 birim testi geçti. Tarayıcı test mikrofonu yalnız test ortamındadır; uygulamada gerçek mikrofon kullanılır. PWA 135 dosyayı (20 tek ses, 18 k2, 17 B2, 15 k3, 16 B3, 15 T4, 14 Triton ve 13 T5 MP3) önbelleğe alır.


## Aralıklarda kromatik dinleme çalışması

Yedi aralığın her birine bağımsız Dinleme Çalışması eklendi. Mevcut doğrulanmış çiftler kalın notaya göre artan kromatik sırada çalınır. Bir çiftte alt ve üst nota art arda üç defa (6 ayrı çalma), dördüncü tekrarda özgün iki ses kaydı birlikte çalınır. Sonra sonraki çifte otomatik geçilir. Eksik/yanlış etiketli çiftler üretilmez. Lise aralığı Do4–Do5 olarak korunur.

Kullanıcının yeni talebi doğrultusunda tek nota MP3’leri 1 Ses egzersizine ek olarak bu dinleme çalışmasında da kullanılır. Sesle cevap verme egzersizlerinde yine yalnız ilgili özgün iki ses kaydı çalınır. Dinleme çalışması mikrofon açmaz, sonuç veya başarı sayacı yazmaz. Durdur, önceki/sonraki çift ve baştan çalışma kontrolleri vardır. Geri dönüş, alt sekme değişikliği, arka plana geçiş veya görünmez tarayıcı sekmesi çalmayı iptal eder.

TypeScript ve 26 birim testi geçti. Sıralama, üç alt–üst tekrar ve birlikte çalma, iptal ve hata yönetimi doğrulandı. Tarayıcıda özgün kayıtların çalınması, sonraki kromatik çifte geçiş, tek ses kaynağı, durdurma, ekrandan çıkış, hata sonrası yeniden başlama ve tamamlanınca baştan başlatma doğrulandı. QA çalmayı hızlandırmak için yalnız test ortamında playbackRate=8 kullanır; uygulama kayıtları normal hızda çalar. Çevrimdışı çalışma testi geçti.


## Çalışma hızı ve tuner ile kontrol

Çalışma ekranında 1×–3× arasında sürüklenebilir hız çizgisi ve erişilebilir artı/eksi kontrolleri bulunur. Hız ayarı canlı olarak sonraki çalma adımlarında okunur. Beklemeler hız oranına bölünür; 1× dışındaki modlarda sesin doğal başlangıcı korunup çalma süresi en fazla `3 / hız` saniyeyle sınırlandırılır. AudioBufferSource playbackRate değiştirilmez; notaların perdesi korunur. Ses üretim arayüzündeki isteğe bağlı maxDuration native ve web servislerinde uygulanır. Diğer egzersizler bu seçeneği kullanmadığı için önceki sürelerini korur.

Tuner ile cevap kontrolü varsayılan olarak açıktır. Dördüncü birlikte çalmadan sonra çalışma aynı çiftte bekler. Cevap ver düğmesi gerçek mikrofon analizini başlatır; kalın ses doğruysa kesintisiz ince sese geçilir. Her ses için 12 saniye, 0,80 saniye kararlılık, pes/tiz yönlendirmesi ve tutarlı bir oktav esnekliği korunur. Kullanıcı tekrar dinleyebilir veya sonraki çifte geçebilir. Son çiftte Çalışmayı bitir sunulur. Mikrofon izin/hata durumları yönetilir; çalışma sonuçları istatistiğe yazılmaz. Kontrol kapalıysa önceki otomatik kromatik akış sürer.

TypeScript ve 27 birim testi geçti. Tarayıcıda hız çizgisini sürükleme, 3× süresi, playbackRate=1 kalması, üç tek tek tekrar ve dördüncü birlikte çalma, cevap öncesi duraklama, test ortamına enjekte edilen sentetik mikrofonla gerçek analiz hattı, otomatik ince sese geçiş, yönlendirme, izin reddinden sonra tek düğmeyle yeniden deneme ve gezinmede mikrofonun kapanması doğrulandı. Tuner kapalı otomatik akış ve çevrimdışı ses çalma da test edildi. Fiziksel cihaz mikrofon testi ayrıca yapılabilir; uygulamada sentetik giriş bulunmaz.


## Otomatik tuner ve birlikte çalma süresi

Aralık sorularından ve çalışma ekranından Cevap ver düğmesi kaldırıldı. Aralık kaydı bittiğinde useExercise otomatik mikrofon analizini başlatır. Çalışmada tuner kontrolü açıksa dördüncü birlikte çalmadan sonra aynı çiftin mikrofon kontrolü otomatik başlar; kapalıysa önceki otomatik çalma sürer. Hatalarda Mikrofonu tekrar dene sunulur. İzin reddi tekrar tekrar otomatik istem yaratmaz. Kalın ses doğruysa ince sese kesintisiz geçiş ve her ses için 12 saniye korunur.

Çalışma sırasında servis gerçek çalma süresini bildirir. Birlikte çalım o çiftteki en uzun tek ses süresinden en az 0,25 saniye daha uzun tutulur; kayıt dosyasının sonu aşılmaz. Hız ayarı ve perdeyi koruma sürer. Web/native servislerin isteğe bağlı minDuration ve onDuration seçenekleri diğer egzersizlerin varsayılan ses sürelerini değiştirmez.

TypeScript ve 27 birim testi geçti. Tarayıcıda birlikte çalmanın uzadığı, playbackRate=1 kaldığı, çalışma tunerinin düğmesiz açıldığı, izin reddinde tekrar denenebildiği ve sesle cevap egzersizinde de otomatik mikrofon başladığı doğrulandı. Mikrofon fixture’ı yalnız test ortamına enjekte edilir. Gerçek kullanıcı istatistikleri test edilmedi veya değiştirilmedi.


## 2 Ses → k6’lı (Küçük Altılı)

12 özgün küçük altılı kaydı `assets/intervals/k6` içinde değiştirilmeden saklanır. Her çift sekiz yarım sestir. Lise iki notası Do4–Do5 içinde kalan 5 çifti; diğer bölümler 12 çifti kullanır. Etiketler gerçek frekanslarla karşılaştırıldı; Sol♯4–Mi5 kaydındaki zayıf üst nota doğru temel frekans ve oktav harmoniğiyle ayrıca doğrulandı.

k6 hem sesle cevap egzersizi hem kromatik dinleme çalışmasında kullanılabilir. Üç alt–üst tekrar ve dördüncü birlikte çalma, 1–3× hız çizgisi, çeyrek saniye daha uzun birlikte çalma ve otomatik tuner korunur. Başarı geçmişinde k6’lı etiketi gösterilir. Tunerli çalışma istatistik yazmaz, normal egzersiz iki notanın ardından tek deneme kaydeder.

TypeScript ve 28 birim testi geçti. PWA 147 dosyayı (önceki kayıtlar ve 12 k6 MP3 dahil) önbelleğe alır. Testlerdeki sentetik mikrofon yalnız QA ortamına enjekte edilir; uygulamada gerçek mikrofon kullanılır.


## Tuner toleransı ±35 cent

Tek ses, aralık egzersizi ve tunerli çalışma aynı TOLERANCE_CENTS=35 sabitini kullanır. Tunerin doğru rengi, pes/tiz yönlendirmeleri ve yeşil hedef bandı da bu eşikten hesaplanır. Kararlılık hâlâ 0,80 saniyedir. Oktav esnekliği ve tutarlı iki nota kayması değişmez. TypeScript ve 29 birim testi geçti; ±30 cent ve ±34,9 cent kabulü, ±35,1 cent reddi ve 0,80 saniye şartı doğrulandı.


## 2 Ses → B6’lı (Büyük Altılı)

11 özgün büyük altılı kaydı `assets/intervals/B6` içinde değiştirilmeden saklanır. Her çift dokuz yarım sestir. Lise iki notası Do4–Do5 içinde kalan 4 kaydı; diğer alanlar 11 kaydı kullanır. Gerçek frekanslar dosya adlarıyla karşılaştırıldı. Fa4–Re5 kaydındaki zayıf Re5 temel bileşeni ve Re6 harmoniği ayrıca doğrulandı.

B6 için hem sesle cevap egzersizi hem kromatik çalışma vardır. Üç tek tek tekrar ve dördüncü birlikte çalma, 1–3× hız çizgisi, biraz daha uzun birlikte ses, otomatik tuner, ±35 cent ve 0,80 saniye kararlılık korunur. Geçmişte B6’lı gösterilir. Çalışma istatistik yazmaz; normal egzersiz tamamlanmış iki yanıt için bir deneme kaydeder.

TypeScript ve 30 birim testi geçti. PWA 158 dosyayı (önceki kayıtlar ve 11 B6 MP3 dahil) önbelleğe alır. Mikrofon test girdileri sadece QA ortamında enjekte edilir; uygulama gerçek mikrofon verisi kullanır.


## 2 Ses → k7’li (Küçük Yedili)

10 özgün küçük yedili kaydı `assets/intervals/k7` içinde değiştirilmeden saklanır. Çiftler on yarım sestir. Lise iki notası Do4–Do5 içinde kalan 3 kaydı; diğer alanlar 10 kaydı kullanır. Gerçek frekanslar dosya adlarıyla karşılaştırıldı. Mi4–Re5 kaydındaki zayıf Re5 temel bileşeni ve Re6 harmoniği ayrıca doğrulandı.

k7 sesle cevap egzersizi ve kromatik çalışma ekranlarında kullanılabilir. Üç tek tek tekrar ve dördüncü birlikte çalma, hız çizgisi, biraz daha uzun birlikte ses, otomatik tuner, ±35 cent ve 0,80 saniye kararlılık korunur. Geçmişte k7’li başlığı gösterilir. Çalışma istatistik yazmaz; egzersiz tamamlanan iki yanıt için tek deneme kaydeder. TypeScript ve 31 birim testi geçti. PWA 168 dosyayı (önceki kayıtlar ve 10 k7 MP3 dahil) önbelleğe alır. Mikrofon fixture’ları yalnız QA ortamındadır; uygulama gerçek mikrofon verisi kullanır.


## 2 Ses → B7’li (Büyük Yedili)

9 özgün büyük yedili kaydı `assets/intervals/B7` içinde değiştirilmeden saklanır. Çiftler on bir yarım sestir. Lise iki notası Do4–Do5 içinde kalan 2 kaydı; diğer alanlar 9 kaydı kullanır. Dosya etiketleri gerçek frekanslarla karşılaştırıldı. Mi♭4–Re5 ve Fa4–Mi5 kayıtlarında zayıf üst notalar doğru temel frekans ve oktav harmoniğiyle ayrıca doğrulandı.

B7 hem sesle cevap egzersizinde hem kromatik çalışmada kullanılabilir. Üç tek tek tekrar ve dördüncü birlikte çalma, hız çizgisi, biraz daha uzun birlikte ses, otomatik tuner, ±35 cent ve 0,80 saniye kararlılık korunur. Geçmişte B7’li gösterilir. Çalışma istatistik yazmaz; egzersiz tamamlanmış iki yanıt için tek deneme kaydeder. TypeScript ve 32 birim testi geçti. PWA 177 dosyayı (önceki kayıtlar ve 9 B7 MP3 dahil) önbelleğe alır. Mikrofon fixture’ları yalnız QA ortamındadır; uygulama gerçek mikrofon verisi kullanır.


## 8’li (Oktav)

8 kayıt, lise için Do4–Do5 tek çifti. [Uygulama ve doğrulama notları](docs/octave-validation.md).


## 3 Ses (Akor Duyma)

11 grup ve 33 akor yapısı, ardışık aralıklar, mevcut piyano kayıtlarından karışım. [Gruplar ve doğrulama](docs/triads.md).

## Güncel sınavlar, diziler ve 4 Ses

2, 3 ve 4 Ses Sınav girişlerinde 10/20/25 soru seçilebilir; bitişte doğru/yanlış sayısı ve başarı yüzdesi Gelişimim altında bu cihazda saklanır. Her hazırlık alanında hız ayarlı çıkıcı/inici Do Majör ve kromatik dizi çalışmaları bulunur; öğretmenlik ve konservatuvarda üç La Minör türü de vardır. 4 Ses, kullanıcının 7 grup ve 23 yapısını, dört aşamalı tuner ve kromatik çalışma ile kullanır.

Ayrıntılar: [Hedefli sınavlar ve diziler](docs/exam-goals-and-scales.md), [4 Ses](docs/quads.md).


## Tolerans ayrımı

Normal egzersizler ve tunerli dinleme çalışmaları ±45 cent; 2/3/4 Ses Sınav oturumları ±35 cent kullanır. Kararlılık 0,80 saniye ve cevap süresi 12 saniye olarak korunur. Ayrıntılar: [Toleranslar](docs/tolerance.md).

## Otomatik akış ve doğal ses bitişi

1/2/3/4 Ses egzersizlerinde ilk soru ve mikrofon otomatik açılır; doğru yanıttan iki saniye sonra sıradaki soruya geçilir. Bütün kayıtlarda yumuşak ses bitişi vardır. Dizi başlangıcı iki kat yavaştır; notalar örtüşerek geçer ve etkin nota dizekte gösterilir. [Ayrıntılar](docs/automatic-and-legato.md).
