# 2. Seviye · 2/4’lük Tartımlar

5 Kasım 2026: Kullanıcının 1.png–100.png dosyaları sayısal sırayla aktarıldı. Eksik/tekrar numara yok. Orijinal yükleme sırasında ilk dört dosyanın 2,4,3,1 gelmesi sırayı etkilemez. Kaynak ve temiz nota görsellerinin SHA256 değerleri level-two-source-manifest.json dosyasındadır.

100 tartımın her biri iki tam 2/4 ölçüden oluşur. Dörtlük, sekizlik, onaltılık ve noktalı suslar; üçlemelerin içindeki suslar ve tüm sesli vuruşlar ayrı olaylardır. src/engine/levelTwoRhythms.ts dosyasında pozitif süreler ses, negatif süreler sus anlamındadır. Hücre kodları kaynak görsellere göre tek tek okunmuştur.

## Görünüm
Numaralı kaynak görseller müzikal olaylardan yeniden dizildi. Başlarına sol anahtarı ve 2/4 eklendi. İçteki kutulu numaralar kaldırıldı, çalışma numarası kart başlığında kaldı. Bravura (SIL OFL 1.1, mevcut public/licenses/bravura-ofl.txt) çizgileri kullanıldı. Yeni PNG'ler 3x çözünürlüktedir; iki ölçü tek satırda, oranı bozulmadan sığar; aynı 1. seviye görüntüleme/büyütme alanı kullanılır. Birinci seviyenin orijinal görselleri değiştirilmedi.

## Cevaplama ve suslar
Dinletide suslar boyunca tartım sesi üretilmez; toplam süre sessizlikler dahil dört vuruştur. Kullanıcının önceki isteği uyarınca cevapta geri sayım yoktur. İlk SESLİ dokunuş cevabı başlatır: baştaki susun süresi bağımsız olarak ölçülemez, sonraki notalar ilk sesli vuruşa göre değerlendirilir. İç susların arasındaki aralık korunur ve o sürede fazladan dokunuş puanı düşürür. Sonda sus varsa, sessizlik bitmeden sonuca geçilmez. ±%40 tempo esnekliği, %80 başarı eşiği, otomatik geçiş, dokunma sesi, notayı gizleme ve kutlamalar korunur.

## Kontrol
100 dosya ve numara; her ölçü 2, toplam 4 vuruş; tüm tartımlar 60/120 BPM'de esnekliğin iki ucunda doğru değerlendirme; ön/orta/son suslar, noktalı ve üçlemeli sus örnekleri. Mobil tarayıcı kontrolü: onar sayfalarla 1–100, temiz görsel, büyütme, suslarda çalmama, ilk vuruşla cevap, susta fazla dokunuşun başarısız olması, otomatik sonraki çalışma, 100. çalışmada kutlama.
