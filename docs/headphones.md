# Kulaklık ve tuner

Kulaklık çıkışı algılandığında soru başlar başlamaz (mikrofon hazır olduğunda) cevap alınır. Hoparlör veya bilinmeyen çıkışta soru başlangıcından itibaren 5 saniye beklenir; cevap bütçesi ardından 12 saniyedir.

Web uygulamasında bazı telefonlar etkin çıkış bilgisini paylaşmaz. Sağ üstte Ses çıkışı → Kulaklık modu seçilebilir. Bu seçim oturumluk olup fiziksel aygıt değişiminde otomatiğe döner. Mevcut soru sırasında çıkış/mod değişirse soru iptal edilir ve yeniden dinlenmesi istenir.

Kontroller: 72 birim testi, TypeScript, PWA derlemesi; tarayıcıda simüle edilmiş varsayılan AirPods çıkışı ve gerçek PCM analiz yolu ile 1–4 ses başlangıcı, hoparlör 5 saniye ve tam 12 saniye cevap bütçesi, çıkış değişikliğinde iptal. Fiziksel kulaklık/telefon testi yapılmadı.
