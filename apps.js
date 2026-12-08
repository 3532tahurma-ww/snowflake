// Snowflake app catalog — add new apps to this list.
// Fields: id, name, url, tagline, description, category, tags, icon, shots (screenshots, first is the cover),
//         emoji (fallback), colors [from, to], featured, adult, added / updated (optional, YYYY-MM-DD —
//         otherwise read live from the GitHub repo)
const BASE = 'https://3532tahurma-ww.github.io';

const APPS = [
  {
    id: 'lara-gallery',
    name: 'Lara Gallery',
    url: `${BASE}/lara-gallery/`,
    tagline: 'Küçük anılar için sıcak bir galeri.',
    description: 'Kişisel fotoğraf galerisi. Albümler, temalar, etiketler ve favorilerle anılarını düzenle; "Keşfet" görünümüyle fotoğraflarını karışık sırayla yeniden keşfet. Fotoğraflar GitHub deposunda saklanır, telefonundan doğrudan paylaşarak ekleyebilirsin.',
    category: 'Fotoğraf',
    tags: ['Galeri', 'Albüm', 'Anılar'],
    icon: `${BASE}/lara-gallery/icons/icon-512.png`,
    emoji: '📸',
    colors: ['#f6efe6', '#c2410c'],
    featured: true
  },
  {
    id: 'amor-stories',
    name: 'Amor Stories',
    url: `${BASE}/amor-stories/`,
    tagline: 'Karakterlerin mesajlaşmasıyla hikâye yaz.',
    description: 'Kendi karakterlerini fotoğraf ve kişilikleriyle oluştur, hikâyeni onların mesajlaşması şeklinde yaz. Yazışmalar, hikâyeler ve Monia bölümleriyle tüm sohbetlerin tek yerde.',
    category: 'Hikâye',
    tags: ['Yazı', 'Karakter', 'Mesajlaşma'],
    icon: `${BASE}/amor-stories/icons/icon-512.png`,
    shots: ['shots/amor-stories.jpg', 'shots/amor-stories-2.jpg'],
    emoji: '📖',
    colors: ['#7b5cff', '#ec4899']
  },
  {
    id: 'amor',
    name: 'Amor',
    url: `${BASE}/amor/`,
    tagline: 'Tanış, sohbet et.',
    description: 'Tanışma ve sohbet uygulaması. Ziyaretçi olarak gir ya da hesap oluştur; eşleş, akışı keşfet ve mesajlaş. Hesaplar sadece cihazında saklanır, coinler tamamen sanaldır.',
    category: 'Sosyal',
    tags: ['Tanışma', 'Sohbet', 'Eşleşme'],
    icon: `${BASE}/amor/icons/icon-512.png`,
    shots: ['shots/amor.jpg', 'shots/amor-2.jpg'],
    emoji: '💘',
    colors: ['#7b5cff', '#d946ef'],
    featured: true
  },
  {
    id: 'gracie',
    name: 'Gracie',
    url: `${BASE}/gracie_com/`,
    tagline: 'Love starts with a smile.',
    description: 'Flört uygulaması algoritma simülasyonu. Çok dilli (EN/TR/FR) akış, keşfet, eşleşme ve sohbetler; kredi, hediye, bahşiş, abonelik ve arama özellikleri (ödemeler simülasyondur). Açık ve koyu tema desteği.',
    category: 'Sosyal',
    tags: ['Flört', 'Simülasyon', 'Çok dilli'],
    icon: `${BASE}/gracie_com/frontend/icons/icon-512.png`,
    shots: ['shots/gracie.jpg', 'shots/gracie-2.jpg'],
    emoji: '💙',
    colors: ['#00aff0', '#2563eb'],
    featured: true
  },
  {
    id: 'carmen',
    name: 'Carmen',
    url: `${BASE}/carmen_com/`,
    tagline: 'Her mesaj bir hikâye, her gece bir macera.',
    description: 'Karakterlerin mesajlaşmasıyla hikâye yaz. Booble akışı, şehir ve rehber bölümleriyle karakterlerini hayata geçir. İki dilli (TR/EN); hesap ve veriler sadece cihazında saklanır.',
    category: 'Hikâye',
    tags: ['Karakter', 'Mesajlaşma', '18+'],
    icon: `${BASE}/carmen_com/icons/icon-512.png`,
    shots: ['shots/carmen.jpg', 'shots/carmen-2.jpg'],
    emoji: '🌹',
    colors: ['#a65ebb', '#f4a261'],
    adult: true
  },
  {
    id: 'valeria',
    name: 'Valeria',
    url: `${BASE}/valeria/`,
    tagline: 'Between two crowns, a thousand hearts.',
    description: 'Fransa ile İngiltere arasında geçen ortaçağ mektuplaşması. Krallıkların haberlerini Herald\'dan takip et, haritada diyarları keşfet, mektuplar yaz ve kütüphanende sakla. Her gün yeni bir bayram ve "günün hanımefendisi".',
    category: 'Oyun',
    tags: ['Ortaçağ', 'Mektup', 'Rol yapma'],
    icon: `${BASE}/valeria/icons/icon.svg`,
    shots: ['shots/valeria.jpg', 'shots/valeria-2.jpg'],
    emoji: '🏰',
    colors: ['#7a1f2b', '#efe3c4'],
    featured: true
  },
  {
    id: 'teyzem',
    name: 'teyzem.com',
    url: `${BASE}/teyzem_com/`,
    tagline: 'En fantastik hikâyeler.',
    description: 'İtiraflar, anılar ve inanılmaz olaylar. Hikâyeleri oku, etiketlerle ara ya da "Hikâye ekle" ile kendi hikâyeni paylaş. Yetişkin içerik barındırır.',
    category: 'Hikâye',
    tags: ['İtiraf', 'Okuma', '18+'],
    icon: `${BASE}/teyzem_com/icon.svg`,
    shots: ['shots/teyzem.jpg'],
    emoji: '🧚',
    colors: ['#7c3aed', '#faf7f2'],
    adult: true
  },
  {
    id: 'moderate',
    name: 'Moderate Games',
    url: `${BASE}/moderate/`,
    tagline: 'Sakin ol, dengede kal.',
    description: 'Küçük oyunlar, sıcak anlar. Weita, Aeya, Presia, Water Simulation ve daha fazlası: rahatlatıcı mini oyunlardan oluşan bir koleksiyon. Yenileri yolda.',
    category: 'Oyun',
    tags: ['Mini oyun', 'Rahatlatıcı', 'Cozy'],
    icon: `${BASE}/moderate/icons/icon-512.png`,
    shots: ['shots/moderate.jpg', 'shots/moderate-2.jpg'],
    emoji: '🎮',
    colors: ['#f28c38', '#fff7ee'],
    featured: true
  },
  {
    id: 'bouquet',
    name: 'Bouquet',
    url: `${BASE}/bouquet/`,
    tagline: 'Tanış, sohbet et.',
    description: 'Tanışma ve sohbet uygulaması. Ana sayfa, akış ve mesajlar bölümleriyle yeni insanlarla tanış, paylaşımları keşfet ve sohbet et.',
    category: 'Sosyal',
    tags: ['Tanışma', 'Sohbet', 'Akış'],
    icon: `${BASE}/bouquet/icons/icon.svg`,
    emoji: '💐',
    colors: ['#7b5cff', '#ffffff']
  },
  {
    id: 'carmerine',
    name: 'Carmerine',
    url: `${BASE}/carmerine/`,
    tagline: 'Sıcak bir banyo, yumuşak eller, sakin bir gün.',
    description: 'Seans odaklı, sakin bir deneyim. Dükkânı aç, kitapçıklara göz at, seansına dön ve geçmişini takip et. Müzik eşliğinde, yalnızca yetişkinler için; tüm karakterler kurgusaldır.',
    category: 'Oyun',
    tags: ['Seans', 'Rahatlatıcı', '18+'],
    icon: `${BASE}/carmerine/icon.svg`,
    emoji: '🛁',
    colors: ['#f6ecdf', '#c2410c'],
    adult: true
  }
];
