# 3 Ses (Akor Duyma)

Aralıklar ardışıktır. B2 + T4, Do4–Re4–Sol4 olarak hesaplanır. Kullanıcının 11 grubu ve 33 yapısı sıra değiştirilmeden korunur.

| Grup | Ana yapı | İkinci yapı | Üçüncü yapı |
|---|---|---|---|
| 1 | B2 + T4 | T4 + T4 | T4 + B2 |
| 2 | k3 + B3 | B3 + T4 | T4 + k3 |
| 3 | B3 + k3 | k3 + T4 | T4 + B3 |
| 4 | k3 + k3 | k3 + triton | triton + k3 |
| 5 | k3 + T5 | T5 + B2 | B2 + k3 |
| 6 | T5 + k3 | k3 + B2 | B2 + T5 |
| 7 | B3 + T5 | T5 + k2 | k2 + B3 |
| 8 | T5 + B3 | B3 + k2 | k2 + T5 |
| 9 | B3 + triton | triton + B2 | B2 + B3 |
| 10 | T5 + T4 | T4 + T5 | B3 + B3 |
| 11 | triton + B3 | B3 + B2 | B2 + triton |

10. grupta verilen yapılar aynı ses sınıflarının üç çevrimi değildir. Bu grup korunur; ikinci ve üçüncü öğe “2. yapı” ve “3. yapı” olarak gösterilir. Diğer gruplarda ana akor, birinci çevrim ve ikinci çevrim etiketleri kullanılır.

## Ses ve aralık sınırı

Yeni akor kaydı gerekmez. Var olan tek nota MP3’leri çözülür; sessiz başlangıçları hizalanır, seslerin tepe seviyeleri dengelenir ve tek PCM tamponunda karıştırılır. Toplam genlik 0,84 altında tutulur. Perde kaydırılmaz. Web ve native ses servisleri aynı karıştırıcıyı kullanır. Kaynak MP3’ler değiştirilmez.

Lise bölümünde üç notanın tamamı Do4–Do5 içinde kalır. Diğer alanlarda mevcut La3–Mi5 örnekleri kullanılır. Yalnız bir konum varsa aynı akor yeniden seçilebilir.

## Egzersiz ve çalışma

Egzersizde üç ses birlikte çalar; sonra gerçek mikrofon ve YIN analizi otomatik başlar. Kalın, orta ve ince ses için ayrı 12 saniye, çalışmada ±45 cent, sınavda ±35 cent ve 0,80 saniye kararlılık gerekir. Doğru yanıtta sonraki sese mikrofon kapanmadan geçilir. İlk doğru yanıttaki oktav kayması sonraki seslerde korunur. Eksik veya iptal edilen denemeler kaydedilmez. Üçüncü yanıt tamamlandığında tek deneme yazılır; üçü de doğruysa doğru cevap sayılır. Eski ilerleme biçimi korunur.

Çalışmada üç nota sırayla üç kez çalar; dördüncü tekrarda akor birlikte duyulur. 1–3× hız, biraz daha uzun birlikte çalma, isteğe bağlı otomatik tuner, kromatik ilerleme, önceki/sonraki konum ve baştan başlatma vardır. Çalışma istatistiğe yazılmaz. İzin reddinde otomatik tekrar döngüsü oluşmaz. Sayfadan ayrılma mikrofonu ve çalmayı kapatır.

## Doğrulama

TypeScript ve 36 birim testi geçti. 33 aralık eşlemesi, üç notanın sınırlar içinde kalması, tek konumda tekrar seçimi, oktav kilidi ve PCM karışımı test edildi. Karışımın farklı örnekleme hızlarında perdeleri koruduğu, kaynakları değiştirmediği ve taşmadığı doğrulandı.

Tarayıcıda gerçek MP3 karışımının üç hedef bileşeni, üç aşamalı yanıt, tek mikrofon oturumu, yanlış oktav reddi, üçüncü yanıt öncesi kayıt yapılmaması, eski geçmişin korunması, çalışma sırası, otomatik tuner, izin hatası ve gezinmede kapanma test edildi. QA mikrofon girdisi sentetiktir ve yalnız test ortamına enjekte edilir. QA çalmayı hızlandırabilir; uygulama normal perdeyle çalar. Çevrimdışı akor karışımı ve iOS/Android Hermes paketlemesi geçti. Fiziksel cihaz mikrofon testi ayrıca yapılabilir.
