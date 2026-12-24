# AGENTS.md — İşte Benim Stilim (2.5D Zara Mağaza Simülasyonu)

Bu dosya, **"İşte Benim Stilim"** 2.5D izometrik 2 katlı Zara Flagship mağaza simülasyonu projesinde görev alan ajanlar ve geliştiriciler için mimari rehber ve teknoloji kararlarını içerir.

## Proje Özeti

- **Tür:** 2.5D İzometrik, 2 Katlı Butik Mağaza Yönetimi ve Stil Simülasyonu
- **Katlar & Bölümler:**
  - **Alt Kat (Zemin Kat):** Erkek Bölümü (`men`) & Çocuk Bölümü (`kids`)
  - **Üst Kat (1. Kat):** Kadın Basic (`womenBasic`) & Kadın TRF — Parti & İade/Değişim (`womenTrf`)
- **Roller:** Reyon Çalışanı (müşteri karşılama, 1/2/3'lü kombin hazırlama, kabin yönlendirme, reyon toplama — kasalar NPC kasiyerlerce otomatik işlenir) ve Kasiyer (seçilen bölümün kasası manuel, diğer 3 kasa NPC kasiyerlerce otomatik işlenir).

## Teknolojiler

### Temel Yapı
- **HTML5 / CSS3 / Vanilla JavaScript (ES6+):** Harici build aracı gerektirmeden doğrudan tarayıcıda çalışan tek sayfa uygulama (`index.html`, `style.css`, `game.js`).
- **HTML5 Canvas (`CanvasTexture`):** Yüksek kontrastlı ürün kartları, fiyat etiketleri (`₺`), konuşma balonları, sabır barları ve 2D karakter önizleme çizimleri.

### Seçilen Kütüphaneler
- **three.js:** İki katlı 2.5D izometrik Zara mağaza sahnesini, 3D reyon/parfüm/kabin/kasa objelerini, gölgeli ışıklandırmayı ve kamera takibini kurar *(projede aktif kullanılıyor)*.
- **GSAP:** Seviye ibresi geçişi, kat değişim perdesi, "Seviye Atladınız!" kutlama kartı ve POS barkod tarama gibi lüks arayüz/kamera mikro-animasyonlarını pürüzsüz ve kontrollü zaman çizelgeleriyle yönetir.
- **Howler.js:** `müzik/` klasöründeki arka fon şarkısı ile oyun içi ses efektlerini (barkod, kasa fişi, kabin perdesi, `-8 P` uyarısı) tüm tarayıcılarda gecikmesiz, bağımsız ses kontrolü ve yumuşak ses geçişleriyle (fade-in/fade-out) çalıştırır.

## Dosya Yapısı

- `index.html` — Üst HUD, seviye ibresi, personel hazırlık/rol/bölüm seçimi ekranı, POS/İade/Broşür/Seviye modalları ve Three.js sahne kapsayıcısı.
- `style.css` — Fildişi, mat antrasit ve şampanya altını temalı sade/lüks Zara arayüz stilleri.
- `game.js` — 2.5D Three.js sahne motoru, 43 ürünlük kademeli katalog (`Sv. 1–4`), AABB koridor yol bulucu, müşteri/kuyruk yapay zekâsı, otomatik NPC kasa sistemi ve ses/müzik yönetimi.
- `resim/` — Ürün görselleri (`kart_1..5.jpg`, `erkekkart_6..10.jpg`) ve Zara CX Müşteri İlişkileri Broşürü (`kart_11.jpg`).
- `müzik/` — Mağaza arka fon müziği (MP3).

## Temel Kurallar ve Korunacak Mekanikler

- **Görsel Dil:** Sade, lüks Zara estetiği (fildişi, mat antrasit, şampanya altını); aşırı beyazlık ve parlamadan kaçınılır.
- **Hareket & Çarpışma:** Tüm karakter hareketleri `Math.min(dt, 0.05)` ile `deltaTime` tabanlıdır; müşteriler ve reyon elemanları açık koridor grafiği ve AABB engel kutuları üzerinden askı/stand içinden geçmeden hareket eder.
- **İlerleme & Puanlama:** Her seviye 0'dan başlar (taşma/overflow yok: `300 / 500 / 750 P`), yanlış ürün cezası **`-8 P`** (`Math.max(0, levelScore - 8)`), ürünler **Seviye 1, 2, 3 ve 4** arasında kademeli açılır.
- **Personel Kadrosu:** NPC kasiyerler **Nehir**, **Enes** (Erkek Kasası), **Özge** (Kadın Basic) ve **İrem** (Çocuk & Kadın TRF) olarak görev yapar; oyuncu Kasiyer rolünü seçtiğinde kendi kasasında NPC kasiyer bulunmaz.
- **Kabine Giriş Kuralı:** Yalnızca giyilebilir kıyafetler (`tryOnAllowed: true`) deneme kabinine gider; çanta, ayakkabı, parfüm ve aksesuarlar doğrudan kasaya geçer.
