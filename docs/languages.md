# Dil seçimi

Üst çubuktaki dil simgesinden Türkçe, English, Deutsch veya Français seçilir.
Tercih `@duyduy/language/v1` anahtarıyla cihazda saklanır. İlerleme ve sınav
kayıtlarına dokunulmaz. Kayıt başarısız olursa dil oturum boyunca etkin kalır ve
kullanıcıya çevrilmiş hata gösterilir.

`src/i18n/Language.tsx` ortak metin/erişilebilirlik sınırını ve dil bağlamını,
`translate.ts` sayı içeren metinleri, aralık adlarını ve nota yazımlarını yönetir.
Ses, frekans, MIDI ve nota yazım motorları Türkçe kaynak değerleriyle çalışmaya
devam eder; yalnızca gösterim çevrilir. Almancada Si=H ve Si bemol=B kullanılır.
`translations.tsv` tablosunun sütun sırası Türkçe, İngilizce, Almanca, Fransızcadır;
`catalog.ts` aynı tablonun uygulamaya alınan sürümüdür. Yeni yönergeler eklenirken
iki dosya birlikte güncellenmelidir. Bilinmeyen ifadeler kaynak dilde gösterilir.

Dizi Çalışmaları açıklaması, çalan her notanın nota adıyla ya da “na” hecesiyle
sesle tekrar edilmesini ister; dizi çalışmalarında mikrofon değerlendirmesi yoktur.

Doğrulama: dört dilde mobil görünüm, kalıcı tercih, önceki ilerlemenin korunması,
İngilizce tuner ve tek tek nota dinleme, dizek erişilebilirliği ve sınav seçimi;
1–4 ses otomatik soru/cevap akışı. Tarayıcı ses akışı sentetik mikrofonla kontrol
edildi; fiziksel cihaz mikrofonu bu kontrolde kullanılmadı.

Ses çıkışı seçicisi dört dilde sunulur. Otomatik mod yalnızca etkin varsayılan çıkış açıkça kulaklık olarak bildirildiğinde beklemeyi kaldırır; listelenen diğer aygıtlar ve mikrofon adları kullanılmaz. Bildirilemeyen çıkışlarda oturumluk kulaklık/hoparlör seçimi bulunur.
