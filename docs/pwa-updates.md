# PWA güncellemeleri

Eski sürümde service worker, yeni sürümü tüm sekmeler kapanana kadar bekletebiliyordu. Ayrıca her güncelleme 78 MB üzeri tüm sesleri yeniden hazırlamaya çalışıyordu. Yeni sürüm önce küçük uygulama kabuğunu kurar ve beklemeden etkinleşir. Sesler ve nota resimleri kullanıldıkça aynı içerik adresleriyle kalıcı medya önbelleğine alınır; eski sürümde indirilmiş sesler gerektiğinde korunarak aktarılır.

HTML, sürüm bildirimi ve service worker ağdan güncel kontrol edilir. Başlangıç kodu HTML içinde olduğundan eski önbellekteki kayıt betiğine takılmaz. Açık cevap ekranı varken zorla yeniden yükleme yapılmaz; ekran kapanınca yenilenir. Sayfaya dönüş ve internetin geri gelmesi sürüm kontrolünü tetikler. Öğrenci ilerlemesinin tutulduğu localStorage/AsyncStorage silinmez.

/guncel/ aynı uygulamaya ait yeni giriş yoludur. Eski sayfayı tutan telefon veya WhatsApp tarayıcısından yeni sürümü açmak için kullanılabilir. Uygulama başlangıç yolu ve kayıtlı veriler aynı kökende kalır.

Doğrulama: gerçek service worker kullanan yerel tarayıcı fikstüründe eski kayıt → yeni etkin sürüm, bekleyen işçinin kalmaması, tek yenileme, seslerin topluca yeniden indirilmemesi, çevrimdışı uygulama kabuğu, eski sesin çevrimdışı korunması, 1. Seviye görünürlüğü ve aktif cevabın kesilmemesi test edildi.
