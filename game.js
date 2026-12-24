/* ============================================================================
   ZARA — İŞTE BENİM STİLİM | 2.5D İZOMETRİK THREE.JS 2 KATLI FLAGSHIP SİMÜLASYONU
   ============================================================================ */

// Arka Fon Şarkı Yolu (kolayca değiştirilebilir)
const AUDIO_PATH = "müzik/Kibariye - Gidecek Yerim Mi Var.mp3";

// Erişilebilirlik: prefers-reduced-motion: reduce algılayıcı (canlı dinleyici)
const reducedMotionQuery =
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
let prefersReducedMotion = Boolean(reducedMotionQuery && reducedMotionQuery.matches);
if (reducedMotionQuery) {
  const onReducedMotionChange = (ev) => {
    prefersReducedMotion = Boolean(ev.matches);
  };
  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);
  } else if (typeof reducedMotionQuery.addListener === "function") {
    reducedMotionQuery.addListener(onReducedMotionChange);
  }
}

// Yüklenen Görseller (1–5 Kadın Basic & TRF, 6–10 Erkek, 11 Müşteri İlişkileri Broşürü)
const ASSETS = {
  // Kadın Bölümü (Basic & TRF — 1–5)
  women1: "resim/kart_1.jpg",
  women2: "resim/kart_2.jpg",
  women3: "resim/kart_3.jpg",
  women4: "resim/kart_4.jpg",
  women5: "resim/kart_5.jpg",

  // Erkek Bölümü (MEN — 6–10)
  men6: "resim/erkekkart_6.jpg",
  men7: "resim/erkekkart_7.jpg",
  men8: "resim/erkekkart_8.jpg",
  men9: "resim/erkekkart_9.jpg",
  men10: "resim/erkekkart_10.jpg",

  // Son Görsel: Zara 11767 CX Müşteri İlişkileri Broşürü
  brochure: "resim/kart_11.jpg",
  welcomeHero: "resim/kart_3.jpg"
};

/* ============================================================================
   SEVİYE PUAN HEDEFLERİ (HER SEVİYE 0'DAN DOLAR — TAŞMA / OVERFLOW YOK!)
   ============================================================================ */
const LEVEL_THRESHOLDS = [
  { level: 1, title: "Stajyer Stilist", targetScore: 300, nextSuffix: "Seviye 2'ye" },
  { level: 2, title: "Stil Danışmanı", targetScore: 500, nextSuffix: "Seviye 3'e" },
  { level: 3, title: "Kıdemli Stilist", targetScore: 750, nextSuffix: "Seviye 4'e" },
  { level: 4, title: "Baş Stilist", targetScore: null, nextSuffix: null }
];

const LEVELS = [
  {
    ...LEVEL_THRESHOLDS[0],
    unlocks: []
  },
  {
    ...LEVEL_THRESHOLDS[1],
    unlocks: [
      "Orta segment parçalar ve küçük aksesuarlar reyonlarda kilidini açtı!",
      "Müşteriler artık farklı kategorilerden 2'li Kombin talep ediyor.",
      "Üst Kat Kadın TRF İade & Değişim Kasası ve aksesuar satışları hızlandı!"
    ]
  },
  {
    ...LEVEL_THRESHOLDS[2],
    unlocks: [
      "Dış giyim, çanta, ayakkabı ve parfüm koleksiyonu kilidini açtı!",
      "VIP Müşteriler (👑) ve farklı kategorilerden 3'lü Tam Kombin talepleri başladı.",
      "Hediye Paketi Kurdele ve Merkez Espresso Molası açıldı!"
    ]
  },
  {
    ...LEVEL_THRESHOLDS[3],
    unlocks: [
      "En özel VIP / imza koleksiyon parçaları (Saten Elbise, Kürk Kaban, Trençkot, Kruvaze Ceket, Tüllü Elbise) açıldı!",
      "2 katlı Zara Flagship mağazasının Baş Stilisti oldunuz — tüm koleksiyon %100 açık!",
      "Dilediğiniz kadar devam edebilir veya üst bardaki ★ ikonuyla vardiya raporunu görebilirsiniz."
    ]
  }
];

/* ============================================================================
   SABİTLER — HIZLAR (DELTA TIME), PUANLAMA VE DÜNYA SINIRLARI (3D METRE)
   ============================================================================ */
const WORLD_HALF_W = 17.2;
const WORLD_HALF_D = 11.8;

const BASE_PLAYER_SPEED = 4.6;
const SPRINT_PLAYER_SPEED = 6.5;
const ESPRESSO_PLAYER_SPEED = 7.1;
const ESPRESSO_SPRINT_SPEED = 8.4;
const ESPRESSO_DURATION = 10;
const ESPRESSO_RESPAWN_DELAY = 14;

const RIVAL_BASE_SPEED = 3.1; // Sakin ve adil yarış temposu
const CUSTOMER_SPEED = 0.84; // Yumuşak, doğal mağaza yürüyüşü hızı
const CUSTOMER_BROWSE_SPEED = CUSTOMER_SPEED;
const CUSTOMER_TASK_SPEED = 1.12; // Sakin kabin / kasa / çıkış yürüyüşü
const CUSTOMER_SPAWN_INTERVAL_MIN = 2.6; // Bölüm minimumunun altına düşünce 2.6–4.2 sn içinde yenisi doğar
const CUSTOMER_SPAWN_INTERVAL_MAX = 4.2;
const ALL_SECTION_IDS = ["men", "kids", "womenBasic", "womenTrf"];
const SECTION_MIN_CUSTOMERS = 4; // Her bölümde aynı anda en az 4 aktif müşteri (4–5 canlı mağaza)
const SECTION_MAX_CUSTOMERS = 5; // Aşırı yığılmayı önleyen bölüm başı üst sınır
const DESK_QUEUE_MAX_SLOTS = 2; // Her kasada düzenli, çakışmasız 1–2 kişilik kuyruk
const CUSTOMER_NEEDS_HELP_CHANCE = 0.80; // İçeri giren müşterilerin ~%80'i reyonda yardım ister (%75–%85 aralığı)

const CUSTOMER_PATIENCE_ORDER_SEC = 85; // ~2 kat uzatılmış sakin reyon bekleme sabrı
const CUSTOMER_PATIENCE_DESK_SEC = 95; // ~2 kat uzatılmış kasa & iade/değişim sabrı
const SCORE_PATIENCE_FAST = 10; // Yüksek sabırla zamanında hizmet memnuniyet bonusu
const SCORE_PATIENCE_GOOD = 5;

const NPC_CHECKOUT_MIN_SEC = 3.2; // NPC kasiyer otomatik işlem süresi (3.2–4.8 sn)
const NPC_CHECKOUT_MAX_SEC = 4.8;

// Her bölüm için Reyon Çalışanı başlangıç noktası (engelsiz merkez koridor)
const SECTION_FLOOR_SPAWNS = {
  men: { x: -8.6, z: 1.4 },
  kids: { x: 8.6, z: 1.4 },
  womenBasic: { x: -8.6, z: 1.4 },
  womenTrf: { x: 8.6, z: 1.4 }
};

// Her bölüm için üst üste binmeyi önleyen 7 geniş aralıklı gezinme/bekleme noktası
// (tüm 10–12 ürünlü reyonlar, parfüm standı, aksesuar duvarı ve ayakkabı vitrini önünde engelsiz koridorlar)
const SECTION_BROWSE_SPOTS = {
  men: [
    { x: -9.6, z: -6.6 },
    { x: -5.4, z: -6.6 },
    { x: -11.4, z: -2.6 },
    { x: -8.0, z: -2.6 },
    { x: -4.6, z: -2.6 },
    { x: -11.6, z: 1.4 },
    { x: -7.8, z: 3.6 }
  ],
  kids: [
    { x: 9.6, z: -6.6 },
    { x: 5.4, z: -6.6 },
    { x: 11.4, z: -2.6 },
    { x: 8.0, z: -2.6 },
    { x: 4.6, z: -2.6 },
    { x: 11.6, z: 1.4 },
    { x: 7.8, z: 3.6 }
  ],
  womenBasic: [
    { x: -9.6, z: -6.6 },
    { x: -5.4, z: -6.6 },
    { x: -11.4, z: -2.6 },
    { x: -8.0, z: -2.6 },
    { x: -4.6, z: -2.6 },
    { x: -11.6, z: 1.4 },
    { x: -7.8, z: 3.6 }
  ],
  womenTrf: [
    { x: 9.6, z: -6.6 },
    { x: 5.4, z: -6.6 },
    { x: 11.4, z: -2.6 },
    { x: 8.0, z: -2.6 },
    { x: 4.6, z: -2.6 },
    { x: 11.6, z: 1.4 },
    { x: 7.8, z: 3.6 }
  ]
};

const SPRINT_DRAIN_PER_SEC = 34;
const SPRINT_REGEN_WALK_PER_SEC = 28;
const SPRINT_REGEN_IDLE_PER_SEC = 38;
const SPRINT_EXHAUST_RECOVER = 18;

// 3 Aşamalı Net Puan Sistemi (+10 P Bulma • +25 P Teslim • +20 P Kasa • -8 P Yanlış Parça)
const SCORE_ITEM_FOUND = 10;
const SCORE_ITEM_DELIVERED = 25;
const SCORE_CHECKOUT_DONE = 20;
const SCORE_SINGLE_SALE = 25;
const SCORE_SINGLE_VIP_SALE = 40;
const SCORE_KOMBIN2_SALE = 45;
const SCORE_KOMBIN2_VIP_SALE = 65;
const SCORE_KOMBIN3_SALE = 65;
const SCORE_KOMBIN3_VIP_SALE = 90;
const SCORE_RETURN_EXCHANGE = 20;
const SCORE_RETURN_VIP = 20;
const SCORE_GIFT_WRAP_TIP = 10;
const SCORE_TIDY_RACK = 15;
const SCORE_WRONG_ITEM = -8;

const LEVEL_CHAMPION_BONUSES = {
  2: { score: 40, revenue: 1500 },
  3: { score: 60, revenue: 2500 },
  4: { score: 80, revenue: 4000 }
};
const SHIFT_CHAMPION_BONUS = { score: 100, revenue: 3000 };

const INTERACT_ITEM_DIST = 2.7;
const INTERACT_NPC_DIST = 2.9;
const INTERACT_DESK_DIST = 3.2;
const INTERACT_ESCALATOR_DIST = 3.1;
const INTERACT_BROCHURE_DIST = 3.0;
const INTERACT_STAFF_DIST = 2.7;

const FITTING_DURATION_MIN = 3.2;
const FITTING_DURATION_MAX = 4.2;
const MAX_MESSY_RACKS = 3;

const ESCALATOR_POS = { x: 0, z: -8.6 };
const ESCALATOR_LANDING = { x: 0, z: -5.4 };
const ESPRESSO_POS = { x: 0, z: 1.8 };
const BROCHURE_WALL_POS = { x: 0, z: -11.45 };

const CUSTOMIZER_PALETTE = {
  hair: {
    black: { hex: "#1c1715", num: 0x1c1715, highlight: "#3b322e" },
    brown: { hex: "#633d22", num: 0x633d22, highlight: "#8c5a37" },
    blonde: { hex: "#dab561", num: 0xdab561, highlight: "#f0d48b" },
    red: { hex: "#a33b24", num: 0xa33b24, highlight: "#c9583c" }
  },
  skin: {
    fair: { hex: "#f6d9c3", num: 0xf6d9c3, stroke: "#d7b296" },
    light: { hex: "#e7bd9a", num: 0xe7bd9a, stroke: "#c49672" },
    tan: { hex: "#c5916b", num: 0xc5916b, stroke: "#9e6d4b" },
    deep: { hex: "#8c5a3b", num: 0x8c5a3b, stroke: "#694127" }
  },
  uniform: {
    classicBlack: {
      label: "Mat Siyah Takım",
      top: "#18181b",
      topNum: 0x18181b,
      inner: "#f5f1e8",
      innerNum: 0xf5f1e8,
      pants: "#131316",
      pantsNum: 0x131316,
      style: "blazer"
    },
    beigeBlazer: {
      label: "Bej Kruvaze",
      top: "#d4c2a8",
      topNum: 0xd4c2a8,
      inner: "#1c1a19",
      innerNum: 0x1c1a19,
      pants: "#232120",
      pantsNum: 0x232120,
      style: "doubleBreasted"
    },
    blackTurtleneck: {
      label: "Lacivert Boğazlı",
      top: "#223452",
      topNum: 0x223452,
      inner: "#18263d",
      innerNum: 0x18263d,
      pants: "#1b1d22",
      pantsNum: 0x1b1d22,
      style: "turtleneck"
    }
  }
};

/* ============================================================================
   2 KATLI MAĞAZA BÖLÜMLERİ, KASALAR VE DENEME KABİNLERİ
   ============================================================================ */
const FLOORS = {
  0: {
    id: 0,
    label: "ALT KAT",
    fullLabel: "ALT KAT • ERKEK & ÇOCUK",
    escalatorHint: "↑ ÜST KAT: KADIN BASIC & TRF"
  },
  1: {
    id: 1,
    label: "ÜST KAT",
    fullLabel: "ÜST KAT • KADIN BASIC & TRF",
    escalatorHint: "↓ ALT KAT: ERKEK & ÇOCUK"
  }
};

const STORE_SECTIONS = {
  men: {
    id: "men",
    floor: 0,
    side: "left",
    name: "Erkek Bölümü",
    signTitle: "MEN",
    signSub: "ERKEK KOLEKSİYONU",
    floorBase: "#bdb2a2",
    floorVein: "#948776",
    accentHex: "#5d6875"
  },
  kids: {
    id: "kids",
    floor: 0,
    side: "right",
    name: "Çocuk Bölümü",
    signTitle: "KIDS",
    signSub: "ÇOCUK KOLEKSİYONU",
    floorBase: "#cdc2b1",
    floorVein: "#a69884",
    accentHex: "#c9a66b"
  },
  womenBasic: {
    id: "womenBasic",
    floor: 1,
    side: "left",
    name: "Kadın Basic",
    signTitle: "WOMAN • BASIC",
    signSub: "KLASİK & ZAMANSIZ",
    floorBase: "#b8aea2",
    floorVein: "#8f8477",
    accentHex: "#b89c74"
  },
  womenTrf: {
    id: "womenTrf",
    floor: 1,
    side: "right",
    name: "Kadın TRF",
    signTitle: "TRF • PARTY",
    signSub: "PARTİ, ŞIK KOMBİN & İADE/DEĞİŞİM",
    floorBase: "#3a3634",
    floorVein: "#5e544d",
    accentHex: "#c88d96"
  }
};

const CHECKOUT_COUNTERS = [
  {
    id: "checkoutMen",
    floor: 0,
    section: "men",
    type: "sales",
    label: "ERKEK KASASI",
    x: -10.5,
    z: 8.6,
    w: 4.4,
    d: 1.5,
    standX: -10.5,
    standZ: 9.85,
    queueX: -10.5,
    queueZ: 6.9
  },
  {
    id: "checkoutKids",
    floor: 0,
    section: "kids",
    type: "sales",
    label: "ÇOCUK KASASI",
    x: 10.5,
    z: 8.6,
    w: 4.4,
    d: 1.5,
    standX: 10.5,
    standZ: 9.85,
    queueX: 10.5,
    queueZ: 6.9
  },
  {
    id: "checkoutBasic",
    floor: 1,
    section: "womenBasic",
    type: "sales",
    label: "KADIN BASIC KASASI",
    x: -10.5,
    z: 8.6,
    w: 5.4,
    d: 1.5,
    standX: -10.5,
    standZ: 9.85,
    queueX: -10.5,
    queueZ: 6.9
  },
  {
    id: "checkoutTrfReturn",
    floor: 1,
    section: "womenTrf",
    type: "returns",
    label: "TRF İADE & DEĞİŞİM",
    x: 10.5,
    z: 8.6,
    w: 4.8,
    d: 1.5,
    standX: 10.5,
    standZ: 9.85,
    queueX: 10.5,
    queueZ: 6.9
  }
];

// Her bölümde 2 adet 3D Deneme Kabini (toplam 8 kabin)
const FITTING_CABINS = [
  { id: "fit_men_1", floor: 0, section: "men", x: -15.4, z: -8.6, entryX: -13.6, entryZ: -8.6 },
  { id: "fit_men_2", floor: 0, section: "men", x: -15.4, z: -5.8, entryX: -13.6, entryZ: -5.8 },
  { id: "fit_kids_1", floor: 0, section: "kids", x: 15.4, z: -8.6, entryX: 13.6, entryZ: -8.6 },
  { id: "fit_kids_2", floor: 0, section: "kids", x: 15.4, z: -5.8, entryX: 13.6, entryZ: -5.8 },
  { id: "fit_basic_1", floor: 1, section: "womenBasic", x: -15.4, z: -8.6, entryX: -13.6, entryZ: -8.6 },
  { id: "fit_basic_2", floor: 1, section: "womenBasic", x: -15.4, z: -5.8, entryX: -13.6, entryZ: -5.8 },
  { id: "fit_trf_1", floor: 1, section: "womenTrf", x: 15.4, z: -8.6, entryX: 13.6, entryZ: -8.6 },
  { id: "fit_trf_2", floor: 1, section: "womenTrf", x: 15.4, z: -5.8, entryX: 13.6, entryZ: -5.8 }
];

/* ============================================================================
   GENİŞLETİLMİŞ ÜRÜN KATALOĞU — 43 PARÇA (SEVİYE 1, 2, 3 VE 4 ARASINDA DENGELİ DAĞILIM)
   Sv.1: Temel Parçalar | Sv.2: Orta Segment & Küçük Aksesuar | Sv.3: Dış Giyim, Çanta & Parfüm | Sv.4: VIP/İmza Parçalar
   ============================================================================ */
const STORE_ITEMS = [
  // ==================== ALT KAT • ERKEK BÖLÜMÜ (MEN — 11 ÜRÜN: Sv.1:3 | Sv.2:3 | Sv.3:3 | Sv.4:2) ====================
  { id: "menLinenShirt", floor: 0, section: "men", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "men7", name: "Keten Gömlek", shortLabel: "KETEN GÖMLEK", price: 1490, barcode: "8 690201 001490", color: "#5e85b0", accent: "#284160", iconType: "shirt", x: -4.6, z: -4.6 },
  { id: "menPlaidShirt", floor: 0, section: "men", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "men7", name: "Ekose Oduncu Gömlek", shortLabel: "ODUNCU GÖMLEK", price: 1390, barcode: "8 690202 001390", color: "#8c353d", accent: "#243447", iconType: "plaidShirt", x: -8.0, z: -4.6 },
  { id: "menSlimChino", floor: 0, section: "men", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "men7", name: "Slim Chino Pantolon", shortLabel: "SLİM CHİNO", price: 1690, barcode: "8 690204 001690", color: "#ded4c2", accent: "#9e917b", iconType: "pants", x: -8.0, z: -0.6 },
  { id: "menTurtleneck", floor: 0, section: "men", unlockLevel: 2, fixture: "rack", tryOnAllowed: true, photoKey: "men10", name: "Boğazlı Kazak", shortLabel: "BOĞAZLI KAZAK", price: 1690, barcode: "8 690203 001690", color: "#3b3836", accent: "#6e6862", iconType: "turtleneck", x: -11.4, z: -4.6 },
  { id: "menCargoPants", floor: 0, section: "men", unlockLevel: 2, fixture: "rack", tryOnAllowed: true, photoKey: "men9", name: "Kargo Pantolon", shortLabel: "KARGO PANTOLON", price: 1890, barcode: "8 690205 001890", color: "#4f5947", accent: "#2f362a", iconType: "cargoPants", x: -4.6, z: -0.6 },
  { id: "menSuedeSneaker", floor: 0, section: "men", unlockLevel: 2, fixture: "table", tryOnAllowed: false, photoKey: "men8", name: "Süet Sneaker", shortLabel: "SÜET SNEAKER", price: 2490, barcode: "8 690207 002490", color: "#7a634e", accent: "#efe8dc", iconType: "sneaker", x: -5.2, z: 3.0 },
  { id: "menBomber", floor: 0, section: "men", unlockLevel: 3, fixture: "rack", tryOnAllowed: true, photoKey: "men10", name: "Bomber Ceket", shortLabel: "BOMBER CEKET", price: 2990, barcode: "8 690206 002990", color: "#28333f", accent: "#c5a880", iconType: "bomber", x: -11.4, z: -0.6 },
  { id: "menLeatherBoot", floor: 0, section: "men", unlockLevel: 3, fixture: "accessory", tryOnAllowed: false, photoKey: "men8", name: "Deri Bot", shortLabel: "DERİ BOT", price: 3490, barcode: "8 690208 003490", color: "#2b2019", accent: "#c5a880", iconType: "boot", x: -16.0, z: -1.6 },
  { id: "menPerfume", floor: 0, section: "men", unlockLevel: 3, fixture: "perfume", tryOnAllowed: false, photoKey: "men6", name: "Zara Seoul / Man Parfüm", shortLabel: "ZARA SEOUL", price: 1290, barcode: "8 690209 001290", color: "#26364d", accent: "#c5a880", iconType: "perfumeSquare", x: -13.2, z: 3.2 },
  { id: "menDoubleBlazer", floor: 0, section: "men", unlockLevel: 4, fixture: "rack", tryOnAllowed: true, photoKey: "men10", name: "Kruvaze Ceket", shortLabel: "KRUVAZE CEKET", price: 4190, barcode: "8 690210 004190", color: "#242730", accent: "#d4b37a", iconType: "blazer", x: -9.6, z: -8.6 },
  { id: "menOversizeCoat", floor: 0, section: "men", unlockLevel: 4, fixture: "rack", tryOnAllowed: true, photoKey: "men10", name: "Oversize Kaban", shortLabel: "OVERSİZE KABAN", price: 4790, barcode: "8 690211 004790", color: "#4c3f34", accent: "#2b221c", iconType: "coat", x: -5.4, z: -8.6 },

  // ==================== ALT KAT • ÇOCUK BÖLÜMÜ (KIDS — 10 ÜRÜN: Sv.1:3 | Sv.2:3 | Sv.3:2 | Sv.4:2) ====================
  { id: "kidsRaincoat", floor: 0, section: "kids", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: null, name: "Hardal Sarısı Yağmurluk", shortLabel: "YAĞMURLUK", price: 1090, barcode: "8 690301 001090", color: "#d9a72e", accent: "#9c7315", iconType: "raincoat", x: 4.6, z: -4.6 },
  { id: "kidsCorduroyPants", floor: 0, section: "kids", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: null, name: "Fitilli Kadife Pantolon", shortLabel: "KADİFE PANTOLON", price: 950, barcode: "8 690303 000950", color: "#9c6d49", accent: "#6e492c", iconType: "pants", x: 8.0, z: -0.6 },
  { id: "kidsSalopet", floor: 0, section: "kids", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: null, name: "Kot Salopet", shortLabel: "KOT SALOPET", price: 1190, barcode: "8 690304 001190", color: "#689cc7", accent: "#3f6c91", iconType: "salopet", x: 4.6, z: -0.6 },
  { id: "kidsSweatshirt", floor: 0, section: "kids", unlockLevel: 2, fixture: "rack", tryOnAllowed: true, photoKey: null, name: "Çizgili Sweatshirt", shortLabel: "ÇİZGİLİ SWEAT", price: 790, barcode: "8 690302 000790", color: "#f3efe6", accent: "#2c4666", iconType: "sweatshirt", x: 8.0, z: -4.6 },
  { id: "kidsSneaker", floor: 0, section: "kids", unlockLevel: 2, fixture: "table", tryOnAllowed: false, photoKey: null, name: "Cırt Cırtlı Sneaker", shortLabel: "CIRTLI SNEAKER", price: 990, barcode: "8 690305 000990", color: "#faf8f3", accent: "#c5a880", iconType: "kidsSneaker", x: 5.2, z: 3.0 },
  { id: "kidsBeanieSet", floor: 0, section: "kids", unlockLevel: 2, fixture: "accessory", tryOnAllowed: false, photoKey: null, name: "Örgü Bere-Atkı Seti", shortLabel: "BERE-ATKI SETİ", price: 650, barcode: "8 690307 000650", color: "#c97c6d", accent: "#f2e5d5", iconType: "beanieSet", x: 16.0, z: -1.6 },
  { id: "kidsBackpack", floor: 0, section: "kids", unlockLevel: 3, fixture: "accessory", tryOnAllowed: false, photoKey: null, name: "Mini Sırt Çantası", shortLabel: "MİNİ SIRT ÇANTA", price: 890, barcode: "8 690306 000890", color: "#b58458", accent: "#7e5634", iconType: "teddyBag", x: 16.0, z: 2.2 },
  { id: "kidsPerfume", floor: 0, section: "kids", unlockLevel: 3, fixture: "perfume", tryOnAllowed: false, photoKey: null, name: "Çocuk Spreyi / Kolonyası", shortLabel: "ÇOCUK SPREYİ", price: 590, barcode: "8 690308 000590", color: "#a8c7e0", accent: "#d9b773", iconType: "perfumeRound", x: 13.2, z: 3.2 },
  { id: "kidsTulleDress", floor: 0, section: "kids", unlockLevel: 4, fixture: "rack", tryOnAllowed: true, photoKey: null, name: "Tüllü Elbise", shortLabel: "TÜLLÜ ELBİSE", price: 1390, barcode: "8 690309 001390", color: "#ebbcc6", accent: "#c58996", iconType: "tulleDress", x: 11.4, z: -4.6 },
  { id: "kidsPlushCoat", floor: 0, section: "kids", unlockLevel: 4, fixture: "rack", tryOnAllowed: true, photoKey: null, name: "Peluş Mont", shortLabel: "PELUŞ MONT", price: 1690, barcode: "8 690310 001690", color: "#e5d7c3", accent: "#b59d7d", iconType: "plushCoat", x: 9.6, z: -8.6 },

  // ==================== ÜST KAT • KADIN BASIC (KLASİK — 12 ÜRÜN: Sv.1:4 | Sv.2:3 | Sv.3:3 | Sv.4:2) ====================
  { id: "basicTshirt", floor: 1, section: "womenBasic", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "women1", name: "Basic Tişört", shortLabel: "BASİC TİŞÖRT", price: 590, barcode: "8 690101 000590", color: "#f7f4ee", accent: "#c8beae", iconType: "tshirt", x: -4.6, z: -4.6 },
  { id: "basicPoplinShirt", floor: 1, section: "womenBasic", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "women1", name: "Poplin Gömlek", shortLabel: "POPLİN GÖMLEK", price: 1290, barcode: "8 690102 001290", color: "#e4eef6", accent: "#8ea8c2", iconType: "shirt", x: -8.0, z: -4.6 },
  { id: "basicCashmere", floor: 1, section: "womenBasic", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "women2", name: "Kaşmir Kazak", shortLabel: "KAŞMİR KAZAK", price: 2290, barcode: "8 690103 002290", color: "#d5c4ae", accent: "#a49078", iconType: "turtleneck", x: -11.4, z: -4.6 },
  { id: "basicFabricPants", floor: 1, section: "womenBasic", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "women2", name: "Kumaş Pantolon", shortLabel: "KUMAŞ PANTOLON", price: 1790, barcode: "8 690104 001790", color: "#44403d", accent: "#22201e", iconType: "palazzo", x: -8.0, z: -0.6 },
  { id: "basicCardigan", floor: 1, section: "womenBasic", unlockLevel: 2, fixture: "rack", tryOnAllowed: true, photoKey: "women3", name: "Triko Hırka", shortLabel: "TRİKO HIRKA", price: 1590, barcode: "8 690105 001590", color: "#c2ab96", accent: "#856d57", iconType: "cardigan", x: -4.6, z: -0.6 },
  { id: "basicPencilSkirt", floor: 1, section: "womenBasic", unlockLevel: 2, fixture: "rack", tryOnAllowed: true, photoKey: "women2", name: "Kalem Etek", shortLabel: "KALEM ETEK", price: 1690, barcode: "8 690111 001690", color: "#282626", accent: "#c5a880", iconType: "pencilSkirt", x: -5.4, z: -8.6 },
  { id: "basicLeatherBelt", floor: 1, section: "womenBasic", unlockLevel: 2, fixture: "accessory", tryOnAllowed: false, photoKey: "women1", name: "Deri Kemer", shortLabel: "DERİ KEMER", price: 890, barcode: "8 690112 000890", color: "#3b281e", accent: "#d8b46c", iconType: "belt", x: -16.0, z: -1.6 },
  { id: "basicLoafer", floor: 1, section: "womenBasic", unlockLevel: 3, fixture: "table", tryOnAllowed: false, photoKey: "women2", name: "Loafer Ayakkabı", shortLabel: "LOAFER", price: 2490, barcode: "8 690108 002490", color: "#2e221b", accent: "#d4b37a", iconType: "loafer", x: -5.2, z: 3.0 },
  { id: "basicShoulderBag", floor: 1, section: "womenBasic", unlockLevel: 3, fixture: "accessory", tryOnAllowed: false, photoKey: "women3", name: "Omuz Çantası", shortLabel: "OMUZ ÇANTASI", price: 2190, barcode: "8 690109 002190", color: "#211e1c", accent: "#d4b37a", iconType: "claspBag", x: -16.0, z: 2.2 },
  { id: "basicPerfume", floor: 1, section: "womenBasic", unlockLevel: 3, fixture: "perfume", tryOnAllowed: false, photoKey: "women1", name: "Zara Femme Parfüm", shortLabel: "ZARA FEMME", price: 1390, barcode: "8 690110 001390", color: "#e4c287", accent: "#8c6731", iconType: "perfumeSquare", x: -13.2, z: 3.2 },
  { id: "basicTrench", floor: 1, section: "womenBasic", unlockLevel: 4, fixture: "rack", tryOnAllowed: true, photoKey: "women3", name: "Trençkot", shortLabel: "TRENÇKOT", price: 3490, barcode: "8 690106 003490", color: "#e7dfcf", accent: "#b5a58b", iconType: "trench", x: -11.4, z: -0.6 },
  { id: "basicWoolBlazer", floor: 1, section: "womenBasic", unlockLevel: 4, fixture: "rack", tryOnAllowed: true, photoKey: "women3", name: "Yün Blazer", shortLabel: "YÜN BLAZER", price: 3290, barcode: "8 690107 003290", color: "#2b2928", accent: "#c9a86b", iconType: "blazer", x: -9.6, z: -8.6 },

  // ==================== ÜST KAT • KADIN TRF (PARTİ & ŞIK — 10 ÜRÜN: Sv.1:3 | Sv.2:2 | Sv.3:2 | Sv.4:3) ====================
  { id: "trfCutoutBlouse", floor: 1, section: "womenTrf", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "women4", name: "Cut-out Bluz", shortLabel: "CUT-OUT BLUZ", price: 1190, barcode: "8 690401 001190", color: "#241d26", accent: "#e2b2bc", iconType: "cutoutBlouse", x: 4.6, z: -4.6 },
  { id: "trfBustierTop", floor: 1, section: "womenTrf", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "women5", name: "Büstiyer Top", shortLabel: "BÜSTİYER TOP", price: 990, barcode: "8 690402 000990", color: "#8c263b", accent: "#e5c290", iconType: "bustier", x: 8.0, z: -4.6 },
  { id: "trfLeatherPants", floor: 1, section: "womenTrf", unlockLevel: 1, fixture: "rack", tryOnAllowed: true, photoKey: "women4", name: "Deri Görünümlü Pantolon", shortLabel: "DERİ PANTOLON", price: 1890, barcode: "8 690403 001890", color: "#1c1c20", accent: "#6e6e78", iconType: "pants", x: 8.0, z: -0.6 },
  { id: "trfStatementEarrings", floor: 1, section: "womenTrf", unlockLevel: 2, fixture: "accessory", tryOnAllowed: false, photoKey: "women5", name: "Statement Küpe", shortLabel: "STATEMENT KÜPE", price: 690, barcode: "8 690404 000690", color: "#d8b46c", accent: "#fff6e5", iconType: "earrings", x: 16.0, z: -1.6 },
  { id: "trfMiniBag", floor: 1, section: "womenTrf", unlockLevel: 2, fixture: "accessory", tryOnAllowed: false, photoKey: "women4", name: "Mini Gece Çantası", shortLabel: "MİNİ GECE ÇANTA", price: 1990, barcode: "8 690406 001990", color: "#2d2230", accent: "#e2c385", iconType: "clutch", x: 16.0, z: 2.2 },
  { id: "trfPerfume", floor: 1, section: "womenTrf", unlockLevel: 3, fixture: "perfume", tryOnAllowed: false, photoKey: "women4", name: "Zara Orchid Parfüm", shortLabel: "ZARA ORCHİD", price: 1490, barcode: "8 690407 001490", color: "#e8a8bc", accent: "#8c4a62", iconType: "perfumeRound", x: 13.2, z: 3.2 },
  { id: "trfSequinSkirt", floor: 1, section: "womenTrf", unlockLevel: 3, fixture: "rack", tryOnAllowed: true, photoKey: "women5", name: "Payetli Mini Etek", shortLabel: "PAYETLİ ETEK", price: 2190, barcode: "8 690409 002190", color: "#b89552", accent: "#fff0c4", iconType: "sequinSkirt", x: 11.4, z: -0.6 },
  { id: "trfSlipDress", floor: 1, section: "womenTrf", unlockLevel: 4, fixture: "rack", tryOnAllowed: true, photoKey: "women5", name: "Saten Slip Elbise", shortLabel: "SATEN ELBİSE", price: 2790, barcode: "8 690408 002790", color: "#1b6349", accent: "#d9b672", iconType: "slipDress", x: 11.4, z: -4.6 },
  { id: "trfStiletto", floor: 1, section: "womenTrf", unlockLevel: 4, fixture: "table", tryOnAllowed: false, photoKey: "women5", name: "Stiletto Topuklu", shortLabel: "STİLETTO", price: 2590, barcode: "8 690405 002590", color: "#17171a", accent: "#d4b37a", iconType: "stiletto", x: 5.2, z: 3.0 },
  { id: "trfFauxFurCoat", floor: 1, section: "womenTrf", unlockLevel: 4, fixture: "rack", tryOnAllowed: true, photoKey: "women4", name: "Suni Kürk Kaban", shortLabel: "KÜRK KABAN", price: 4490, barcode: "8 690410 004490", color: "#6e4e44", accent: "#d8c3b4", iconType: "furCoat", x: 9.6, z: -8.6 }
];

// Seviye 2'de 2'li, Seviye 3 ve 4'te 3'lü uyumlu mağaza kombin şablonları (yalnızca açık parçalar seçilir)
const CURATED_KOMBINS = {
  men: {
    2: [
      ["menLinenShirt", "menSuedeSneaker"],
      ["menPlaidShirt", "menCargoPants"],
      ["menTurtleneck", "menSlimChino"],
      ["menTurtleneck", "menSuedeSneaker"]
    ],
    3: [
      ["menBomber", "menCargoPants", "menSuedeSneaker"],
      ["menBomber", "menSlimChino", "menLeatherBoot"],
      ["menTurtleneck", "menSlimChino", "menPerfume"],
      ["menDoubleBlazer", "menSlimChino", "menLeatherBoot"],
      ["menOversizeCoat", "menTurtleneck", "menPerfume"]
    ]
  },
  kids: {
    2: [
      ["kidsRaincoat", "kidsSneaker"],
      ["kidsSalopet", "kidsSweatshirt"],
      ["kidsCorduroyPants", "kidsBeanieSet"],
      ["kidsSweatshirt", "kidsSneaker"]
    ],
    3: [
      ["kidsRaincoat", "kidsSalopet", "kidsBackpack"],
      ["kidsSweatshirt", "kidsCorduroyPants", "kidsPerfume"],
      ["kidsTulleDress", "kidsSneaker", "kidsBackpack"],
      ["kidsPlushCoat", "kidsCorduroyPants", "kidsBeanieSet"]
    ]
  },
  womenBasic: {
    2: [
      ["basicCardigan", "basicFabricPants"],
      ["basicPoplinShirt", "basicPencilSkirt"],
      ["basicCashmere", "basicLeatherBelt"],
      ["basicTshirt", "basicCardigan"]
    ],
    3: [
      ["basicPoplinShirt", "basicPencilSkirt", "basicLoafer"],
      ["basicCashmere", "basicFabricPants", "basicShoulderBag"],
      ["basicCardigan", "basicFabricPants", "basicPerfume"],
      ["basicTrench", "basicCashmere", "basicShoulderBag"],
      ["basicWoolBlazer", "basicPencilSkirt", "basicLoafer"]
    ]
  },
  womenTrf: {
    2: [
      ["trfCutoutBlouse", "trfLeatherPants"],
      ["trfBustierTop", "trfMiniBag"],
      ["trfLeatherPants", "trfStatementEarrings"],
      ["trfCutoutBlouse", "trfMiniBag"]
    ],
    3: [
      ["trfSequinSkirt", "trfBustierTop", "trfMiniBag"],
      ["trfCutoutBlouse", "trfLeatherPants", "trfPerfume"],
      ["trfSlipDress", "trfStiletto", "trfMiniBag"],
      ["trfFauxFurCoat", "trfLeatherPants", "trfStiletto"],
      ["trfSlipDress", "trfStatementEarrings", "trfPerfume"]
    ]
  }
};

/* ============================================================================
   BÖLÜM BAZLI SABİT PERSONEL KADROSU (KASİYERLER VE REYON ELEMANLARI AYRI)
   - Erkek Bölümü Kasası (Alt Kat): Nehir & Enes (2 Kasiyer) + Mert (Reyon)
   - Çocuk Bölümü Kasası (Alt Kat): İrem (Kasiyer) + Zeynep (Reyon)
   - Kadın Basic Kasası (Üst Kat): Özge (Kasiyer) + Elif (Reyon)
   - Kadın TRF İade/Değişim Kasası (Üst Kat): İrem (Kasiyer) + Melis (Reyon)
   ============================================================================ */
const STAFF_DEFINITIONS = [
  // ALT KAT — ERKEK (Nehir & Enes • Kasiyer + Mert • Reyon)
  {
    id: "nehir",
    name: "Nehir",
    role: "cashier",
    label: "Nehir • Kasiyer",
    floor: 0,
    section: "men",
    gender: "female",
    hair: 0x3b2618,
    skin: 0xf4d3ba,
    homeX: -11.55,
    homeZ: 9.75,
    quotes: [
      "Erkek kasasında tüm fişler ve temassız POS hazır!",
      "Zara Seoul parfüm bugün çok ilgi görüyor."
    ]
  },
  {
    id: "enes",
    name: "Enes",
    role: "cashier",
    label: "Enes • Kasiyer",
    floor: 0,
    section: "men",
    gender: "male",
    hair: 0x1e1a18,
    skin: 0xe5ba96,
    homeX: -9.45,
    homeZ: 9.75,
    quotes: [
      "Erkek kasası hızlı akıyor, sıradaki misafiri hemen alıyorum!",
      "Üst katta Özge ve İrem kadın kasalarında görevde."
    ]
  },
  {
    id: "mert",
    name: "Mert",
    role: "floor",
    label: "Mert • Reyon",
    floor: 0,
    section: "men",
    gender: "male",
    hair: 0x3c281b,
    skin: 0xd8a882,
    homeX: -9.7,
    homeZ: -2.6,
    patrol: [
      { x: -9.7, z: -2.6 },
      { x: -6.3, z: -2.6 },
      { x: -9.7, z: 1.35 },
      { x: -8.6, z: 4.95 }
    ],
    quotes: [
      "Keten gömlekler ve chino pantolonlar ütülendi!",
      "Müşteri kapma yarışında hazırım!"
    ]
  },

  // ALT KAT — ÇOCUK (İrem • Kasiyer + Zeynep • Reyon)
  {
    id: "irem_kids",
    name: "İrem",
    role: "cashier",
    label: "İrem • Kasiyer",
    floor: 0,
    section: "kids",
    gender: "female",
    hair: 0x2a1d17,
    skin: 0xf2cfb5,
    homeX: 10.5,
    homeZ: 9.75,
    quotes: [
      "Çocuk kasasında yüzler hep gülüyor!",
      "Zara CX kuralı: Gülümse ve teşekkür et!"
    ]
  },
  {
    id: "zeynep",
    name: "Zeynep",
    role: "floor",
    label: "Zeynep • Reyon",
    floor: 0,
    section: "kids",
    gender: "female",
    hair: 0x2a1d17,
    skin: 0xefc9ad,
    homeX: 9.7,
    homeZ: -2.6,
    patrol: [
      { x: 6.3, z: -2.6 },
      { x: 9.7, z: -2.6 },
      { x: 9.7, z: 1.35 },
      { x: 8.6, z: 4.95 }
    ],
    quotes: [
      "Hardal yağmurluklar ve kot salopetler çok ilgi görüyor!",
      "Çocuk reyonu pırıl pırıl!"
    ]
  },

  // ÜST KAT — KADIN BASIC & TRF (Özge & İrem • Kasiyer + Elif & Melis • Reyon)
  {
    id: "ozge_basic",
    name: "Özge",
    role: "cashier",
    label: "Özge • Kasiyer",
    floor: 1,
    section: "womenBasic",
    gender: "female",
    hair: 0xc99c52,
    skin: 0xf5d7c1,
    homeX: -10.5,
    homeZ: 9.75,
    quotes: [
      "Kadın Basic Kasası'nda hızlı temassız ödeme alıyorum!",
      "Poplin gömlek ve kaşmir kazak kombinleri bugün gözde."
    ]
  },
  {
    id: "irem_trf",
    name: "İrem",
    role: "cashier",
    label: "İrem • Kasiyer",
    floor: 1,
    section: "womenTrf",
    gender: "female",
    hair: 0x1e1918,
    skin: 0xe9bf9e,
    homeX: 10.5,
    homeZ: 9.75,
    quotes: [
      "TRF İade & Değişim Kasası'ndayım — fişli misafirleri hemen ağırlayalım!",
      "Beden değişimlerinde güler yüz her şeydir."
    ]
  },
  {
    id: "elif",
    name: "Elif",
    role: "floor",
    label: "Elif • Reyon",
    floor: 1,
    section: "womenBasic",
    gender: "female",
    hair: 0x5a3820,
    skin: 0xf2cfb5,
    homeX: -9.7,
    homeZ: -2.6,
    patrol: [
      { x: -9.7, z: -2.6 },
      { x: -6.3, z: -2.6 },
      { x: -9.7, z: 1.35 },
      { x: -8.6, z: 4.95 }
    ],
    quotes: [
      "Kaşmir kazaklar ve kumaş pantolonlar Basic reyonunda hazır!",
      "Üst katta stil yarışı başlasın!"
    ]
  },
  {
    id: "melis",
    name: "Melis",
    role: "floor",
    label: "Melis • Reyon",
    floor: 1,
    section: "womenTrf",
    gender: "female",
    hair: 0x7c3324,
    skin: 0xf0cbb0,
    homeX: 9.7,
    homeZ: -2.6,
    patrol: [
      { x: 6.3, z: -2.6 },
      { x: 9.7, z: -2.6 },
      { x: 9.7, z: 1.35 },
      { x: 8.6, z: 4.95 }
    ],
    quotes: [
      "TRF parti elbiseleri ve stiletto koleksiyonu ışıldıyor!",
      "İade ve değişim için sağdaki TRF kasasına buyurun!"
    ]
  }
];

// Sivil, renkli müşteri gardıropları (ASLA siyah üniforma yok!)
const CIVILIAN_WARDROBES = [
  { coat: 0xefe5d4, pants: 0xb49777, bag: 0x9c6343, hasBag: true },  // Krem kaban
  { coat: 0x8c2d3f, pants: 0x8c2d3f, bag: 0xe8dac2, hasBag: true },  // Bordo elbise
  { coat: 0xd5bc96, pants: 0x6482a8, bag: 0xa64538, hasBag: true },  // Bej trençkot
  { coat: 0x4f77a6, pants: 0xd8cbb5, bag: 0xb58456, hasBag: true },  // Kot ceket
  { coat: 0xc7d6c2, pants: 0x5e7fa6, bag: 0xd99d6c, hasBag: true },  // Pastel adaçayı kazak
  { coat: 0xc57d58, pants: 0xcfc3ae, bag: 0xe6dcc8, hasBag: false }, // Tarçın kazak
  { coat: 0x708a62, pants: 0xdfd4c1, bag: 0xc29968, hasBag: true },  // Zeytin ceket
  { coat: 0x709fb8, pants: 0xd8cab3, bag: 0xd9a45b, hasBag: true }   // Pudra mavi kazak
];

const CUSTOMER_NAMES = {
  men: ["Emre Bey", "Kerem Bey", "Kaan Bey", "Arda Bey"],
  kids: ["Ayşe Hanım", "Burak Bey", "Pelin Hanım", "Murat Bey"],
  womenBasic: ["Defne Hanım", "Selma Hanım", "Nehir Hanım", "Aylin Hanım"],
  womenTrf: ["Ece Hanım", "Duru Hanım", "Lara Hanım", "Yasemin Hanım"]
};

const TRF_RETURN_REASONS = [
  { type: "exchange", pill: "⇄ BEDEN DEĞİŞİMİ", note: "S bedenden M bedene değişim talebi" },
  { type: "exchange", pill: "⇄ RENK DEĞİŞİMİ", note: "Farklı renk seçeneği ile değişim" },
  { type: "refund", pill: "↩ ÜRÜN İADESİ", note: "Fişli 14 gün içi iade talebi" }
];

const PAYMENT_METHOD_REPLIES = {
  cash: ["Nakit ödeyeceğim.", "Nakit vereyim, buyurun."],
  card: ["Kartla ödeyeceğim.", "Temassız/kart geçebilir misiniz?"]
};

/* ============================================================================
   DURUM (STATE) VE OYUNCU PROFİLİ
   ============================================================================ */
const employeeConfig = {
  name: "Selin",
  role: "floor", // "floor" | "cashier"
  section: "men", // "men" | "kids" | "womenBasic" | "womenTrf"
  gender: "female",
  hair: "black",
  skin: "fair",
  uniform: "classicBlack"
};
const playerConfig = employeeConfig; // Tek kaynaklı oyuncu yapılandırma referansı

const state = {
  phase: "start", // "start" | "playing" | "ended"
  pausedModal: null, // null | "customizer" | "pos" | "return" | "brochure" | "levelup" | "end"
  currentFloor: 0, // 0: Alt Kat (Erkek & Çocuk), 1: Üst Kat (Kadın Basic & TRF)
  floorTransitioning: false,
  escalatorCooldown: 0,

  level: 1,
  levelScore: 0,
  lastGaugeScore: 0,
  lastTotalScore: 0,
  pendingLevelUp: false,
  gaugeFlashTimeoutId: null,
  totalSales: 0,
  score: 0,
  revenue: 0,
  wrongPicks: 0,
  tidiedCount: 0,
  returnsHandled: 0,
  combo: 0, // Hatasız art arda işlem serisi (x2 / x3)
  rivalPassiveTimer: 26,

  soundEnabled: true, // SFX (arka fon müziğinden bağımsız)
  musicEnabled: true, // MP3 arka fon müziği

  espresso: { available: false, respawnTimer: 0, boostTimer: 0 },
  sprint: { energy: 100, exhausted: false, isSprinting: false },

  fittingOccupancy: {}, // cabinId -> { customerUid, progress }
  fittingCycleCounter: 0,
  messyRacks: {},
  messCheckTimer: 5.0,

  activeCustomerId: null,
  carriedItems: [],
  nearbyTarget: null,
  selectedRackItem: null,

  customers: [],
  staff: [],
  nextCustomerUid: 1,
  lastRequestedIds: { men: [], kids: [], womenBasic: [], womenTrf: [] },
  sectionSpawnTimers: { men: 2.5, kids: 3.0, womenBasic: 2.5, womenTrf: 3.0 },
  deskQueueTimers: { men: 2.2, kids: 3.0, womenBasic: 2.5, womenTrf: 2.2 },
  deskAutoCheckout: {}, // deskId -> { customerUid, elapsed, duration, bucket }
  waitingCooldown: 2.2,
  trfReturnCooldown: 4.5,
  cashierQueueCooldown: 3.0,

  leaderboard: {
    player: { id: "player", sales: 0, revenue: 0, score: 0 },
    mert: { id: "mert", sales: 0, revenue: 0, score: 0 },
    elif: { id: "elif", sales: 0, revenue: 0, score: 0 },
    melis: { id: "melis", sales: 0, revenue: 0, score: 0 },
    zeynep: { id: "zeynep", sales: 0, revenue: 0, score: 0 }
  },
  shiftChampionBonusAwarded: false,

  pos: {
    customerUid: null,
    items: [],
    scannedCount: 0,
    giftWrapRequired: false,
    giftWrapped: false,
    isVip: false,
    basePrice: 0,
    totalPrice: 0,
    paymentMethod: null,
    expectedPaymentMethod: "card",
    customerReplyText: "",
    paymentAsked: false,
    isProcessingPayment: false
  },
  activeReturnCustomerUid: null,

  lastTime: 0,
  elapsed: 0,
  stepTimer: 0,
  stepToggle: false,
  keys: { up: false, down: false, left: false, right: false, sprint: false },
  walkTarget: null
};

const player = {
  x: 0,
  z: 4.5,
  facingAngle: 0,
  speed: BASE_PLAYER_SPEED,
  walkCycle: 0,
  isMoving: false
};

/* ============================================================================
   DOM REFERANSLARI
   ============================================================================ */
const canvas = document.getElementById("gameCanvas");
const canvasWrapper = document.getElementById("canvasWrapper");
const previewCanvas = document.getElementById("characterPreviewCanvas");
const pctx = previewCanvas.getContext("2d");
const minimapCanvas = document.getElementById("minimapCanvas");
const mctx = minimapCanvas.getContext("2d");

const topbarStylistName = document.getElementById("topbarStylistName");
const topbarRoleTag = document.getElementById("topbarRoleTag");
const levelWidget = document.getElementById("levelWidget");
const hudLevelTitle = document.getElementById("hudLevelTitle");
const hudLevelCount = document.getElementById("hudLevelCount");
const hudLevelFill = document.getElementById("hudLevelFill");
const hudLevelNeedle = document.getElementById("hudLevelNeedle");
const hudLevelRemaining = document.getElementById("hudLevelRemaining");
const hudLevelTooltipList = document.getElementById("hudLevelTooltipList");
const objectivePill = document.getElementById("objectivePill");
const objectiveDot = document.getElementById("objectiveDot");
const objectiveText = document.getElementById("objectiveText");
const hudScore = document.getElementById("hudScore");
const hudRevenue = document.getElementById("hudRevenue");
const metaFloorBadge = document.getElementById("metaFloorBadge");
const metaZoneText = document.getElementById("metaZoneText");
const metaSalesText = document.getElementById("metaSalesText");
const sprintBadge = document.getElementById("sprintBadge");
const sprintEnergyFill = document.getElementById("sprintEnergyFill");
const espressoBadge = document.getElementById("espressoBadge");
const espressoTimerText = document.getElementById("espressoTimerText");
const comboBadge = document.getElementById("comboBadge");
const comboBadgeText = document.getElementById("comboBadgeText");
const leaderboardBadge = document.getElementById("leaderboardBadge");
const leaderboardToggleBtn = document.getElementById("leaderboardToggleBtn");
const leaderboardRow = document.getElementById("leaderboardRow");
const floorTransitionOverlay = document.getElementById("floorTransitionOverlay");
const floorTransitionTitle = document.getElementById("floorTransitionTitle");

const floatingActionBtn = document.getElementById("floatingActionBtn");
const floatingActionText = document.getElementById("floatingActionText");
const rackActionMenu = document.getElementById("rackActionMenu");
const rackActionCloseBtn = document.getElementById("rackActionCloseBtn");
const rackActionSection = document.getElementById("rackActionSection");
const rackActionState = document.getElementById("rackActionState");
const rackActionName = document.getElementById("rackActionName");
const rackActionPrice = document.getElementById("rackActionPrice");
const rackTakeBtn = document.getElementById("rackTakeBtn");
const rackTidyBtn = document.getElementById("rackTidyBtn");
const rackTidyBtnLabel = document.getElementById("rackTidyBtnLabel");
const toastContainer = document.getElementById("toastContainer");

const customizerOverlay = document.getElementById("customizerOverlay");
const startHeroBg = document.getElementById("startHeroBg");
const closeCustomizerBtn = document.getElementById("closeCustomizerBtn");
const openCustomizerBtn = document.getElementById("openCustomizerBtn");
const stylistTagInput = document.getElementById("stylistTagInput");
const previewNameplate = document.getElementById("previewNameplate");
const previewRoleplate = document.getElementById("previewRoleplate");
const customizerConfirmBtn = document.getElementById("customizerConfirmBtn");
const startControlsHint = document.getElementById("startControlsHint");

const levelUpOverlay = document.getElementById("levelUpOverlay");
const levelUpBadge = document.getElementById("levelUpBadge");
const levelUpRankTitle = document.getElementById("levelUpRankTitle");
const levelUpLeaderBox = document.getElementById("levelUpLeaderBox");
const levelUpLeaderTitle = document.getElementById("levelUpLeaderTitle");
const levelUpLeaderDetail = document.getElementById("levelUpLeaderDetail");
const levelUpLeaderScores = document.getElementById("levelUpLeaderScores");
const levelUpUnlocks = document.getElementById("levelUpUnlocks");
const levelUpContinueBtn = document.getElementById("levelUpContinueBtn");

const posOverlay = document.getElementById("posOverlay");
const closePosBtn = document.getElementById("closePosBtn");
const posKicker = document.getElementById("posKicker");
const posCustomerTitle = document.getElementById("posCustomerTitle");
const posItemsList = document.getElementById("posItemsList");
const barcodeBox = document.getElementById("barcodeBox");
const barcodeLaser = document.getElementById("barcodeLaser");
const barcodeCodeText = document.getElementById("barcodeCodeText");
const posVipBanner = document.getElementById("posVipBanner");
const giftWrapStatus = document.getElementById("giftWrapStatus");
const posTotalAmount = document.getElementById("posTotalAmount");
const receiptStylistLine = document.getElementById("receiptStylistLine");
const posDialogueBox = document.getElementById("posDialogueBox");
const posDialogueWho = document.getElementById("posDialogueWho");
const posDialogueReply = document.getElementById("posDialogueReply");
const posProcessingBanner = document.getElementById("posProcessingBanner");
const posScanBtn = document.getElementById("posScanBtn");
const posGiftWrapBtn = document.getElementById("posGiftWrapBtn");
const posAskPaymentBtn = document.getElementById("posAskPaymentBtn");
const posPayButtons = document.getElementById("posPayButtons");
const posPayCashBtn = document.getElementById("posPayCashBtn");
const posPayCardBtn = document.getElementById("posPayCardBtn");

const returnOverlay = document.getElementById("returnOverlay");
const closeReturnBtn = document.getElementById("closeReturnBtn");
const returnCustomerTitle = document.getElementById("returnCustomerTitle");
const returnTypePill = document.getElementById("returnTypePill");
const returnItemName = document.getElementById("returnItemName");
const returnReceiptCode = document.getElementById("returnReceiptCode");
const returnReasonText = document.getElementById("returnReasonText");
const returnAmountText = document.getElementById("returnAmountText");
const returnApproveBtn = document.getElementById("returnApproveBtn");

const brochureOverlay = document.getElementById("brochureOverlay");
const brochureBtn = document.getElementById("brochureBtn");
const closeBrochureBtn = document.getElementById("closeBrochureBtn");
const brochureDoneBtn = document.getElementById("brochureDoneBtn");
const brochureModalImg = document.getElementById("brochureModalImg");

const endOverlay = document.getElementById("endOverlay");
const endBadge = document.getElementById("endBadge");
const endRankTitle = document.getElementById("endRankTitle");
const endSummaryText = document.getElementById("endSummaryText");
const statTotalScore = document.getElementById("statTotalScore");
const statTotalRevenue = document.getElementById("statTotalRevenue");
const statCompleted = document.getElementById("statCompleted");
const endLeaderboardList = document.getElementById("endLeaderboardList");
const endChampionBonus = document.getElementById("endChampionBonus");

const finishShiftBtn = document.getElementById("finishShiftBtn");
const soundToggleBtn = document.getElementById("soundToggleBtn");
const soundIcon = document.getElementById("soundIcon");
const restartQuickBtn = document.getElementById("restartQuickBtn");
const continuePlayBtn = document.getElementById("continuePlayBtn");
const playAgainBtn = document.getElementById("playAgainBtn");

/* ============================================================================
   ARKA FON MP3 MÜZİĞİ (HTML5 AUDIO) & BAĞIMSIZ OYUN İÇİ SFX (WEB AUDIO)
   ============================================================================ */
function encodeAudioPath(rawPath) {
  return rawPath.split("/").map((seg) => encodeURIComponent(seg)).join("/");
}

const bgMusic = new Audio(encodeAudioPath(AUDIO_PATH));
bgMusic.loop = true;
bgMusic.volume = 0.4;
bgMusic.preload = "auto";

let triedNfdAudioFallback = false;
bgMusic.addEventListener("error", () => {
  if (!triedNfdAudioFallback) {
    triedNfdAudioFallback = true;
    const nfd = AUDIO_PATH.normalize("NFD");
    if (nfd !== AUDIO_PATH) {
      bgMusic.src = encodeAudioPath(nfd);
      bgMusic.load();
      if (state.musicEnabled) bgMusic.play().catch((e) => console.log("Müzik başlatılamadı:", e));
    }
  }
});

function playBgMusic() {
  if (!state.musicEnabled) return;
  try {
    const p = bgMusic.play();
    if (p && typeof p.catch === "function") p.catch((e) => console.log("Müzik başlatılamadı:", e));
  } catch (e) {
    console.log("Müzik başlatılamadı:", e);
  }
}

function pauseBgMusic() {
  try { bgMusic.pause(); } catch (e) { console.log("Müzik duraklatılamadı:", e); }
}

function updateSoundButtonUI() {
  if (!soundToggleBtn || !soundIcon) return;
  const isPlayingNow = state.musicEnabled && !bgMusic.paused;
  soundIcon.textContent = isPlayingNow ? "🔊" : "🔇";
  soundToggleBtn.classList.toggle("is-muted", !isPlayingNow);
  soundToggleBtn.setAttribute("aria-pressed", String(isPlayingNow));
  soundToggleBtn.title = isPlayingNow ? "Arka Fon Müziğini Duraklat" : "Arka Fon Müziğini Başlat";
}

bgMusic.addEventListener("play", updateSoundButtonUI);
bgMusic.addEventListener("pause", updateSoundButtonUI);
bgMusic.addEventListener("ended", updateSoundButtonUI);

let audioCtx = null;
function ensureAudioContext() {
  if (!state.soundEnabled) return null;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function playTone(freq, duration, type = "sine", volume = 0.06, delay = 0, freqEnd = null) {
  try {
    const actx = ensureAudioContext();
    if (!actx) return;
    const now = actx.currentTime + delay;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (e) {}
}

function playFootstepSound() {
  state.stepToggle = !state.stepToggle;
  playTone(state.stepToggle ? 126 : 142, 0.045, "triangle", 0.015, 0, 58);
}
function playOrderAcceptSound() {
  playTone(523.25, 0.1, "sine", 0.055, 0);
  playTone(659.25, 0.14, "sine", 0.065, 0.07);
}
function playPickupSound() {
  playTone(587.33, 0.09, "triangle", 0.065, 0);
  playTone(880.0, 0.14, "triangle", 0.07, 0.065);
}
function playBarcodeBeepSound() {
  playTone(2300, 0.085, "square", 0.036, 0);
}
function playReceiptAndRegisterSound() {
  playTone(1318.5, 0.1, "triangle", 0.08, 0);
  playTone(1760.0, 0.3, "sine", 0.085, 0.08);
}
function playRibbonSound() {
  playTone(740, 0.09, "sine", 0.06, 0, 988);
  playTone(1174.66, 0.16, "triangle", 0.065, 0.08);
}
function playEspressoSound() {
  playTone(440, 0.08, "triangle", 0.065, 0);
  playTone(660, 0.09, "triangle", 0.07, 0.06);
  playTone(990, 0.16, "sine", 0.075, 0.12);
}
function playLevelUpSound() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => playTone(f, 0.22, "triangle", 0.075, idx * 0.08));
}
function playErrorSound() {
  playTone(280, 0.11, "triangle", 0.048, 0, 220);
  playTone(205, 0.16, "triangle", 0.046, 0.09, 165);
}
function playTidyRackSound() {
  playTone(659.25, 0.07, "sine", 0.055, 0);
  playTone(880.0, 0.09, "triangle", 0.06, 0.05);
}
function playFittingCurtainSound() {
  playTone(320, 0.11, "triangle", 0.032, 0, 440);
}
function playEscalatorSound() {
  playTone(330, 0.14, "sine", 0.04, 0, 495);
  playTone(523.25, 0.18, "sine", 0.045, 0.12, 659.25);
}

/* ============================================================================
   YARDIMCI FONKSİYONLAR
   ============================================================================ */
function formatTRY(amount) {
  return `${amount.toLocaleString("tr-TR")} ₺`;
}

function getLevelConfig(lvl) {
  return LEVELS[Math.min(Math.max(1, lvl) - 1, LEVELS.length - 1)];
}

function getItemById(id) {
  return STORE_ITEMS.find((it) => it.id === id) || null;
}

function getCustomerById(uid) {
  return state.customers.find((c) => c.uid === uid) || null;
}

function getSectionAt(floor, x) {
  if (floor === 0) return x < 0 ? STORE_SECTIONS.men : STORE_SECTIONS.kids;
  return x < 0 ? STORE_SECTIONS.womenBasic : STORE_SECTIONS.womenTrf;
}

function getActiveStylistName() {
  const raw = (stylistTagInput.value || "").trim();
  if (raw.length > 0) return raw;
  return employeeConfig.gender === "male" ? "Eren" : "Selin";
}

function getRoleShortLabel() {
  return employeeConfig.role === "cashier" ? "Kasiyer" : "Reyon";
}

function getPlayerSectionId() {
  return STORE_SECTIONS[employeeConfig.section] ? employeeConfig.section : "men";
}

function getPlayerSectionMeta() {
  return STORE_SECTIONS[getPlayerSectionId()];
}

// Kasiyer rolünde yalnızca oyuncunun seçtiği kasa manuel; diğer tüm kasalar
// (ve Reyon Çalışanı rolünde 4 kasanın tamamı) NPC kasiyer tarafından otomatik işlenir.
function isDeskPlayerManaged(sectionId) {
  return employeeConfig.role === "cashier" && getPlayerSectionId() === sectionId;
}

function syncStylistNameUI() {
  employeeConfig.name = getActiveStylistName();
  const secMeta = getPlayerSectionMeta();
  previewNameplate.textContent = employeeConfig.name.toUpperCase();
  if (previewRoleplate) {
    previewRoleplate.textContent = `${employeeConfig.role === "cashier" ? "KASİYER" : "REYON"} • ${secMeta.name.toUpperCase()}`;
  }
  topbarStylistName.textContent = employeeConfig.name;
  if (topbarRoleTag) topbarRoleTag.textContent = getRoleShortLabel();
  receiptStylistLine.textContent = `${employeeConfig.role === "cashier" ? "Kasiyer" : "Stilistiniz"}: ${employeeConfig.name}`;
  if (playerMeshRefs.labelSprite) {
    updateSpriteCanvas(playerMeshRefs.labelSprite, drawStaffTagCanvas(`★ ${employeeConfig.name} • ${getRoleShortLabel()}`, true));
  }
}

function showToast(message, type = "info", durationMs = 4600) {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  toastContainer.appendChild(el);
  while (toastContainer.children.length > 4) toastContainer.removeChild(toastContainer.firstChild);
  window.setTimeout(() => {
    el.classList.add("fade-out");
    window.setTimeout(() => el.remove(), 320);
  }, durationMs);
}

function isTryOnAllowed(itemOrId) {
  const item = typeof itemOrId === "string" ? getItemById(itemOrId) : itemOrId;
  return Boolean(item && item.tryOnAllowed);
}

function isItemUnlocked(itemOrId) {
  const item = typeof itemOrId === "string" ? getItemById(itemOrId) : itemOrId;
  if (!item) return false;
  return (item.unlockLevel || 1) <= state.level;
}

function getUnlockedItemsForSection(sectionId) {
  return STORE_ITEMS.filter((it) => it.section === sectionId && isItemUnlocked(it));
}

function refreshItemUnlockVisuals() {
  STORE_ITEMS.forEach((item) => {
    const ref = itemMeshes[item.id];
    if (!ref) return;
    const unlocked = isItemUnlocked(item);
    if (ref.lockBadge) ref.lockBadge.visible = !unlocked;
    if (!unlocked && ref.messyBadge) ref.messyBadge.visible = false;
    if (ref.lockableMaterials) {
      ref.lockableMaterials.forEach((mat) => {
        if (!mat) return;
        if (unlocked) {
          mat.opacity = mat.userData?.baseOpacity ?? 1.0;
          mat.transparent = Boolean(mat.userData?.baseTransparent);
        } else {
          mat.transparent = true;
          mat.opacity = Math.min(0.42, mat.userData?.baseOpacity ?? 1.0);
        }
        mat.needsUpdate = true;
      });
    }
  });
}

function orderHasTryOnGarment(order) {
  if (!order || !Array.isArray(order.requiredIds)) return false;
  return order.requiredIds.some((id) => isTryOnAllowed(id));
}

function getComboMultiplier() {
  if (state.combo >= 3) return 1.3;
  if (state.combo === 2) return 1.15;
  return 1.0;
}

function getComboBadgeLabel() {
  if (state.combo >= 3) return "x3 SERİ";
  if (state.combo === 2) return "x2 SERİ";
  return "";
}

function updateComboBadgeUI(shouldPulse = false) {
  if (!comboBadge || !comboBadgeText) return;
  if (state.combo >= 2) {
    comboBadgeText.textContent = getComboBadgeLabel();
    comboBadge.classList.remove("hidden");
    if (shouldPulse) {
      comboBadge.classList.remove("pulse");
      void comboBadge.offsetWidth;
      comboBadge.classList.add("pulse");
    }
  } else {
    comboBadge.classList.add("hidden");
  }
}

function incrementCombo() {
  state.combo = Math.min(99, state.combo + 1);
  updateComboBadgeUI(state.combo >= 2);
}

function resetCombo() {
  const hadStreak = state.combo >= 2;
  state.combo = 0;
  updateComboBadgeUI(false);
  return hadStreak;
}

function getPatienceBonus(customer) {
  if (!customer || typeof customer.patience !== "number") return 0;
  if (customer.patience >= 0.62) return SCORE_PATIENCE_FAST;
  if (customer.patience >= 0.38) return SCORE_PATIENCE_GOOD;
  return 0;
}

function calculateSaleScore(pieceCount, isVip, giftWrapped = false) {
  let earned;
  if (pieceCount >= 3) {
    earned = isVip ? SCORE_KOMBIN3_VIP_SALE : SCORE_KOMBIN3_SALE;
  } else if (pieceCount === 2) {
    earned = isVip ? SCORE_KOMBIN2_VIP_SALE : SCORE_KOMBIN2_SALE;
  } else {
    earned = isVip ? SCORE_SINGLE_VIP_SALE : SCORE_SINGLE_SALE;
  }
  if (giftWrapped) earned += SCORE_GIFT_WRAP_TIP;
  return earned;
}

function addScore(points) {
  const amount = Math.round(Number(points) || 0);
  if (amount <= 0) return false;
  state.score += amount;
  state.leaderboard.player.score += amount;
  const cfg = getLevelConfig(state.level);
  if (cfg.targetScore !== null) {
    state.levelScore = Math.min(cfg.targetScore, state.levelScore + amount);
  }
  updateHUD();
  return true;
}

function addLevelProgressPoints(points) {
  return addScore(points);
}

function triggerGaugeGoldPulse() {
  if (!levelWidget) return;
  levelWidget.classList.remove("is-gaining", "is-losing");
  if (hudScore) hudScore.classList.remove("is-gaining", "is-losing");
  void levelWidget.offsetWidth;
  levelWidget.classList.add("is-gaining");
  if (hudScore) hudScore.classList.add("is-gaining");
  if (state.gaugeFlashTimeoutId) window.clearTimeout(state.gaugeFlashTimeoutId);
  state.gaugeFlashTimeoutId = window.setTimeout(() => {
    levelWidget.classList.remove("is-gaining");
    if (hudScore) hudScore.classList.remove("is-gaining");
    state.gaugeFlashTimeoutId = null;
  }, 880);
}

function triggerGaugePenaltyPulse() {
  if (!levelWidget) return;
  levelWidget.classList.remove("is-gaining", "is-losing");
  if (hudScore) hudScore.classList.remove("is-gaining", "is-losing");
  void levelWidget.offsetWidth;
  levelWidget.classList.add("is-losing");
  if (hudScore) hudScore.classList.add("is-losing");
  if (state.gaugeFlashTimeoutId) window.clearTimeout(state.gaugeFlashTimeoutId);
  state.gaugeFlashTimeoutId = window.setTimeout(() => {
    levelWidget.classList.remove("is-losing");
    if (hudScore) hudScore.classList.remove("is-losing");
    state.gaugeFlashTimeoutId = null;
  }, 880);
}

function checkScoreLevelUp(delayMs = 620) {
  if (state.phase !== "playing" || state.pendingLevelUp || state.pausedModal === "levelup") return;
  const cfg = getLevelConfig(state.level);
  if (cfg.targetScore !== null && state.levelScore >= cfg.targetScore) {
    const nextLevel = Math.min(LEVEL_THRESHOLDS.length, state.level + 1);
    if (nextLevel <= state.level) return;
    state.pendingLevelUp = true;
    window.setTimeout(() => {
      state.pendingLevelUp = false;
      if (state.phase === "playing" && state.level === cfg.level) {
        triggerLevelUp(nextLevel);
      }
    }, delayMs);
  }
}

function drawRoundedRectTo(targetCtx, x, y, w, h, r) {
  targetCtx.beginPath();
  targetCtx.moveTo(x + r, y);
  targetCtx.arcTo(x + w, y, x + w, y + h, r);
  targetCtx.arcTo(x + w, y + h, x, y + h, r);
  targetCtx.arcTo(x, y + h, x, y, r);
  targetCtx.arcTo(x, y, x + w, y, r);
  targetCtx.closePath();
}

/* ============================================================================
   THREE.JS 2.5D İZOMETRİK SAHNE, IŞIKLANDIRMA & DOKU MOTORU
   ============================================================================ */
let renderer = null;
let scene = null;
let camera = null;
let raycaster = null;
const floorGroups = { 0: null, 1: null };
const floorLights = { 0: null, 1: null };
const trfPartySpots = [];
const escalatorStepsMeshes = { 0: [], 1: [] };
const itemMeshes = {}; // itemId -> { group, highlightRing, messyBadge, cardMesh, photoPlane }
const cabinMeshes = {}; // cabinId -> { curtainMesh, indicatorMat }
const deskProgressSprites = {}; // deskId -> THREE.Sprite (NPC kasiyer otomatik işlem göstergesi)
const espressoMeshes = { 0: null, 1: null };
const staffMeshes = {}; // staffId -> { group, leftLeg, rightLeg, leftArm, rightArm, labelSprite }
const customerMeshes = {}; // uid -> { group, leftLeg, rightLeg, leftArm, rightArm, bubbleSprite, bagMesh, crownMesh }
const playerMeshRefs = { group: null, bodyGroup: null, leftLeg: null, rightLeg: null, leftArm: null, rightArm: null, ringMesh: null, labelSprite: null, bagMesh: null };
const floatingSprites = []; // { sprite, floor, vy, life, maxLife }
const photoTextures = {}; // assetKey -> THREE.Texture
const photoCallbacks = {}; // assetKey -> [fn]
const clickableObjects = []; // { mesh, floor, type, ref }
const floorCollisionBoxes = { 0: [], 1: [] }; // { minX, maxX, minZ, maxZ }
const floorCorridorGraphs = { 0: null, 1: null }; // Açık koridor düğümleri + engelsiz kenarlar

// Tüm askı, parfüm standı, ayakkabı vitrini, aksesuar duvarı, kabin ve kasaların etrafındaki açık koridor düğümleri
const CORRIDOR_WAYPOINT_COORDS = [
  // Merkez atriyum dikey aksı
  { x: 0, z: -6.5 },
  { x: 0, z: -2.6 },
  { x: 0, z: 1.35 },
  { x: 0, z: 4.95 },
  { x: 0, z: 7.4 },
  { x: 0, z: 10.6 },
  // Sol iç koridor (Erkek / Kadın Basic)
  { x: -2.4, z: -6.5 },
  { x: -2.4, z: -2.6 },
  { x: -2.4, z: 1.35 },
  { x: -2.4, z: 4.95 },
  // Sol kanat açık koridor kavşakları
  { x: -6.3, z: -6.5 },
  { x: -9.7, z: -6.5 },
  { x: -13.5, z: -6.5 },
  { x: -13.6, z: -8.6 },
  { x: -13.6, z: -5.8 },
  { x: -6.3, z: -2.6 },
  { x: -9.7, z: -2.6 },
  { x: -13.5, z: -2.6 },
  { x: -6.3, z: 1.35 },
  { x: -9.7, z: 1.35 },
  { x: -13.5, z: 1.35 },
  { x: -6.3, z: 4.95 },
  { x: -9.7, z: 4.95 },
  { x: -10.5, z: 6.9 },
  // Sağ iç koridor (Çocuk / Kadın TRF)
  { x: 2.4, z: -6.5 },
  { x: 2.4, z: -2.6 },
  { x: 2.4, z: 1.35 },
  { x: 2.4, z: 4.95 },
  // Sağ kanat açık koridor kavşakları
  { x: 6.3, z: -6.5 },
  { x: 9.7, z: -6.5 },
  { x: 13.5, z: -6.5 },
  { x: 13.6, z: -8.6 },
  { x: 13.6, z: -5.8 },
  { x: 6.3, z: -2.6 },
  { x: 9.7, z: -2.6 },
  { x: 13.5, z: -2.6 },
  { x: 6.3, z: 1.35 },
  { x: 9.7, z: 1.35 },
  { x: 13.5, z: 1.35 },
  { x: 6.3, z: 4.95 },
  { x: 9.7, z: 4.95 },
  { x: 10.5, z: 6.9 }
];

const textureLoader = typeof THREE !== "undefined" ? new THREE.TextureLoader() : null;

function createMarbleTexture(baseHex = "#c8beb0", veinHex = "#9f9280", tileLines = true, repX = 6, repY = 5) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = baseHex;
  g.fillRect(0, 0, 512, 512);

  // Doğal taş / traverten / füme mermer damarları
  g.strokeStyle = veinHex;
  for (let i = 0; i < 22; i++) {
    g.globalAlpha = 0.24 + (i % 3) * 0.08;
    g.lineWidth = 1.2 + (i % 3) * 1.3;
    g.beginPath();
    let x = (i * 67) % 512;
    let y = 0;
    g.moveTo(x, y);
    for (let step = 0; step < 6; step++) {
      x += Math.sin(i + step * 1.4) * 46;
      y += 90;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;

  if (tileLines) {
    g.strokeStyle = baseHex === "#3a3634" ? "rgba(197, 168, 128, 0.22)" : "rgba(31, 31, 31, 0.18)";
    g.lineWidth = 2.2;
    for (let p = 0; p <= 512; p += 128) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(512, p); g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function createBrochureFallbackTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const g = c.getContext("2d");
  g.fillStyle = "#1f1d1b";
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#c5a880";
  g.lineWidth = 8;
  g.strokeRect(10, 10, 492, 364);

  g.fillStyle = "#f4efe6";
  g.font = '700 32px "Bodoni Moda", Georgia, serif';
  g.textAlign = "center";
  g.fillText("ZARA • 11767 CX", 256, 58);
  g.fillStyle = "#d9b87a";
  g.font = "600 14px Montserrat, sans-serif";
  g.fillText("MÜŞTERİ İLİŞKİLERİ REHBERİ [SPACE]", 256, 86);

  const rules = [
    "01  Selam veriyor ve gülümsüyoruz.",
    "02  Sorulara samimi yanıt veriyoruz.",
    "03  Beklettiğimiz için özür diliyoruz.",
    "04  Ve sadece TEŞEKKÜR ediyoruz."
  ];
  rules.forEach((line, idx) => {
    const ry = 120 + idx * 58;
    g.fillStyle = "#f7f3eb";
    drawRoundedRectTo(g, 38, ry, 436, 44, 6);
    g.fill();
    g.fillStyle = "#c5a880";
    g.fillRect(38, ry, 8, 44);
    g.fillStyle = "#181818";
    g.font = "700 17px Montserrat, sans-serif";
    g.textAlign = "left";
    g.fillText(line, 60, ry + 28);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

// Hata ve CORS (file:// tainted canvas) korumalı görsel yükleyici:
// Yalnızca WebGL için güvenli (untainted) dokuları uygular; aksi halde net CanvasTexture yedek çizimi aktif kalır!
function loadCroppedPhotoTexture(assetKey, src, onReady) {
  if (photoTextures[assetKey]) {
    if (onReady) onReady(photoTextures[assetKey]);
    return;
  }
  if (!photoCallbacks[assetKey]) {
    photoCallbacks[assetKey] = [];
    const notifyAll = (tex) => {
      photoTextures[assetKey] = tex;
      const list = photoCallbacks[assetKey] || [];
      photoCallbacks[assetKey] = [];
      list.forEach((cb) => cb(tex));
    };

    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        let sy = 0;
        let sh = h;
        if (h > w * 1.45) {
          sy = Math.floor(h * 0.17);
          sh = Math.floor(h * 0.64);
        }
        const c = document.createElement("canvas");
        c.width = 512;
        c.height = 384;
        const g = c.getContext("2d");
        g.fillStyle = "#eae2d6";
        g.fillRect(0, 0, c.width, c.height);
        const scale = Math.max(c.width / w, c.height / sh);
        const dw = w * scale;
        const dh = sh * scale;
        g.drawImage(img, 0, sy, w, sh, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
        // KRİTİK KONTROL: file:// CORS nedeniyle canvas tainted olduysa WebGL'e BOZUK/SİYAH doku gönderme!
        g.getImageData(0, 0, 1, 1);
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        notifyAll(tex);
      } catch (secErr) {
        // file:// güvenlik kısıtlamasında yüksek kontrastlı CanvasTexture yedek çizimi görünmeye devam eder!
        photoCallbacks[assetKey] = [];
      }
    };
    img.onerror = () => {
      photoCallbacks[assetKey] = [];
    };
    img.src = src;
  }
  if (onReady) photoCallbacks[assetKey].push(onReady);
}

// Çocuk Bölümü & Ürün Kartları için Zara Kataloğu Tadında Benzersiz Vektör İllüstrasyonlar
function drawCatalogGarmentVector(g, item, cx, cy, s = 1) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  const col = item.color || "#c5a880";
  const acc = item.accent || "#8a6d46";

  switch (item.iconType) {
    case "raincoat":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath(); g.arc(0, -34, 18, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#223650"; g.beginPath(); g.arc(0, -34, 11, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(-26, -30); g.lineTo(-48, 2); g.lineTo(-36, 15); g.lineTo(-27, 4);
      g.lineTo(-34, 48); g.lineTo(34, 48); g.lineTo(27, 4); g.lineTo(36, 15);
      g.lineTo(48, 2); g.lineTo(26, -30); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#1f2e42";
      [-14, 2, 18, 34].forEach((y) => { g.beginPath(); g.arc(0, y, 3.2, 0, Math.PI * 2); g.fill(); });
      break;

    case "salopet":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.fillRect(-22, -38, 9, 26); g.strokeRect(-22, -38, 9, 26);
      g.fillRect(13, -38, 9, 26); g.strokeRect(13, -38, 9, 26);
      g.beginPath();
      g.moveTo(-24, -14); g.lineTo(24, -14); g.lineTo(29, 50); g.lineTo(6, 50);
      g.lineTo(0, 16); g.lineTo(-6, 50); g.lineTo(-29, 50); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#e0b868";
      g.beginPath(); g.arc(-17, -12, 4, 0, Math.PI * 2); g.arc(17, -12, 4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#e6f2fc"; g.lineWidth = 2; g.strokeRect(-12, -5, 24, 15);
      break;

    case "tulleDress":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(-18, -36); g.lineTo(18, -36); g.lineTo(15, -6); g.lineTo(-15, -6); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "rgba(244, 200, 210, 0.94)";
      g.beginPath(); g.moveTo(-17, -6); g.lineTo(17, -6); g.lineTo(48, 48);
      g.quadraticCurveTo(24, 58, 0, 48); g.quadraticCurveTo(-24, 58, -48, 48); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#c97488"; g.fillRect(-17, -10, 34, 8);
      break;

    case "plaidShirt":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-26, -34); g.lineTo(-48, -4); g.lineTo(-36, 12); g.lineTo(-27, 2);
      g.lineTo(-27, 46); g.lineTo(27, 46); g.lineTo(27, 2); g.lineTo(36, 12);
      g.lineTo(48, -4); g.lineTo(26, -34); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = "rgba(28, 44, 66, 0.8)"; g.lineWidth = 5;
      [-14, 6, 26].forEach((y) => { g.beginPath(); g.moveTo(-26, y); g.lineTo(26, y); g.stroke(); });
      [-12, 12].forEach((x) => { g.beginPath(); g.moveTo(x, -32); g.lineTo(x, 44); g.stroke(); });
      break;

    case "kidsSneaker":
    case "sneaker":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-36, 14); g.lineTo(-28, -18); g.lineTo(-4, -14); g.lineTo(18, 2);
      g.lineTo(38, 8); g.quadraticCurveTo(44, 24, 30, 28); g.lineTo(-36, 28); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#dfd4c2"; g.fillRect(-36, 21, 70, 7);
      g.fillStyle = acc; g.fillRect(-10, -6, 20, 6); g.fillRect(-2, 4, 20, 6);
      break;

    case "teddyBag":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath(); g.arc(-24, -30, 14, 0, Math.PI * 2); g.arc(24, -30, 14, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#e6c7a0"; g.beginPath(); g.arc(-24, -30, 7, 0, Math.PI * 2); g.arc(24, -30, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = col; drawRoundedRectTo(g, -34, -26, 68, 72, 24); g.fill(); g.stroke();
      g.fillStyle = "#ebd5b8"; g.beginPath(); g.ellipse(0, 12, 22, 16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#2b1d14"; g.beginPath(); g.arc(-12, -6, 4, 0, Math.PI * 2); g.arc(12, -6, 4, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(0, 7, 7, 5, 0, 0, Math.PI * 2); g.fill();
      break;

    case "perfumeSquare":
      g.fillStyle = "#181818"; drawRoundedRectTo(g, -14, -46, 28, 18, 3); g.fill();
      g.fillStyle = "#c9a562"; g.fillRect(-8, -28, 16, 8);
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 3;
      drawRoundedRectTo(g, -30, -20, 60, 66, 5); g.fill(); g.stroke();
      g.fillStyle = "#fbf9f4"; g.fillRect(-20, -2, 40, 28);
      g.fillStyle = "#181818"; g.fillRect(-12, 8, 24, 4); g.fillRect(-9, 16, 18, 3);
      break;

    case "perfumeRound":
      g.fillStyle = "#dfb970"; g.strokeStyle = "#8a672e"; g.lineWidth = 2.4;
      g.beginPath(); g.arc(0, -38, 13, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#221d17"; g.fillRect(-9, -25, 18, 8);
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 14, 34, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#fcfaf4"; g.beginPath(); g.ellipse(0, 16, 20, 14, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#7a5b28"; g.fillRect(-11, 14, 22, 4);
      break;

    case "claspBag":
    case "clutch":
      if (item.iconType === "claspBag") {
        g.strokeStyle = "#181818"; g.lineWidth = 5;
        g.beginPath(); g.arc(0, -20, 16, Math.PI, 0); g.stroke();
      }
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.6;
      drawRoundedRectTo(g, -40, -18, 80, 52, 8); g.fill(); g.stroke();
      g.fillStyle = acc; drawRoundedRectTo(g, -10, -2, 20, 14, 3); g.fill();
      break;

    case "stiletto":
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(-34, -18); g.quadraticCurveTo(-12, 12, 12, 18); g.lineTo(42, 22);
      g.quadraticCurveTo(46, 32, 28, 32); g.lineTo(6, 32); g.quadraticCurveTo(-18, 26, -26, 4);
      g.lineTo(-27, 34); g.lineTo(-34, 34); g.closePath(); g.fill();
      g.strokeStyle = acc; g.lineWidth = 2.8;
      g.beginPath(); g.moveTo(-26, 4); g.quadraticCurveTo(-8, 24, 28, 30); g.stroke();
      break;

    case "cap":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath(); g.arc(-6, 8, 30, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = acc;
      g.beginPath(); g.ellipse(18, 10, 26, 8, 0.1, 0, Math.PI * 2); g.fill();
      break;

    case "slipDress":
    case "gown":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-20, -38); g.lineTo(20, -38); g.lineTo(16, -6);
      g.lineTo(44, 52); g.quadraticCurveTo(0, 60, -44, 52); g.lineTo(-16, -6); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#d9b672"; g.fillRect(-17, -10, 34, 6);
      break;

    case "skirt":
    case "pencilSkirt":
    case "sequinSkirt":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      const skW = item.iconType === "pencilSkirt" ? 26 : 40;
      const skH = item.iconType === "sequinSkirt" ? 28 : 48;
      g.beginPath(); g.moveTo(-22, -32); g.lineTo(22, -32); g.lineTo(skW, skH); g.quadraticCurveTo(0, skH + 8, -skW, skH); g.closePath(); g.fill(); g.stroke();
      if (item.iconType === "sequinSkirt") {
        g.fillStyle = acc;
        for (let r = -18; r <= 18; r += 12) {
          for (let c = -20; c <= 20; c += 10) {
            g.beginPath(); g.arc(c, r, 2.3, 0, Math.PI * 2); g.fill();
          }
        }
      }
      break;

    case "pants":
    case "palazzo":
    case "cargoPants":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      const flare = item.iconType === "palazzo" ? 42 : 28;
      g.beginPath();
      g.moveTo(-24, -36); g.lineTo(24, -36); g.lineTo(flare, 52); g.lineTo(7, 52);
      g.lineTo(0, -2); g.lineTo(-7, 52); g.lineTo(-flare, 52); g.closePath(); g.fill(); g.stroke();
      if (item.iconType === "cargoPants") {
        g.fillStyle = acc;
        g.fillRect(-30, 4, 14, 18); g.fillRect(16, 4, 14, 18);
      }
      break;

    case "belt":
      g.strokeStyle = col; g.lineWidth = 14;
      g.beginPath(); g.ellipse(0, 4, 34, 18, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = acc; drawRoundedRectTo(g, -12, 12, 24, 18, 3); g.fill();
      g.fillStyle = "#181818"; g.fillRect(-6, 17, 12, 8);
      break;

    case "earrings":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      [-20, 20].forEach((ex) => {
        g.beginPath(); g.arc(ex, -24, 9, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(ex, 10, 12, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      });
      break;

    case "loafer":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-36, 10); g.lineTo(-28, -10); g.lineTo(-2, -6); g.quadraticCurveTo(28, -2, 40, 14);
      g.lineTo(36, 26); g.lineTo(-36, 26); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = acc; g.fillRect(-6, -2, 18, 6);
      break;

    case "boot":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-26, -36); g.lineTo(6, -36); g.lineTo(10, 8); g.lineTo(38, 16);
      g.quadraticCurveTo(42, 30, 28, 32); g.lineTo(-28, 32); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = acc; g.fillRect(-26, 24, 62, 6);
      break;

    case "beanieSet":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath(); g.arc(0, -14, 24, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = acc; g.beginPath(); g.arc(0, -40, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = col; drawRoundedRectTo(g, -26, -14, 52, 12, 4); g.fill(); g.stroke();
      drawRoundedRectTo(g, -30, 10, 60, 18, 6); g.fill(); g.stroke();
      drawRoundedRectTo(g, 8, 18, 16, 28, 4); g.fill(); g.stroke();
      break;

    case "tshirt":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-22, -32); g.lineTo(-44, -12); g.lineTo(-34, 4); g.lineTo(-24, -4);
      g.lineTo(-24, 42); g.lineTo(24, 42); g.lineTo(24, -4); g.lineTo(34, 4);
      g.lineTo(44, -12); g.lineTo(22, -32); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.arc(0, -32, 10, 0, Math.PI); g.stroke();
      break;

    case "bustier":
    case "cutoutBlouse":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-24, -22); g.quadraticCurveTo(-12, -32, 0, -20); g.quadraticCurveTo(12, -32, 24, -22);
      g.lineTo(22, 30); g.lineTo(-22, 30); g.closePath(); g.fill(); g.stroke();
      if (item.iconType === "cutoutBlouse") {
        g.fillStyle = "#332c30";
        g.beginPath(); g.ellipse(0, 2, 10, 7, 0, 0, Math.PI * 2); g.fill();
      }
      break;

    case "sweatshirt":
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-26, -34); g.lineTo(-48, -2); g.lineTo(-36, 12); g.lineTo(-26, 2);
      g.lineTo(-26, 44); g.lineTo(26, 44); g.lineTo(26, 2); g.lineTo(36, 12);
      g.lineTo(48, -2); g.lineTo(26, -34); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = acc;
      [-16, 0, 16, 30].forEach((sy) => g.fillRect(-25, sy, 50, 6));
      break;

    case "turtleneck":
    case "cardigan":
    case "bomber":
    case "furCoat":
    case "plushCoat":
    default:
      // Blazer, Trençkot, Gömlek, Kazak, Kaban, Bomber, Hırka
      g.fillStyle = col; g.strokeStyle = acc; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-26, -34); g.lineTo(-48, -2); g.lineTo(-36, 14); g.lineTo(-27, 2);
      g.lineTo(-30, 48); g.lineTo(30, 48); g.lineTo(27, 2); g.lineTo(36, 14);
      g.lineTo(48, -2); g.lineTo(26, -34); g.closePath(); g.fill(); g.stroke();
      if (item.iconType === "turtleneck") {
        g.fillStyle = col; drawRoundedRectTo(g, -12, -46, 24, 16, 4); g.fill(); g.stroke();
      } else if (item.iconType === "cardigan" || item.iconType === "blazer") {
        g.strokeStyle = acc; g.lineWidth = 3;
        g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 46); g.stroke();
      } else if (item.iconType === "furCoat" || item.iconType === "plushCoat") {
        g.fillStyle = acc; drawRoundedRectTo(g, -22, -38, 44, 14, 7); g.fill();
      } else {
        g.fillStyle = acc; g.fillRect(-24, 4, 48, 6);
      }
      break;
  }
  g.restore();
}

// 3D Reyon & Aksesuar Üstü Yüksek Kontrastlı, Büyük Tipografili Zara Ürün Kartı Dokusu
function createProductCardTexture(item, photoTex = null) {
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 490;
  const g = c.getContext("2d");

  const isTrf = item.section === "womenTrf";
  // Yüksek kontrastlı lüks kart zemini + mat siyah & şampanya altını çift çerçeve
  g.fillStyle = isTrf ? "#201c1e" : "#fbf8f1";
  g.fillRect(0, 0, 400, 490);
  g.strokeStyle = "#1a1918";
  g.lineWidth = 12;
  g.strokeRect(6, 6, 388, 478);
  g.strokeStyle = isTrf ? "#e2b2bc" : "#c8a86e";
  g.lineWidth = 5;
  g.strokeRect(16, 16, 368, 458);

  // Üst koyu Zara şerit başlığı
  g.fillStyle = "#161514";
  g.fillRect(20, 20, 360, 44);
  g.fillStyle = "#ecd092";
  g.font = "800 18px Montserrat, sans-serif";
  g.textAlign = "center";
  const secTag =
    item.section === "womenBasic" ? "ZARA WOMAN • BASIC" :
    item.section === "womenTrf" ? "ZARA TRF • PARTY" :
    item.section === "men" ? "ZARA MAN" : "ZARA KIDS";
  g.fillText(secTag, 200, 49);

  // Orta görsel alanı
  const boxX = 32, boxY = 74, boxW = 336, boxH = 250;
  g.fillStyle = isTrf ? "#332c30" : "#efe8dc";
  g.fillRect(boxX, boxY, boxW, boxH);

  let usedPhoto = false;
  if (photoTex && photoTex.image) {
    try {
      g.save();
      g.beginPath();
      g.rect(boxX, boxY, boxW, boxH);
      g.clip();
      g.drawImage(photoTex.image, boxX, boxY, boxW, boxH);
      g.restore();
      g.getImageData(0, 0, 1, 1); // Taint kontrolü
      usedPhoto = true;
      g.fillStyle = "rgba(251, 249, 244, 0.95)";
      g.strokeStyle = "#c5a880";
      g.lineWidth = 3;
      drawRoundedRectTo(g, boxX + boxW - 92, boxY + boxH - 92, 84, 84, 12);
      g.fill(); g.stroke();
      drawCatalogGarmentVector(g, item, boxX + boxW - 50, boxY + boxH - 50, 0.65);
    } catch (e) {
      usedPhoto = false;
    }
  }

  if (!usedPhoto) {
    g.fillStyle = isTrf ? "#332c30" : "#efe8dc";
    g.fillRect(boxX, boxY, boxW, boxH);
    g.fillStyle = isTrf ? "rgba(226, 178, 188, 0.16)" : "rgba(197, 168, 128, 0.2)";
    g.beginPath();
    g.arc(200, 198, 98, 0, Math.PI * 2);
    g.fill();
    drawCatalogGarmentVector(g, item, 200, 198, 1.95);
  }

  g.strokeStyle = isTrf ? "rgba(226, 178, 188, 0.45)" : "rgba(26, 25, 24, 0.26)";
  g.lineWidth = 2.5;
  g.strokeRect(boxX, boxY, boxW, boxH);

  // %70 Büyütülmüş, Kalın, Yüksek Kontrastlı Ürün Adı
  g.fillStyle = isTrf ? "#ffffff" : "#141312";
  g.font = "800 31px Montserrat, sans-serif";
  g.fillText(item.shortLabel, 200, 372, 350);

  // %70 Büyütülmüş, Net ₺ Fiyat Etiketi Bandı
  g.fillStyle = isTrf ? "#d8b470" : "#161514";
  drawRoundedRectTo(g, 56, 392, 288, 66, 10);
  g.fill();
  g.fillStyle = isTrf ? "#161514" : "#f7dfa8";
  g.font = "800 38px Montserrat, sans-serif";
  g.fillText(formatTRY(item.price), 200, 439);

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

// Parfüm Standları, Ayakkabı Masaları ve Açık Vitrinler İçin Uzaktan Net Okunan Büyük Etiket Sprite'ı
function createLargePricePlaqueSprite(item, subtitle = "") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 168;
  const g = c.getContext("2d");
  const isTrf = item.section === "womenTrf";

  // Koyu mat siyah zemin + kalın şampanya altını çerçeve (uzaktan maksimum okunabilirlik)
  g.fillStyle = isTrf ? "rgba(250, 246, 240, 0.97)" : "rgba(20, 19, 18, 0.95)";
  g.strokeStyle = isTrf ? "#1c191b" : "#dfb974";
  g.lineWidth = 8;
  drawRoundedRectTo(g, 10, 10, 492, 148, 22);
  g.fill();
  g.stroke();

  if (subtitle) {
    g.fillStyle = isTrf ? "#8a5a64" : "#d9ba80";
    g.font = "700 20px Montserrat, sans-serif";
    g.textAlign = "center";
    g.fillText(subtitle, 256, 42);
  }

  // Büyük kalın ürün ismi
  g.fillStyle = isTrf ? "#181617" : "#ffffff";
  g.font = "800 36px Montserrat, sans-serif";
  g.textAlign = "center";
  g.fillText(item.shortLabel, 256, subtitle ? 86 : 74, 460);

  // Büyük kalın ₺ fiyat bandı
  g.fillStyle = isTrf ? "#181617" : "#d8b46e";
  drawRoundedRectTo(g, 118, subtitle ? 100 : 94, 276, 48, 12);
  g.fill();
  g.fillStyle = isTrf ? "#f5dca3" : "#161514";
  g.font = "800 34px Montserrat, sans-serif";
  g.fillText(formatTRY(item.price), 256, subtitle ? 136 : 130);

  const sp = makeSpriteFromCanvas(c, 3.25, 1.06);
  sp.renderOrder = 16;
  return sp;
}

// Gerçekçi 3D Parfüm Şişesi Üretici (Yarı Saydam Cam + Renkli Sıvı + Altın/Siyah Kapak)
function build3DPerfumeBottle(shape, glassHex, capHex, scale = 1) {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: glassHex,
    transparent: true,
    opacity: 0.76,
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1
  });
  const liquidMat = new THREE.MeshStandardMaterial({
    color: glassHex,
    roughness: 0.25,
    metalness: 0.1,
    emissive: glassHex,
    emissiveIntensity: 0.12
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: capHex,
    metalness: capHex === 0x161618 ? 0.25 : 0.72,
    roughness: capHex === 0x161618 ? 0.4 : 0.25
  });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xd8b778, metalness: 0.75, roughness: 0.22 });

  if (shape === "round") {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.27, 16), glassMat);
    body.position.y = 0.135;
    body.castShadow = true;
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.19, 14), liquidMat);
    inner.position.y = 0.11;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.05, 12), collarMat);
    collar.position.y = 0.295;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), capMat);
    cap.position.y = 0.365;
    cap.castShadow = true;
    g.add(body, inner, collar, cap);
  } else if (shape === "tall") {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.35, 14), glassMat);
    body.position.y = 0.175;
    body.castShadow = true;
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.26, 12), liquidMat);
    inner.position.y = 0.145;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.05, 10), collarMat);
    collar.position.y = 0.375;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.1, 12), capMat);
    cap.position.y = 0.44;
    cap.castShadow = true;
    g.add(body, inner, collar, cap);
  } else {
    // Kare Zara Atelier apothecary şişe
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.29, 0.14), glassMat);
    body.position.y = 0.145;
    body.castShadow = true;
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.21, 0.1), liquidMat);
    inner.position.y = 0.12;
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.13, 0.11),
      new THREE.MeshBasicMaterial({ color: 0xfbf9f4 })
    );
    label.position.set(0, 0.145, 0.073);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.045, 10), collarMat);
    collar.position.y = 0.312;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.09, 0.095), capMat);
    cap.position.y = 0.375;
    cap.castShadow = true;
    g.add(body, inner, label, collar, cap);
  }
  g.scale.setScalar(scale);
  return g;
}

// Belirgin, Uzaktan Net Seçilen 3D Ayakkabı Çifti Üretici (Stiletto & Sneaker/Loafer)
function build3DShoePair(type, mainColorHex, accentHex) {
  const pair = new THREE.Group();
  const upperMat = new THREE.MeshStandardMaterial({ color: mainColorHex, roughness: type === "stiletto" ? 0.28 : 0.52, metalness: type === "stiletto" ? 0.2 : 0.05 });
  const soleMat = new THREE.MeshStandardMaterial({ color: type === "stiletto" ? 0x161414 : 0xf4efe6, roughness: 0.65 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.45, roughness: 0.35 });

  [-0.14, 0.14].forEach((offsetX, idx) => {
    const shoe = new THREE.Group();
    shoe.position.set(offsetX, 0, idx === 0 ? -0.04 : 0.05);
    shoe.rotation.y = idx === 0 ? 0.18 : -0.14;

    if (type === "stiletto") {
      // İnce yüksek stiletto topuk + kavisli taban + sivri burun + şampanya bilek kayışı
      const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.24, 8), upperMat);
      heel.position.set(0, 0.12, -0.14);
      heel.castShadow = true;
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.34), soleMat);
      arch.position.set(0, 0.11, 0.01);
      arch.rotation.x = 0.48;
      arch.castShadow = true;
      const toeBox = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.08, 0.18), upperMat);
      toeBox.position.set(0, 0.055, 0.14);
      toeBox.castShadow = true;
      const heelCup = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.08), upperMat);
      heelCup.position.set(0, 0.28, -0.14);
      heelCup.castShadow = true;
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12), accentMat);
      strap.rotation.x = Math.PI / 2;
      strap.position.set(0, 0.34, -0.11);
      shoe.add(heel, arch, toeBox, heelCup, strap);
    } else {
      // Kalın beyaz kauçuk tabanlı + bağcıklı/cırtlı 3D Sneaker
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.36), soleMat);
      sole.position.set(0, 0.032, 0);
      sole.castShadow = true;
      const vamp = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.11, 0.24), upperMat);
      vamp.position.set(0, 0.11, 0.04);
      vamp.castShadow = true;
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.16, 0.12), upperMat);
      collar.position.set(0, 0.135, -0.11);
      collar.castShadow = true;
      const heelTab = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.08, 0.04), accentMat);
      heelTab.position.set(0, 0.17, -0.165);
      // İki belirgin beyaz/şampanya bağcık veya cırt bandı
      const lace1 = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.025, 0.045), accentMat);
      lace1.position.set(0, 0.17, 0.01);
      const lace2 = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.025, 0.045), accentMat);
      lace2.position.set(0, 0.165, 0.08);
      shoe.add(sole, vamp, collar, heelTab, lace1, lace2);
    }
    pair.add(shoe);
  });
  return pair;
}

function createWallSignTexture(title, subtitle, darkTheme = false) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 140;
  const g = c.getContext("2d");
  g.fillStyle = darkTheme ? "#171618" : "#fbf9f4";
  g.fillRect(0, 0, 512, 140);
  g.strokeStyle = "#c5a880";
  g.lineWidth = 6;
  g.strokeRect(6, 6, 500, 128);
  g.fillStyle = darkTheme ? "#f7f5f0" : "#181818";
  g.font = '700 48px "Bodoni Moda", Georgia, serif';
  g.textAlign = "center";
  g.fillText(title, 256, 76);
  g.fillStyle = darkTheme ? "#dfc28a" : "#8b7048";
  g.font = "600 18px Montserrat, sans-serif";
  g.fillText(subtitle, 256, 112);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function drawStaffTagCanvas(text, isPlayer = false) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 68;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 320, 68);
  g.fillStyle = isPlayer ? "rgba(18, 18, 20, 0.95)" : "rgba(24, 24, 28, 0.92)";
  g.strokeStyle = isPlayer ? "#e5c37e" : "#c5a880";
  g.lineWidth = isPlayer ? 4 : 3;
  drawRoundedRectTo(g, 14, 10, 292, 48, 12);
  g.fill();
  g.stroke();
  g.fillStyle = "#ffffff";
  g.font = "700 22px Montserrat, sans-serif";
  g.textAlign = "center";
  g.fillText(text, 160, 42);
  return c;
}

function drawPatienceBarOnCanvas(g, x, y, w, h, ratio) {
  const clamped = Math.max(0, Math.min(1, ratio));
  g.fillStyle = "rgba(28, 25, 22, 0.24)";
  drawRoundedRectTo(g, x, y, w, h, h / 2);
  g.fill();

  const fillW = Math.max(0, w * clamped);
  if (fillW > 1) {
    // Şampanya altını -> Sıcak amber -> Zara bordo
    g.fillStyle = clamped >= 0.55 ? "#c9a66b" : clamped >= 0.26 ? "#d48c3b" : "#96263a";
    drawRoundedRectTo(g, x, y, fillW, h, h / 2);
    g.fill();
  }
}

function drawCustomerBubbleCanvas(mode, text = "!", isVip = false, patienceRatio = null, checklist = null) {
  const c = document.createElement("canvas");
  c.width = 340;
  c.height = mode === "orderChecklist" && Array.isArray(checklist) && checklist.length >= 2 ? 132 : 104;
  const g = c.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  if (mode === "none") return c;

  // Aktif sipariş / 2'li veya 3'lü kombin kontrol listesi (müşteriyle iş bitene kadar sabit kalır!)
  if (mode === "orderChecklist" && Array.isArray(checklist) && checklist.length > 0) {
    const hasBar = typeof patienceRatio === "number";
    const h = c.height - 12;
    g.fillStyle = isVip ? "rgba(255, 250, 238, 0.98)" : "rgba(255, 254, 250, 0.98)";
    g.strokeStyle = isVip ? "#d8b05e" : "#c5a880";
    g.lineWidth = 4;
    drawRoundedRectTo(g, 10, 6, 320, h, 16);
    g.fill(); g.stroke();

    const rowH = checklist.length === 3 ? 28 : checklist.length === 2 ? 38 : 44;
    const startY = checklist.length === 3 ? 31 : checklist.length === 2 ? 41 : hasBar ? 48 : 56;
    g.textAlign = "left";
    checklist.forEach((row, idx) => {
      const y = startY + idx * rowH;
      g.fillStyle = row.done ? "#267347" : isVip ? "#8c5f14" : "#221f1c";
      g.font = `700 ${checklist.length === 3 ? 16 : 19}px Montserrat, sans-serif`;
      const mark = row.done ? "✓" : "○";
      const vipMark = idx === 0 && isVip ? "👑 " : "";
      g.fillText(`${mark} ${vipMark}${row.label}`, 26, y, 290);
    });
    if (hasBar) {
      drawPatienceBarOnCanvas(g, 28, c.height - 21, 284, 7, patienceRatio);
    }
    return c;
  }

  // Dolaşan VIP müşteri için zarif altın mikro etiket
  if (mode === "vipTag") {
    g.fillStyle = "rgba(26, 22, 18, 0.9)";
    g.strokeStyle = "#dfc07c";
    g.lineWidth = 3;
    drawRoundedRectTo(g, 102, 34, 136, 38, 19);
    g.fill(); g.stroke();
    g.fillStyle = "#f5dfac";
    g.font = "700 18px Montserrat, sans-serif";
    g.textAlign = "center";
    g.fillText("👑 VIP", 170, 59);
    return c;
  }

  if (mode === "waiting") {
    // Koyu antrasit zemin üzerinde şampanya altını (#C5A880) çerçeveli yuvarlak lüks ! rozeti
    const cx = 170;
    const cy = 44;
    const rad = isVip ? 35 : 32;

    // Yumuşak altın hale gölgesi
    g.save();
    g.fillStyle = isVip ? "rgba(216, 176, 94, 0.28)" : "rgba(197, 168, 128, 0.22)";
    g.beginPath(); g.arc(cx, cy, rad + 6, 0, Math.PI * 2); g.fill();

    // Koyu mat antrasit yuvarlak rozet + şampanya altını çift çerçeve
    g.fillStyle = isVip ? "#261e12" : "#181614";
    g.strokeStyle = isVip ? "#ebd08a" : "#c5a880";
    g.lineWidth = 5;
    g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill(); g.stroke();

    // İç ince krem/altın halka
    g.strokeStyle = "rgba(251, 248, 241, 0.28)";
    g.lineWidth = 1.6;
    g.beginPath(); g.arc(cx, cy, rad - 5, 0, Math.PI * 2); g.stroke();

    // Net krem/beyaz ünlem işareti (VIP ise altın taç dokunuşuyla)
    g.fillStyle = isVip ? "#f6dfa4" : "#fbf8f1";
    g.font = '700 42px "Bodoni Moda", Georgia, serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("!", cx, cy + 2);
    if (isVip) {
      g.font = "700 16px Montserrat, sans-serif";
      g.fillText("👑", cx + 26, cy - 22);
    }
    g.restore();

    if (typeof patienceRatio === "number") {
      drawPatienceBarOnCanvas(g, 118, 86, 104, 8, patienceRatio);
    }
    return c;
  }

  // Beyaz zeminli sade durum/istek balonu (asla koyu personel etiketi değil!)
  g.fillStyle = isVip ? "rgba(255, 250, 238, 0.98)" : "rgba(255, 254, 250, 0.97)";
  g.strokeStyle = mode === "return" ? "#c98591" : isVip ? "#d8b05e" : "#d4be96";
  g.lineWidth = 3.5;
  drawRoundedRectTo(g, 18, 10, 304, 56, 18);
  g.fill(); g.stroke();
  g.fillStyle = mode === "return" ? "#7a2335" : isVip ? "#7c5614" : "#24201c";
  g.font = "700 19px Montserrat, sans-serif";
  g.textAlign = "center";
  const labelOut = isVip && !text.includes("👑") ? `👑 ${text}` : text;
  g.fillText(labelOut, 170, 45);

  // Bekleyen müşteriler için balonun altında çok ince sabır çubuğu
  if (typeof patienceRatio === "number") {
    drawPatienceBarOnCanvas(g, 58, 76, 224, 8, patienceRatio);
  }
  return c;
}

function drawDeskProgressCanvas(progress, isReturns = false) {
  const c = document.createElement("canvas");
  c.width = 300;
  c.height = 92;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 300, 92);

  const clamped = Math.max(0, Math.min(1, progress));
  g.fillStyle = "rgba(22, 20, 19, 0.9)";
  g.strokeStyle = isReturns ? "#d98c9b" : "#d8b878";
  g.lineWidth = 3.5;
  drawRoundedRectTo(g, 10, 10, 280, 72, 18);
  g.fill(); g.stroke();

  // Sol tarafta dönen / dolan zarif şampanya altını ilerleme halkası
  const cx = 44;
  const cy = 46;
  g.strokeStyle = "rgba(247, 245, 240, 0.18)";
  g.lineWidth = 5;
  g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.stroke();

  g.strokeStyle = isReturns ? "#e39aa8" : "#e2c17f";
  g.lineWidth = 5;
  g.lineCap = "round";
  g.beginPath();
  g.arc(cx, cy, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamped);
  g.stroke();

  // Metin ve ince alt bar
  g.fillStyle = "#faf6ee";
  g.font = "700 16px Montserrat, sans-serif";
  g.textAlign = "left";
  g.fillText(isReturns ? "TRF İŞLEMİ..." : "İŞLEM YAPILIYOR...", 74, 41);

  g.fillStyle = "rgba(247, 245, 240, 0.2)";
  drawRoundedRectTo(g, 74, 52, 194, 8, 4);
  g.fill();
  g.fillStyle = isReturns ? "#e39aa8" : "#d9b672";
  drawRoundedRectTo(g, 74, 52, Math.max(4, 194 * clamped), 8, 4);
  g.fill();

  return c;
}

function makeSpriteFromCanvas(c, worldW = 2.2, worldH = 0.5) {
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(worldW, worldH, 1);
  sp.renderOrder = 20;
  return sp;
}

function updateSpriteCanvas(sprite, c) {
  if (!sprite || !sprite.material) return;
  if (sprite.material.map) sprite.material.map.dispose();
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  sprite.material.map = tex;
  sprite.material.needsUpdate = true;
}

function spawnFloating3DText(x, y, z, text, style = "gold", floor = state.currentFloor) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 72;
  const g = c.getContext("2d");
  if (style === "penalty") {
    g.fillStyle = "rgba(118, 22, 38, 0.94)";
    g.strokeStyle = "#e08b98";
  } else if (style === "green") {
    g.fillStyle = "rgba(26, 86, 52, 0.95)";
    g.strokeStyle = "#d9b775";
  } else {
    g.fillStyle = "rgba(22, 21, 20, 0.94)";
    g.strokeStyle = "#d9b775";
  }
  g.lineWidth = 3.5;
  drawRoundedRectTo(g, 14, 10, 292, 52, 24);
  g.fill(); g.stroke();
  g.fillStyle = style === "penalty" ? "#fff4f6" : style === "green" ? "#ecfff1" : "#f5dc9f";
  g.font = "700 24px Montserrat, sans-serif";
  g.textAlign = "center";
  g.fillText(text, 160, 44, 270);

  const sp = makeSpriteFromCanvas(c, 2.75, 0.65);
  sp.position.set(x, y, z);
  const targetFloor = typeof floor === "number" && floorGroups[floor] ? floor : state.currentFloor;
  floorGroups[targetFloor].add(sp);
  floatingSprites.push({ sprite: sp, floor: targetFloor, vy: 1.15, life: 2.2, maxLife: 2.2 });
}

function spawnPointsPopup(x, z, points, prefix = "", floor = state.currentFloor, style = "green") {
  const label = prefix ? `${prefix} +${points} P` : `+${points} P`;
  spawnFloating3DText(x, 3.2, z, label, style, floor);
}

function spawnPenaltyPopup(x, z, points = Math.abs(SCORE_WRONG_ITEM), floor = state.currentFloor) {
  spawnFloating3DText(x, 3.1, z, `-${Math.abs(points)} P`, "penalty", floor);
}

/* ============================================================================
   3D KARAKTER MODELLEME (ÇALIŞANLAR: TAM SİYAH + YAKA KARTI | MÜŞTERİLER: SİVİL + ÇANTA)
   ============================================================================ */
function build3DCharacter(opts) {
  const {
    isEmployee,
    isPlayer,
    gender,
    hairColor,
    skinColor,
    coatColor,
    pantsColor,
    innerColor,
    uniformStyle,
    hasBag,
    bagColor,
    isVip,
    labelText
  } = opts;
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const resolvedTopColor = coatColor !== undefined ? coatColor : isEmployee ? 0x151518 : 0x8a7d72;
  const resolvedPantsColor = pantsColor !== undefined ? pantsColor : isEmployee ? 0x131316 : 0x3b3835;

  const matShoe = new THREE.MeshStandardMaterial({ color: isEmployee ? 0x111113 : 0x5c4230, roughness: 0.55 });
  const matPants = new THREE.MeshStandardMaterial({ color: resolvedPantsColor, roughness: 0.72 });
  const matTop = new THREE.MeshStandardMaterial({ color: resolvedTopColor, roughness: 0.62 });
  const matSkin = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.58 });
  const matHair = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.7 });

  // Bacaklar
  const legGeo = new THREE.BoxGeometry(0.24, 0.72, 0.24);
  const leftLeg = new THREE.Mesh(legGeo, matPants);
  leftLeg.position.set(-0.16, 0.42, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, matPants);
  rightLeg.position.set(0.16, 0.42, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(leftLeg, rightLeg);

  const shoeGeo = new THREE.BoxGeometry(0.26, 0.14, 0.34);
  const ls = new THREE.Mesh(shoeGeo, matShoe); ls.position.set(0, -0.36, 0.04); leftLeg.add(ls);
  const rs = new THREE.Mesh(shoeGeo, matShoe); rs.position.set(0, -0.36, 0.04); rightLeg.add(rs);

  // Gövde
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 0.38), matTop);
  torso.position.set(0, 1.16, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Oyuncu üniforma kesim detayı (gömlek yaka, kruvaze altın düğmeler veya boğazlı yaka)
  if (isPlayer && uniformStyle) {
    const innerMat = new THREE.MeshStandardMaterial({ color: innerColor !== undefined ? innerColor : 0xf5f1e8, roughness: 0.6 });
    if (uniformStyle === "blazer") {
      const shirtStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.03), innerMat);
      shirtStrip.position.set(0, 1.32, 0.195);
      bodyGroup.add(shirtStrip);
    } else if (uniformStyle === "doubleBreasted") {
      const innerV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.03), innerMat);
      innerV.position.set(0, 1.36, 0.195);
      bodyGroup.add(innerV);
      const btnMat = new THREE.MeshStandardMaterial({ color: 0xd8b46c, metalness: 0.6, roughness: 0.25 });
      [-0.09, 0.09].forEach((bx) => {
        [1.16, 1.0].forEach((by) => {
          const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 10), btnMat);
          btn.rotation.x = Math.PI / 2;
          btn.position.set(bx, by, 0.198);
          bodyGroup.add(btn);
        });
      });
    } else if (uniformStyle === "turtleneck") {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.16, 14), matTop);
      collar.position.set(0, 1.58, 0);
      bodyGroup.add(collar);
    }
  }

  // Çalışanlarda şampanya altını çerçeveli beyaz ZARA yaka kartı
  if (isEmployee) {
    const badgeFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.13, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xd8b778, metalness: 0.5, roughness: 0.3 })
    );
    badgeFrame.position.set(0.16, 1.28, 0.2);
    const badgeFace = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.09, 0.035),
      new THREE.MeshStandardMaterial({ color: 0xfbf9f4, roughness: 0.4 })
    );
    badgeFace.position.set(0.16, 1.28, 0.205);
    bodyGroup.add(badgeFrame, badgeFace);
  }

  // Kollar
  const armGeo = new THREE.BoxGeometry(0.18, 0.68, 0.2);
  const leftArm = new THREE.Mesh(armGeo, matTop);
  leftArm.position.set(-0.44, 1.14, 0);
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, matTop);
  rightArm.position.set(0.44, 1.14, 0);
  rightArm.castShadow = true;
  bodyGroup.add(leftArm, rightArm);

  // Kafa & Saç
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 16), matSkin);
  head.position.set(0, 1.84, 0);
  head.castShadow = true;
  bodyGroup.add(head);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.305, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    matHair
  );
  hairCap.position.set(0, 1.88, -0.02);
  hairCap.castShadow = true;
  bodyGroup.add(hairCap);

  if (gender === "female") {
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.2), matHair);
    backHair.position.set(0, 1.66, -0.18);
    backHair.castShadow = true;
    bodyGroup.add(backHair);
  }

  // Müşteri el çantası / alışveriş çantası veya çalışan Zara poşeti
  const bagMesh = new THREE.Group();
  const bagBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.36, 0.16),
    new THREE.MeshStandardMaterial({ color: isEmployee ? 0xfbf9f3 : (bagColor || 0xb58456), roughness: 0.6 })
  );
  const bagHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.018, 8, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xc9a45c, metalness: 0.5, roughness: 0.35 })
  );
  bagHandle.position.set(0, 0.18, 0);
  bagMesh.add(bagBody, bagHandle);
  bagMesh.position.set(0.48, 0.72, 0.12);
  bagMesh.visible = Boolean(!isEmployee && hasBag);
  bodyGroup.add(bagMesh);

  // VIP Müşteri Altın Tacı (3D)
  let crownMesh = null;
  if (isVip) {
    crownMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.16, 6),
      new THREE.MeshStandardMaterial({ color: 0xe6be68, metalness: 0.7, roughness: 0.25, emissive: 0x3d2a08 })
    );
    crownMesh.position.set(0, 2.24, 0);
    bodyGroup.add(crownMesh);
  }

  // Yumuşak zemin temas gölgesi (karakterlerin zemine net oturması için)
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.56, 24),
    new THREE.MeshBasicMaterial({ color: 0x141210, transparent: true, opacity: 0.32, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  root.add(contactShadow);

  // Oyuncu ve kilitli aktif müşteri için zemin altında ince şampanya altını seçim halkası
  let ringMesh = null;
  if (isPlayer || !isEmployee) {
    const ringGeo = new THREE.RingGeometry(0.62, 0.82, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isPlayer ? 0xe3c27d : 0xebd08a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    });
    ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.04;
    ringMesh.visible = Boolean(isPlayer); // Müşteride yalnızca aktif/kilitli seçiliyken görünür
    root.add(ringMesh);
  }

  // Baş üstü etiketi / müşteri balonu
  let labelSprite = null;
  let baseLabelY = isVip ? 2.86 : 2.66;
  if (isEmployee && labelText) {
    baseLabelY = 2.58;
    labelSprite = makeSpriteFromCanvas(drawStaffTagCanvas(labelText, isPlayer), 2.35, 0.5);
    labelSprite.position.set(0, baseLabelY, 0);
    root.add(labelSprite);
  } else if (!isEmployee) {
    labelSprite = makeSpriteFromCanvas(drawCustomerBubbleCanvas("none"), 2.45, 0.72);
    labelSprite.position.set(0, baseLabelY, 0);
    root.add(labelSprite);
  }

  return { group: root, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, ringMesh, labelSprite, baseLabelY, bagMesh, crownMesh };
}

/* ============================================================================
   3D MAĞAZA MİMARİSİ KURULUMU (2 KAT, KEMERLİ NİŞLER, YÜRÜYEN MERDİVEN,
   ASKILIKLAR, PARFÜM STANDLARI, AKSESUAR DUVARLARI, KABİNLER, KASALAR, BROŞÜR)
   ============================================================================ */
function registerObstacle(floor, x, z, w, d) {
  floorCollisionBoxes[floor].push({
    minX: x - w / 2 - 0.35,
    maxX: x + w / 2 + 0.35,
    minZ: z - d / 2 - 0.35,
    maxZ: z + d / 2 + 0.35
  });
}

function buildFloorEnvironment(floorId) {
  const group = new THREE.Group();
  floorGroups[floorId] = group;
  scene.add(group);

  const isUpper = floorId === 1;
  const leftSec = isUpper ? STORE_SECTIONS.womenBasic : STORE_SECTIONS.men;
  const rightSec = isUpper ? STORE_SECTIONS.womenTrf : STORE_SECTIONS.kids;

  // 1) Kontrastlı & Dokulu Ana Zemin (Aşırı beyazlık yok!)
  const baseFloorTex = createMarbleTexture(isUpper ? "#aea498" : "#c8beb0", isUpper ? "#877c6f" : "#9d907e", true, 7, 5);
  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(36.5, 25.5),
    new THREE.MeshStandardMaterial({ map: baseFloorTex, roughness: 0.62, metalness: 0.04 })
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Sol Kanat Zemin Dokusu (Alt Kat: Erkek Traverten | Üst Kat: Kadın Basic Kum/Taupe)
  const leftZoneTex = createMarbleTexture(leftSec.floorBase, leftSec.floorVein, true, 4, 5);
  const leftZoneFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(14.8, 21.6),
    new THREE.MeshStandardMaterial({ map: leftZoneTex, roughness: 0.65, metalness: 0.03 })
  );
  leftZoneFloor.rotation.x = -Math.PI / 2;
  leftZoneFloor.position.set(-10.1, 0.015, -0.2);
  leftZoneFloor.receiveShadow = true;
  group.add(leftZoneFloor);

  // Sağ Kanat Zemin Dokusu (Alt Kat: Çocuk Sıcak Kum | Üst Kat: Kadın TRF Füme/Koyu Mermer!)
  const rightZoneTex = createMarbleTexture(rightSec.floorBase, rightSec.floorVein, true, 4, 5);
  const rightZoneFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(14.8, 21.6),
    new THREE.MeshStandardMaterial({
      map: rightZoneTex,
      roughness: isUpper ? 0.38 : 0.66,
      metalness: isUpper ? 0.12 : 0.03
    })
  );
  rightZoneFloor.rotation.x = -Math.PI / 2;
  rightZoneFloor.position.set(10.1, 0.015, -0.2);
  rightZoneFloor.receiveShadow = true;
  group.add(rightZoneFloor);

  // Bölüm Sınır Çerçeveleri (Mat Siyah & Şampanya Altını)
  const borderMat = new THREE.MeshStandardMaterial({ color: 0xc5a880, metalness: 0.45, roughness: 0.35 });
  const darkBorderMat = new THREE.MeshStandardMaterial({ color: 0x1f1f1f, roughness: 0.55 });
  [-2.6, 2.6].forEach((bx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 22.0), borderMat);
    strip.position.set(bx, 0.02, -0.2);
    group.add(strip);
  });

  // Merkez Atriyum Taş Koridoru
  const runnerTex = createMarbleTexture("#9f9485", "#7a7062", false, 2, 6);
  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 22.8),
    new THREE.MeshStandardMaterial({ map: runnerTex, roughness: 0.55 })
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.012, 0.2);
  runner.receiveShadow = true;
  group.add(runner);

  // 2) Kontrastlı Mimari Duvarlar + Mat Siyah Süpürgelik/Korniş + Şampanya Altını Kemerli Nişler
  const wallMat = new THREE.MeshStandardMaterial({ color: isUpper ? 0x9b9286 : 0xa59b8e, roughness: 0.82 });
  const trfWallMat = new THREE.MeshStandardMaterial({ color: 0x2b2726, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc5a880, metalness: 0.48, roughness: 0.32 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1f1f1f, metalness: 0.35, roughness: 0.45 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0x9a6f42, roughness: 0.62 });

  // Arka duvar (Sol ve sağ bölünmüş — TRF tarafı koyu füme duvar!)
  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(18.5, 5.2, 0.5), wallMat);
  backWallLeft.position.set(-9.1, 2.6, -12.2);
  backWallLeft.receiveShadow = true;
  const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(18.5, 5.2, 0.5), isUpper ? trfWallMat : wallMat);
  backWallRight.position.set(9.1, 2.6, -12.2);
  backWallRight.receiveShadow = true;
  group.add(backWallLeft, backWallRight);

  // Mat siyah üst korniş & alt süpürgelik (sınırları keskinleştirir)
  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.26, 0.64), darkBorderMat);
  topCornice.position.set(0, 5.25, -12.2);
  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(36.5, 0.28, 0.58), darkBorderMat);
  backBaseboard.position.set(0, 0.14, -12.16);
  group.add(topCornice, backBaseboard);

  // Sol ve Sağ Yan Duvarlar + Koyu Kornişler
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 25.2), wallMat);
  leftWall.position.set(-18.0, 2.6, 0);
  leftWall.receiveShadow = true;
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 25.2), isUpper ? trfWallMat : wallMat);
  rightWall.position.set(18.0, 2.6, 0);
  rightWall.receiveShadow = true;
  const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 25.4), darkBorderMat);
  leftCap.position.set(-18.0, 5.24, 0);
  const rightCap = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 25.4), darkBorderMat);
  rightCap.position.set(18.0, 5.24, 0);
  group.add(leftWall, rightWall, leftCap, rightCap);

  // Arka Duvar Kemerli Nişler (3D Mimari Detay)
  [-11.2, -6.2, 6.2, 11.2].forEach((nx) => {
    const isTrfNiche = isUpper && nx > 0;
    const nicheColor = isTrfNiche ? 0x453d3b : 0x8d8376;
    const archBack = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 3.6, 0.14),
      new THREE.MeshStandardMaterial({ color: nicheColor, roughness: 0.72 })
    );
    archBack.position.set(nx, 2.0, -11.9);
    const archTop = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.6, 0.14, 24, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: nicheColor, roughness: 0.72 })
    );
    archTop.rotation.z = Math.PI / 2;
    archTop.rotation.y = Math.PI / 2;
    archTop.position.set(nx, 3.8, -11.9);
    const archFrame = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.065, 8, 24, Math.PI),
      trimMat
    );
    archFrame.position.set(nx, 3.8, -11.82);
    group.add(archBack, archTop, archFrame);
  });

  // Bölüm Tabelaları (Duvar Üstü 3D Panolar)
  const leftSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.5),
    new THREE.MeshBasicMaterial({ map: createWallSignTexture(leftSec.signTitle, leftSec.signSub, false) })
  );
  leftSign.position.set(-9.0, 4.15, -11.88);
  const rightSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.5),
    new THREE.MeshBasicMaterial({ map: createWallSignTexture(rightSec.signTitle, rightSec.signSub, isUpper) })
  );
  rightSign.position.set(9.0, 4.15, -11.88);
  group.add(leftSign, rightSign);

  // 3) 3D YÜRÜYEN MERDİVEN (Alt Kat ↔ Üst Kat Geçişi)
  const escGroup = new THREE.Group();
  escGroup.position.set(ESCALATOR_POS.x, 0, ESCALATOR_POS.z);
  const escBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 4.2), darkMetal);
  escBase.position.set(0, 0.12, 0);
  escBase.receiveShadow = true;
  escGroup.add(escBase);

  // Eğimli basamaklar (animasyonlu)
  for (let i = 0; i < 9; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.18, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x3b3d42, metalness: 0.55, roughness: 0.35 })
    );
    step.castShadow = true;
    step.receiveShadow = true;
    step.userData.stepIndex = i;
    escGroup.add(step);
    escalatorStepsMeshes[floorId].push(step);
  }

  // Cam korkuluklar ve şampanya altını trabzanlar
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe6f0f5,
    transparent: true,
    opacity: 0.38,
    roughness: 0.1,
    metalness: 0.2
  });
  [-1.32, 1.32].forEach((gx) => {
    const railGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 4.1), glassMat);
    railGlass.position.set(gx, 1.45, -0.1);
    railGlass.rotation.x = isUpper ? 0.34 : -0.34;
    const handRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 4.2), trimMat);
    handRail.position.set(gx, 2.08, -0.1);
    handRail.rotation.x = isUpper ? 0.34 : -0.34;
    escGroup.add(railGlass, handRail);
  });

  // Merdiven baş üstü kat yön tabelası
  const escSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.95),
    new THREE.MeshBasicMaterial({ map: createWallSignTexture("MERDİVEN", FLOORS[floorId].escalatorHint, true) })
  );
  escSign.position.set(0, 3.85, -2.0);
  escGroup.add(escSign);

  // Merdiven giriş parlayan basamak halısı
  const escPad = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 1.3),
    new THREE.MeshBasicMaterial({ color: 0xd8b878, transparent: true, opacity: 0.38 })
  );
  escPad.rotation.x = -Math.PI / 2;
  escPad.position.set(0, 0.04, 2.45);
  escGroup.add(escPad);
  clickableObjects.push({ mesh: escBase, floor: floorId, type: "escalator", ref: { x: ESCALATOR_POS.x, z: ESCALATOR_POS.z } });
  group.add(escGroup);

  // 4) MÜŞTERİ İLİŞKİLERİ BROŞÜRÜ (resim/kart_11.jpg + CORS Korumalı Yedek Çizim)
  const broGroup = new THREE.Group();
  broGroup.position.set(BROCHURE_WALL_POS.x, 2.15, -11.82);
  const broFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.05, 0.14), trimMat);
  broFrame.castShadow = true;
  const broMat = new THREE.MeshBasicMaterial({
    map: photoTextures.brochure || createBrochureFallbackTexture(),
    side: THREE.DoubleSide
  });
  const broPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.78), broMat);
  broPlane.position.z = 0.09;
  broGroup.add(broFrame, broPlane);
  group.add(broGroup);
  clickableObjects.push({ mesh: broPlane, floor: floorId, type: "brochure", ref: BROCHURE_WALL_POS });
  if (!photoTextures.brochure) {
    loadCroppedPhotoTexture("brochure", ASSETS.brochure, (tex) => {
      broMat.map = tex;
      broMat.needsUpdate = true;
    });
  }

  // 5) DENEME KABİNLERİ (Bu kattaki 4 kabin — Sol bölüm 2, Sağ bölüm 2)
  FITTING_CABINS.filter((c) => c.floor === floorId).forEach((cab) => {
    const cg = new THREE.Group();
    cg.position.set(cab.x, 0, cab.z);
    const isRight = cab.x > 0;
    const facingSign = isRight ? -1 : 1;

    // Kabin arka ve yan bölmeleri
    const cabBack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.0, 2.3), wallMat);
    cabBack.position.set(-facingSign * 1.05, 1.5, 0);
    const cabSide1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.0, 0.14), wallMat);
    cabSide1.position.set(0, 1.5, -1.15);
    const cabSide2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.0, 0.14), wallMat);
    cabSide2.position.set(0, 1.5, 1.15);
    cabSide1.castShadow = true;
    cabSide2.castShadow = true;

    // İç ayna & pirinç perde çubuğu
    const mirror = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xdce6ec, metalness: 0.85, roughness: 0.12 })
    );
    mirror.position.set(-facingSign * 0.94, 1.45, 0);
    mirror.rotation.y = isRight ? -Math.PI / 2 : Math.PI / 2;

    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 8), trimMat);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(facingSign * 0.96, 2.75, 0);

    // Kayan keten perde
    const curtainMat = new THREE.MeshStandardMaterial({
      color: cab.section === "womenTrf" ? 0xe5d4d6 : 0xe9e1d4,
      roughness: 0.9
    });
    const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.65, 2.1), curtainMat);
    curtain.position.set(facingSign * 0.96, 1.38, -0.78);
    curtain.scale.z = 0.28;
    curtain.castShadow = true;

    // Kabin üstü zarif Dolu/Boş ışığı (Boş: yumuşak yeşil/krem, Dolu: sıcak amber)
    const lampHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.44),
      trimMat
    );
    lampHousing.position.set(facingSign * 1.0, 2.96, 0);

    const indicatorMat = new THREE.MeshStandardMaterial({
      color: 0xd9ebd8,
      emissive: 0x6ec98a,
      emissiveIntensity: 0.95,
      roughness: 0.25
    });
    const indicatorBulb = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.08, 0.34),
      indicatorMat
    );
    indicatorBulb.position.set(facingSign * 1.04, 2.96, 0);

    cg.add(cabBack, cabSide1, cabSide2, mirror, rod, curtain, lampHousing, indicatorBulb);
    group.add(cg);
    cabinMeshes[cab.id] = { curtainMesh: curtain, indicatorMat };
    registerObstacle(floorId, cab.x, cab.z, 2.0, 2.3);
  });

  // 6) KASA BANKOLARI (Satış POS + Üst Kat TRF İade & Değişim Kasası)
  CHECKOUT_COUNTERS.filter((d) => d.floor === floorId).forEach((desk) => {
    const dg = new THREE.Group();
    dg.position.set(desk.x, 0, desk.z);

    const isReturns = desk.type === "returns";
    const counterBody = new THREE.Mesh(
      new THREE.BoxGeometry(desk.w, 1.15, desk.d),
      new THREE.MeshStandardMaterial({
        color: isReturns ? 0x261d22 : 0x1c1c1f,
        roughness: 0.45,
        metalness: 0.15
      })
    );
    counterBody.position.y = 0.58;
    counterBody.castShadow = true;
    counterBody.receiveShadow = true;

    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(desk.w + 0.14, 0.12, desk.d + 0.14),
      new THREE.MeshStandardMaterial({ color: isReturns ? 0xead8da : 0xf4efe7, roughness: 0.25 })
    );
    counterTop.position.y = 1.2;
    counterTop.castShadow = true;

    const goldStripe = new THREE.Mesh(
      new THREE.BoxGeometry(desk.w + 0.04, 0.08, desk.d + 0.04),
      trimMat
    );
    goldStripe.position.y = 0.98;

    // POS Ekranı
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.08), darkMetal);
    monitor.position.set(0, 1.5, 0.1);
    monitor.rotation.x = -0.18;

    // Kasa ön tabelası
    const deskSign = new THREE.Mesh(
      new THREE.PlaneGeometry(desk.w * 0.78, 0.52),
      new THREE.MeshBasicMaterial({
        map: createWallSignTexture(
          isReturns ? "İADE & DEĞİŞİM" : desk.label,
          isReturns ? "TRF ÖZEL İADE / DEĞİŞİM KASASI" : "ZARA HIZLI POS",
          true
        )
      })
    );
    deskSign.position.set(0, 0.55, -desk.d / 2 - 0.02);
    deskSign.rotation.y = Math.PI;

    // Kasa önü kılavuz halısı
    const qMat = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.1),
      new THREE.MeshBasicMaterial({ color: isReturns ? 0xd49aa4 : 0xc5a880, transparent: true, opacity: 0.26 })
    );
    qMat.rotation.x = -Math.PI / 2;
    qMat.position.set(0, 0.03, -1.55);

    // NPC Kasiyer otomatik işlem ilerleme halkası / etiketi (kasa üstünde yüzer)
    const progSprite = makeSpriteFromCanvas(drawDeskProgressCanvas(0, isReturns), 2.35, 0.72);
    progSprite.position.set(0, 2.52, -0.15);
    progSprite.visible = false;
    deskProgressSprites[desk.id] = progSprite;

    dg.add(counterBody, counterTop, goldStripe, monitor, deskSign, qMat, progSprite);
    group.add(dg);
    clickableObjects.push({ mesh: counterBody, floor: floorId, type: "desk", ref: desk });
    registerObstacle(floorId, desk.x, desk.z, desk.w, desk.d);
  });

  // 7) 3D ÜRÜN REYONLARI, PARFÜM STANDLARI VE AKSESUAR DUVARLARI
  STORE_ITEMS.filter((it) => it.floor === floorId).forEach((item) => {
    const ig = new THREE.Group();
    ig.position.set(item.x, 0, item.z);

    let hitMesh = null;
    let cardPlane = null;

    if (item.fixture === "perfume") {
      // Gerçekçi 3 katlı meşe + siyah çelik Zara Parfüm Standı + Çok Sayıda Yarı Saydam Cam 3D Parfüm Şişesi!
      const shelfGlowMat = new THREE.MeshStandardMaterial({
        color: 0xf7e3b8,
        emissive: 0xffd896,
        emissiveIntensity: 0.42,
        roughness: 0.3
      });
      const shelfLevels = [0.34, 0.9, 1.44];
      shelfLevels.forEach((sy, idx) => {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.1, 1.15 - idx * 0.05), oakMat);
        shelf.position.y = sy;
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        ig.add(shelf);
        // Raf ön kenar sıcak LED parlama şeridi
        const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.032, 0.04), shelfGlowMat);
        ledStrip.position.set(0, sy - 0.03, (1.15 - idx * 0.05) / 2);
        ig.add(ledStrip);
        if (idx === 2) hitMesh = shelf;
      });
      // Siyah çelik çerçeve direkleri
      [-1.22, 1.22].forEach((px) => {
        [-0.5, 0.5].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.62, 8), darkMetal);
          post.position.set(px, 0.82, pz);
          post.castShadow = true;
          ig.add(post);
        });
      });

      // Bölüme göre farklı renkli cam parfüm şişe paletleri (şampanya/altın, açık pembe, koyu kehribar, şeffaf mavi)
      const palettes = {
        men: [0x9e5b22, 0x3a6a9c, 0xd4a957, 0x5c3618, 0x70a2cc],
        kids: [0x82b8dc, 0xf2b8c6, 0xe8cc7d, 0x9cd1c8, 0xf5ced8],
        womenBasic: [0xe6c373, 0xf0b5c4, 0xb87634, 0xf4d6b0, 0x98b8d6],
        womenTrf: [0xe8c474, 0xe69eb4, 0xa85826, 0xd8a260, 0x8dbce0]
      };
      const glassColors = palettes[item.section] || palettes.womenBasic;
      const shapes = ["square", "round", "tall"];

      // 3 raf boyunca toplam 15 adet gerçekçi 3D cam parfüm şişesi (hiçbiri kart arkasında gizlenmez!)
      shelfLevels.forEach((sy, sIdx) => {
        const count = 5;
        for (let b = 0; b < count; b++) {
          const bx = (b - 2) * 0.46;
          const bz = sIdx === 2 ? 0.04 : 0.14;
          const col = glassColors[(b + sIdx * 2) % glassColors.length];
          const shape = shapes[(b + sIdx) % shapes.length];
          const capHex = (b + sIdx) % 2 === 0 ? 0xdcb872 : 0x161618;
          const bottle = build3DPerfumeBottle(shape, col, capHex, sIdx === 2 ? 1.12 : 0.98);
          bottle.position.set(bx, sy + 0.05, bz);
          ig.add(bottle);
        }
      });

      // Büyük, net, uzaktan okunan parfüm adı + ₺ fiyat plakası (şişelerin hemen üstünde — şişeleri KAPATMAZ!)
      const perfumeTag = createLargePricePlaqueSprite(item, "ZARA FRAGRANCE BAR");
      perfumeTag.position.set(0, 2.58, 0.15);
      ig.add(perfumeTag);
      cardPlane = perfumeTag;
      registerObstacle(floorId, item.x, item.z, 2.55, 1.2);

    } else if (item.fixture === "table") {
      // Açık, Hafif Eğimli 2 Kademeli 3D Ayakkabı Vitrin Masası (Ayakkabılar %100 Görünür!)
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 1.45), oakMat);
      top.position.y = 0.86;
      top.castShadow = true;
      top.receiveShadow = true;
      // Arka yükseltilmiş sergileme basamağı (kameradan her ayakkabı net seçilir!)
      const riser = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.24, 0.62), new THREE.MeshStandardMaterial({ color: 0x262423, roughness: 0.45 }));
      riser.position.set(0, 1.05, -0.34);
      riser.castShadow = true;
      riser.receiveShadow = true;
      const riserTrim = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.04, 0.04), trimMat);
      riserTrim.position.set(0, 1.16, -0.02);

      // Eğimli ön sergileme rafı (hafif kameraya bakan vitrin)
      const tiltShelf = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.06, 0.68), new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.5 }));
      tiltShelf.position.set(0, 0.99, 0.34);
      tiltShelf.rotation.x = 0.18;
      tiltShelf.receiveShadow = true;

      [-1.2, 1.2].forEach((lx) => {
        [-0.6, 0.6].forEach((lz) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), darkMetal);
          leg.position.set(lx, 0.43, lz);
          ig.add(leg);
        });
      });

      // 6 Çift Belirgin 3D Ayakkabı (Stiletto / Sneaker — taban + gövde + topuk/bağcık detayı!)
      const shoeType = item.iconType === "stiletto" ? "stiletto" : "sneaker";
      const shoeVariants =
        shoeType === "stiletto"
          ? [[0x17171a, 0xdcb872], [0x6e1f2d, 0xdcb872], [0x242024, 0xe8cfd4]]
          : item.section === "kids"
          ? [[0xfaf8f3, 0xd4b06a], [0xf2c6d0, 0xffffff], [0x8ab8dc, 0xffffff]]
          : [[0x2f3b4a, 0xf2ece1], [0xf5f1e8, 0x242426], [0x6d5440, 0xf2ece1]];

      [-0.82, 0, 0.82].forEach((sx, idx) => {
        const [mc, ac] = shoeVariants[idx % shoeVariants.length];
        // Arka üst basamakta 3 çift
        const backPair = build3DShoePair(shoeType, mc, ac);
        backPair.position.set(sx, 1.18, -0.32);
        backPair.scale.setScalar(1.22);
        ig.add(backPair);
        // Ön eğimli vitrinde 3 çift
        const frontPair = build3DShoePair(shoeType, shoeVariants[(idx + 1) % shoeVariants.length][0], ac);
        frontPair.position.set(sx, 1.02, 0.36);
        frontPair.rotation.x = 0.16;
        frontPair.scale.setScalar(1.25);
        ig.add(frontPair);
      });

      ig.add(top, riser, riserTrim, tiltShelf);
      // Büyük, net, ayakkabıları kapatmayan üst fiyat/isim plakası!
      const shoeTag = createLargePricePlaqueSprite(item, "ZARA SHOES");
      shoeTag.position.set(0, 2.38, 0.1);
      ig.add(shoeTag);
      hitMesh = top;
      cardPlane = shoeTag;
      registerObstacle(floorId, item.x, item.z, 2.65, 1.45);

    } else if (item.fixture === "accessory") {
      // Açık Aksesuar Duvarı Ünitesi + 3D Çanta / Şapka / Sırt Çantası Objeleri + Büyük Ürün Kartı
      const unit = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.45, 2.55), item.section === "womenTrf" ? trfWallMat : wallMat);
      unit.position.y = 1.22;
      unit.castShadow = true;
      unit.receiveShadow = true;
      const inwardSign = item.x < 0 ? 1 : -1;
      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.35), oakMat);
      rail1.position.set(inwardSign * 0.56, 0.95, 0);
      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.35), oakMat);
      rail2.position.set(inwardSign * 0.56, 1.68, 0);
      ig.add(unit, rail1, rail2);

      // Raflara 3D çanta/şapka aksesuar objeleri diz
      [-0.75, 0, 0.75].forEach((az) => {
        const accObj = new THREE.Mesh(
          item.iconType === "cap"
            ? new THREE.SphereGeometry(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)
            : new THREE.BoxGeometry(0.28, 0.34, 0.38),
          new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.45 })
        );
        accObj.position.set(inwardSign * 0.62, 1.18, az);
        accObj.castShadow = true;
        const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.12), trimMat);
        clasp.position.set(inwardSign * 0.76, 1.2, az);
        ig.add(accObj, clasp);
      });

      // Yüksek kontrastlı büyük ürün kartı + üstte net fiyat plakası
      const cardHolder = new THREE.Group();
      const cardBack = new THREE.Mesh(new THREE.BoxGeometry(1.86, 2.3, 0.08), darkMetal);
      const cardMat = new THREE.MeshBasicMaterial({
        map: createProductCardTexture(item, null),
        side: THREE.DoubleSide,
        transparent: false
      });
      cardPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 2.16), cardMat);
      cardPlane.position.z = 0.055;
      cardHolder.add(cardBack, cardPlane);
      cardHolder.position.set(inwardSign * 0.85, 1.78, 0.3);
      cardHolder.rotation.y = inwardSign * 0.58;
      cardHolder.rotation.x = -0.22;
      ig.add(cardHolder);

      const accTag = createLargePricePlaqueSprite(item, "AKSESUAR");
      accTag.position.set(inwardSign * 0.5, 3.2, 0.15);
      ig.add(accTag);

      if (item.photoKey && ASSETS[item.photoKey]) {
        loadCroppedPhotoTexture(item.photoKey, ASSETS[item.photoKey], (tex) => {
          cardMat.map = createProductCardTexture(item, tex);
          cardMat.needsUpdate = true;
        });
      }
      hitMesh = unit;
      registerObstacle(floorId, item.x, item.z, 1.25, 2.55);

    } else {
      // Kompakt Lüks Zara Askılık (10–12 ürün için geniş koridorlu raf ölçüsü + dolgun 3D kıyafetler)
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.16, 0.92), oakMat);
      plinth.position.y = 0.08;
      plinth.receiveShadow = true;
      plinth.castShadow = true;
      const frameMat = item.section === "womenTrf" ? trimMat : darkMetal;
      const leftBar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 2.02, 10), frameMat);
      leftBar.position.set(-0.92, 1.04, 0);
      leftBar.castShadow = true;
      const rightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 2.02, 10), frameMat);
      rightBar.position.set(0.92, 1.04, 0);
      rightBar.castShadow = true;
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.88, 10), frameMat);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 2.04, 0);
      ig.add(plinth, leftBar, rightBar, topBar);

      // Dolgun, renkli, omuzlu 3D asılı kıyafetler
      const clothMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.64 });
      const accentClothMat = new THREE.MeshStandardMaterial({ color: item.accent, roughness: 0.56 });
      for (let h = -2; h <= 2; h++) {
        const garment = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.58), h % 2 === 0 ? clothMat : accentClothMat);
        garment.position.set(h * 0.34, 1.32, 0);
        garment.castShadow = true;
        garment.receiveShadow = true;
        const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.5), trimMat);
        hanger.position.set(h * 0.34, 1.94, 0);
        ig.add(garment, hanger);
      }

      // Yüksek kontrastlı, net okunan 3D ürün kartı (askının önünde)
      const cardHolder = new THREE.Group();
      const cardBack = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.86, 0.07), darkMetal);
      cardBack.castShadow = true;
      const cardTrim = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.92, 0.04), trimMat);
      cardTrim.position.z = -0.02;

      const cardMat = new THREE.MeshBasicMaterial({
        map: createProductCardTexture(item, null),
        side: THREE.DoubleSide,
        transparent: false
      });
      cardPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 1.78), cardMat);
      cardPlane.position.z = 0.05;
      cardHolder.add(cardTrim, cardBack, cardPlane);
      cardHolder.position.set(0, 1.56, 0.68);
      cardHolder.rotation.x = -0.3;
      ig.add(cardHolder);

      if (item.photoKey && ASSETS[item.photoKey]) {
        if (photoTextures[item.photoKey]) {
          cardMat.map = createProductCardTexture(item, photoTextures[item.photoKey]);
          cardMat.needsUpdate = true;
        } else {
          loadCroppedPhotoTexture(item.photoKey, ASSETS[item.photoKey], (tex) => {
            cardMat.map = createProductCardTexture(item, tex);
            cardMat.needsUpdate = true;
          });
        }
      }

      hitMesh = plinth;
      registerObstacle(floorId, item.x, item.z, 1.96, 0.94);
    }

    // Seviye kilidi için tüm benzersiz ürün materyallerini topla (paylaşılan mimari materyallere dokunmadan)
    const sharedMats = new Set([oakMat, darkMetal, trimMat, wallMat, trfWallMat]);
    const lockableMaterials = [];
    ig.traverse((node) => {
      if (node.material && !sharedMats.has(node.material)) {
        const mat = node.material;
        if (!lockableMaterials.includes(mat)) {
          mat.userData = mat.userData || {};
          mat.userData.baseOpacity = mat.opacity;
          mat.userData.baseTransparent = mat.transparent;
          lockableMaterials.push(mat);
        }
      }
    });

    // Yaklaşma altın halkası, dağınık reyon işareti & Seviye Kilidi (🔒 Sv.2 / 🔒 Sv.3)
    const highlightRing = new THREE.Mesh(
      new THREE.RingGeometry(1.22, 1.4, 32),
      new THREE.MeshBasicMaterial({ color: 0xe3c27d, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    highlightRing.rotation.x = -Math.PI / 2;
    highlightRing.position.y = 0.04;
    highlightRing.visible = false;
    ig.add(highlightRing);

    const messyBadge = makeSpriteFromCanvas(drawCustomerBubbleCanvas("status", "✦ DÜZENLE (+15 P)"), 2.3, 0.66);
    messyBadge.position.set(0, 3.15, 0.55);
    messyBadge.visible = false;
    ig.add(messyBadge);

    let lockBadge = null;
    if ((item.unlockLevel || 1) > 1) {
      lockBadge = makeSpriteFromCanvas(
        drawStaffTagCanvas(`🔒 Sv. ${item.unlockLevel}`, true),
        1.56,
        0.46
      );
      lockBadge.position.set(0, 2.86, 0.55);
      lockBadge.visible = !isItemUnlocked(item);
      ig.add(lockBadge);
    }

    group.add(ig);
    itemMeshes[item.id] = { group: ig, highlightRing, messyBadge, lockBadge, lockableMaterials, cardMesh: cardPlane };
    clickableObjects.push({ mesh: hitMesh, floor: floorId, type: "item", ref: item });
    if (cardPlane) clickableObjects.push({ mesh: cardPlane, floor: floorId, type: "item", ref: item });
  });

  // 8) Seviye 3+ Merkez Espresso Standı (Her iki katta senkronize)
  const espGroup = new THREE.Group();
  espGroup.position.set(ESPRESSO_POS.x, 0, ESPRESSO_POS.z);
  const espPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.95, 18), trimMat);
  espPedestal.position.y = 0.48;
  espPedestal.castShadow = true;
  const espCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.26, 14),
    new THREE.MeshStandardMaterial({ color: 0xfbf9f4, roughness: 0.3 })
  );
  espCup.position.y = 1.1;
  const espLabel = makeSpriteFromCanvas(drawCustomerBubbleCanvas("status", "☕ ESPRESSO HIZ"), 2.1, 0.56);
  espLabel.position.set(0, 1.9, 0);
  espGroup.add(espPedestal, espCup, espLabel);
  espGroup.visible = false;
  group.add(espGroup);
  espressoMeshes[floorId] = espGroup;
  clickableObjects.push({ mesh: espPedestal, floor: floorId, type: "espresso", ref: ESPRESSO_POS });

  // 9) Dekoratif Zara Saksı Bitkileri
  [[-3.1, 10.2], [3.1, 10.2], [-3.1, -6.2], [3.1, -6.2]].forEach(([px, pz]) => {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.34, 0.68, 12),
      new THREE.MeshStandardMaterial({ color: 0xd9cfc2, roughness: 0.7 })
    );
    pot.position.set(px, 0.34, pz);
    pot.castShadow = true;
    const leaves = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.62, 1),
      new THREE.MeshStandardMaterial({ color: 0x496649, roughness: 0.85 })
    );
    leaves.position.set(px, 1.18, pz);
    leaves.castShadow = true;
    group.add(pot, leaves);
  });

  // 10) DENGELİ, KONTRASTLI & GÖLGELİ MAĞAZA IŞIKLANDIRMASI (Aşırı parlama/beyazlık yok!)
  const lightGroup = new THREE.Group();
  const amb = new THREE.AmbientLight(0xfff3e0, 0.52);
  const dir = new THREE.DirectionalLight(0xfff1d8, 0.8);
  dir.position.set(12, 22, 14);
  dir.castShadow = true;
  dir.shadow.mapSize.width = 2048;
  dir.shadow.mapSize.height = 2048;
  dir.shadow.camera.near = 4;
  dir.shadow.camera.far = 58;
  dir.shadow.camera.left = -20;
  dir.shadow.camera.right = 20;
  dir.shadow.camera.top = 16;
  dir.shadow.camera.bottom = -16;
  dir.shadow.bias = -0.0005;
  lightGroup.add(amb, dir);

  // Reyon ve Parfüm Standı Sıcak Vurgu Spotları (düşük, doğal yoğunluk)
  const leftWarm = new THREE.PointLight(0xffe3b8, 0.42, 18);
  leftWarm.position.set(-10, 5.0, -1);
  lightGroup.add(leftWarm);

  if (isUpper) {
    // Üst Kat Kadın TRF: Koyu mermer zemin üzerinde şampanya + rose-gold parti spotları!
    const trfSpot1 = new THREE.SpotLight(0xffd7b0, 1.05, 22, Math.PI / 4.2, 0.55);
    trfSpot1.position.set(9.5, 7.2, -2.0);
    trfSpot1.target.position.set(9.5, 0, -2.0);
    const trfSpot2 = new THREE.PointLight(0xffb5c8, 0.58, 15);
    trfSpot2.position.set(11.2, 4.4, 2.5);
    lightGroup.add(trfSpot1, trfSpot1.target, trfSpot2);
    trfPartySpots.push(trfSpot1, trfSpot2);
  } else {
    const kidsWarm = new THREE.PointLight(0xffefd0, 0.4, 18);
    kidsWarm.position.set(10, 5.0, -1);
    lightGroup.add(kidsWarm);
  }

  group.add(lightGroup);
  floorLights[floorId] = lightGroup;
  group.visible = floorId === 0;
}

function initThreeEngine() {
  if (typeof THREE === "undefined") {
    showToast("Three.js kütüphanesi yüklenemedi — internet bağlantısını kontrol edin.", "error");
    return false;
  }

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;

  scene = new THREE.Scene();
  // Koyu sıcak mimari antrasit/taş arka plan — mağaza kutusunu net öne çıkarır!
  scene.background = new THREE.Color(0x26221e);

  camera = new THREE.PerspectiveCamera(32, 1120 / 680, 0.8, 120);
  camera.position.set(0, 13.8, 17.5);
  camera.lookAt(0, 0.9, 4.5);

  raycaster = new THREE.Raycaster();

  // Görselleri önceden yükle (1–5 Kadın, 6–10 Erkek, 11 Broşür)
  Object.entries(ASSETS).forEach(([k, src]) => {
    if (k === "welcomeHero") {
      if (startHeroBg) startHeroBg.style.backgroundImage = `url("${src}")`;
      return;
    }
    loadCroppedPhotoTexture(k, src);
  });

  buildFloorEnvironment(0);
  buildFloorEnvironment(1);
  buildCorridorGraph(0);
  buildCorridorGraph(1);
  refreshItemUnlockVisuals();
  rebuildPlayer3DMesh();
  setupRendererSize();
  return true;
}

function setupRendererSize() {
  if (!renderer || !camera) return;
  const w = canvasWrapper.clientWidth || 1120;
  const h = canvasWrapper.clientHeight || 680;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function rebuildPlayer3DMesh() {
  if (!scene) return;
  if (playerMeshRefs.group) {
    if (playerMeshRefs.group.parent) playerMeshRefs.group.parent.remove(playerMeshRefs.group);
  }
  const hair = CUSTOMIZER_PALETTE.hair[playerConfig.hair] || CUSTOMIZER_PALETTE.hair.black;
  const skin = CUSTOMIZER_PALETTE.skin[playerConfig.skin] || CUSTOMIZER_PALETTE.skin.fair;
  const uniform = CUSTOMIZER_PALETTE.uniform[playerConfig.uniform] || CUSTOMIZER_PALETTE.uniform.classicBlack;
  const built = build3DCharacter({
    isEmployee: true,
    isPlayer: true,
    gender: playerConfig.gender,
    hairColor: hair.num,
    skinColor: skin.num,
    coatColor: uniform.topNum,
    pantsColor: uniform.pantsNum,
    innerColor: uniform.innerNum,
    uniformStyle: uniform.style,
    labelText: `★ ${playerConfig.name} • ${getRoleShortLabel()}`
  });
  Object.assign(playerMeshRefs, built);
  playerMeshRefs.group.position.set(player.x, 0, player.z);
  floorGroups[state.currentFloor].add(playerMeshRefs.group);
}

/* ============================================================================
   KAT GEÇİŞİ (ALT KAT ↔ ÜST KAT — YÜRÜYEN MERDİVEN)
   ============================================================================ */
function switchFloor(targetFloor) {
  if (state.floorTransitioning || targetFloor === state.currentFloor) return;
  closeRackActionMenu();
  state.floorTransitioning = true;
  state.walkTarget = null;
  state.keys.up = state.keys.down = state.keys.left = state.keys.right = false;
  playEscalatorSound();

  if (floorTransitionTitle) {
    floorTransitionTitle.textContent = FLOORS[targetFloor].fullLabel;
  }
  if (floorTransitionOverlay) floorTransitionOverlay.classList.add("active");

  window.setTimeout(() => {
    // Oyuncu meshini yeni katın 3D grubuna taşı
    if (playerMeshRefs.group && playerMeshRefs.group.parent) {
      playerMeshRefs.group.parent.remove(playerMeshRefs.group);
    }
    state.currentFloor = targetFloor;
    floorGroups[0].visible = targetFloor === 0;
    floorGroups[1].visible = targetFloor === 1;
    if (playerMeshRefs.group) {
      floorGroups[targetFloor].add(playerMeshRefs.group);
    }
    player.x = ESCALATOR_LANDING.x;
    player.z = ESCALATOR_LANDING.z;
    player.facingAngle = 0;
    state.escalatorCooldown = 1.6;

    // Kamerayı yumuşakça yeni kat konumuna oturt
    camera.position.set(player.x * 0.82, 13.8, player.z + 13.0);
    camera.lookAt(player.x * 0.76, 0.9, player.z - 0.2);

    updateFloorAndZoneHUD();
    updateTopbarObjective();
    updateFloatingActionUI();

    window.setTimeout(() => {
      if (floorTransitionOverlay) floorTransitionOverlay.classList.remove("active");
      state.floorTransitioning = false;
      showToast(
        targetFloor === 1
          ? "Üst Kat'a çıktınız: Kadın Basic & Kadın TRF (İade/Değişim Kasası)"
          : "Alt Kat'a indiniz: Erkek & Çocuk Bölümleri",
        "info"
      );
    }, 260);
  }, 240);
}

/* ============================================================================
   PERSONEL (SABİT BÖLÜM DAĞILIMI) & MÜŞTERİ YÖNETİMİ
   ============================================================================ */
function spawnStaffMembers() {
  // Eski staff meshlerini ve raycaster kayıtlarını temizle
  for (let i = clickableObjects.length - 1; i >= 0; i--) {
    if (clickableObjects[i].type === "staff") clickableObjects.splice(i, 1);
  }
  Object.values(staffMeshes).forEach((m) => {
    if (m.group && m.group.parent) m.group.parent.remove(m.group);
  });
  Object.keys(staffMeshes).forEach((k) => delete staffMeshes[k]);

  // Kasiyer rolünde oyuncunun seçtiği bölümün kasasında hiçbir NPC kasiyer doğmasın;
  // diğer 3 bölümün kasaları normal çalışır. Reyon Çalışanı rolünde tüm kasalarda NPC kasiyerler görevdedir.
  const playerSectionId = getPlayerSectionId();
  const activeStaffDefs = STAFF_DEFINITIONS.filter((def) => {
    if (
      employeeConfig.role === "cashier" &&
      def.role === "cashier" &&
      def.section === playerSectionId
    ) {
      return false;
    }
    return true;
  });

  state.staff = activeStaffDefs.map((def) => {
    const s = {
      ...def,
      x: def.homeX,
      z: def.homeZ,
      facingAngle: def.role === "cashier" ? Math.PI : 0,
      walkCycle: Math.random() * 6,
      patrolIdx: 0,
      pauseTimer: 1.5 + Math.random() * 2,
      aiState: "patrol", // "patrol" | "racing" | "fetching" | "delivering"
      targetCustomerUid: null,
      fetchQueue: [],
      actionTimer: 0,
      quoteIdx: 0
    };
    const built = build3DCharacter({
      isEmployee: true,
      isPlayer: false,
      gender: def.gender,
      hairColor: def.hair,
      skinColor: def.skin,
      labelText: def.label
    });
    built.group.position.set(s.x, 0, s.z);
    built.group.rotation.y = s.facingAngle;
    floorGroups[s.floor].add(built.group);
    staffMeshes[s.id] = built;
    clickableObjects.push({ mesh: built.bodyGroup, floor: s.floor, type: "staff", ref: s });
    return s;
  });
}

function getItemCategory(item) {
  if (!item) return "other";
  switch (item.iconType) {
    case "tshirt":
    case "shirt":
    case "plaidShirt":
    case "turtleneck":
    case "sweatshirt":
    case "cutoutBlouse":
    case "bustier":
      return "top";
    case "pants":
    case "cargoPants":
    case "palazzo":
    case "pencilSkirt":
    case "sequinSkirt":
    case "salopet":
      return "bottom";
    case "tulleDress":
    case "slipDress":
      return "dress";
    case "cardigan":
    case "bomber":
    case "blazer":
    case "coat":
    case "raincoat":
    case "plushCoat":
    case "trench":
    case "furCoat":
      return "outerwear";
    case "sneaker":
    case "boot":
    case "kidsSneaker":
    case "loafer":
    case "stiletto":
      return "shoes";
    case "teddyBag":
    case "claspBag":
    case "clutch":
      return "bag";
    case "beanieSet":
    case "belt":
    case "earrings":
      return "accessory";
    case "perfumeSquare":
    case "perfumeRound":
      return "perfume";
    default:
      return item.fixture || "other";
  }
}

function generateOrderForSection(sectionId, isVip = false, recordHistory = true) {
  // Yalnızca ilgili bölümde ve mevcut seviyeye göre kilidi açık (unlockLevel <= state.level) ürünler
  const unlockedPool = STORE_ITEMS.filter(
    (it) => it.section === sectionId && (it.unlockLevel || 1) <= state.level
  );
  const pool = unlockedPool.length > 0 ? unlockedPool : STORE_ITEMS.filter((it) => it.section === sectionId);

  // Aynı bölümdeki diğer aktif müşterilerin şu an istediği ürün ID'lerini topla
  const activeIdsInSection = new Set();
  state.customers.forEach((other) => {
    if (
      other.section === sectionId &&
      (other.status === "waiting_order" || other.status === "order_active")
    ) {
      const reqIds = Array.isArray(other.requestedItems)
        ? other.requestedItems
        : other.order && Array.isArray(other.order.requiredIds)
          ? other.order.requiredIds
          : [];
      reqIds.forEach((id) => activeIdsInSection.add(id));
    }
  });

  if (!state.lastRequestedIds[sectionId]) state.lastRequestedIds[sectionId] = [];
  const recentIds = state.lastRequestedIds[sectionId];
  const lastPickedId = recentIds.length > 0 ? recentIds[recentIds.length - 1] : null;

  // Seviye 1: Tekli temel ürün | Seviye 2: 2'li Kombin | Seviye 3+: 3'lü Tam Kombin (ara sıra 2'li)
  let count = 1;
  if (state.level === 2) {
    count = 2;
  } else if (state.level >= 3) {
    count = isVip || Math.random() < 0.72 ? 3 : 2;
  }
  count = Math.min(count, pool.length);

  const pickUniform = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const requiredIds = [];
  const usedCategories = new Set();

  const isCategoryCompatible = (item) => {
    const cat = getItemCategory(item);
    if (usedCategories.has(cat)) return false;
    // Elbise + alt giyim çakışmasını mümkün oldukça önle
    if (cat === "dress" && usedCategories.has("bottom")) return false;
    if (cat === "bottom" && usedCategories.has("dress")) return false;
    return true;
  };

  for (let slot = 0; slot < count; slot++) {
    const notPicked = pool.filter((it) => !requiredIds.includes(it.id));
    if (notPicked.length === 0) break;

    const diffCat = count >= 2 ? notPicked.filter(isCategoryCompatible) : notPicked;
    const basePool = diffCat.length > 0 ? diffCat : notPicked;

    // Kademeli anti-repeat: önce hem son istenenlerden hem aktif diğer müşterilerden farklı olanlar
    const tier1 = basePool.filter((it) => !recentIds.includes(it.id) && !activeIdsInSection.has(it.id));
    const tier2 = basePool.filter((it) => it.id !== lastPickedId && !activeIdsInSection.has(it.id));
    const tier3 = basePool.filter((it) => !recentIds.includes(it.id));
    const tier4 = basePool.filter((it) => it.id !== lastPickedId);

    const candidates =
      tier1.length > 0
        ? tier1
        : tier2.length > 0
          ? tier2
          : tier3.length > 0
            ? tier3
            : tier4.length > 0
              ? tier4
              : basePool;

    const chosen = pickUniform(candidates);
    if (!chosen) break;
    requiredIds.push(chosen.id);
    usedCategories.add(getItemCategory(chosen));
  }

  // Son istenen ürün geçmişini güncelle (Sv.1'de tüm temel parçaların dengeli dönmesini sağlar)
  if (recordHistory && requiredIds.length > 0) {
    const maxHistory = Math.max(1, Math.min(pool.length - 1, Math.max(2, count + 1)));
    requiredIds.forEach((id) => {
      const existingIdx = recentIds.indexOf(id);
      if (existingIdx !== -1) recentIds.splice(existingIdx, 1);
      recentIds.push(id);
    });
    while (recentIds.length > maxHistory) recentIds.shift();
  }

  return {
    section: sectionId,
    isKombin: requiredIds.length >= 2,
    pieceCount: requiredIds.length,
    isVip,
    requiredIds,
    deliveredIds: []
  };
}

function assignOrderToCustomer(c, isVip = null, recordHistory = true) {
  if (!c) return null;
  const resolvedVip = isVip !== null ? Boolean(isVip) : Boolean(c.isVip);
  const order = generateOrderForSection(c.section, resolvedVip, recordHistory);
  c.order = order;
  c.requestedItems = [...order.requiredIds];
  c.foundRewarded = false;
  c.foundRewardedIds = [];
  c.deliveredRewarded = false;
  c.checkoutRewarded = false;
  return order;
}

/* ============================================================================
   KASA KUYRUK HİZALAMA & BÖLÜM BAZLI SÜREKLİ MÜŞTERİ YARDIMCILARI
   ============================================================================ */
function getDeskForSection(sectionId) {
  return CHECKOUT_COUNTERS.find((d) => d.section === sectionId) || CHECKOUT_COUNTERS[0];
}

function getDeskQueueSlotCoords(desk, slotIndex) {
  const safeSlot = Math.max(0, Math.min(2, slotIndex));
  const inwardDir = desk.x < 0 ? 1 : -1; // Sol kasalarda sağa, sağ kasalarda sola hafif kademeli sıra
  return {
    x: desk.queueX + inwardDir * safeSlot * 0.58,
    z: desk.queueZ - safeSlot * 1.62
  };
}

function getQueuedCustomersForSection(sectionId) {
  return state.customers
    .filter(
      (c) =>
        c.section === sectionId &&
        (c.status === "at_checkout" ||
          c.status === "going_to_checkout" ||
          c.status === "trf_return" ||
          c.status === "going_to_trf_return")
    )
    .sort((a, b) => {
      const sa = a.queueSlot >= 0 ? a.queueSlot : 99;
      const sb = b.queueSlot >= 0 ? b.queueSlot : 99;
      return sa !== sb ? sa - sb : a.uid - b.uid;
    });
}

function buildTrfReturnPayload(uid) {
  const trfItems = STORE_ITEMS.filter((it) => it.section === "womenTrf" || it.section === "womenBasic");
  const chosen = trfItems[Math.floor(Math.random() * trfItems.length)];
  const reason = TRF_RETURN_REASONS[Math.floor(Math.random() * TRF_RETURN_REASONS.length)];
  return {
    item: chosen,
    type: reason.type,
    pill: reason.pill,
    note: reason.note,
    receiptCode: `#TRF-${11700 + (uid * 13) % 890}`
  };
}

function sendCustomerToCheckoutQueue(c) {
  const desk = getDeskForSection(c.section);
  const existing = getQueuedCustomersForSection(c.section).filter((q) => q.uid !== c.uid);
  const slot = Math.min(2, existing.length);
  const pos = getDeskQueueSlotCoords(desk, slot);

  if (!c.order) {
    assignOrderToCustomer(c, c.isVip, false);
    c.order.deliveredIds = [...c.order.requiredIds];
  }
  c.queueSlot = slot;
  c.status = "going_to_checkout";
  c.targetX = pos.x;
  c.targetZ = pos.z;
  refreshCustomerBubble(c);
}

function sendCustomerToTrfReturnQueue(c) {
  const desk = getDeskForSection("womenTrf");
  const existing = getQueuedCustomersForSection("womenTrf").filter((q) => q.uid !== c.uid);
  const slot = Math.min(2, existing.length);
  const pos = getDeskQueueSlotCoords(desk, slot);

  if (!c.returnData) {
    c.returnData = buildTrfReturnPayload(c.uid);
  }
  c.queueSlot = slot;
  c.status = "going_to_trf_return";
  c.targetX = pos.x;
  c.targetZ = pos.z;
  refreshCustomerBubble(c);
}

function reorganizeDeskQueue(sectionId) {
  const desk = getDeskForSection(sectionId);
  const queued = getQueuedCustomersForSection(sectionId);
  queued.forEach((c, idx) => {
    const prevSlot = c.queueSlot;
    c.queueSlot = idx;
    const pos = getDeskQueueSlotCoords(desk, idx);
    c.targetX = pos.x;
    c.targetZ = pos.z;
    const dist = Math.hypot(c.x - pos.x, c.z - pos.z);
    if (dist > 0.28 || prevSlot !== idx) {
      if (c.status === "at_checkout") c.status = "going_to_checkout";
      else if (c.status === "trf_return") c.status = "going_to_trf_return";
      refreshCustomerBubble(c);
    }
  });
}

function pickFreeSectionWaypoint(sectionId, excludeUid = -1) {
  const spots = SECTION_BROWSE_SPOTS[sectionId] || SECTION_BROWSE_SPOTS.men;
  const others = state.customers.filter(
    (o) => o.section === sectionId && o.uid !== excludeUid && o.status !== "leaving" && o.status !== "in_fitting"
  );
  const free = spots.filter((pt) =>
    others.every(
      (o) => Math.hypot(o.x - pt.x, o.z - pt.z) > 1.55 && Math.hypot(o.targetX - pt.x, o.targetZ - pt.z) > 1.4
    )
  );
  const pool = free.length > 0 ? free : spots;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return {
    x: chosen.x + (Math.random() - 0.5) * 0.45,
    z: chosen.z + (Math.random() - 0.5) * 0.45
  };
}

function createCustomer(floor, sectionId, initialStatus = "browsing", forceVip = false, customPos = null, queueSlot = -1, forceNeedsHelp = null) {
  const names = CUSTOMER_NAMES[sectionId] || CUSTOMER_NAMES.men;
  const baseName = names[state.nextCustomerUid % names.length];
  // VIP Müşteriler Seviye 3'ten itibaren başlar, Seviye 4'te yoğunlaşır
  const vipChance = state.level >= 4 ? 0.36 : state.level === 3 ? 0.28 : 0;
  const isVip = forceVip || (vipChance > 0 && Math.random() < vipChance);

  const wardrobe = isVip
    ? { coat: 0xf2e5cb, pants: 0xdfd1b8, bag: 0xd4b064, hasBag: true }
    : CIVILIAN_WARDROBES[state.nextCustomerUid % CIVILIAN_WARDROBES.length];

  const isFemale = sectionId === "womenBasic" || sectionId === "womenTrf" || (sectionId === "kids" && state.nextCustomerUid % 2 === 0);
  const desk = getDeskForSection(sectionId);

  let startX = sectionId === "men" || sectionId === "womenBasic" ? -6.5 - Math.random() * 5 : 6.5 + Math.random() * 5;
  let startZ = -1.5 + Math.random() * 5.0;
  let resolvedQueueSlot = queueSlot;

  if (customPos) {
    startX = customPos.x;
    startZ = customPos.z;
  } else if (initialStatus === "at_checkout" || initialStatus === "trf_return") {
    resolvedQueueSlot = queueSlot >= 0 ? queueSlot : 0;
    const slotCoords = getDeskQueueSlotCoords(desk, resolvedQueueSlot);
    startX = slotCoords.x;
    startZ = slotCoords.z;
  }

  // Yeni gelen müşterilerin ~%80'i (%75–%85) reyonda yardım isteyerek gelir
  const resolvedNeedsHelp =
    forceNeedsHelp !== null
      ? Boolean(forceNeedsHelp)
      : initialStatus === "waiting_order"
        ? true
        : initialStatus === "browsing"
          ? Math.random() < CUSTOMER_NEEDS_HELP_CHANCE
          : false;

  const c = {
    uid: state.nextCustomerUid++,
    name: isVip ? `VIP ${baseName}` : baseName,
    floor,
    section: sectionId,
    isVip,
    needsHelp: resolvedNeedsHelp,
    x: startX,
    z: startZ,
    targetX: startX,
    targetZ: startZ,
    facingAngle: 0,
    walkCycle: Math.random() * 6,
    speed: CUSTOMER_BROWSE_SPEED + Math.random() * 0.18,
    status: initialStatus, // "browsing" | "waiting_order" | "order_active" | "going_to_fitting" | "in_fitting" | "going_to_checkout" | "at_checkout" | "going_to_trf_return" | "trf_return" | "leaving"
    queueSlot: resolvedQueueSlot,
    patience: 1.0,
    patienceMax: initialStatus === "waiting_order" ? CUSTOMER_PATIENCE_ORDER_SEC : CUSTOMER_PATIENCE_DESK_SEC,
    patienceBucket: 20,
    styledByPlayer: false,
    styledPatienceBonus: 0,
    foundRewarded: false,
    foundRewardedIds: [],
    deliveredRewarded: false,
    checkoutRewarded: false,
    revenueRecorded: false,
    beingCheckedOutByNpc: false,
    claimedBy: null,
    fittingCabinId: null,
    fittingTimer: 0,
    pauseTimer: 3.2 + Math.random() * 2.8,
    raceDelay: 6.5,
    requestedItems: [],
    order: null,
    returnData: null
  };

  if (initialStatus === "waiting_order" || initialStatus === "at_checkout" || initialStatus === "going_to_checkout") {
    const isFloorRequest = initialStatus === "waiting_order";
    assignOrderToCustomer(c, isVip, isFloorRequest);
    if (initialStatus === "at_checkout" || initialStatus === "going_to_checkout") {
      c.order.deliveredIds = [...c.order.requiredIds];
      c.claimedBy = "player";
    }
  } else if (initialStatus === "trf_return" || initialStatus === "going_to_trf_return") {
    c.returnData = buildTrfReturnPayload(c.uid);
  }

  const built = build3DCharacter({
    isEmployee: false,
    isPlayer: false,
    gender: isFemale ? "female" : "male",
    hairColor: [0x2b1d14, 0x523421, 0x8a5a32, 0xc99c52][c.uid % 4],
    skinColor: [0xf4d3ba, 0xe7bd9a, 0xd8a882][c.uid % 3],
    coatColor: wardrobe.coat,
    pantsColor: wardrobe.pants,
    hasBag:
      wardrobe.hasBag ||
      initialStatus === "trf_return" ||
      initialStatus === "going_to_trf_return" ||
      initialStatus === "at_checkout" ||
      initialStatus === "going_to_checkout",
    bagColor: wardrobe.bag,
    isVip
  });
  built.group.position.set(c.x, 0, c.z);
  floorGroups[c.floor].add(built.group);
  customerMeshes[c.uid] = built;
  refreshCustomerBubble(c);
  clickableObjects.push({ mesh: built.bodyGroup, floor: c.floor, type: "customer", ref: c });
  return c;
}

function refreshCustomerBubble(c) {
  const m = customerMeshes[c.uid];
  if (!m || !m.labelSprite) return;
  let canvasTex = null;
  let isTallChecklist = false;
  if (c.status === "waiting_order") {
    canvasTex = drawCustomerBubbleCanvas("waiting", "!", c.isVip, c.patience);
  } else if (c.status === "order_active" && c.order) {
    // İstenen tüm parçaları müşterinin kendi requestedItems verisinden tek tek ✓ işaretiyle göster
    const reqIds = Array.isArray(c.requestedItems) && c.requestedItems.length > 0 ? c.requestedItems : c.order.requiredIds;
    const checklist = reqIds.map((id) => {
      const it = getItemById(id);
      const isDone =
        c.order.deliveredIds.includes(id) ||
        (state.activeCustomerId === c.uid && state.carriedItems.includes(id));
      return { label: it ? it.shortLabel : id, done: isDone };
    });
    isTallChecklist = checklist.length >= 2;
    canvasTex = drawCustomerBubbleCanvas("orderChecklist", "", c.isVip, c.patience, checklist);
  } else if (c.status === "going_to_fitting") {
    canvasTex = drawCustomerBubbleCanvas("status", "→ KABİN", c.isVip, null);
  } else if (c.status === "going_to_checkout") {
    canvasTex = drawCustomerBubbleCanvas("status", "→ KASA", c.isVip, null);
  } else if (c.status === "at_checkout") {
    canvasTex = drawCustomerBubbleCanvas("status", "₺ KASA", c.isVip, c.patience);
  } else if (c.status === "going_to_trf_return") {
    canvasTex = drawCustomerBubbleCanvas("return", "→ İADE / DEĞİŞİM", c.isVip, null);
  } else if (c.status === "trf_return") {
    canvasTex = drawCustomerBubbleCanvas("return", "⇄ İADE / DEĞİŞİM", c.isVip, c.patience);
  } else if (c.status === "leaving") {
    canvasTex = drawCustomerBubbleCanvas("status", "★ TEŞEKKÜRLER", false, null);
  } else if (c.isVip) {
    canvasTex = drawCustomerBubbleCanvas("vipTag", "VIP", true, null);
  } else {
    canvasTex = drawCustomerBubbleCanvas("none");
  }
  updateSpriteCanvas(m.labelSprite, canvasTex);
  m.labelSprite.scale.set(isTallChecklist ? 2.65 : 2.3, isTallChecklist ? 1.04 : 0.72, 1);
  m.bagMesh.visible =
    c.status === "going_to_fitting" ||
    c.status === "going_to_checkout" ||
    c.status === "at_checkout" ||
    c.status === "going_to_trf_return" ||
    c.status === "trf_return" ||
    c.status === "leaving" ||
    m.bagMesh.visible;
}

function removeCustomerByIndex(idx) {
  const c = state.customers[idx];
  if (!c) return;
  const wasActive = state.activeCustomerId === c.uid;
  if (wasActive) {
    state.activeCustomerId = null;
    state.carriedItems = [];
    closeRackActionMenu();
  }
  const m = customerMeshes[c.uid];
  if (m && m.group && m.group.parent) m.group.parent.remove(m.group);
  delete customerMeshes[c.uid];
  for (let i = clickableObjects.length - 1; i >= 0; i--) {
    if (clickableObjects[i].type === "customer" && clickableObjects[i].ref?.uid === c.uid) {
      clickableObjects.splice(i, 1);
    }
  }
  state.customers.splice(idx, 1);
  if (wasActive) {
    updateTopbarObjective();
    updateFloatingActionUI();
  }
}

function spawnInitialCustomers() {
  for (let i = state.customers.length - 1; i >= 0; i--) removeCustomerByIndex(i);
  state.customers = [];

  const chosenSec = getPlayerSectionId();
  const isCashier = employeeConfig.role === "cashier";

  // İlk saniyeden itibaren her 4 bölümde 4–5 aktif müşteri (çakışmasız noktalar + dolu kasalar):
  // - Her kasanın önünde hizalı 1–2 müşteri (TRF ve Kasiyerin kendi kasasında 2 müşteri)
  // - Her bölümün farklı reyon/stand noktalarında 3 dolaşan/yardım bekleyen müşteri (VIP dahil!)
  ALL_SECTION_IDS.forEach((secId) => {
    const fl = STORE_SECTIONS[secId].floor;
    const spots = SECTION_BROWSE_SPOTS[secId];
    const isTrf = secId === "womenTrf";
    const deskStatus = isTrf ? "trf_return" : "at_checkout";

    // 1) Kasa kuyruğu Slot 0 (her kasada anında hazır 1 müşteri)
    state.customers.push(createCustomer(fl, secId, deskStatus, false, null, 0));

    // 2) Kasiyerin kendi kasasında, TRF kasasında veya 5 kişilik canlı akış için Slot 1
    if ((isCashier && secId === chosenSec) || isTrf) {
      state.customers.push(createCustomer(fl, secId, deskStatus, false, null, 1));
    }

    // 3) Her bölümde birbirinden geniş aralıklı 3 reyon/stand müşterisi (~%80 yardım bekleyen!)
    // Oyuncu hangi bölümde olursa olsun etrafta sürekli (!) işaretli aktif müşteriler bulunsun
    const forceVipHere = state.level >= 3 && secId === chosenSec;
    state.customers.push(createCustomer(fl, secId, "waiting_order", false, spots[0], -1, true));
    state.customers.push(
      createCustomer(fl, secId, !isCashier ? "waiting_order" : "browsing", forceVipHere, spots[2], -1, true)
    );
    state.customers.push(
      createCustomer(fl, secId, "browsing", false, spots[5], -1, Math.random() < 0.5)
    );
  });
}

/* ============================================================================
   DENEME KABİNİ (YALNIZCA GİYİLEBİLİR KIYAFETLER!) & REYON DÜZENLEME (+15 P)
   ============================================================================ */
function pickFreeFittingCabin(customer) {
  if (!customer || !orderHasTryOnGarment(customer.order)) return null;
  const sectionCabins = FITTING_CABINS.filter((cab) => cab.section === customer.section);
  const free = sectionCabins.find((cab) => !state.fittingOccupancy[cab.id]);
  if (!free) return null;
  state.fittingCycleCounter += 1;
  const wantsTryOn = state.fittingCycleCounter % 2 === 1 || Math.random() < 0.55 || customer.isVip;
  return wantsTryOn ? free : null;
}

function sendCustomerToFitting(customer, cabin) {
  state.fittingOccupancy[cabin.id] = { customerUid: customer.uid, progress: 0 };
  customer.fittingCabinId = cabin.id;
  customer.fittingTimer = FITTING_DURATION_MIN + Math.random() * (FITTING_DURATION_MAX - FITTING_DURATION_MIN);
  customer.status = "going_to_fitting";
  customer.targetX = cabin.entryX;
  customer.targetZ = cabin.entryZ;
  refreshCustomerBubble(customer);
}

function updateFittingRooms(dt) {
  FITTING_CABINS.forEach((cab) => {
    const occ = state.fittingOccupancy[cab.id];
    const cust = occ ? getCustomerById(occ.customerUid) : null;
    const isInside = Boolean(cust && cust.status === "in_fitting");
    const target = isInside ? 1 : 0;
    const curProg = occ ? occ.progress : 0;
    const nextProg = curProg + (target - curProg) * Math.min(1, dt * 6);
    if (occ) occ.progress = nextProg;
    if (!cust && occ) delete state.fittingOccupancy[cab.id];

    const meshObj = cabinMeshes[cab.id];
    if (meshObj && meshObj.curtainMesh) {
      meshObj.curtainMesh.scale.z = 0.25 + nextProg * 0.75;
      meshObj.curtainMesh.position.z = -0.78 + nextProg * 0.78;
    }
    // Kabin üstü Dolu/Boş ışığı (Boş: yumuşak yeşil/krem, Dolu: sıcak amber)
    if (meshObj && meshObj.indicatorMat) {
      const busy = Boolean(occ && cust);
      if (busy) {
        meshObj.indicatorMat.color.setHex(0xffd596);
        meshObj.indicatorMat.emissive.setHex(0xe8962c);
        meshObj.indicatorMat.emissiveIntensity = 1.35;
      } else {
        meshObj.indicatorMat.color.setHex(0xd9ebd8);
        meshObj.indicatorMat.emissive.setHex(0x6ec98a);
        meshObj.indicatorMat.emissiveIntensity = 0.9;
      }
    }
  });
}

function updateMessyRacks(dt) {
  state.messCheckTimer -= dt;
  if (state.messCheckTimer > 0) return;
  state.messCheckTimer = 4.2 + Math.random() * 2.2;
  if (Object.keys(state.messyRacks).length >= MAX_MESSY_RACKS) return;

  const candidates = STORE_ITEMS.filter(
    (it) => it.floor === state.currentFloor && it.fixture === "rack" && isItemUnlocked(it) && !state.messyRacks[it.id]
  );
  if (candidates.length === 0) return;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  state.messyRacks[chosen.id] = true;
  if (itemMeshes[chosen.id]) itemMeshes[chosen.id].messyBadge.visible = true;
}

function tidyRack(item, silent = false) {
  if (!item || !state.messyRacks[item.id]) return false;
  delete state.messyRacks[item.id];
  if (itemMeshes[item.id]) itemMeshes[item.id].messyBadge.visible = false;
  const scoreAdded = addScore(SCORE_TIDY_RACK);
  state.tidiedCount += 1;
  playTidyRackSound();
  if (scoreAdded) {
    spawnPointsPopup(item.x, item.z, SCORE_TIDY_RACK, "", item.floor, "green");
  }
  if (!silent) showToast(`Reyon düzenlendi! +${SCORE_TIDY_RACK} P (Mağaza Düzeni)`, "success");
  updateHUD();
  checkScoreLevelUp(550);
  return true;
}

/* ============================================================================
   ETKİLEŞİM MANTIĞI (REYON, MÜŞTERİ, KASA POS, TRF İADE/DEĞİŞİM, MERDİVEN, BROŞÜR)
   ============================================================================ */
function getNeededItemIds(cust) {
  if (!cust || !cust.order) return [];
  const reqIds =
    Array.isArray(cust.requestedItems) && cust.requestedItems.length > 0
      ? cust.requestedItems
      : cust.order.requiredIds;
  return reqIds.filter((id) => !cust.order.deliveredIds.includes(id));
}

function applyWrongItemPenalty(x, z, toastMsg) {
  const penalty = Math.abs(SCORE_WRONG_ITEM);
  const brokeStreak = resetCombo();
  state.score = Math.max(0, state.score - penalty);
  state.levelScore = Math.max(0, state.levelScore - penalty);
  state.leaderboard.player.score = Math.max(0, state.leaderboard.player.score - penalty);
  state.wrongPicks += 1;
  playErrorSound();
  spawnPenaltyPopup(x, z, penalty);
  const baseMsg = toastMsg || `Yanlış parça! Müşterinin aradığı ürün bu değil. (${SCORE_WRONG_ITEM} P)`;
  showToast(brokeStreak ? `${baseMsg} • Seri sıfırlandı` : baseMsg, "error");
  if (!prefersReducedMotion) {
    canvasWrapper.classList.remove("shake");
    void canvasWrapper.offsetWidth;
    canvasWrapper.classList.add("shake");
  }
  updateHUD();
  updateLeaderboardUI(false);
  triggerGaugePenaltyPulse();
}

function getLockedActiveCustomer() {
  if (state.activeCustomerId === null) return null;
  const c = getCustomerById(state.activeCustomerId);
  if (!c || c.status !== "order_active") {
    state.activeCustomerId = null;
    return null;
  }
  return c;
}

function claimCustomerByPlayer(c) {
  if (!c || c.status !== "waiting_order") return;
  // Tek Aktif Müşteri Kilidi: elde aktif müşteri varken başka müşteri seçilemez!
  const locked = getLockedActiveCustomer();
  if (locked && locked.uid !== c.uid) {
    showToast("Önce elindeki müşteriyle işini bitir!", "info");
    return;
  }
  // Yarışan rakibi durdur
  state.staff.forEach((s) => {
    if (s.targetCustomerUid === c.uid) {
      s.aiState = "patrol";
      s.targetCustomerUid = null;
    }
  });
  if (!c.order || !Array.isArray(c.requestedItems) || c.requestedItems.length === 0) {
    assignOrderToCustomer(c, c.isVip, true);
  }
  c.needsHelp = false;
  c.status = "order_active";
  c.claimedBy = "player";
  c.patience = 1.0;
  c.patienceMax = CUSTOMER_PATIENCE_ORDER_SEC;
  c.patienceBucket = 20;
  state.activeCustomerId = c.uid;
  playOrderAcceptSound();
  refreshCustomerBubble(c);
  const reqIds = Array.isArray(c.requestedItems) && c.requestedItems.length > 0 ? c.requestedItems : c.order.requiredIds;
  const itemsText = reqIds.map((id) => getItemById(id)?.name).filter(Boolean).join(" + ");
  showToast(
    `${c.name}: "${itemsText}" alabilir miyim?`,
    c.order.isKombin ? "gold" : "info"
  );
  updateTopbarObjective();
  updateFloatingActionUI();
}

function openBrochureModal() {
  closeRackActionMenu();
  state.pausedModal = "brochure";
  state.keys.up = state.keys.down = state.keys.left = state.keys.right = false;
  if (brochureModalImg) brochureModalImg.src = ASSETS.brochure;
  brochureOverlay.classList.add("active");
}

function openReturnModal(cust) {
  if (!cust || !cust.returnData) return;
  closeRackActionMenu();
  state.activeReturnCustomerUid = cust.uid;
  state.pausedModal = "return";
  state.keys.up = state.keys.down = state.keys.left = state.keys.right = false;

  const rd = cust.returnData;
  returnCustomerTitle.textContent = `${cust.name} • TRF İade/Değişim`;
  returnTypePill.textContent = rd.pill;
  returnItemName.textContent = rd.item.name;
  returnReceiptCode.textContent = rd.receiptCode;
  returnReasonText.textContent = rd.note;
  returnAmountText.textContent = formatTRY(rd.item.price);
  returnOverlay.classList.add("active");
}

function approveReturnExchange() {
  if (state.pausedModal !== "return") return;
  const cust = getCustomerById(state.activeReturnCustomerUid);
  returnOverlay.classList.remove("active");
  state.pausedModal = null;
  state.activeReturnCustomerUid = null;
  if (!cust) return;

  let scoreAdded = false;
  if (!cust.checkoutRewarded) {
    scoreAdded = addScore(SCORE_CHECKOUT_DONE);
    if (scoreAdded) {
      cust.checkoutRewarded = true;
      incrementCombo();
      state.returnsHandled += 1;
      state.totalSales += 1;
      state.leaderboard.player.sales += 1;
      if (state.totalSales >= 1) finishShiftBtn.classList.remove("hidden");
      spawnPointsPopup(
        cust.x,
        cust.z,
        SCORE_CHECKOUT_DONE,
        "",
        cust.floor,
        cust.isVip ? "gold" : "green"
      );
    }
  }

  playReceiptAndRegisterSound();

  cust.status = "leaving";
  cust.queueSlot = -1;
  cust.targetX = 0;
  cust.targetZ = 11.2;
  refreshCustomerBubble(cust);
  reorganizeDeskQueue("womenTrf");

  if (scoreAdded) {
    showToast(`TRF İade/Değişim onaylandı! +${SCORE_CHECKOUT_DONE} P`, "success");
  }
  updateHUD();
  updateLeaderboardUI(true);
  updateTopbarObjective();
  updateFloatingActionUI();
  if (scoreAdded) checkScoreLevelUp(600);
}

function openPosModal(customer) {
  if (!customer || !customer.order) return;
  closeRackActionMenu();
  const items = customer.order.requiredIds.map(getItemById).filter(Boolean);
  const basePrice = items.reduce((s, it) => s + it.price, 0);
  const isVip = Boolean(customer.isVip);
  const totalPrice = isVip ? basePrice * 2 : basePrice;

  // Müşterinin ödeme tercihi ve cevabı bir kez belirlenip sabit tutulur
  if (!customer.preferredPaymentMethod) {
    customer.preferredPaymentMethod = Math.random() < 0.5 ? "cash" : "card";
  }
  if (!customer.paymentReplyText) {
    const replies = PAYMENT_METHOD_REPLIES[customer.preferredPaymentMethod] || PAYMENT_METHOD_REPLIES.card;
    customer.paymentReplyText = replies[Math.floor(Math.random() * replies.length)];
  }

  state.pos = {
    customerUid: customer.uid,
    items,
    scannedCount: 0,
    giftWrapRequired: state.level >= 3,
    giftWrapped: false,
    isVip,
    basePrice,
    totalPrice,
    paymentMethod: null,
    expectedPaymentMethod: customer.preferredPaymentMethod,
    customerReplyText: customer.paymentReplyText,
    paymentAsked: false,
    isProcessingPayment: false
  };

  state.pausedModal = "pos";
  state.keys.up = state.keys.down = state.keys.left = state.keys.right = false;

  const sec = STORE_SECTIONS[customer.section];
  posKicker.textContent = `${sec ? sec.name.toUpperCase() : "ZARA"} KASASI • HIZLI POS`;
  posCustomerTitle.textContent = `${customer.name} • Fiş`;
  posVipBanner.classList.toggle("hidden", !isVip);
  giftWrapStatus.classList.add("hidden");
  posTotalAmount.textContent = formatTRY(totalPrice);
  receiptStylistLine.textContent = `${employeeConfig.role === "cashier" ? "Kasiyer" : "Stilistiniz"}: ${employeeConfig.name}`;

  if (posDialogueBox) {
    posDialogueBox.classList.add("hidden");
    posDialogueBox.classList.remove("is-error");
  }
  if (posDialogueWho) posDialogueWho.textContent = `${customer.name}:`;
  if (posDialogueReply) posDialogueReply.textContent = `“${customer.paymentReplyText}”`;
  if (posProcessingBanner) posProcessingBanner.classList.add("hidden");

  renderPosItemsUI();
  posOverlay.classList.add("active");
}

function renderPosItemsUI() {
  posItemsList.innerHTML = state.pos.items
    .map((it, idx) => {
      const done = idx < state.pos.scannedCount;
      return `<div class="pos-item-row ${done ? "scanned" : ""}"><span>${done ? "✓ " : ""}${it.name}</span><strong>${formatTRY(it.price)}</strong></div>`;
    })
    .join("");

  const curItem = state.pos.items[state.pos.scannedCount];
  barcodeCodeText.textContent = curItem ? curItem.barcode : "TÜM BARKODLAR OKUTULDU ✓";

  const allScanned = state.pos.scannedCount >= state.pos.items.length;
  const needsWrap = allScanned && state.pos.giftWrapRequired && !state.pos.giftWrapped;
  const readyForDialogue = allScanned && !needsWrap;
  const asked = Boolean(state.pos.paymentAsked);
  const processing = Boolean(state.pos.isProcessingPayment);

  posScanBtn.classList.toggle("hidden", allScanned || processing);
  posGiftWrapBtn.classList.toggle("hidden", !needsWrap || processing);
  if (posAskPaymentBtn) {
    posAskPaymentBtn.classList.toggle("hidden", !(readyForDialogue && !asked && !processing));
  }
  if (posDialogueBox) {
    posDialogueBox.classList.toggle("hidden", !(readyForDialogue && asked));
  }
  if (posPayButtons) {
    posPayButtons.classList.toggle("hidden", !(readyForDialogue && asked && !processing));
  }
  if (posPayCashBtn) posPayCashBtn.disabled = processing;
  if (posPayCardBtn) posPayCardBtn.disabled = processing;
}

function scanNextBarcode() {
  if (state.pausedModal !== "pos" || state.pos.isProcessingPayment) return;
  if (state.pos.scannedCount >= state.pos.items.length) return;
  state.pos.scannedCount += 1;
  playBarcodeBeepSound();
  barcodeLaser.classList.remove("active", "flash");
  void barcodeLaser.offsetWidth;
  barcodeLaser.classList.add("active", "flash");
  renderPosItemsUI();
}

function applyGiftWrap() {
  if (state.pausedModal !== "pos" || state.pos.isProcessingPayment) return;
  if (state.pos.giftWrapped) return;
  state.pos.giftWrapped = true;
  playRibbonSound();
  giftWrapStatus.classList.remove("hidden");
  renderPosItemsUI();
}

function askCustomerPaymentMethod() {
  if (state.pausedModal !== "pos" || state.pos.isProcessingPayment || state.pos.paymentAsked) return;
  if (state.pos.scannedCount < state.pos.items.length) return;
  if (state.pos.giftWrapRequired && !state.pos.giftWrapped) return;

  state.pos.paymentAsked = true;
  playOrderAcceptSound();

  const customer = getCustomerById(state.pos.customerUid);
  if (customer) {
    const shortBubble = state.pos.expectedPaymentMethod === "cash" ? "💵 NAKİT" : "💳 KART / POS";
    spawnFloating3DText(customer.x, 3.05, customer.z, shortBubble, "gold", customer.floor);
  }
  renderPosItemsUI();
}

function submitCashierPayment(chosenMethod) {
  if (state.pausedModal !== "pos" || state.pos.isProcessingPayment || !state.pos.paymentAsked) return;
  const customer = getCustomerById(state.pos.customerUid);
  const expected = state.pos.expectedPaymentMethod;

  // Yanlış ödeme yöntemi seçilirse uyarı + mevcut -8 P cezası!
  if (chosenMethod !== expected) {
    const popupX = customer ? customer.x : player.x;
    const popupZ = customer ? customer.z : player.z;
    const msg =
      expected === "cash"
        ? `Müşteri nakit ödemek istiyor! (${SCORE_WRONG_ITEM} P)`
        : `Müşteri kartla ödemek istiyor! (${SCORE_WRONG_ITEM} P)`;
    applyWrongItemPenalty(popupX, popupZ, msg);
    if (posDialogueBox) {
      posDialogueBox.classList.remove("is-error");
      void posDialogueBox.offsetWidth;
      posDialogueBox.classList.add("is-error");
    }
    return;
  }

  // Doğru yöntem seçildi: kısa POS / kasa onayı ardından satışı tamamla
  state.pos.paymentMethod = chosenMethod;
  state.pos.isProcessingPayment = true;
  playReceiptAndRegisterSound();

  if (posDialogueBox) posDialogueBox.classList.remove("is-error");
  if (posProcessingBanner) {
    posProcessingBanner.textContent =
      chosenMethod === "cash"
        ? "💵 Nakit ödeme alınıyor, fiş yazdırılıyor..."
        : "💳 POS temassız onay alındı, fiş yazdırılıyor...";
    posProcessingBanner.classList.remove("hidden");
  }
  renderPosItemsUI();

  const delayMs = prefersReducedMotion ? 0 : 340;
  if (delayMs === 0) {
    completePosSale();
  } else {
    const activeUid = state.pos.customerUid;
    window.setTimeout(() => {
      if (state.pausedModal === "pos" && state.pos.customerUid === activeUid && state.pos.isProcessingPayment) {
        completePosSale();
      }
    }, delayMs);
  }
}

function completePosSale() {
  if (state.pausedModal !== "pos") return;
  const customer = getCustomerById(state.pos.customerUid);
  const { totalPrice, isVip, paymentMethod } = state.pos;

  state.pos.isProcessingPayment = false;
  if (posProcessingBanner) posProcessingBanner.classList.add("hidden");
  posOverlay.classList.remove("active");
  state.pausedModal = null;

  let scoreAdded = false;

  if (!customer || !customer.revenueRecorded) {
    state.revenue += totalPrice;
    state.leaderboard.player.revenue += totalPrice;
    if (customer) customer.revenueRecorded = true;
  }

  if (!customer || !customer.checkoutRewarded) {
    scoreAdded = addScore(SCORE_CHECKOUT_DONE);
    if (scoreAdded) {
      if (customer) customer.checkoutRewarded = true;
      incrementCombo();
      state.totalSales += 1;
      state.leaderboard.player.sales += 1;
    }
  }

  const popupX = customer ? customer.x : player.x;
  const popupZ = customer ? customer.z : player.z;
  const popupFloor = customer ? customer.floor : state.currentFloor;

  if (customer) {
    customer.status = "leaving";
    customer.queueSlot = -1;
    customer.claimedBy = null;
    customer.targetX = 0;
    customer.targetZ = 11.2;
    refreshCustomerBubble(customer);
    reorganizeDeskQueue(customer.section);
  }
  if (scoreAdded) {
    spawnPointsPopup(popupX, popupZ, SCORE_CHECKOUT_DONE, "", popupFloor, isVip ? "gold" : "green");
  }
  spawnFloating3DText(popupX, 2.35, popupZ, `+${formatTRY(totalPrice)}`, "green", popupFloor);

  if (customer && state.activeCustomerId === customer.uid) state.activeCustomerId = null;
  if (state.totalSales >= 1) finishShiftBtn.classList.remove("hidden");

  if (scoreAdded) {
    showToast(
      isVip
        ? `👑 VIP Satış tamamlandı (${paymentMethod === "cash" ? "Nakit" : "Kart / POS"})! +${SCORE_CHECKOUT_DONE} P • +${formatTRY(totalPrice)}`
        : `Ödeme alındı (${paymentMethod === "cash" ? "Nakit" : "Kart / POS"})! +${SCORE_CHECKOUT_DONE} P • +${formatTRY(totalPrice)}`,
      "success"
    );
  } else {
    showToast(`Ödeme alındı! +${formatTRY(totalPrice)} Ciro`, "success");
  }

  updateHUD();
  updateLeaderboardUI(true);
  updateTopbarObjective();
  updateFloatingActionUI();
  if (scoreAdded) checkScoreLevelUp(620);
}

function openRackActionMenu(item) {
  if (!item || state.phase !== "playing" || state.pausedModal || state.floorTransitioning) return;
  state.selectedRackItem = item;
  const secMeta = STORE_SECTIONS[item.section];
  const isMessy = Boolean(state.messyRacks[item.id]);

  if (rackActionSection) {
    rackActionSection.textContent = `${secMeta ? secMeta.signTitle : "ZARA"} • REYON`;
  }
  if (rackActionName) rackActionName.textContent = item.name;
  if (rackActionPrice) rackActionPrice.textContent = formatTRY(item.price);
  if (rackActionState) {
    rackActionState.textContent = isMessy ? "DAĞINIK REYON" : "DÜZENLİ";
    rackActionState.classList.toggle("is-messy", isMessy);
  }
  if (rackTidyBtnLabel) {
    rackTidyBtnLabel.textContent = isMessy ? `Reyonu Düzenle (+${SCORE_TIDY_RACK} P)` : "Reyonu Düzenle";
  }
  if (rackTidyBtn) rackTidyBtn.classList.toggle("is-messy-action", isMessy);
  if (rackActionMenu) rackActionMenu.classList.remove("hidden");
  updateFloatingActionUI();
}

function closeRackActionMenu() {
  const wasOpen = state.selectedRackItem !== null;
  state.selectedRackItem = null;
  if (rackActionMenu) rackActionMenu.classList.add("hidden");
  if (wasOpen) updateFloatingActionUI();
}

function handleTakeItemAction(item) {
  closeRackActionMenu();
  if (!item || state.phase !== "playing" || state.pausedModal || state.floorTransitioning) return;
  if (!isItemUnlocked(item)) {
    showToast(`🔒 "${item.name}" — Seviye ${item.unlockLevel} olduğunuzda koleksiyona açılır!`, "info");
    return;
  }

  const active = getCustomerById(state.activeCustomerId);
  // Aktif müşteri yoksa asla "reyon düzenlendi" dalına girme → doğrudan Yanlış Ürün (-8 P)!
  if (!active || active.status !== "order_active") {
    applyWrongItemPenalty(
      item.x,
      item.z,
      `Yanlış Ürün! Aktif bir müşteri isteği olmadan ürün alınamaz. (${SCORE_WRONG_ITEM} P)`
    );
    return;
  }

  const needed = getNeededItemIds(active);
  if (state.carriedItems.includes(item.id)) {
    showToast(`"${item.name}" zaten elinizde ✓ — ${active.name}'a götürün.`, "info");
    return;
  }

  const missingFromHands = needed.filter((id) => !state.carriedItems.includes(id));
  if (missingFromHands.includes(item.id)) {
    state.carriedItems.push(item.id);
    playPickupSound();

    // Aşama 1: Reyonda doğru parçayı bulup alma → anında +10 P!
    if (!Array.isArray(active.foundRewardedIds)) active.foundRewardedIds = [];
    let foundAdded = false;
    if (!active.foundRewardedIds.includes(item.id)) {
      foundAdded = addScore(SCORE_ITEM_FOUND);
      if (foundAdded) {
        active.foundRewardedIds.push(item.id);
        const reqIds =
          Array.isArray(active.requestedItems) && active.requestedItems.length > 0
            ? active.requestedItems
            : active.order.requiredIds;
        if (reqIds.every((id) => active.foundRewardedIds.includes(id))) {
          active.foundRewarded = true;
        }
        spawnPointsPopup(player.x, player.z, SCORE_ITEM_FOUND, "", item.floor, "green");
        updateLeaderboardUI(false);
        checkScoreLevelUp(550);
      }
    }

    spawnFloating3DText(item.x, 2.35, item.z, "ALINDI ✓", "green", item.floor);
    refreshCustomerBubble(active);
    const stillLeft = needed.filter((id) => !state.carriedItems.includes(id));
    const foundTag = foundAdded ? ` (+${SCORE_ITEM_FOUND} P)` : "";
    showToast(
      stillLeft.length > 0
        ? `"${item.name}" bulundu${foundTag} ✓ Sıradaki: ${getItemById(stillLeft[0]).name}`
        : `"${item.name}" bulundu${foundTag} ✓ ${active.name}'a teslim edin.`,
      "success"
    );
    updateTopbarObjective();
    updateFloatingActionUI();
    return;
  }

  // Müşterinin istediği ürün değil → asla reyon düzenlemeye girmez, doğrudan Yanlış Ürün! (-8 P)
  applyWrongItemPenalty(
    item.x,
    item.z,
    `Yanlış Ürün! ${active.name} bu ürünü istemedi. (${SCORE_WRONG_ITEM} P)`
  );
}

function handleTidyRackAction(item) {
  closeRackActionMenu();
  if (!item || state.phase !== "playing" || state.pausedModal || state.floorTransitioning) return;
  if (!isItemUnlocked(item)) {
    showToast(`🔒 "${item.name}" — Seviye ${item.unlockLevel} olduğunuzda koleksiyona açılır!`, "info");
    return;
  }
  if (state.messyRacks[item.id]) {
    tidyRack(item);
  } else {
    showToast("Bu reyon zaten düzenli.", "info");
  }
}

function handleInteract(target) {
  if (!target || state.phase !== "playing" || state.pausedModal || state.floorTransitioning) return;
  if (target.type !== "item") closeRackActionMenu();

  if (target.type === "escalator") {
    switchFloor(state.currentFloor === 0 ? 1 : 0);
    return;
  }

  if (target.type === "brochure") {
    openBrochureModal();
    return;
  }

  if (target.type === "espresso") {
    if (!state.espresso.available) return;
    state.espresso.available = false;
    state.espresso.boostTimer = ESPRESSO_DURATION;
    state.espresso.respawnTimer = ESPRESSO_DURATION + ESPRESSO_RESPAWN_DELAY;
    playEspressoSound();
    spawnFloating3DText(ESPRESSO_POS.x, 2.4, ESPRESSO_POS.z, "☕ ESPRESSO HIZ!", "gold", state.currentFloor);
    showToast("☕ Espresso alındı! 10 saniye ekstra hız.", "gold");
    updateEspressoVisuals();
    return;
  }

  if (target.type === "staff") {
    const s = target.ref;
    const q = s.quotes[s.quoteIdx % s.quotes.length];
    s.quoteIdx += 1;
    playOrderAcceptSound();
    showToast(`${s.label}: "${q}"`, "info");
    return;
  }

  if (target.type === "desk") {
    const desk = target.ref;
    if (!isDeskPlayerManaged(desk.section)) {
      const npc = state.staff.find((s) => s.role === "cashier" && s.section === desk.section);
      showToast(
        `${npc ? npc.label : "NPC Kasiyer"} bu kasada ödemeleri otomatik yürütüyor.`,
        "info"
      );
      return;
    }
    if (desk.type === "returns") {
      const retCust = getQueuedCustomersForSection("womenTrf").find((c) => c.status === "trf_return");
      if (retCust) {
        openReturnModal(retCust);
      } else {
        const posCust = getQueuedCustomersForSection("womenTrf").find((c) => c.status === "at_checkout");
        if (posCust) openPosModal(posCust);
        else showToast("TRF İade & Değişim Kasası'nda bekleyen misafir yok.", "info");
      }
      return;
    }
    const waitingPos = getQueuedCustomersForSection(desk.section).find((c) => c.status === "at_checkout");
    if (waitingPos) {
      openPosModal(waitingPos);
    } else {
      showToast(`${desk.label} şu an boş — ödeme bekleyen müşteri geldiğinde işlem alabilirsiniz.`, "info");
    }
    return;
  }

  if (target.type === "customer") {
    const c = target.ref;
    if (c.status === "trf_return") {
      if (!isDeskPlayerManaged("womenTrf")) {
        showToast("TRF İade & Değişim Kasası'nda NPC kasiyer işlemi otomatik tamamlıyor.", "info");
        return;
      }
      openReturnModal(c);
      return;
    }
    if (c.status === "at_checkout") {
      if (!isDeskPlayerManaged(c.section)) {
        showToast("Bu kasada NPC kasiyer ödemeyi otomatik tamamlıyor.", "info");
        return;
      }
      openPosModal(c);
      return;
    }
    if (c.status === "waiting_order") {
      claimCustomerByPlayer(c);
      return;
    }
    if (c.status === "order_active") {
      // Tek Aktif Müşteri Kilidi: aktif müşteri varken başka bir müşteriye geçilemez
      const locked = getLockedActiveCustomer();
      if (locked && locked.uid !== c.uid) {
        showToast("Önce elindeki müşteriyle işini bitir!", "info");
        return;
      }
      if (!locked) {
        state.activeCustomerId = c.uid;
        refreshCustomerBubble(c);
        updateTopbarObjective();
        updateFloatingActionUI();
      }

      const needed = getNeededItemIds(c);
      const matching = state.carriedItems.filter((id) => needed.includes(id));

      if (matching.length === 0) {
        if (state.carriedItems.length > 0) {
          applyWrongItemPenalty(player.x, player.z, `Yanlış parça! ${c.name} bu ürünü istemedi. (${SCORE_WRONG_ITEM} P)`);
          return;
        }
        const missing = needed.map((id) => getItemById(id)?.name).join(" + ");
        showToast(`${c.name} "${missing}" bekliyor.`, "info");
        return;
      }

      matching.forEach((id) => {
        if (!c.order.deliveredIds.includes(id)) c.order.deliveredIds.push(id);
      });
      state.carriedItems = state.carriedItems.filter((id) => !matching.includes(id));

      const left = getNeededItemIds(c);
      if (left.length > 0) {
        playPickupSound();
        refreshCustomerBubble(c);
        showToast(`Parça teslim edildi ✓ Kalan: ${left.map((i) => getItemById(i)?.name).join(" + ")}`, "gold");
        updateTopbarObjective();
        updateFloatingActionUI();
        return;
      }

      // Aşama 2: Tüm istenen parçalar müşteriye teslim edildi → anında +25 P!
      c.styledByPlayer = true;
      c.styledPatienceBonus = getPatienceBonus(c);

      let scoreAdded = false;
      if (!c.deliveredRewarded) {
        scoreAdded = addScore(SCORE_ITEM_DELIVERED);
        if (scoreAdded) {
          c.deliveredRewarded = true;
          incrementCombo();
          spawnPointsPopup(c.x, c.z, SCORE_ITEM_DELIVERED, "", c.floor, c.isVip ? "gold" : "green");
        }
      }

      if (state.activeCustomerId === c.uid) {
        state.activeCustomerId = null;
      }

      const pointsTag = scoreAdded ? ` +${SCORE_ITEM_DELIVERED} P!` : "";
      const cabin = pickFreeFittingCabin(c);
      if (cabin) {
        sendCustomerToFitting(c, cabin);
        playOrderAcceptSound();
        spawnFloating3DText(c.x, 2.35, c.z, "→ DENEME KABİNİNE", "gold", c.floor);
        showToast(
          employeeConfig.role === "floor"
            ? `${c.name} kabine geçiyor!${pointsTag} Kasa bitince +${SCORE_CHECKOUT_DONE} P ve ciro eklenecek.`
            : `${c.name} kıyafeti denemek için Deneme Kabinine geçiyor!${pointsTag}`,
          "success"
        );
      } else {
        sendCustomerToCheckoutQueue(c);
        playOrderAcceptSound();
        spawnFloating3DText(c.x, 2.35, c.z, "→ KASAYA GEÇİYOR", "gold", c.floor);
        showToast(
          employeeConfig.role === "floor"
            ? `${c.name} kasaya geçiyor!${pointsTag} NPC kasiyer ödemeyi bitirince +${SCORE_CHECKOUT_DONE} P eklenecek.`
            : orderHasTryOnGarment(c.order)
              ? `${c.name} kombine bayıldı ve kasaya geçiyor!${pointsTag}`
              : `${c.name} parfüm/aksesuar seçimine bayıldı, doğrudan kasaya geçiyor!${pointsTag}`,
          "success"
        );
      }
      updateHUD();
      updateLeaderboardUI(true);
      updateTopbarObjective();
      updateFloatingActionUI();
      if (scoreAdded) checkScoreLevelUp(600);
      return;
    }
    return;
  }

  if (target.type === "item") {
    const item = target.ref;
    if (!isItemUnlocked(item)) {
      showToast(`🔒 "${item.name}" — Seviye ${item.unlockLevel} olduğunuzda koleksiyona açılır!`, "info");
      return;
    }
    openRackActionMenu(item);
    return;
  }
}

/* ============================================================================
   GÜNCELLEME DÖNGÜLERİ (DELTA TIME — OYUNCU, KAMERA, MÜŞTERİLER, PERSONEL)
   ============================================================================ */
/* ============================================================================
   AKILLI KORİDOR YOL BULUCU & AABB ÇARPIŞMA ÖNLEME (SIFIR CLIPPING!)
   ============================================================================ */
function collidesWithObstacles(floor, x, z, extraPad = 0) {
  if (Math.abs(x) > WORLD_HALF_W || Math.abs(z) > WORLD_HALF_D) return true;
  // Merdiven arka bloğuna çarpma engeli (ön giriş açık)
  if (x > -1.75 - extraPad && x < 1.75 + extraPad && z < -8.0 + extraPad && z > -11.6) return true;
  const boxes = floorCollisionBoxes[floor] || [];
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (x >= b.minX - extraPad && x <= b.maxX + extraPad && z >= b.minZ - extraPad && z <= b.maxZ + extraPad) {
      return true;
    }
  }
  return false;
}

function segmentClearOfObstacles(floor, x1, z1, x2, z2, extraPad = 0) {
  const dist = Math.hypot(x2 - x1, z2 - z1);
  if (dist < 0.05) return !collidesWithObstacles(floor, x2, z2, extraPad);
  const steps = Math.max(2, Math.ceil(dist / 0.34));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const sx = x1 + (x2 - x1) * t;
    const sz = z1 + (z2 - z1) * t;
    if (collidesWithObstacles(floor, sx, sz, extraPad)) return false;
  }
  return true;
}

function buildCorridorGraph(floor) {
  const nodes = CORRIDOR_WAYPOINT_COORDS.filter((pt) => !collidesWithObstacles(floor, pt.x, pt.z, 0.04));
  const adj = nodes.map(() => []);
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const d = Math.hypot(b.x - a.x, b.z - a.z);
      // Yalnızca komşu koridor düğümleri arasında engelsiz düz hat varsa bağla
      if (d <= 6.2 && segmentClearOfObstacles(floor, a.x, a.z, b.x, b.z, 0.04)) {
        adj[i].push({ idx: j, cost: d });
        adj[j].push({ idx: i, cost: d });
      }
    }
  }
  floorCorridorGraphs[floor] = { nodes, adj };
}

function computeCorridorPath(floor, sx, sz, tx, tz) {
  // Doğrudan düz hat 100% engelsizse kestirme koridordan git
  if (segmentClearOfObstacles(floor, sx, sz, tx, tz, 0.02)) {
    return [{ x: tx, z: tz }];
  }

  const graph = floorCorridorGraphs[floor];
  if (!graph || graph.nodes.length === 0) return [{ x: tx, z: tz }];
  const { nodes, adj } = graph;
  const n = nodes.length;

  // Başlangıç ve hedefe engelsiz görüş hattı olan en yakın koridor düğümlerini bul
  const startNeighbors = [];
  const goalSet = new Map();
  let bestStartIdx = 0, bestStartD = Infinity;
  let bestGoalIdx = 0, bestGoalD = Infinity;

  for (let i = 0; i < n; i++) {
    const nd = nodes[i];
    const ds = Math.hypot(nd.x - sx, nd.z - sz);
    const dg = Math.hypot(nd.x - tx, nd.z - tz);
    if (ds < bestStartD) { bestStartD = ds; bestStartIdx = i; }
    if (dg < bestGoalD) { bestGoalD = dg; bestGoalIdx = i; }
    if (ds <= 7.5 && segmentClearOfObstacles(floor, sx, sz, nd.x, nd.z, 0.0)) {
      startNeighbors.push({ idx: i, cost: ds });
    }
    if (dg <= 7.5 && segmentClearOfObstacles(floor, nd.x, nd.z, tx, tz, 0.0)) {
      goalSet.set(i, dg);
    }
  }
  if (startNeighbors.length === 0) startNeighbors.push({ idx: bestStartIdx, cost: bestStartD });
  if (goalSet.size === 0) goalSet.set(bestGoalIdx, bestGoalD);

  // Dijkstra en kısa açık koridor rotası (<0.05 ms)
  const distArr = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const visited = new Array(n).fill(false);

  startNeighbors.forEach(({ idx, cost }) => {
    if (cost < distArr[idx]) distArr[idx] = cost;
  });

  let chosenGoal = -1;
  let bestTotal = Infinity;

  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      if (!visited[i] && distArr[i] < best) {
        best = distArr[i];
        u = i;
      }
    }
    if (u === -1) break;
    visited[u] = true;

    if (goalSet.has(u)) {
      const total = distArr[u] + goalSet.get(u);
      if (total < bestTotal) {
        bestTotal = total;
        chosenGoal = u;
      }
    }

    const edges = adj[u];
    for (let e = 0; e < edges.length; e++) {
      const v = edges[e].idx;
      const nd = distArr[u] + edges[e].cost;
      if (nd < distArr[v]) {
        distArr[v] = nd;
        prev[v] = u;
      }
    }
  }

  if (chosenGoal === -1) return [{ x: tx, z: tz }];

  const path = [];
  let cur = chosenGoal;
  while (cur !== -1) {
    path.push({ x: nodes[cur].x, z: nodes[cur].z });
    cur = prev[cur];
  }
  path.reverse();
  path.push({ x: tx, z: tz });
  return path;
}

function pushOutOfObstacleIfNeeded(floor, ent) {
  if (!collidesWithObstacles(floor, ent.x, ent.z, 0)) return;
  const boxes = floorCollisionBoxes[floor] || [];
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (ent.x >= b.minX && ent.x <= b.maxX && ent.z >= b.minZ && ent.z <= b.maxZ) {
      const dLeft = Math.abs(ent.x - b.minX);
      const dRight = Math.abs(b.maxX - ent.x);
      const dTop = Math.abs(ent.z - b.minZ);
      const dBot = Math.abs(b.maxZ - ent.z);
      const m = Math.min(dLeft, dRight, dTop, dBot);
      if (m === dLeft) ent.x = b.minX - 0.08;
      else if (m === dRight) ent.x = b.maxX + 0.08;
      else if (m === dTop) ent.z = b.minZ - 0.08;
      else ent.z = b.maxZ + 0.08;
      return;
    }
  }
}

function updatePlayerAndCamera(dt) {
  if (state.floorTransitioning) return;
  if (state.escalatorCooldown > 0) state.escalatorCooldown = Math.max(0, state.escalatorCooldown - dt);

  let mx = 0;
  let mz = 0;
  if (state.keys.left) mx -= 1;
  if (state.keys.right) mx += 1;
  if (state.keys.up) mz -= 1;
  if (state.keys.down) mz += 1;

  if (mx !== 0 || mz !== 0) {
    state.walkTarget = null;
  } else if (state.walkTarget) {
    const dx = state.walkTarget.x - player.x;
    const dz = state.walkTarget.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.35) {
      mx = dx / dist;
      mz = dz / dist;
    } else {
      const targetObj = state.walkTarget.target || null;
      state.walkTarget = null;
      if (targetObj) {
        updateProximity();
        handleInteract(targetObj);
      }
    }
  }

  const len = Math.hypot(mx, mz);
  const wantsSprint = state.keys.sprint && len > 0;
  const canSprint = !state.sprint.exhausted && state.sprint.energy > 0;
  state.sprint.isSprinting = wantsSprint && canSprint;

  if (state.sprint.isSprinting) {
    const drain = state.espresso.boostTimer > 0 ? SPRINT_DRAIN_PER_SEC * 0.5 : SPRINT_DRAIN_PER_SEC;
    state.sprint.energy = Math.max(0, state.sprint.energy - drain * dt);
    if (state.sprint.energy <= 0) {
      state.sprint.exhausted = true;
      state.sprint.isSprinting = false;
    }
  } else {
    const regen = len > 0 ? SPRINT_REGEN_WALK_PER_SEC : SPRINT_REGEN_IDLE_PER_SEC;
    state.sprint.energy = Math.min(100, state.sprint.energy + regen * dt);
    if (state.sprint.exhausted && state.sprint.energy >= SPRINT_EXHAUST_RECOVER) {
      state.sprint.exhausted = false;
    }
  }
  sprintEnergyFill.style.width = `${Math.round(state.sprint.energy)}%`;
  sprintBadge.classList.toggle("active", state.sprint.isSprinting);
  sprintBadge.classList.toggle("exhausted", state.sprint.exhausted);

  if (state.espresso.boostTimer > 0) {
    player.speed = state.sprint.isSprinting ? ESPRESSO_SPRINT_SPEED : ESPRESSO_PLAYER_SPEED;
  } else {
    player.speed = state.sprint.isSprinting ? SPRINT_PLAYER_SPEED : BASE_PLAYER_SPEED;
  }

  if (len > 0) {
    mx /= len;
    mz /= len;
    const nx = player.x + mx * player.speed * dt;
    const nz = player.z + mz * player.speed * dt;
    if (!collidesWithObstacles(state.currentFloor, nx, player.z)) player.x = nx;
    if (!collidesWithObstacles(state.currentFloor, player.x, nz)) player.z = nz;

    const targetAngle = Math.atan2(mx, mz);
    player.facingAngle = targetAngle;
    player.isMoving = true;
    const animRate = state.sprint.isSprinting || state.espresso.boostTimer > 0 ? 11 : 7.6;
    player.walkCycle += dt * animRate;

    state.stepTimer += dt;
    const stepInt = state.sprint.isSprinting ? 0.27 : 0.39;
    if (state.stepTimer >= stepInt) {
      state.stepTimer = 0;
      playFootstepSound();
    }
  } else {
    player.isMoving = false;
  }

  // Merdiven giriş pedine yürüyerek de kat değiştirme
  if (state.escalatorCooldown <= 0 && Math.hypot(player.x - ESCALATOR_POS.x, player.z - (ESCALATOR_POS.z + 2.3)) < 1.35) {
    switchFloor(state.currentFloor === 0 ? 1 : 0);
    return;
  }

  // 3D Oyuncu Animasyonu
  if (playerMeshRefs.group) {
    playerMeshRefs.group.position.set(player.x, 0, player.z);
    playerMeshRefs.bodyGroup.rotation.y = player.facingAngle;
    const swing = player.isMoving ? Math.sin(player.walkCycle) * 0.45 : 0;
    const bob = prefersReducedMotion
      ? 0
      : player.isMoving
        ? Math.abs(Math.sin(player.walkCycle)) * 0.08
        : Math.sin(state.elapsed * 2.2) * 0.015;
    playerMeshRefs.bodyGroup.position.y = bob;
    playerMeshRefs.leftLeg.rotation.x = swing;
    playerMeshRefs.rightLeg.rotation.x = -swing;
    playerMeshRefs.leftArm.rotation.x = -swing * 0.7;
    playerMeshRefs.rightArm.rotation.x = swing * 0.7;
    playerMeshRefs.bagMesh.visible = state.carriedItems.length > 0;
    if (playerMeshRefs.ringMesh) {
      const s = prefersReducedMotion ? 1 : 1 + Math.sin(state.elapsed * 3.5) * 0.05;
      playerMeshRefs.ringMesh.scale.set(s, s, 1);
    }
  }

  // ~45° Yakın & Net İzometrik 3D Kamera Takibi
  const desiredCamX = Math.max(-11.0, Math.min(11.0, player.x * 0.84));
  const desiredCamZ = Math.max(4.5, Math.min(22.5, player.z + 13.0));
  const smooth = 1 - Math.exp(-6.8 * dt);
  camera.position.x += (desiredCamX - camera.position.x) * smooth;
  camera.position.y += (13.8 - camera.position.y) * smooth;
  camera.position.z += (desiredCamZ - camera.position.z) * smooth;
  camera.lookAt(camera.position.x * 0.9, 0.9, camera.position.z - 12.8);

  updateFloorAndZoneHUD();
}

function updateFloorAndZoneHUD() {
  const sec = getSectionAt(state.currentFloor, player.x);
  if (metaFloorBadge) metaFloorBadge.textContent = FLOORS[state.currentFloor].label;
  if (metaZoneText) metaZoneText.textContent = sec.name;
}

function move3DEntityToward(ent, tx, tz, speed, dt) {
  const floor = typeof ent.floor === "number" ? ent.floor : state.currentFloor;
  pushOutOfObstacleIfNeeded(floor, ent);

  // Hedef değiştiğinde açık koridor düğümleri üzerinden engelsiz rota hesapla
  if (
    !Array.isArray(ent._path) ||
    ent._pathFloor !== floor ||
    Math.abs((ent._pathTargetX ?? Infinity) - tx) > 0.12 ||
    Math.abs((ent._pathTargetZ ?? Infinity) - tz) > 0.12
  ) {
    ent._path = computeCorridorPath(floor, ent.x, ent.z, tx, tz);
    ent._pathFloor = floor;
    ent._pathTargetX = tx;
    ent._pathTargetZ = tz;
    ent._stuckTimer = 0;
  }

  const wp = ent._path.length > 0 ? ent._path[0] : { x: tx, z: tz };
  const isFinal = ent._path.length <= 1;
  const dx = wp.x - ent.x;
  const dz = wp.z - ent.z;
  const dist = Math.hypot(dx, dz);
  const step = speed * dt;

  if (dist <= Math.max(isFinal ? 0.24 : 0.34, step * 1.15)) {
    if (!collidesWithObstacles(floor, wp.x, wp.z, 0)) {
      ent.x = wp.x;
      ent.z = wp.z;
    }
    if (ent._path.length > 1) {
      ent._path.shift();
      ent._stuckTimer = 0;
      return false;
    }
    ent._path = null;
    ent._stuckTimer = 0;
    return true;
  }

  // Birincil yön + gerçek zamanlı AABB engel kaçınma / yumuşak etrafından kayma (steering)
  const dirX = dx / dist;
  const dirZ = dz / dist;
  let moved = false;
  let moveX = dirX;
  let moveZ = dirZ;

  const tryMove = (vx, vz) => {
    const nx = ent.x + vx * step;
    const nz = ent.z + vz * step;
    if (!collidesWithObstacles(floor, nx, nz, 0)) {
      ent.x = nx;
      ent.z = nz;
      moveX = vx;
      moveZ = vz;
      return true;
    }
    return false;
  };

  if (tryMove(dirX, dirZ)) {
    moved = true;
  } else {
    // 1) AABB kenarından yumuşak eksen kayması veya açılı yönlendirme (±35°, ±65°, ±90°)
    const baseAngle = Math.atan2(dirZ, dirX);
    const offsets = [0.55, -0.55, 1.05, -1.05, 1.52, -1.52];
    let bestCand = null;
    let bestScore = Infinity;
    for (let i = 0; i < offsets.length; i++) {
      const ang = baseAngle + offsets[i];
      const vx = Math.cos(ang);
      const vz = Math.sin(ang);
      const nx = ent.x + vx * step;
      const nz = ent.z + vz * step;
      if (!collidesWithObstacles(floor, nx, nz, 0)) {
        const score = Math.hypot(wp.x - nx, wp.z - nz);
        if (score < bestScore) {
          bestScore = score;
          bestCand = { nx, nz, vx, vz };
        }
      }
    }
    if (bestCand) {
      ent.x = bestCand.nx;
      ent.z = bestCand.nz;
      moveX = bestCand.vx;
      moveZ = bestCand.vz;
      moved = true;
    } else {
      // 2) Bağımsız eksen kayması denemesi
      if (!collidesWithObstacles(floor, ent.x + dirX * step, ent.z, 0)) {
        ent.x += dirX * step;
        moveX = dirX;
        moveZ = 0;
        moved = true;
      } else if (!collidesWithObstacles(floor, ent.x, ent.z + dirZ * step, 0)) {
        ent.z += dirZ * step;
        moveX = 0;
        moveZ = dirZ;
        moved = true;
      }
    }
  }

  if (moved) {
    ent._stuckTimer = 0;
    ent.facingAngle = Math.atan2(moveX, moveZ);
    ent.walkCycle += dt * Math.max(2.8, speed * 2.6);
  } else {
    ent._stuckTimer = (ent._stuckTimer || 0) + dt;
    if (ent._stuckTimer > 0.65) {
      // Sıkışma riskinde açık koridordan taze rota hesapla
      ent._path = computeCorridorPath(floor, ent.x, ent.z, tx, tz);
      ent._stuckTimer = 0;
    }
  }
  return false;
}

function animateCharacterMesh(meshRefs, ent, isMoving) {
  if (!meshRefs || !meshRefs.group) return;
  meshRefs.group.position.set(ent.x, 0, ent.z);
  meshRefs.bodyGroup.rotation.y = ent.facingAngle;
  const swing = isMoving ? Math.sin(ent.walkCycle) * 0.42 : 0;
  const bob = prefersReducedMotion
    ? 0
    : isMoving
      ? Math.abs(Math.sin(ent.walkCycle)) * 0.06
      : Math.sin(state.elapsed * 2 + ent.x) * 0.012;
  meshRefs.bodyGroup.position.y = bob;
  meshRefs.leftLeg.rotation.x = swing;
  meshRefs.rightLeg.rotation.x = -swing;
  meshRefs.leftArm.rotation.x = -swing * 0.65;
  meshRefs.rightArm.rotation.x = swing * 0.65;

  // Yardım bekleyen (!) müşterinin baş üstü ünlem rozeti (prefers-reduced-motion açıksa sabit durur)
  if (meshRefs.labelSprite && typeof meshRefs.baseLabelY === "number") {
    if (ent.status === "waiting_order" && !prefersReducedMotion) {
      meshRefs.labelSprite.position.y =
        meshRefs.baseLabelY + Math.sin(state.elapsed * 3.1 + (ent.uid || 0) * 1.4) * 0.12;
    } else {
      meshRefs.labelSprite.position.y = meshRefs.baseLabelY;
    }
  }

  // Tek Aktif Müşteri Kilidi: seçili/kilitli müşterinin altında ince şampanya altını seçim halkası
  if (meshRefs.ringMesh && !ent.role) {
    const isLockedActive = ent.status === "order_active" && ent.uid === state.activeCustomerId;
    meshRefs.ringMesh.visible = isLockedActive;
    if (isLockedActive) {
      const s = prefersReducedMotion ? 1 : 1 + Math.sin(state.elapsed * 3.8) * 0.055;
      meshRefs.ringMesh.scale.set(s, s, 1);
    }
  }
}

function updateStaff(dt) {
  const speedMult = state.level >= 2 ? 1.1 : 1.0;

  state.staff.forEach((s) => {
    const meshRefs = staffMeshes[s.id];
    if (s.role === "cashier") {
      // Kasiyerler sabit kasalarının arkasında zarif duruşta bekler
      animateCharacterMesh(meshRefs, s, false);
      return;
    }

    // Reyon elemanları: devriye & müşteri kapma yarışı
    if (s.aiState === "racing") {
      const c = getCustomerById(s.targetCustomerUid);
      if (!c || c.status !== "waiting_order" || c.floor !== s.floor) {
        s.aiState = "patrol";
        s.targetCustomerUid = null;
        return;
      }
      const arrived = move3DEntityToward(s, c.x, c.z, RIVAL_BASE_SPEED * speedMult, dt);
      animateCharacterMesh(meshRefs, s, true);
      if (arrived || Math.hypot(c.x - s.x, c.z - s.z) < 1.1) {
        // Rakip müşteriyi kaptı → kendi satışını tamamlar
        c.needsHelp = false;
        c.status = "leaving";
        c.targetX = 0;
        c.targetZ = 11.2;
        refreshCustomerBubble(c);
        s.aiState = "patrol";
        s.targetCustomerUid = null;

        const lbKey = state.leaderboard[s.id] ? s.id : "mert";
        if (state.leaderboard[lbKey]) {
          state.leaderboard[lbKey].sales += 1;
          state.leaderboard[lbKey].score += SCORE_SINGLE_SALE;
        }
        updateLeaderboardUI(true);
        if (s.floor === state.currentFloor) {
          spawnFloating3DText(c.x, 3.0, c.z, `${s.name.toUpperCase()} KAPTI!`, "gold", s.floor);
          showToast(`${s.name}, ${c.name} ile ilgilendi (+1 Satış).`, "info");
        }
      }
      return;
    }

    // Normal Reyon Devriyesi
    if (s.patrol && s.patrol.length > 0) {
      if (s.pauseTimer > 0) {
        s.pauseTimer -= dt;
        animateCharacterMesh(meshRefs, s, false);
      } else {
        const pt = s.patrol[s.patrolIdx % s.patrol.length];
        const arrived = move3DEntityToward(s, pt.x, pt.z, 2.3 * speedMult, dt);
        animateCharacterMesh(meshRefs, s, !arrived);
        if (arrived) {
          s.patrolIdx = (s.patrolIdx + 1) % s.patrol.length;
          s.pauseTimer = 2.4 + Math.random() * 2.2;
        }
      }
    }
  });

  // Haftanın Stilisti panosunun canlı yarışması için diğer ekip arkadaşlarının mağaza içi periyodik satışları
  state.rivalPassiveTimer -= dt;
  if (state.rivalPassiveTimer <= 0) {
    state.rivalPassiveTimer = 24 + Math.random() * 10;
    const rivalIds = ["mert", "elif", "melis", "zeynep"];
    const pick = rivalIds[Math.floor(Math.random() * rivalIds.length)];
    if (state.leaderboard[pick]) {
      state.leaderboard[pick].sales += 1;
      state.leaderboard[pick].score += SCORE_SINGLE_SALE;
      updateLeaderboardUI(true);
    }
  }
}

function updateCustomers(dt) {
  for (let i = state.customers.length - 1; i >= 0; i--) {
    const c = state.customers[i];
    const meshRefs = customerMeshes[c.uid];

    if (c.status === "in_fitting") {
      if (meshRefs) meshRefs.group.visible = false;
      c.fittingTimer -= dt;
      if (c.fittingTimer <= 0) {
        if (c.fittingCabinId) delete state.fittingOccupancy[c.fittingCabinId];
        c.fittingCabinId = null;
        if (meshRefs) meshRefs.group.visible = true;
        sendCustomerToCheckoutQueue(c);
        playFittingCurtainSound();
        if (c.floor === state.currentFloor) {
          spawnFloating3DText(c.x, 2.9, c.z, "♥ HARİKA OLDU!", "green", c.floor);
          showToast(`${c.name} kabinden memnun çıktı, kasaya geçiyor!`, "gold");
        }
        updateTopbarObjective();
      }
      continue;
    }

    if (c.status === "going_to_fitting") {
      const arrived = move3DEntityToward(c, c.targetX, c.targetZ, CUSTOMER_TASK_SPEED, dt);
      animateCharacterMesh(meshRefs, c, !arrived);
      if (arrived) {
        c.status = "in_fitting";
        playFittingCurtainSound();
        updateTopbarObjective();
      }
      continue;
    }

    if (c.status === "going_to_checkout") {
      const arrived = move3DEntityToward(c, c.targetX, c.targetZ, CUSTOMER_TASK_SPEED, dt);
      animateCharacterMesh(meshRefs, c, !arrived);
      if (arrived) {
        c.status = "at_checkout";
        c.patience = 1.0;
        c.patienceMax = CUSTOMER_PATIENCE_DESK_SEC;
        c.patienceBucket = 20;
        c.facingAngle = 0;
        refreshCustomerBubble(c);
        if (
          isDeskPlayerManaged(c.section) &&
          c.floor === state.currentFloor &&
          (c.queueSlot === 0 || c.uid === state.activeCustomerId)
        ) {
          showToast(`${c.name} kasada bekliyor — ödeme almak için Space'e basın!`, "gold");
        }
        updateTopbarObjective();
        updateFloatingActionUI();
      }
      continue;
    }

    if (c.status === "going_to_trf_return") {
      const arrived = move3DEntityToward(c, c.targetX, c.targetZ, CUSTOMER_TASK_SPEED, dt);
      animateCharacterMesh(meshRefs, c, !arrived);
      if (arrived) {
        c.status = "trf_return";
        c.patience = 1.0;
        c.patienceMax = CUSTOMER_PATIENCE_DESK_SEC;
        c.patienceBucket = 20;
        c.facingAngle = 0;
        refreshCustomerBubble(c);
        if (isDeskPlayerManaged("womenTrf") && c.floor === state.currentFloor && c.queueSlot === 0) {
          showToast(`TRF İade & Değişim Kasası'nda ${c.name} bekliyor!`, "gold");
        }
        updateTopbarObjective();
        updateFloatingActionUI();
      }
      continue;
    }

    if (c.status === "leaving") {
      const arrived = move3DEntityToward(c, c.targetX, c.targetZ, CUSTOMER_TASK_SPEED, dt);
      animateCharacterMesh(meshRefs, c, !arrived);
      if (arrived) {
        removeCustomerByIndex(i);
      }
      continue;
    }

    if (c.status === "waiting_order") {
      animateCharacterMesh(meshRefs, c, false);
      // Sabır barı güncellemesi
      c.patience = Math.max(0, c.patience - dt / (c.patienceMax || CUSTOMER_PATIENCE_ORDER_SEC));
      const newBucket = Math.round(c.patience * 20);
      if (newBucket !== c.patienceBucket) {
        c.patienceBucket = newBucket;
        refreshCustomerBubble(c);
      }
      // Reyon çalışanı modunda rakip eleman tepki süresi dolunca yarışa çıkabilir
      if (employeeConfig.role === "floor" && c.floor === state.currentFloor) {
        if (c.raceDelay > 0) {
          c.raceDelay -= dt;
        } else {
          const rival = state.staff.find((s) => s.role === "floor" && s.section === c.section && s.aiState === "patrol");
          if (rival) {
            rival.aiState = "racing";
            rival.targetCustomerUid = c.uid;
          }
        }
      }
      continue;
    }

    if (c.status === "browsing") {
      const arrived = move3DEntityToward(c, c.targetX, c.targetZ, c.speed, dt);
      animateCharacterMesh(meshRefs, c, !arrived);
      if (arrived) {
        // Yardıma ihtiyacı olan (~%80) müşteri reyona ulaştığında başının üstünde (!) açıp yardım bekler
        const waitingInSec = state.customers.filter(
          (o) => o.section === c.section && o.status === "waiting_order"
        ).length;
        if (c.needsHelp && waitingInSec < 3) {
          c.status = "waiting_order";
          c.patience = 1.0;
          c.patienceMax = CUSTOMER_PATIENCE_ORDER_SEC;
          c.patienceBucket = 20;
          assignOrderToCustomer(c, c.isVip, true);
          c.raceDelay = 6.5 + Math.random() * 2.5;
          refreshCustomerBubble(c);
          updateTopbarObjective();
          continue;
        }
        c.pauseTimer -= dt;
        if (c.pauseTimer <= 0) {
          c.pauseTimer = 3.4 + Math.random() * 2.8;
          const nextSpot = pickFreeSectionWaypoint(c.section, c.uid);
          c.targetX = nextSpot.x;
          c.targetZ = nextSpot.z;
        }
      }
      continue;
    }

    // Aktif kilitli müşterinin sabır barı takibi: sabrı tükenirse mağazadan ayrılır ve kilit serbest kalır
    if (c.status === "order_active") {
      c.patience = Math.max(0, c.patience - dt / (c.patienceMax || CUSTOMER_PATIENCE_ORDER_SEC));
      const newBucket = Math.round(c.patience * 20);
      if (newBucket !== c.patienceBucket) {
        c.patienceBucket = newBucket;
        refreshCustomerBubble(c);
      }
      if (c.patience <= 0) {
        if (state.activeCustomerId === c.uid) {
          state.activeCustomerId = null;
          state.carriedItems = [];
          closeRackActionMenu();
        }
        c.status = "leaving";
        c.claimedBy = null;
        c.targetX = 0;
        c.targetZ = 11.2;
        refreshCustomerBubble(c);
        showToast(`${c.name} beklemekten vazgeçip ayrıldı — artık başka bir müşteri seçebilirsin.`, "info");
        updateTopbarObjective();
        updateFloatingActionUI();
      }
      animateCharacterMesh(meshRefs, c, false);
      continue;
    }

    // at_checkout / trf_return sabır çubuğu güncellemesi (NPC işlemdeyken sabır duraklar)
    if ((c.status === "at_checkout" || c.status === "trf_return") && !c.beingCheckedOutByNpc) {
      c.patience = Math.max(0, c.patience - dt / (c.patienceMax || CUSTOMER_PATIENCE_DESK_SEC));
      const newBucket = Math.round(c.patience * 20);
      if (newBucket !== c.patienceBucket) {
        c.patienceBucket = newBucket;
        refreshCustomerBubble(c);
      }
    }

    // at_checkout / trf_return
    animateCharacterMesh(meshRefs, c, false);
  }

  // 1) BÖLÜM BAZLI MİNİMUM SÜREKLİ MÜŞTERİ GARANTİSİ (4 bölümün her biri 4–5 aktif müşteri)
  const chosenSectionId = getPlayerSectionId();
  const isCashierRole = employeeConfig.role === "cashier";

  ALL_SECTION_IDS.forEach((secId) => {
    const fl = STORE_SECTIONS[secId].floor;
    const activeInSec = state.customers.filter((c) => c.section === secId && c.status !== "leaving").length;
    const desiredMin = isCashierRole && secId === chosenSectionId ? SECTION_MAX_CUSTOMERS : SECTION_MIN_CUSTOMERS;

    if (activeInSec < desiredMin) {
      state.sectionSpawnTimers[secId] -= dt;
      if (state.sectionSpawnTimers[secId] <= 0) {
        const isLeft = secId === "men" || secId === "womenBasic";
        const entryPos = { x: isLeft ? -1.4 : 1.4, z: 10.6 };
        const newcomer = createCustomer(fl, secId, "browsing", false, entryPos, -1);
        const dest = pickFreeSectionWaypoint(secId, newcomer.uid);
        newcomer.targetX = dest.x;
        newcomer.targetZ = dest.z;
        state.customers.push(newcomer);
        state.sectionSpawnTimers[secId] =
          isCashierRole && secId === chosenSectionId
            ? 1.8 + Math.random() * 1.2
            : CUSTOMER_SPAWN_INTERVAL_MIN + Math.random() * (CUSTOMER_SPAWN_INTERVAL_MAX - CUSTOMER_SPAWN_INTERVAL_MIN);
      }
    }
  });

  // 2) HİÇBİR KASANIN BOŞ KALMAMASI (4 Kasanın Her Biri İçin Düzenli 1–2 Kişilik Kuyruk)
  ALL_SECTION_IDS.forEach((secId) => {
    const fl = STORE_SECTIONS[secId].floor;
    const isTrf = secId === "womenTrf";
    const isPlayerDesk = isCashierRole && secId === chosenSectionId;
    const queuedCount = getQueuedCustomersForSection(secId).length;
    const targetQueue = isPlayerDesk || isTrf ? DESK_QUEUE_MAX_SLOTS : 1;

    if (queuedCount < targetQueue) {
      state.deskQueueTimers[secId] -= dt;
      if (state.deskQueueTimers[secId] <= 0) {
        // Önce kendi kendine dolaşan (!needsHelp) bir müşteriyi kasaya yönlendir; yoksa yeni kasa müşterisi üret
        let candidate =
          state.customers.find((c) => c.section === secId && c.status === "browsing" && !c.needsHelp) ||
          state.customers.find((c) => c.section === secId && c.status === "browsing");
        const activeInSec = state.customers.filter((c) => c.section === secId && c.status !== "leaving").length;
        if (!candidate && activeInSec < SECTION_MAX_CUSTOMERS) {
          const isLeft = secId === "men" || secId === "womenBasic";
          candidate = createCustomer(fl, secId, "browsing", false, { x: isLeft ? -1.8 : 1.8, z: 10.2 }, -1, false);
          state.customers.push(candidate);
        }
        if (candidate) {
          candidate.needsHelp = false;
          if (isTrf) sendCustomerToTrfReturnQueue(candidate);
          else sendCustomerToCheckoutQueue(candidate);
          updateTopbarObjective();
        }
        state.deskQueueTimers[secId] = isPlayerDesk
          ? 1.5 + Math.random() * 1.0 // Kasiyer oyuncunun kasası boş beklemeden sakin ama sürekli yenilenir
          : isTrf
            ? 3.2 + Math.random() * 1.8
            : 4.0 + Math.random() * 2.2;
      }
    }
  });

  // 3) REYON ÇALIŞANI MODUNDA HER BÖLÜMDE SÜREKLİ (!) YARDIM BEKLEYEN MÜŞTERİ GARANTİSİ
  if (!isCashierRole) {
    const curFloorSecs = state.currentFloor === 0 ? ["men", "kids"] : ["womenBasic", "womenTrf"];
    const needsBoostSec = curFloorSecs.find(
      (secId) => state.customers.filter((c) => c.section === secId && c.status === "waiting_order").length < 2
    );
    if (needsBoostSec) {
      state.waitingCooldown -= dt;
      if (state.waitingCooldown <= 0) {
        const browser =
          state.customers.find((c) => c.section === needsBoostSec && c.status === "browsing") ||
          state.customers.find((c) => c.floor === state.currentFloor && c.status === "browsing");
        if (browser) {
          browser.needsHelp = true;
          browser.status = "waiting_order";
          browser.patience = 1.0;
          browser.patienceMax = CUSTOMER_PATIENCE_ORDER_SEC;
          browser.patienceBucket = 20;
          assignOrderToCustomer(browser, browser.isVip, true);
          browser.raceDelay = 6.5;
          refreshCustomerBubble(browser);
          state.waitingCooldown = 2.6;
          updateTopbarObjective();
        }
      }
    }
  }
}

/* ============================================================================
   OTOMATİK NPC KASA İŞLEYİŞİ (REYON ÇALIŞANI: 4 KASA | KASİYER: DİĞER 3 KASA)
   ============================================================================ */
function completeAutoCheckoutForCustomer(desk, customer) {
  const isReturnTx =
    customer.status === "trf_return" ||
    (desk.type === "returns" && !customer.order && Boolean(customer.returnData));
  let saleRevenue = 0;

  if (isReturnTx) {
    // TRF İade/Değişim: beden/renk değişiminde mağaza cirosu korunur / desteklenir
    const itemPrice = customer.returnData?.item?.price || 1890;
    saleRevenue = customer.returnData?.type === "exchange" ? itemPrice : 0;
  } else if (customer.order) {
    const items = customer.order.requiredIds.map(getItemById).filter(Boolean);
    const basePrice = items.reduce((sum, it) => sum + it.price, 0);
    saleRevenue = customer.isVip ? basePrice * 2 : basePrice;
  }

  if (!customer.revenueRecorded) {
    state.revenue += saleRevenue;
    if (customer.styledByPlayer && !isReturnTx) {
      state.leaderboard.player.revenue += saleRevenue;
    }
    customer.revenueRecorded = true;
  }

  // Aşama 3: Reyon Çalışanının ilgilendiği müşterinin ödemesi NPC kasiyerce tamamlanınca ciro artar ve +20 P eklenir!
  if (customer.styledByPlayer && !isReturnTx) {
    let checkoutAdded = false;
    if (!customer.checkoutRewarded) {
      checkoutAdded = addScore(SCORE_CHECKOUT_DONE);
      if (checkoutAdded) {
        customer.checkoutRewarded = true;
        state.totalSales += 1;
        state.leaderboard.player.sales += 1;
        if (state.totalSales >= 1) finishShiftBtn.classList.remove("hidden");
        spawnPointsPopup(desk.x, desk.z, SCORE_CHECKOUT_DONE, "", desk.floor, "gold");
        if (desk.floor !== state.currentFloor) {
          spawnPointsPopup(player.x, player.z, SCORE_CHECKOUT_DONE, "", state.currentFloor, "gold");
        }
        checkScoreLevelUp(600);
      }
    }

    playReceiptAndRegisterSound();
    if (saleRevenue > 0 && desk.floor === state.currentFloor) {
      spawnFloating3DText(desk.x, 2.35, desk.z, `+${formatTRY(saleRevenue)}`, "green", desk.floor);
    }
    const ptsTag = checkoutAdded ? ` +${SCORE_CHECKOUT_DONE} P •` : "";
    showToast(
      `${customer.name} kasada ödemesini tamamladı!${ptsTag} +${formatTRY(saleRevenue)} Ciro`,
      "success"
    );
  } else {
    // NPC kasiyerin mağaza genelinde tamamladığı rutin satış / TRF iade-değişim
    if (desk.floor === state.currentFloor) {
      if (isReturnTx) {
        spawnFloating3DText(desk.x, 2.4, desk.z, "✓ TRF TAMAM", "green", desk.floor);
      } else if (saleRevenue > 0) {
        spawnFloating3DText(desk.x, 2.4, desk.z, `+${formatTRY(saleRevenue)}`, "green", desk.floor);
      }
    }
  }

  customer.beingCheckedOutByNpc = false;
  customer.styledByPlayer = false;
  customer.status = "leaving";
  customer.queueSlot = -1;
  customer.claimedBy = null;
  customer.targetX = 0;
  customer.targetZ = 11.2;
  refreshCustomerBubble(customer);
  reorganizeDeskQueue(desk.section);

  updateHUD();
  updateLeaderboardUI(false);
  updateTopbarObjective();
  updateFloatingActionUI();
}

function updateAutoCheckoutDesks(dt) {
  CHECKOUT_COUNTERS.forEach((desk) => {
    const sprite = deskProgressSprites[desk.id];
    const isReturns = desk.type === "returns";

    // Kasiyer rolünde oyuncunun kendi kasası manuel yönetilir
    if (isDeskPlayerManaged(desk.section)) {
      if (sprite) sprite.visible = false;
      if (state.deskAutoCheckout[desk.id]) {
        const oldCust = getCustomerById(state.deskAutoCheckout[desk.id].customerUid);
        if (oldCust) oldCust.beingCheckedOutByNpc = false;
        delete state.deskAutoCheckout[desk.id];
      }
      return;
    }

    const frontCust = getQueuedCustomersForSection(desk.section).find((c) =>
      isReturns ? c.status === "trf_return" || c.status === "at_checkout" : c.status === "at_checkout"
    );
    if (!frontCust) {
      if (sprite) sprite.visible = false;
      delete state.deskAutoCheckout[desk.id];
      return;
    }

    let job = state.deskAutoCheckout[desk.id];
    if (!job || job.customerUid !== frontCust.uid) {
      job = {
        customerUid: frontCust.uid,
        elapsed: 0,
        duration: NPC_CHECKOUT_MIN_SEC + Math.random() * (NPC_CHECKOUT_MAX_SEC - NPC_CHECKOUT_MIN_SEC),
        bucket: -1
      };
      state.deskAutoCheckout[desk.id] = job;
      frontCust.beingCheckedOutByNpc = true;
    }

    job.elapsed += dt;
    const progress = Math.min(1, job.elapsed / job.duration);
    const bucket = Math.round(progress * 24);
    if (sprite) {
      sprite.visible = true;
      if (bucket !== job.bucket) {
        job.bucket = bucket;
        updateSpriteCanvas(sprite, drawDeskProgressCanvas(progress, frontCust.status === "trf_return"));
      }
    }

    if (job.elapsed >= job.duration) {
      if (sprite) sprite.visible = false;
      delete state.deskAutoCheckout[desk.id];
      completeAutoCheckoutForCustomer(desk, frontCust);
    }
  });
}

function updateEspresso(dt) {
  if (state.level < 3) return;
  if (state.espresso.boostTimer > 0) {
    state.espresso.boostTimer = Math.max(0, state.espresso.boostTimer - dt);
    espressoTimerText.textContent = `${Math.ceil(state.espresso.boostTimer)}s`;
    espressoBadge.classList.remove("hidden");
  } else {
    espressoBadge.classList.add("hidden");
  }
  if (!state.espresso.available && state.espresso.boostTimer <= 0) {
    state.espresso.respawnTimer -= dt;
    if (state.espresso.respawnTimer <= 0) {
      state.espresso.available = true;
      updateEspressoVisuals();
      showToast("☕ Merkez atriyumda taze Espresso hazır!", "gold");
    }
  }
}

function updateEspressoVisuals() {
  [0, 1].forEach((fl) => {
    if (espressoMeshes[fl]) espressoMeshes[fl].visible = state.level >= 3 && state.espresso.available;
  });
}

function updateProximity() {
  let best = null;
  let bestDist = Infinity;

  // Tüm item highlight halkalarını kapat
  Object.values(itemMeshes).forEach((m) => { if (m.highlightRing) m.highlightRing.visible = false; });

  const tryCandidate = (type, ref, dist, maxDist, priorityBias = 0) => {
    if (dist <= maxDist && dist - priorityBias < bestDist) {
      bestDist = dist - priorityBias;
      best = { type, ref };
    }
  };

  // 1) Merdiven
  tryCandidate("escalator", ESCALATOR_POS, Math.hypot(player.x - ESCALATOR_POS.x, player.z - (ESCALATOR_POS.z + 2.1)), INTERACT_ESCALATOR_DIST, 0.3);

  // 2) Broşür Duvar Panosu
  tryCandidate("brochure", BROCHURE_WALL_POS, Math.hypot(player.x - BROCHURE_WALL_POS.x, player.z - (BROCHURE_WALL_POS.z + 1.0)), INTERACT_BROCHURE_DIST, 0.1);

  // 3) Espresso
  if (state.level >= 3 && state.espresso.available) {
    tryCandidate("espresso", ESPRESSO_POS, Math.hypot(player.x - ESPRESSO_POS.x, player.z - ESPRESSO_POS.z), 2.3, 0.4);
  }

  // 4) Kasalar (yalnızca oyuncunun manuel yönettiği kasa etkileşim önceliği alır)
  CHECKOUT_COUNTERS.filter((d) => d.floor === state.currentFloor && isDeskPlayerManaged(d.section)).forEach((desk) => {
    const dist = Math.hypot(player.x - desk.x, player.z - desk.z);
    const hasPending =
      desk.type === "returns"
        ? state.customers.some(
            (c) =>
              c.floor === desk.floor &&
              (c.status === "trf_return" || (c.section === desk.section && c.status === "at_checkout"))
          )
        : state.customers.some((c) => c.floor === desk.floor && c.section === desk.section && c.status === "at_checkout");
    tryCandidate("desk", desk, dist, INTERACT_DESK_DIST, hasPending ? 0.9 : -0.4);
  });

  // 5) Müşteriler (Tek Aktif Müşteri Kilidi aktifken yalnızca kilitli müşteri yüksek öncelik alır)
  const lockedCustomer = getLockedActiveCustomer();
  state.customers
    .filter((c) => c.floor === state.currentFloor && c.status !== "in_fitting" && c.status !== "leaving")
    .forEach((c) => {
      const canInteractDeskCust =
        (c.status === "at_checkout" || c.status === "trf_return") && isDeskPlayerManaged(c.section);
      if (lockedCustomer) {
        if (c.uid === lockedCustomer.uid || canInteractDeskCust) {
          tryCandidate("customer", c, Math.hypot(player.x - c.x, player.z - c.z), INTERACT_NPC_DIST, 0.65);
        } else if (c.status === "waiting_order") {
          tryCandidate("customer", c, Math.hypot(player.x - c.x, player.z - c.z), INTERACT_NPC_DIST, -1.2);
        }
      } else if (c.status === "waiting_order" || c.status === "order_active" || canInteractDeskCust) {
        tryCandidate("customer", c, Math.hypot(player.x - c.x, player.z - c.z), INTERACT_NPC_DIST, 0.65);
      }
    });

  // 6) Reyon Ürünleri
  STORE_ITEMS.filter((it) => it.floor === state.currentFloor).forEach((it) => {
    const dist = Math.hypot(player.x - it.x, player.z - it.z);
    tryCandidate("item", it, dist, INTERACT_ITEM_DIST, state.messyRacks[it.id] ? 0.35 : 0.1);
  });

  // 7) Ekip Arkadaşları
  state.staff.filter((s) => s.floor === state.currentFloor).forEach((s) => {
    tryCandidate("staff", s, Math.hypot(player.x - s.x, player.z - s.z), INTERACT_STAFF_DIST, -0.35);
  });

  if (best && best.type === "item" && itemMeshes[best.ref.id]) {
    itemMeshes[best.ref.id].highlightRing.visible = true;
  }

  state.nearbyTarget = best;
  updateFloatingActionUI();
}

/* ============================================================================
   HUD, SEVİYE İBRESİ, LİDERLİK VE MİNİ HARİTA GÜNCELLEMELERİ
   ============================================================================ */
function updateHUD() {
  const cfg = getLevelConfig(state.level);
  const gainedPoints = state.levelScore > state.lastGaugeScore || state.score > state.lastTotalScore;
  const lostPoints = state.levelScore < state.lastGaugeScore || state.score < state.lastTotalScore;
  state.lastGaugeScore = state.levelScore;
  state.lastTotalScore = state.score;

  hudScore.textContent = String(state.score);
  hudRevenue.textContent = formatTRY(state.revenue);
  metaSalesText.textContent = `İşlem ${state.totalSales}`;

  hudLevelTitle.textContent = `Seviye ${state.level} • ${cfg.title}`;
  const isMaxLevel = cfg.targetScore === null;
  if (levelWidget) levelWidget.classList.toggle("is-max", isMaxLevel);

  if (!isMaxLevel) {
    const clampedScore = Math.max(0, Math.min(cfg.targetScore, state.levelScore));
    const pct = (clampedScore / cfg.targetScore) * 100;
    const remaining = Math.max(0, cfg.targetScore - clampedScore);
    hudLevelCount.textContent = `${clampedScore} / ${cfg.targetScore} P`;
    hudLevelFill.style.width = `${pct.toFixed(1)}%`;
    if (hudLevelNeedle) hudLevelNeedle.style.left = `${pct.toFixed(1)}%`;
    if (hudLevelRemaining) {
      hudLevelRemaining.textContent = remaining > 0 ? `${cfg.nextSuffix} ${remaining} P kaldı` : `${cfg.nextSuffix} geçiliyor!`;
    }
  } else {
    hudLevelCount.textContent = "👑 MAKS";
    hudLevelFill.style.width = "100%";
    if (hudLevelNeedle) hudLevelNeedle.style.left = "100%";
    if (hudLevelRemaining) hudLevelRemaining.textContent = `👑 MAKS SEVİYE • Toplam ${state.score} P`;
  }

  if (hudLevelTooltipList) {
    hudLevelTooltipList.innerHTML = LEVEL_THRESHOLDS.map((tier) => {
      const targetText = tier.targetScore !== null ? `${tier.targetScore} P Hedef` : "MAKS 👑";
      const cls = tier.level === state.level ? "is-current" : tier.level < state.level ? "is-done" : "";
      const marker = tier.level === state.level ? "▸" : tier.level < state.level ? "✓" : "•";
      return `<div class="level-tip-row ${cls}"><span>${marker} Sv.${tier.level} ${tier.title}</span><span class="level-tip-range">${targetText}</span></div>`;
    }).join("");
  }

  if (gainedPoints) triggerGaugeGoldPulse();
  else if (lostPoints) triggerGaugePenaltyPulse();
}

function updateTopbarObjective() {
  objectiveDot.classList.remove("cashier");
  const active = getCustomerById(state.activeCustomerId);
  if (objectivePill) {
    objectivePill.classList.toggle("is-locked-customer", Boolean(active && active.status === "order_active"));
  }
  if (active) {
    if (active.floor !== state.currentFloor) {
      objectiveText.textContent = `Hedef: Merdivenle ${FLOORS[active.floor].label}'a geç → ${active.name}`;
      return;
    }
    if (active.status === "going_to_fitting" || active.status === "in_fitting") {
      objectiveText.textContent = `Hedef: ${active.name} deneme kabininde — birazdan kasaya geçecek`;
      return;
    }
    if (active.status === "going_to_checkout" || active.status === "at_checkout") {
      objectiveDot.classList.add("cashier");
      objectiveText.textContent = `Hedef: Kasa → ${active.name} ödemesini al`;
      return;
    }
    if (active.status === "order_active") {
      const reqIds =
        Array.isArray(active.requestedItems) && active.requestedItems.length > 0
          ? active.requestedItems
          : active.order.requiredIds;
      const left = getNeededItemIds(active);
      const allInHands = left.every((id) => state.carriedItems.includes(id));
      const kombinTag =
        reqIds.length === 3
          ? " • 3'lü Kombin"
          : reqIds.length === 2
            ? " • 2'li Kombin"
            : "";
      const itemsLine = reqIds
        .map((id) => {
          const done = active.order.deliveredIds.includes(id) || state.carriedItems.includes(id);
          return `${done ? "✓" : "○"} ${getItemById(id)?.shortLabel || ""}`;
        })
        .join("  +  ");
      if (allInHands) {
        objectiveText.textContent = `Teslim Et (${active.name}${kombinTag}): ${itemsLine}`;
      } else {
        objectiveText.textContent = `İstek (${active.name}${kombinTag}): ${itemsLine}`;
      }
      return;
    }
  }

  const chosenSec = getPlayerSectionId();
  if (employeeConfig.role === "floor") {
    const waiting =
      state.customers.find((c) => c.floor === state.currentFloor && c.section === chosenSec && c.status === "waiting_order") ||
      state.customers.find((c) => c.floor === state.currentFloor && c.status === "waiting_order");
    if (waiting) {
      objectiveText.textContent = `Hedef: ${STORE_SECTIONS[waiting.section].name} → (!) ${waiting.name}'ı karşıla`;
      return;
    }
    const messyCount = Object.keys(state.messyRacks).length;
    objectiveText.textContent =
      messyCount > 0
        ? `Hedef: Dağılan reyonu topla (+${SCORE_TIDY_RACK} P) veya yeni (!) müşteriyi karşıla`
        : `Hedef: ${STORE_SECTIONS[chosenSec].name} reyonunda (!) müşterileri karşıla — kasalar otomatik işliyor`;
    return;
  }

  // Kasiyer rolünde öncelik yalnızca oyuncunun sorumlu olduğu manuel kasada
  if (chosenSec === "womenTrf") {
    const ownTrf = state.customers.find(
      (c) => c.floor === 1 && (c.status === "trf_return" || (c.section === "womenTrf" && c.status === "at_checkout"))
    );
    if (ownTrf) {
      objectiveDot.classList.add("cashier");
      const actionDesc = ownTrf.status === "trf_return" ? "işlemini onayla" : "ödemesini al";
      objectiveText.textContent =
        state.currentFloor === 1
          ? `Hedef: TRF İade & Değişim Kasası → ${ownTrf.name} ${actionDesc}`
          : `Hedef: Merdivenle Üst Kat'a çık → TRF İade & Değişim Kasası (${ownTrf.name})`;
      return;
    }
  } else {
    const ownFloor = STORE_SECTIONS[chosenSec].floor;
    const ownPosWaiting = state.customers.find(
      (c) => c.floor === ownFloor && c.section === chosenSec && c.status === "at_checkout"
    );
    if (ownPosWaiting) {
      objectiveDot.classList.add("cashier");
      objectiveText.textContent =
        state.currentFloor === ownFloor
          ? `Hedef: ${STORE_SECTIONS[chosenSec].name} Kasası → ${ownPosWaiting.name} ödemesini al`
          : `Hedef: Merdivenle ${FLOORS[ownFloor].label}'a geç → ${STORE_SECTIONS[chosenSec].name} Kasası`;
      return;
    }
  }

  objectiveText.textContent = `Hedef (Kasiyer): ${STORE_SECTIONS[chosenSec].name} Kasası'nda sıradaki müşteriyi bekle`;
}

function updateFloatingActionUI() {
  if (state.phase !== "playing" || state.pausedModal || state.selectedRackItem || !state.nearbyTarget) {
    floatingActionBtn.classList.add("hidden");
    return;
  }
  const t = state.nearbyTarget;
  let label = "Etkileşim";
  if (t.type === "escalator") {
    label = state.currentFloor === 0 ? "Üst Kat'a Çık (Kadın Basic & TRF)" : "Alt Kat'a İn (Erkek & Çocuk)";
  } else if (t.type === "brochure") {
    label = "Müşteri İlişkileri Broşürünü Oku (Zara CX)";
  } else if (t.type === "espresso") {
    label = "Espresso Al (10s Süper Hız)";
  } else if (t.type === "staff") {
    label = `${t.ref.label} ile Konuş`;
  } else if (t.type === "desk") {
    label = t.ref.type === "returns" ? "TRF İade & Değişim İşlemi Al" : `${t.ref.label} — Ödeme Al`;
  } else if (t.type === "customer") {
    const c = t.ref;
    if (c.status === "trf_return") label = `İade / Değişim Onayla (${c.name})`;
    else if (c.status === "at_checkout") label = `Ödeme Al — ${c.name}`;
    else if (c.status === "waiting_order") {
      const locked = getLockedActiveCustomer();
      label = locked && locked.uid !== c.uid ? `🔒 Önce ${locked.name} ile işini bitir` : `${c.name}'ı Karşıla`;
    } else if (c.status === "order_active") label = state.carriedItems.length > 0 ? `Ürünü Teslim Et (${c.name})` : `${c.name} ile Konuş`;
  } else if (t.type === "item") {
    const it = t.ref;
    if (!isItemUnlocked(it)) {
      label = `🔒 Seviye ${it.unlockLevel} Gerekli — ${it.name}`;
    } else {
      const isMessy = Boolean(state.messyRacks[it.id]);
      label = isMessy
        ? `Dağınık Reyon • ${it.name} (${formatTRY(it.price)})`
        : `${it.name} (${formatTRY(it.price)}) — İşlem Seç`;
    }
  }
  floatingActionText.textContent = label;
  floatingActionBtn.classList.remove("hidden");
}

function getRankedStylists() {
  return [
    { id: "player", shortName: "Sen", displayName: employeeConfig.name, isPlayer: true, ...state.leaderboard.player },
    { id: "mert", shortName: "Mert", displayName: "Mert", isPlayer: false, ...state.leaderboard.mert },
    { id: "elif", shortName: "Elif", displayName: "Elif", isPlayer: false, ...state.leaderboard.elif },
    { id: "melis", shortName: "Melis", displayName: "Melis", isPlayer: false, ...state.leaderboard.melis },
    { id: "zeynep", shortName: "Zeynep", displayName: "Zeynep", isPlayer: false, ...state.leaderboard.zeynep }
  ].sort((a, b) => b.score - a.score || b.sales - a.sales);
}

function updateLeaderboardUI(shouldPulse = false) {
  if (!leaderboardRow) return;
  const ranked = getRankedStylists();
  const topScore = ranked[0]?.score || 0;
  leaderboardRow.innerHTML = ranked
    .map((r, idx) => {
      const isLeader = idx === 0 && topScore > 0;
      const prefix = isLeader ? "👑" : `${idx + 1}.`;
      return `<div class="lb-item ${r.isPlayer ? "is-self" : ""} ${isLeader ? "is-leader" : ""}">
        <span class="lb-item-name"><span>${prefix}</span><span>${r.shortName}</span></span>
        <span><span class="lb-item-pts">${r.score} P</span><span class="lb-item-sales">(${r.sales})</span></span>
      </div>`;
    })
    .join("");
  if (shouldPulse && leaderboardBadge) {
    leaderboardBadge.classList.remove("pulse");
    void leaderboardBadge.offsetWidth;
    leaderboardBadge.classList.add("pulse");
  }
}

function drawMinimap() {
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  mctx.clearRect(0, 0, w, h);

  mctx.fillStyle = "rgba(22, 21, 20, 0.86)";
  mctx.strokeStyle = "rgba(197, 168, 128, 0.72)";
  mctx.lineWidth = 1.5;
  drawRoundedRectTo(mctx, 1, 1, w - 2, h - 2, 6);
  mctx.fill(); mctx.stroke();

  const mapX = (wx) => ((wx + 18.2) / 36.4) * (w - 14) + 7;
  const mapZ = (wz) => ((wz + 12.6) / 25.2) * (h - 28) + 8;

  const isUpper = state.currentFloor === 1;
  // Sol & Sağ Kanat Kutuları
  mctx.fillStyle = isUpper ? "rgba(224, 198, 164, 0.22)" : "rgba(154, 177, 198, 0.22)";
  mctx.fillRect(8, 8, w / 2 - 14, h - 30);
  mctx.fillStyle = isUpper ? "rgba(218, 152, 168, 0.24)" : "rgba(222, 196, 132, 0.24)";
  mctx.fillRect(w / 2 + 6, 8, w / 2 - 14, h - 30);

  mctx.fillStyle = "#e8dfd2";
  mctx.font = "700 7px Montserrat, sans-serif";
  mctx.textAlign = "center";
  mctx.fillText(isUpper ? "KADIN BASIC" : "ERKEK", w * 0.26, 20);
  mctx.fillText(isUpper ? "KADIN TRF" : "ÇOCUK", w * 0.74, 20);

  // Merdiven
  mctx.fillStyle = "#d8b878";
  mctx.fillRect(mapX(-1.3), mapZ(-10.2), 14, 14);

  // Kasalar
  CHECKOUT_COUNTERS.filter((d) => d.floor === state.currentFloor).forEach((d) => {
    mctx.fillStyle = d.type === "returns" ? "#d98997" : "#c5a880";
    mctx.fillRect(mapX(d.x) - 10, mapZ(d.z) - 3, 20, 6);
  });

  // Personel noktaları
  state.staff.filter((s) => s.floor === state.currentFloor).forEach((s) => {
    mctx.fillStyle = s.role === "cashier" ? "#d9b773" : "rgba(216, 210, 200, 0.75)";
    mctx.beginPath(); mctx.arc(mapX(s.x), mapZ(s.z), 2.5, 0, Math.PI * 2); mctx.fill();
  });

  // Müşteriler
  state.customers.filter((c) => c.floor === state.currentFloor && c.status !== "in_fitting").forEach((c) => {
    mctx.fillStyle =
      c.status === "trf_return" || c.status === "going_to_trf_return"
        ? "#f08fa0"
        : c.status === "waiting_order" || c.status === "at_checkout"
          ? "#ffe29e"
          : "#8bc49e";
    mctx.beginPath(); mctx.arc(mapX(c.x), mapZ(c.z), 3.1, 0, Math.PI * 2); mctx.fill();
  });

  // Oyuncu noktası
  mctx.fillStyle = "#ffffff";
  mctx.strokeStyle = "#181818";
  mctx.lineWidth = 1.3;
  mctx.beginPath(); mctx.arc(mapX(player.x), mapZ(player.z), 3.8, 0, Math.PI * 2); mctx.fill(); mctx.stroke();

  mctx.fillStyle = "rgba(12, 11, 10, 0.65)";
  mctx.fillRect(2, h - 17, w - 4, 15);
  mctx.fillStyle = "#e6d2aa";
  mctx.font = "700 6.8px Montserrat, sans-serif";
  mctx.fillText(`${FLOORS[state.currentFloor].label} • ● SEN  ● MÜŞTERİ  ■ MERDİVEN`, w / 2, h - 7);
}

/* ============================================================================
   SEVİYE ATLAMA, BAŞLANGIÇ & VARDİYA RAPORU
   ============================================================================ */
function triggerLevelUp(newLevel) {
  closeRackActionMenu();
  state.level = newLevel;
  state.levelScore = 0;
  state.lastGaugeScore = 0;
  state.lastTotalScore = state.score;
  state.pendingLevelUp = false;
  state.pausedModal = "levelup";
  state.keys.up = state.keys.down = state.keys.left = state.keys.right = false;

  const cfg = getLevelConfig(newLevel);
  levelUpBadge.textContent = `SEVİYE ${newLevel}`;
  levelUpRankTitle.textContent = cfg.title;

  // Yeni açılan koleksiyon parçalarını dinamik olarak listele ve kilitlerini kaldır!
  refreshItemUnlockVisuals();
  const newlyUnlocked = STORE_ITEMS.filter((it) => it.unlockLevel === newLevel);
  const unlockLines = [...cfg.unlocks];
  if (newlyUnlocked.length > 0) {
    const previewNames = newlyUnlocked.slice(0, 6).map((it) => it.name).join(", ");
    const extraCount = newlyUnlocked.length > 6 ? ` ve +${newlyUnlocked.length - 6} parça daha` : "";
    unlockLines.unshift(`Yeni Koleksiyon Açıldı (${newlyUnlocked.length} Ürün): ${previewNames}${extraCount}`);
    showToast(`✨ Yeni Koleksiyon Açıldı! ${previewNames}${extraCount}`, "gold", 5500);
  }
  levelUpUnlocks.innerHTML = unlockLines
    .map((line) => `<li><span class="unlock-icon">✦</span><span>${line}</span></li>`)
    .join("");

  const ranked = getRankedStylists();
  const leader = ranked[0];
  const scoreSummary = ranked.map((r) => `${r.shortName}: ${r.sales}`).join("  |  ");
  levelUpLeaderBox.classList.remove("hidden", "is-rival");
  if (leader && leader.isPlayer && leader.sales > 0) {
    const bonus = LEVEL_CHAMPION_BONUSES[newLevel] || { score: 40, revenue: 1500 };
    state.score += bonus.score;
    state.revenue += bonus.revenue;
    state.leaderboard.player.score += bonus.score;
    state.leaderboard.player.revenue += bonus.revenue;
    levelUpLeaderTitle.textContent = "★ GÜNÜN EN İYİ STİLİSTİ";
    levelUpLeaderDetail.textContent = `Tebrikler ${employeeConfig.name}! Kariyer liderlik ödülü: +${bonus.score} P • +${formatTRY(bonus.revenue)} Ciro`;
    levelUpLeaderScores.textContent = scoreSummary;
  } else if (leader) {
    levelUpLeaderBox.classList.add("is-rival");
    levelUpLeaderTitle.textContent = `SATIŞ LİDERİ: ${leader.displayName.toUpperCase()}`;
    levelUpLeaderDetail.textContent = `Liderliği ele geçirerek ekstra +${LEVEL_CHAMPION_BONUSES[newLevel]?.score || 40} P prim kazanabilirsin!`;
    levelUpLeaderScores.textContent = scoreSummary;
  }

  if (newLevel === 3) {
    state.espresso.available = true;
    updateEspressoVisuals();
  }
  if (newLevel >= 4) finishShiftBtn.classList.remove("hidden");

  playLevelUpSound();
  updateHUD();
  updateLeaderboardUI(false);
  updateTopbarObjective();
  levelUpOverlay.classList.add("active");
}

function openShiftSummaryModal() {
  closeRackActionMenu();
  state.pausedModal = "end";
  posOverlay.classList.remove("active");
  returnOverlay.classList.remove("active");
  brochureOverlay.classList.remove("active");

  const ranked = getRankedStylists();
  const playerWon = Boolean(ranked[0]?.isPlayer && ranked[0].sales > 0);
  if (playerWon && !state.shiftChampionBonusAwarded) {
    state.shiftChampionBonusAwarded = true;
    state.score += SHIFT_CHAMPION_BONUS.score;
    state.revenue += SHIFT_CHAMPION_BONUS.revenue;
    state.leaderboard.player.score += SHIFT_CHAMPION_BONUS.score;
    state.leaderboard.player.revenue += SHIFT_CHAMPION_BONUS.revenue;
    updateHUD();
  }

  const cfg = getLevelConfig(state.level);
  endBadge.textContent = playerWon ? "GÜNÜN ŞAMPİYONU ★" : `${cfg.title.toUpperCase()} ★`;
  endRankTitle.textContent = `Tebrikler, ${employeeConfig.name}!`;
  endSummaryText.textContent = `${employeeConfig.role === "cashier" ? "Kasiyer" : "Reyon Çalışanı"} olarak 2 katlı Zara Flagship vardiyasını başarıyla yönettin! (${state.returnsHandled} TRF İade/Değişim, ${state.tidiedCount} Reyon Düzeni)`;
  statTotalScore.textContent = String(state.score);
  statTotalRevenue.textContent = formatTRY(state.revenue);
  statCompleted.textContent = `Sv.${state.level} • ${state.totalSales}`;

  endLeaderboardList.innerHTML = ranked
    .map((r, i) => `<div class="end-lb-item ${r.isPlayer ? "is-self" : ""}"><span>${i + 1}. ${r.displayName}</span><strong>${r.sales} İşlem • ${r.score} P</strong></div>`)
    .join("");
  if (playerWon) {
    endChampionBonus.classList.remove("hidden");
    endChampionBonus.textContent = `★ Günün En İyi Stilisti: +${SHIFT_CHAMPION_BONUS.score} P • +${formatTRY(SHIFT_CHAMPION_BONUS.revenue)} Bonus Ciro`;
  } else {
    endChampionBonus.classList.add("hidden");
  }
  endOverlay.classList.add("active");
}

function placePlayerInSection(sectionId, role) {
  const secMeta = STORE_SECTIONS[sectionId] || STORE_SECTIONS.men;
  const targetFloor = secMeta.floor;
  state.currentFloor = targetFloor;
  floorGroups[0].visible = targetFloor === 0;
  floorGroups[1].visible = targetFloor === 1;
  state.walkTarget = null;

  if (role === "cashier") {
    const playerDesk = CHECKOUT_COUNTERS.find((d) => d.section === secMeta.id) || CHECKOUT_COUNTERS[0];
    player.x = playerDesk.standX;
    player.z = 9.95; // Kasa bankosu engel sınırının (9.70) hemen arkasında, serbest çıkışlı
  } else {
    const sp = SECTION_FLOOR_SPAWNS[secMeta.id] || { x: -8.6, z: 3.6 };
    player.x = sp.x;
    player.z = sp.z;
  }
  player.facingAngle = Math.PI;
}

function startGame() {
  syncStylistNameUI();
  const chosenSecId = getPlayerSectionId();
  const chosenSecMeta = getPlayerSectionMeta();

  state.phase = "playing";
  state.pausedModal = null;
  state.floorTransitioning = false;
  state.escalatorCooldown = 0;
  state.level = 1;
  state.levelScore = 0;
  state.lastGaugeScore = 0;
  state.lastTotalScore = 0;
  state.pendingLevelUp = false;
  state.totalSales = 0;
  state.score = 0;
  state.revenue = 0;
  state.wrongPicks = 0;
  state.tidiedCount = 0;
  state.returnsHandled = 0;
  state.combo = 0;
  state.rivalPassiveTimer = 26;
  state.activeCustomerId = null;
  state.carriedItems = [];
  closeRackActionMenu();
  state.lastRequestedIds = { men: [], kids: [], womenBasic: [], womenTrf: [] };
  state.messyRacks = {};
  state.fittingOccupancy = {};
  state.espresso = { available: false, respawnTimer: 0, boostTimer: 0 };
  state.sprint = { energy: 100, exhausted: false, isSprinting: false };
  state.sectionSpawnTimers = { men: 2.2, kids: 2.8, womenBasic: 2.2, womenTrf: 2.8 };
  state.deskQueueTimers = { men: 2.2, kids: 3.0, womenBasic: 2.5, womenTrf: 2.2 };
  state.deskAutoCheckout = {};
  Object.values(deskProgressSprites).forEach((sp) => { if (sp) sp.visible = false; });
  state.waitingCooldown = 2.2;
  state.cashierQueueCooldown = 3.0;
  state.shiftChampionBonusAwarded = false;
  state.leaderboard = {
    player: { id: "player", sales: 0, revenue: 0, score: 0 },
    mert: { id: "mert", sales: 0, revenue: 0, score: 0 },
    elif: { id: "elif", sales: 0, revenue: 0, score: 0 },
    melis: { id: "melis", sales: 0, revenue: 0, score: 0 },
    zeynep: { id: "zeynep", sales: 0, revenue: 0, score: 0 }
  };

  Object.values(itemMeshes).forEach((m) => { if (m.messyBadge) m.messyBadge.visible = false; });
  refreshItemUnlockVisuals();

  // Seçilen kat, bölüm ve role göre oyuncuyu ve sahneyi doğrudan konumlandır
  placePlayerInSection(chosenSecId, employeeConfig.role);

  rebuildPlayer3DMesh();
  spawnStaffMembers();
  spawnInitialCustomers();
  updateEspressoVisuals();
  updateComboBadgeUI(false);

  camera.position.set(player.x * 0.84, 13.8, player.z + 13.0);
  camera.lookAt(player.x * 0.76, 0.9, player.z);

  customizerOverlay.classList.remove("active");
  levelUpOverlay.classList.remove("active");
  posOverlay.classList.remove("active");
  returnOverlay.classList.remove("active");
  brochureOverlay.classList.remove("active");
  endOverlay.classList.remove("active");
  finishShiftBtn.classList.add("hidden");
  espressoBadge.classList.add("hidden");

  updateHUD();
  updateFloorAndZoneHUD();
  updateLeaderboardUI(false);
  updateTopbarObjective();
  updateFloatingActionUI();

  const floorLabel = FLOORS[chosenSecMeta.floor].label;
  showToast(
    employeeConfig.role === "cashier"
      ? `Hoş geldin Kasiyer ${employeeConfig.name}! ${floorLabel} • ${chosenSecMeta.name} Kasası senin sorumluluğunda.`
      : `Hoş geldin ${employeeConfig.name}! ${floorLabel} • ${chosenSecMeta.name} reyonunda görevdesin; merdivenle tüm katları gezebilirsin.`,
    "info"
  );
}

/* ============================================================================
   KARAKTER ÖNİZLEME (2D HAZIRLIK KARTI — KURUMSAL SİYAH ÜNİFORMA)
   ============================================================================ */
function renderCharacterPreview() {
  const w = previewCanvas.width;
  const h = previewCanvas.height;
  pctx.clearRect(0, 0, w, h);

  const grad = pctx.createRadialGradient(w / 2, h * 0.44, 10, w / 2, h * 0.44, 92);
  grad.addColorStop(0, "rgba(255, 253, 248, 0.92)");
  grad.addColorStop(1, "rgba(235, 227, 214, 0)");
  pctx.fillStyle = grad;
  pctx.fillRect(0, 0, w, h);

  pctx.fillStyle = "rgba(24, 24, 24, 0.1)";
  pctx.beginPath(); pctx.ellipse(w / 2, h - 22, 36, 11, 0, 0, Math.PI * 2); pctx.fill();

  const hair = CUSTOMIZER_PALETTE.hair[playerConfig.hair] || CUSTOMIZER_PALETTE.hair.black;
  const skin = CUSTOMIZER_PALETTE.skin[playerConfig.skin] || CUSTOMIZER_PALETTE.skin.fair;
  const uniform = CUSTOMIZER_PALETTE.uniform[playerConfig.uniform] || CUSTOMIZER_PALETTE.uniform.classicBlack;
  const isFemale = playerConfig.gender === "female";

  pctx.save();
  pctx.translate(w / 2, h * 0.62);
  pctx.scale(2.35, 2.35);

  if (isFemale) {
    pctx.fillStyle = hair.hex;
    drawRoundedRectTo(pctx, -12.5, -26, 25, 22, 9); pctx.fill();
  }
  pctx.fillStyle = "#121212";
  pctx.beginPath(); pctx.ellipse(-5.5, 16, 4.4, 2.8, 0, 0, Math.PI * 2); pctx.ellipse(5.5, 16, 4.4, 2.8, 0, 0, Math.PI * 2); pctx.fill();
  pctx.fillStyle = uniform.pants;
  drawRoundedRectTo(pctx, -10.5, 4, 21, 12, 3); pctx.fill();
  pctx.fillStyle = uniform.top; pctx.strokeStyle = uniform.style === "doubleBreasted" ? "#a69276" : "#34343a"; pctx.lineWidth = 1.1;
  drawRoundedRectTo(pctx, isFemale ? -13 : -14.5, -12, isFemale ? 26 : 29, 21, 6.5); pctx.fill(); pctx.stroke();

  // Seçilen üniforma kesim detayı (önizlemede anlık değişir!)
  if (uniform.style === "blazer") {
    pctx.fillStyle = uniform.inner;
    pctx.beginPath(); pctx.moveTo(-4, -12); pctx.lineTo(4, -12); pctx.lineTo(0, -1); pctx.closePath(); pctx.fill();
  } else if (uniform.style === "doubleBreasted") {
    pctx.fillStyle = uniform.inner;
    pctx.beginPath(); pctx.moveTo(-4.2, -12); pctx.lineTo(4.2, -12); pctx.lineTo(0, -2.5); pctx.closePath(); pctx.fill();
    pctx.fillStyle = "#c9a45c";
    [-3.2, 2.2].forEach((bx) => {
      [0.5, 4.8].forEach((by) => {
        pctx.beginPath(); pctx.arc(bx, by, 1.15, 0, Math.PI * 2); pctx.fill();
      });
    });
  } else if (uniform.style === "turtleneck") {
    pctx.fillStyle = uniform.top;
    pctx.strokeStyle = "#3a4f73";
    pctx.lineWidth = 0.8;
    drawRoundedRectTo(pctx, -5.2, -15.5, 10.4, 5.2, 2.2); pctx.fill(); pctx.stroke();
  }

  // Kurumsal yaka kartı
  pctx.fillStyle = "#fcfaf5"; pctx.strokeStyle = "#d6b57c"; pctx.lineWidth = 1.1;
  drawRoundedRectTo(pctx, 2.8, -7.2, 8.6, 5.8, 1.4); pctx.fill(); pctx.stroke();
  pctx.fillStyle = "#c59e58"; pctx.beginPath(); pctx.arc(4.8, -4.3, 1.1, 0, Math.PI * 2); pctx.fill();
  pctx.fillStyle = "#181818"; pctx.fillRect(6.8, -5.1, 3.4, 1.4);

  pctx.fillStyle = skin.hex; pctx.strokeStyle = skin.stroke; pctx.lineWidth = 1;
  pctx.beginPath(); pctx.arc(0, -21.5, 10.3, 0, Math.PI * 2); pctx.fill(); pctx.stroke();
  pctx.fillStyle = hair.hex;
  pctx.beginPath(); pctx.arc(0, -23.5, 10.7, Math.PI * 0.94, Math.PI * 2.06); pctx.fill();
  pctx.fillStyle = "#181818";
  pctx.beginPath(); pctx.arc(-1.8, -19.8, 1.25, 0, Math.PI * 2); pctx.arc(4.4, -19.8, 1.25, 0, Math.PI * 2); pctx.fill();
  pctx.restore();

  syncStylistNameUI();
}

/* ============================================================================
   ANA 3D OYUN DÖNGÜSÜ (DELTA TIME + ANİMASYONLU MERDİVEN + TRF SPOTLARI)
   ============================================================================ */
function gameLoop(timestamp) {
  if (!state.lastTime) state.lastTime = timestamp;
  const rawDt = Math.max(0, (timestamp - state.lastTime) / 1000);
  const dt = Math.min(rawDt, 0.05);
  state.lastTime = timestamp;
  state.elapsed += dt;

  // Yürüyen merdiven basamak animasyonu (prefers-reduced-motion açıksa sabit durur)
  if (!prefersReducedMotion) {
    [0, 1].forEach((fl) => {
      const dirSign = fl === 0 ? 1 : -1;
      escalatorStepsMeshes[fl].forEach((step, idx) => {
        const phase = ((idx / 9) + state.elapsed * 0.16 * dirSign + 10) % 1;
        step.position.set(0, 0.25 + phase * 2.55, 1.85 - phase * 3.85);
      });
    });
  }

  // Üst kat TRF parti spotlarında zarif şampanya/rose ışıltı (prefers-reduced-motion açıksa sabit ışık)
  if (state.currentFloor === 1 && trfPartySpots.length >= 2) {
    trfPartySpots[0].intensity = prefersReducedMotion ? 0.95 : 0.95 + Math.sin(state.elapsed * 2.6) * 0.16;
    trfPartySpots[1].intensity = prefersReducedMotion ? 0.55 : 0.55 + Math.cos(state.elapsed * 3.1) * 0.12;
  }

  // Yüzen 3D (+P / -8 P) yazıları güncelle
  for (let i = floatingSprites.length - 1; i >= 0; i--) {
    const fs = floatingSprites[i];
    fs.sprite.position.y += fs.vy * dt;
    fs.life -= dt;
    fs.sprite.material.opacity = Math.max(0, Math.min(1, (fs.life / fs.maxLife) * 1.25));
    if (fs.life <= 0) {
      if (fs.sprite.parent) fs.sprite.parent.remove(fs.sprite);
      if (fs.sprite.material.map) fs.sprite.material.map.dispose();
      fs.sprite.material.dispose();
      floatingSprites.splice(i, 1);
    }
  }

  if (state.phase === "playing" && !state.pausedModal) {
    updatePlayerAndCamera(dt);
    updateCustomers(dt);
    updateAutoCheckoutDesks(dt);
    updateStaff(dt);
    updateFittingRooms(dt);
    updateMessyRacks(dt);
    updateEspresso(dt);
    updateProximity();
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
  drawMinimap();
  requestAnimationFrame(gameLoop);
}

/* ============================================================================
   OLAY DİNLEYİCİLERİ (KLAVYE, 3D RAYCASTER TIKLAMA, MODALLAR & MP3 MÜZİK)
   ============================================================================ */
let customizerBeforeEdit = { role: employeeConfig.role, section: employeeConfig.section };

function syncCustomizerButtonStates() {
  document.querySelectorAll("[data-opt]").forEach((group) => {
    const optKey = group.dataset.opt;
    const curVal = playerConfig[optKey];
    group.querySelectorAll("button[data-val]").forEach((btn) => {
      const isActive = btn.dataset.val === curVal;
      btn.classList.toggle("selected", isActive);
      btn.classList.toggle("active", isActive);
    });
  });
}

function openCustomizerModal(isMidGame) {
  closeRackActionMenu();
  state.pausedModal = isMidGame ? "customizer" : null;
  state.keys.up = state.keys.down = state.keys.left = state.keys.right = false;
  customizerBeforeEdit = { role: playerConfig.role, section: getPlayerSectionId() };
  closeCustomizerBtn.classList.toggle("hidden", !isMidGame);
  startControlsHint.classList.toggle("hidden", isMidGame);
  customizerConfirmBtn.textContent = isMidGame ? "KAYDET & OYUNA DÖN" : "MAĞAZAYA GİR & BAŞLA";
  syncCustomizerButtonStates();
  renderCharacterPreview();
  customizerOverlay.classList.add("active");
}

stylistTagInput.addEventListener("input", syncStylistNameUI);

document.querySelectorAll("[data-opt]").forEach((group) => {
  const optKey = group.dataset.opt;
  group.querySelectorAll("button[data-val]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      group.querySelectorAll("button[data-val]").forEach((b) => {
        b.classList.remove("selected", "active");
      });
      btn.classList.add("selected", "active");
      playerConfig[optKey] = btn.dataset.val;
      renderCharacterPreview();
      if (optKey === "uniform" && scene) {
        rebuildPlayer3DMesh();
      }
    });
  });
});

customizerConfirmBtn.addEventListener("click", () => {
  ensureAudioContext();
  if (state.musicEnabled) playBgMusic();
  syncStylistNameUI();
  if (state.phase === "playing") {
    customizerOverlay.classList.remove("active");
    state.pausedModal = null;
    const secChanged = customizerBeforeEdit.section !== getPlayerSectionId();
    const roleChanged = customizerBeforeEdit.role !== employeeConfig.role;
    if (secChanged || (roleChanged && employeeConfig.role === "cashier")) {
      placePlayerInSection(getPlayerSectionId(), employeeConfig.role);
      camera.position.set(player.x * 0.84, 13.8, player.z + 13.0);
      camera.lookAt(player.x * 0.76, 0.9, player.z);
    }
    rebuildPlayer3DMesh();
    spawnStaffMembers();
    updateFloorAndZoneHUD();
    updateTopbarObjective();
    const secMeta = getPlayerSectionMeta();
    showToast(`Profil güncellendi: ${employeeConfig.name} (${getRoleShortLabel()} • ${secMeta.name})`, "info");
  } else {
    startGame();
  }
});

closeCustomizerBtn.addEventListener("click", () => {
  customizerOverlay.classList.remove("active");
  state.pausedModal = null;
});

openCustomizerBtn.addEventListener("click", () => {
  if (state.pausedModal && state.pausedModal !== "customizer") return;
  openCustomizerModal(state.phase === "playing");
});

levelUpContinueBtn.addEventListener("click", () => {
  levelUpOverlay.classList.remove("active");
  state.pausedModal = null;
  updateHUD();
  updateTopbarObjective();
});

// POS Olayları
barcodeBox.addEventListener("click", scanNextBarcode);
posScanBtn.addEventListener("click", scanNextBarcode);
posGiftWrapBtn.addEventListener("click", applyGiftWrap);
if (posAskPaymentBtn) posAskPaymentBtn.addEventListener("click", askCustomerPaymentMethod);
if (posPayCashBtn) posPayCashBtn.addEventListener("click", () => submitCashierPayment("cash"));
if (posPayCardBtn) posPayCardBtn.addEventListener("click", () => submitCashierPayment("card"));
closePosBtn.addEventListener("click", () => {
  if (state.pos.isProcessingPayment) return;
  posOverlay.classList.remove("active");
  state.pausedModal = null;
});

// TRF İade & Değişim Modal Olayları
returnApproveBtn.addEventListener("click", approveReturnExchange);
closeReturnBtn.addEventListener("click", () => {
  returnOverlay.classList.remove("active");
  state.pausedModal = null;
});

// Müşteri İlişkileri Broşürü Modal Olayları
brochureBtn.addEventListener("click", openBrochureModal);
closeBrochureBtn.addEventListener("click", () => {
  brochureOverlay.classList.remove("active");
  state.pausedModal = null;
});
brochureDoneBtn.addEventListener("click", () => {
  brochureOverlay.classList.remove("active");
  state.pausedModal = null;
});

// Reyon Mini Etkileşim Kartı (Ürünü Al / Reyonu Düzenle) Olayları
if (rackTakeBtn) {
  rackTakeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (state.selectedRackItem) handleTakeItemAction(state.selectedRackItem);
  });
}
if (rackTidyBtn) {
  rackTidyBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (state.selectedRackItem) handleTidyRackAction(state.selectedRackItem);
  });
}
if (rackActionCloseBtn) {
  rackActionCloseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeRackActionMenu();
  });
}

// Haftanın Stilisti Mini Sıralama Paneli (Aç/Kapa)
if (leaderboardToggleBtn && leaderboardBadge) {
  leaderboardToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const collapsed = leaderboardBadge.classList.toggle("is-collapsed");
    leaderboardToggleBtn.setAttribute("aria-expanded", String(!collapsed));
  });
}

// Klavye Kontrolleri
function handleKeyChange(e, isDown) {
  if (document.activeElement === stylistTagInput) {
    if (isDown && e.code === "Enter") customizerConfirmBtn.click();
    return;
  }
  const code = e.code;

  if (isDown && state.pausedModal === "levelup" && (code === "Space" || code === "Enter")) {
    e.preventDefault(); levelUpContinueBtn.click(); return;
  }
  if (isDown && state.pausedModal === "return") {
    if (code === "Space" || code === "Enter") { e.preventDefault(); approveReturnExchange(); }
    else if (code === "Escape") { returnOverlay.classList.remove("active"); state.pausedModal = null; }
    return;
  }
  if (isDown && state.pausedModal === "brochure" && (code === "Escape" || code === "Space" || code === "Enter")) {
    e.preventDefault(); brochureOverlay.classList.remove("active"); state.pausedModal = null; return;
  }
  if (isDown && state.pausedModal === "pos") {
    if (state.pos.isProcessingPayment) return;
    if (code === "Space" || code === "Enter") {
      e.preventDefault();
      if (state.pos.scannedCount < state.pos.items.length) scanNextBarcode();
      else if (state.pos.giftWrapRequired && !state.pos.giftWrapped) applyGiftWrap();
      else if (!state.pos.paymentAsked) askCustomerPaymentMethod();
    } else if (state.pos.paymentAsked && (code === "Digit1" || code === "Numpad1")) {
      e.preventDefault();
      submitCashierPayment("cash");
    } else if (state.pos.paymentAsked && (code === "Digit2" || code === "Numpad2")) {
      e.preventDefault();
      submitCashierPayment("card");
    } else if (code === "Escape") {
      posOverlay.classList.remove("active"); state.pausedModal = null;
    }
    return;
  }
  if (state.pausedModal) return;

  // Reyon Mini Etkileşim Kartı açıkken 1 (Ürünü Al), 2 (Reyonu Düzenle), ESC veya hareketle kapatma
  if (state.selectedRackItem) {
    if (isDown && code === "Escape") {
      e.preventDefault();
      closeRackActionMenu();
      return;
    }
    if (isDown && (code === "Digit1" || code === "Numpad1")) {
      e.preventDefault();
      handleTakeItemAction(state.selectedRackItem);
      return;
    }
    if (isDown && (code === "Digit2" || code === "Numpad2")) {
      e.preventDefault();
      handleTidyRackAction(state.selectedRackItem);
      return;
    }
    if (
      isDown &&
      (code === "ArrowUp" || code === "KeyW" || code === "ArrowDown" || code === "KeyS" ||
       code === "ArrowLeft" || code === "KeyA" || code === "ArrowRight" || code === "KeyD")
    ) {
      closeRackActionMenu();
    }
  }

  if (code === "ArrowUp" || code === "KeyW") { state.keys.up = isDown; if (state.phase === "playing") e.preventDefault(); }
  else if (code === "ArrowDown" || code === "KeyS") { state.keys.down = isDown; if (state.phase === "playing") e.preventDefault(); }
  else if (code === "ArrowLeft" || code === "KeyA") { state.keys.left = isDown; if (state.phase === "playing") e.preventDefault(); }
  else if (code === "ArrowRight" || code === "KeyD") { state.keys.right = isDown; if (state.phase === "playing") e.preventDefault(); }
  else if (code === "ShiftLeft" || code === "ShiftRight" || e.key === "Shift") { state.keys.sprint = isDown; }
  else if (isDown && (code === "Space" || code === "Enter" || code === "KeyE")) {
    if (state.phase === "playing") {
      e.preventDefault();
      if (state.nearbyTarget) handleInteract(state.nearbyTarget);
      else showToast("Bir reyona, müşteriye, kasaya, broşüre veya yürüyen merdivene yaklaşın.", "info");
    }
  }
}

window.addEventListener("keydown", (e) => handleKeyChange(e, true));
window.addEventListener("keyup", (e) => handleKeyChange(e, false));
window.addEventListener("blur", () => {
  state.keys.up = state.keys.down = state.keys.left = state.keys.right = state.keys.sprint = false;
});

// 3D Sahne Tıklama ile Yürüme / Etkileşim (Raycaster)
canvas.addEventListener("click", (e) => {
  if (state.phase !== "playing" || state.pausedModal || !raycaster || !camera) return;
  if (state.selectedRackItem) closeRackActionMenu();
  const rect = canvas.getBoundingClientRect();
  const mouse = new THREE.Vector2(
    ((e.clientX - rect.left) / rect.width) * 2 - 1,
    -((e.clientY - rect.top) / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(mouse, camera);

  // Önce tıklanabilir 3D objeleri kontrol et
  const activeMeshes = clickableObjects.filter((o) => o.floor === state.currentFloor && o.mesh);
  const hits = raycaster.intersectObjects(activeMeshes.map((o) => o.mesh), true);
  if (hits.length > 0) {
    const hitObj = hits[0].object;
    const found = activeMeshes.find((o) => o.mesh === hitObj || (o.mesh.children && o.mesh.getObjectById(hitObj.id)));
    if (found) {
      // Tek Aktif Müşteri Kilidi: elde aktif müşteri varken başka müşteriye tıklama devre dışı kalır
      if (found.type === "customer" && found.ref) {
        const locked = getLockedActiveCustomer();
        const clickedCust = found.ref;
        const isDeskCust =
          (clickedCust.status === "at_checkout" || clickedCust.status === "trf_return") &&
          isDeskPlayerManaged(clickedCust.section);
        if (locked && clickedCust.uid !== locked.uid && !isDeskCust) {
          showToast("Önce elindeki müşteriyle işini bitir!", "info");
          return;
        }
      }
      const tx = found.type === "escalator" ? ESCALATOR_POS.x : found.ref.x;
      const tz = found.type === "escalator" ? ESCALATOR_POS.z + 2.3 : found.type === "desk" ? found.ref.z - 1.7 : found.ref.z + 1.5;
      if (Math.hypot(player.x - found.ref.x, player.z - found.ref.z) <= 3.1) {
        handleInteract({ type: found.type, ref: found.ref });
      } else {
        state.walkTarget = { x: tx, z: tz, target: { type: found.type, ref: found.ref } };
      }
      return;
    }
  }

  // Zemin düzlemi kesişimi ile tıklanan yere yürü
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const pt = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(groundPlane, pt)) {
    const wx = Math.max(-WORLD_HALF_W + 0.5, Math.min(WORLD_HALF_W - 0.5, pt.x));
    const wz = Math.max(-WORLD_HALF_D + 0.5, Math.min(WORLD_HALF_D - 0.5, pt.z));
    state.walkTarget = { x: wx, z: wz, target: null };
  }
});

floatingActionBtn.addEventListener("click", () => handleInteract(state.nearbyTarget));
finishShiftBtn.addEventListener("click", openShiftSummaryModal);
continuePlayBtn.addEventListener("click", () => { endOverlay.classList.remove("active"); state.pausedModal = null; });
playAgainBtn.addEventListener("click", startGame);
restartQuickBtn.addEventListener("click", startGame);

// MP3 Arka Fon Müziği Kontrolü (Oyun SFX'lerinden bağımsız)
soundToggleBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!bgMusic.paused) {
    state.musicEnabled = false;
    pauseBgMusic();
    showToast("Arka fon müziği duraklatıldı.", "info");
  } else {
    state.musicEnabled = true;
    playBgMusic();
    showToast("Arka fon müziği çalıyor.", "info");
  }
  updateSoundButtonUI();
});

function unlockBgMusicOnFirstInteraction(e) {
  if (e && e.target && e.target.closest && e.target.closest("#soundToggleBtn")) return;
  ensureAudioContext();
  if (state.musicEnabled && bgMusic.paused) playBgMusic();
}
window.addEventListener("click", unlockBgMusicOnFirstInteraction, { passive: true });
window.addEventListener("pointerdown", unlockBgMusicOnFirstInteraction, { passive: true });
window.addEventListener("touchstart", unlockBgMusicOnFirstInteraction, { passive: true });
window.addEventListener("keydown", unlockBgMusicOnFirstInteraction, { passive: true });

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (!bgMusic.paused) pauseBgMusic();
  } else if (state.musicEnabled) {
    playBgMusic();
  }
});

window.addEventListener("resize", setupRendererSize);

/* ============================================================================
   BAŞLATMA
   ============================================================================ */
initThreeEngine();
spawnStaffMembers();
spawnInitialCustomers();
renderCharacterPreview();
updateHUD();
updateFloorAndZoneHUD();
updateSoundButtonUI();
updateLeaderboardUI(false);
requestAnimationFrame(gameLoop);
