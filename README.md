# ZARA — İşte Benim Stilim (2.5D İzometrik Flagship Mağaza Simülasyonu)

> 2 katlı Zara Flagship mağazasında **Reyon Çalışanı (Stil Danışmanı)** veya **Kasiyer** olarak müşterilere kombin hazırlayabileceğiniz, kasaları yönetebileceğiniz ve kademeli koleksiyon kilitlerini açarak seviye atlayabileceğiniz tarayıcı tabanlı 2.5D izometrik mağaza simülasyonu.

---

## Fikir

**İşte Benim Stilim**, lüks bir iki katlı Zara Flagship mağazasının günlük operasyonunu sakin, erişilebilir ve görsel olarak rafine bir simülasyona dönüştürme fikriyle tasarlandı. Oyuncu vardiyaya başlamadan önce adını, görünüşünü, kurumsal üniformasını (**Mat Siyah Takım**, **Bej Kruvaze** veya **Lacivert Boğazlı**), görev rolünü (**Reyon Çalışanı** / **Kasiyer**) ve başlangıç bölümünü (**Alt Kat: Erkek, Çocuk** veya **Üst Kat: Kadın Basic, Kadın TRF**) seçerek doğrudan seçtiği katta ve bölümde oyuna başlar.

- **Reyon Çalışanı** rolünde oyuncu mağazadaki 4 bölümü yürüyen merdivenle serbestçe gezerek yardım isteyen (`!`) müşterileri karşılar, 1'li / 2'li / 3'lü kombinleri toplar, giyilebilir parçaları deneme kabinine yönlendirir ve dağılan reyonları düzenler (`+15 P`); tüm kasalar NPC kasiyerler (**Nehir**, **Enes**, **Özge**, **İrem**) tarafından otomatik işlenir.
- **Kasiyer** rolünde oyuncu seçtiği bölümün kasasında tek sorumlu olarak (o kasada başka NPC kasiyer bulunmadan) barkod okutma, hediye paketi kurdele ve Temassız/Nakit ödeme onayını ya da Kadın TRF'deki özel **İade & Değişim** işlemlerini yürütür; diğer 3 kasa ise NPC kasiyerlerce otomatik çalıştırılır.

---

## İmza Etkileşimi

Projenin imza etkileşimi, **2 katlı 2.5D izometrik mağazada kesintisiz rol ve kombin akışıdır**:

1. **İki Katlı 3D Mağaza ve Yürüyen Merdiven Geçişi:** Alt Kat (*Erkek & Çocuk*) ile Üst Kat (*Kadın Basic & Kadın TRF*) arasında yürüyen merdivene yürüyerek veya `Space` tuşuyla akıcı geçiş yapılır; üst HUD konum rozeti (`ALT KAT • Erkek Bölümü`, `ÜST KAT • Kadın TRF` vb.) ve 2D mini harita anlık güncellenir.
2. **Süzülen 3D `!` Rozeti ve Sabit Kombin Kontrol Listesi:** Mağazaya giren müşterilerin ~%80'i reyonda yardıma ihtiyaç duyarak başlarının üzerinde şampanya altını çerçeveli, hafifçe süzülen 3D `!` rozetiyle bekler. Oyuncu ilgilenmeye başladığında `!` kaybolur; yerine müşterinin istediği 1, 2 veya 3 parçalık kombin listesi sabitlenir ve oyuncu her doğru parçayı aldığında yanında **`✓`** yanar. Yanlış parça seçiminde **`-8 P`** kesilir ve seri (combo) sıfırlanır.
3. **Kademeli 43 Ürünlü Koleksiyon (`Sv. 1 – Sv. 4`) ve 0'dan Başlayan Seviye İbresi:** 4 bölümdeki toplam **43 ürün** Seviye 1 (13 açık temel parça), Seviye 2 (`🔒 Sv. 2`, 11 parça + 2'li kombinler), Seviye 3 (`🔒 Sv. 3`, 10 parça + 3'lü kombinler + VIP müşteriler) ve Seviye 4 (`🔒 Sv. 4`, 9 imza/VIP parça) şeklinde açılır. Seviye ibresi her seviyede taşma olmadan `0`'dan başlar (**300 P → 500 P → 750 P → MAKS**).
4. **Akıllı Kabin, Sabır Barı ve Otomatik/Manuel Kasa Akışı:** Yalnızca giyilebilir kıyafetler (`tryOnAllowed: true`) üstünde Boş (yeşil/krem) / Dolu (sıcak amber) ışığı yanan 3D deneme kabinlerine gider; ayakkabı, çanta, parfüm ve aksesuarlar doğrudan kasaya yönlenir. Bekleyen müşterilerin balonunun altında ince **Şampanya Altını → Amber → Bordo** sabır çubuğu bulunur; zamanında hizmet memnuniyet bonusu (`+5 / +10 P`), hatasız seri satışlar ise **`x2 / x3 SERİ`** bonusu kazandırır.
5. **Zara 11767 CX Müşteri İlişkileri Broşürü:** Mağaza duvarında 3D çerçeveli pano olarak asılıdır ve üst bardaki **📖 Broşür** butonuyla tam ekran okunaklı rehber modalı olarak açılır.

---

## Görsel Dil

Tasarım dili, aşırı parlama ve kör edici beyazlıktan kaçınan **sade, yüksek kontrastlı lüks Zara editorial estetiği** üzerine kuruludur:

### Renk Paleti (HEX Kodları)
- **Arayüz ve Tipografi (`style.css`):**
  - Sıcak Fildişi (Ana Zemin): `#F7F5F0` (`--ivory`)
  - Traverten Krem (Kart / Panel Zemini): `#EFECE6` (`--cream`)
  - Yüzey Kırık Beyazı: `#FBFAF7` (`--surface`)
  - Mat Antrasit (Ana Metin & Kurumsal Vurgu): `#181818` (`--anthracite`)
  - Yumuşak Koyu Mürekkep: `#2E2A26` (`--ink-soft`)
  - Yardımcı Etiket Grisi: `#575049` (`--ink-muted`)
  - Yumuşak Taupe Çerçeve: `#D6CFC7` (`--taupe`)
  - Şampanya Altını (Lüks Vurgu & İbre): `#C5A880` (`--gold`)
  - Koyu Antik Altın (Yüksek Kontrastlı Rakamlar): `#745931` (`--gold-deep`)
  - Onay / Başarı Yeşili: `#1F5C36` (`--success`)
  - Ceza / Uyarı Bordosu (`-8 P`): `#962233` (`--error`)
- **3D Sahne ve Kat Zeminleri (`game.js`):**
  - 3D Sahne Arka Planı (Mimari Antrasit): `#26221E` (`0x26221e`)
  - Alt Kat — Erkek Bölümü Zemin: `#BDB2A2` / Damar `#948776`
  - Alt Kat — Çocuk Bölümü Zemin: `#CDC2B1` / Damar `#A69884`
  - Üst Kat — Kadın Basic Zemin: `#B8AEA2` / Damar `#8F8477`
  - Üst Kat — Kadın TRF Zemin (Koyu Füme Mermer): `#3A3634` / Damar `#5E544D` / Parti Vurgusu `#C88D96`
- **Oyuncu Kurumsal Üniformaları:**
  - Mat Siyah Takım: `#18181B` (Gömlek Yaka `#F5F1E8`)
  - Bej Kruvaze Blazer: `#D4C2A8` (İç `#1C1A19`, Pantolon `#232120`)
  - Lacivert Boğazlı: `#223452` (Pantolon `#1B1D22`)

### Yazı Tipleri
- **Başlıklar, ZARA Logosu ve Editorial Vurgular:** `Bodoni Moda` (`"Bodoni Moda", "Didot", "Playfair Display", Georgia, serif`) — Google Fonts üzerinden `400, 600, 700` ağırlıklarıyla yüklenir.
- **Arayüz, HUD, Ürün Kartları ve Fiyat Etiketleri (`₺`):** `Montserrat` (`"Montserrat", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`) — Google Fonts üzerinden `300, 400, 500, 600, 700` ağırlıklarıyla yüklenir.

### Erişilebilirlik ve Uyumluluk
- **Kontrast:** Tüm ana ve yardımcı metinlerde WCAG AA/AAA (5.54:1 – 15.06:1) okunabilirlik oranları sağlanmıştır.
- **Responsive Destek:** `@media (max-width: 1060px)`, `@media (max-width: 720px)`, `@media (max-width: 640px)` ve dar telefon ekranları (`~390px`) için `@media (max-width: 480px)` kırılımlarıyla taşmasız düzen kurulmuştur.
- **Hareketi Azalt (`prefers-reduced-motion: reduce`):** Hem CSS hem JS düzeyinde algılanır; aktifken UI geçişleri, süzülen `!` bobbing hareketi, yürüyen merdiven kayması, TRF spot nabzı ve `-8 P` ekran sarsıntısı durdurulur.

---

## Teknolojiler ve Kütüphaneler

Kodda **gerçekte kullanılan** teknolojiler ve kütüphaneler:

- **HTML5 (`index.html`):** Semantik üst HUD, seviye ibresi, personel hazırlık/rol/bölüm seçimi, POS, TRF İade/Değişim, Zara CX Broşür, Seviye Atlama ve Vardiya Raporu modalları.
- **CSS3 (`style.css`):** CSS özel değişkenleri (`:root`), Flexbox/Grid yerleşimi, backdrop-filter cam paneller, responsive medya sorguları ve `prefers-reduced-motion` desteği.
- **Vanilla JavaScript ES6+ (`game.js`):** Harici build aracı gerektirmeyen tek sayfa oyun döngüsü (`requestAnimationFrame` + `Math.min(rawDt, 0.05)` delta-time), 43 ürünlü kademeli katalog, 42 düğümlü AABB açık koridor yol bulucu (`Dijkstra` + gerçek zamanlı `steering`), müşteri/kuyruk ve otomatik NPC kasa yapay zekâsı.
- **Three.js `0.146.0`** (`https://cdn.jsdelivr.net/npm/three@0.146.0/build/three.min.js`): İki katlı 2.5D izometrik mağaza sahnesini, 3D reyon/parfüm şişesi/ayakkabı/kabin/kasa/karakter geometrilerini, gölgeli ışıklandırmayı (`PCFSoftShadowMap`, `ACESFilmicToneMapping`), raycaster tıklama algılamasını ve kamera takibini kurar.
- **HTML5 Canvas 2D (`CanvasTexture` & Önizleme/Mini Harita):** 3D ürün kartlarını (görsel + vektör çizim + fiyat etiketi `₺`), konuşma balonlarını, sabır barlarını, NPC işlem halkalarını, karakter hazırlık 2D önizlemesini ve iki katlı mini haritayı çizer.
- **HTML5 Audio API:** `müzik/Kibariye - Gidecek Yerim Mi Var.mp3` arka fon şarkısını sürekli döngü (`loop = true`), tarayıcı autoplay uyumu ve sağ üstteki Ses Aç/Kapat (`🔊 / 🔇`) kontrolüyle çalar.
- **Web Audio API:** Harici ses dosyasına ihtiyaç duymadan barkod bipi, kasa fişi, kabin perdesi, yürüyen merdiven, adım, seviye atlama ve `-8 P` hata uyarısı ses efektlerini arka fon müziğinden bağımsız üretir.
- **Google Fonts:** `Bodoni Moda` ve `Montserrat` yazı tiplerini sağlar.

> *Not:* `AGENTS.md` belgesinde ileriye dönük mimari tercih olarak **GSAP** ve **Howler.js** de listelenmiş olup mevcut çalışan kodda harici olarak yalnızca **Three.js (`0.146.0`)** ve **Google Fonts** yüklüdür; animasyonlar ve sesler doğrudan CSS3, Three.js, HTML5 Audio ve Web Audio API ile çalışmaktadır.

---

## Dosya ve Klasör Yapısı

```text
işte benim stilim ödev/
├── index.html                                 # Ana uygulama sayfası, üst HUD, 3D sahne ve modallar (486 satır)
├── style.css                                  # Zara editorial arayüz stilleri, responsive ve reduced-motion kuralları (2218 satır)
├── game.js                                    # Three.js 2.5D motoru, 43 ürün, koridor AABB yol bulucu, oyun & ses mantığı (6215 satır)
├── AGENTS.md                                  # Proje mimari rehberi ve teknoloji kararları
├── README.md                                  # Proje raporu taslağı
├── resim/
│   ├── kart_1.jpg                             # Kadın Basic ürün görseli (1)
│   ├── kart_2.jpg                             # Kadın Basic ürün görseli (2)
│   ├── kart_3.jpg                             # Kadın Basic ürün görseli (3) & açılış arka planı
│   ├── kart_4.jpg                             # Kadın TRF ürün görseli (4)
│   ├── kart_5.jpg                             # Kadın TRF ürün görseli (5)
│   ├── erkekkart_6.jpg                        # Erkek bölümü ürün görseli (6)
│   ├── erkekkart_7.jpg                        # Erkek bölümü ürün görseli (7)
│   ├── erkekkart_8.jpg                        # Erkek bölümü ürün görseli (8)
│   ├── erkekkart_9.jpg                        # Erkek bölümü ürün görseli (9)
│   ├── erkekkart_10.jpg                       # Erkek bölümü ürün görseli (10)
│   └── kart_11.jpg                            # Zara 11767 CX Müşteri İlişkileri Broşürü
└── müzik/
    └── Kibariye - Gidecek Yerim Mi Var.mp3    # Mağaza arka fon müziği
```

---

## Nasıl Çalıştırılır?

Proje herhangi bir derleme (build) adımı gerektirmez. `index.html` dosyasını güncel bir tarayıcıda (Chrome, Safari, Edge veya Firefox) doğrudan açarak oynayabilirsiniz *(Three.js ve Google Fonts CDN üzerinden yüklendiği için internet bağlantısı gerekir)*.

- **Hareket:** `WASD` / `Yön Tuşları` (veya sahneye fareyle tıklama)
- **Depar:** `Shift`
- **Etkileşim / Merdiven / Kasa:** `Space` (veya objeye/müşteriye tıklama)
- **Müzik Kontrolü:** Üst sağdaki `🔊 / 🔇` butonu

---

## Yapay Zekâ ile Nasıl Çalıştım

- **Kullandığım araçlar:** Prompt tasarlamak ve mimariyi planlamak için **Gemini**, kodları doğrudan proje dosyalarına yazıp güncellemek için **Antigravity** (ve yerel geliştirme ortamı olarak terminal / Live Server).
- **En çok işe yarayan üç prompt:**
  1. Mağazayı düz bir 2D yapıdan çıkarıp **Three.js tabanlı 2.5D izometrik, 2 katlı** (Alt Kat: Erkek & Çocuk, Üst Kat: Kadın Basic & Kadın TRF) bir flagship simülasyonuna dönüştüren, rol (Kasiyer / Reyon Çalışanı) ve bölüm seçimini kuran kapsamlı mimari promptu.
  2. Aşırı beyaz ve patlayan ışığı kırıp sıcak/kontrastlı mağaza atmosferi kuran, ayrıca yüklenen görsellerin görünmeme riskine karşı **`CanvasTexture` fallback (yedek çizim)** sistemi ekleyen görsel düzeltme promptu.
  3. Ürün skalasını genişleten, kademeli kilit açma (`Sv.1`–`Sv.4`), ikili/üçlü kombin, `-8 P` yanlış ürün cezası, müşteri hızı ve sabır barı dengelemesini ekleyen oynanış promptu.
- **Ajanın yanlış yaptığı ve benim düzelttiğim bir şey:** İlk 2.5D geçişte `AmbientLight` çok yüksek kaldığı için sahne bembeyaz parlıyor ve kıyafet görselleri görünmüyordu; ayrıca müşteriler askıların içinden geçiyor (clipping) ve kilitli ürünlerin neredeyse tamamı `Sv.2`'de takılı kalıyordu. Bunları ayrı ayrı ışık/kontrast, AABB çarpışma/koridor noktaları ve `unlockLevel` dağılımı promptlarıyla düzelttim.
- **İlk hâlden son hâle yaptığım en önemli tasarım değişikliği ve nedeni:** Oyunu basit bir 2D reyon simülasyonundan **2 katlı, 2.5D izometrik bir mağaza deneyimine** taşımam ve TRF bölümüne özel **İade/Değişim kasası**, parfüm şişeleri, ayakkabı rafları ve seviye atladıkça açılan kombin sistemi eklemem oldu. Böylece tekdüze bir tıklama oyunu yerine gerçek bir mağaza operasyonu hissi oluştu.
- **Yapay zekânın önerdiği ama kabul etmediğim bir şey ve nedeni:** Mağazada oyuncuya sürekli nereye gideceğini gösteren **yönlendirme oklarını** istemedim; çünkü oyuncunun reyonları kendisinin keşfetmesi daha gerçekçi ve sade bir Zara estetiğine daha uygundu. Aynı şekilde ilk aşamada ek karmaşa yaratacak gereksiz grafik/panel kalabalığını da sade tuttum.

---

## Görsellerimi Nasıl Ürettim

- **Kadın ve Erkek Bölümü Ürün Görselleri:** İlk **5 görsel (Kadın bölümü)** online bir platformdan temin edildi; **6–10 arası görseller (Erkek bölümü)** ve son sıradaki **müşteri ilişkileri broşürü** de projede doğrudan kaynak olarak kullanılıp `THREE.TextureLoader` ile 3D reyon kartlarına ve duvar panolarına aktarıldı.
- **Çocuk Bölümü ve Eksik/Yedek Ürün Kartları:** Hazır fotoğrafı olmayan çocuk bölümü ürünleri (yağmurluk, kot salopet, tüllü elbise vb.) ile genişletilmiş ürün kataloğu için yapay zekâ ve kod tabanlı **`CanvasTexture`** kullanılarak fildişi/krem arka planlı, Zara kataloğu havasında tutarlı ürün kartları ve yüksek kontrastlı fiyat etiketleri (`₺`) üretildi.
- **Stil Cümlem / Estetik Çizgi:** *Minimalist, editoryal, sıcak krem–fildişi–taş ve mat siyah/şampanya altını tonlarında, gölgeli ve yüksek kontrastlı Zara flagship mağaza estetiği.*

---

## Zorluklar ve Öğrendiklerim

- **Görsel yükleme ve ışık dengesi:** Three.js'e geçtiğimde yerel dosya yollarında CORS/yol hataları yüzünden görsellerin görünmemesi ve aşırı yüksek ışıkta sahnenin bembeyaz olması gibi sorunlarla karşılaştım. Bu süreçte `CanvasTexture` fallback mekanizmasının önemini, göreli (relative) dosya yollarını ve GitHub Pages'te Linux'un büyük-küçük harf ile Türkçe karakter (`muzik/` vb.) duyarlılığını öğrendim.
- **Oyun temposu ve gerçekçilik:** İlk denemelerde müşteriler, bölümler ve istek yazıları çok hızlı akıyordu; `deltaTime` ile hız kontrolü yapmanın, sabit müşteri istek balonları kullanmanın ve engel kutuları (collider) ekleyerek müşterilerin askıların içinden geçmesini engellemenin kullanıcı deneyimini ne kadar iyileştirdiğini gördüm.
- **Rol bazlı oyun mantığı:** Oyuncunun *Kasiyer* veya *Reyon Çalışanı* seçmesine göre NPC kasiyerlerin otomatik çalışması ya da oyuncunun kasasından çekilmesi gibi durumları yönetirken, oyun durumunu (`state`) temiz tutmanın ve her adımı küçük, net promptlarla ilerletmenin çok daha az hata çıkardığını öğrendim.
