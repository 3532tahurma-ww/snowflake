// Leau page: everything the introduction lists. Update it when Leau itself gains new features.
const LEAU = {
  palette: ['#0b0b12', '#1f2a4a', '#5a2a6b', '#1e6b4f', '#7a4a2e', '#4a4f5c', '#a8acb8', '#f4f1e8', '#e0324b', '#f28a2e', '#f7d64a', '#5fd35a', '#3fa7f0', '#8b7bd8', '#f27ab6', '#f2c39b'],
  // Runs in Leau as it is; shots/leau-ekran.png is its screen
  code: `x, y = 60, 60

function _update()
  if btn(0) then x = x - 1 end
  if btn(1) then x = x + 1 end
  if btn(2) then y = y - 1 end
  if btn(3) then y = y + 1 end
  x, y = mid(4, x, 123), mid(4, y, 123)
end

function _draw()
  cls(1)
  for i = 0, 7 do
    local a = t() / 4 + i / 8
    circfill(x + cos(a) * 20, y + sin(a) * 20, 3, 8 + i)
  end
  circfill(x, y, 5, 7)
  print("merhaba leau", 2, 2, 7)
end`,
  editors: [
    { name: 'Kod', shot: 'shots/leau-hata.jpg', text: 'Lua yazdığın yer. Bir şey ters giderse hatanın hangi satırda olduğunu söyler.',
      points: ['Hata mesajına tıkla, o satıra git', 'Renklendirilmiş kod ve satır numaraları', 'Sonsuz döngüye giren oyun sekmeyi kilitlemez, durdurulur'] },
    { name: 'Sprite', shot: 'shots/leau-sprites.jpg', text: 'Karakterlerini ve karolarını piksel piksel çiz.',
      points: ['Kalem ve doldurma', '8 × 8 ya da 16 × 16 çalışma alanı', 'Yatay ve dikey çevirme, geri alma'] },
    { name: 'Harita', shot: 'shots/leau-map.jpg', text: 'Çizdiğin karolarla bölümünü kur. Mavi çizgiler oyunda bir ekrana ne kadar sığdığını gösterir.',
      points: ['Sol tıkla koy, sağ tıkla sil', 'Üç yakınlaştırma düzeyi', 'Oyunda tek komutla ekrana gelir: map'] },
    { name: 'Ses efekti', shot: 'shots/leau-sfx.jpg', text: 'Zıplama, altın, patlama: notaları sütun sütun çizerek kendi sesini yap.',
      points: ['Altı dalga türü: üçgen, kare, pulse, testere, sinüs, gürültü', 'Kaydırma, titreşim, düşüş ve belirip sönme', 'Her efektte 32 nota, hız ve döngü ayarı'] },
    { name: 'Müzik', shot: 'shots/leau-music.jpg', text: 'Ses efektlerini dört kanalda üst üste koy, desenleri arka arkaya diz; müziğin hazır.',
      points: ['64 desen', 'Döngü başı, başa dönüş ve bitiş işaretleri', 'Oyunda tek komutla başlar: music'] }
  ],
  api: [
    { name: 'Akış', items: [['_init()', 'Başlangıçta bir kez'], ['_update()', 'Her karede hareket ve kurallar'], ['_draw()', 'Her karede çizim']] },
    { name: 'Çizim', items: [['cls', 'Ekranı temizle'], ['pset, pget', 'Piksel yaz, oku'], ['line, rect, circ', 'Çizgi, dikdörtgen, çember'], ['rectfill, circfill', 'İçi dolu şekiller'], ['print', 'Ekrana yazı'], ['camera, pal, palt', 'Kamera, renk değiştirme, saydamlık']] },
    { name: 'Sprite ve harita', items: [['spr', 'Sprite çiz, istersen çevir'], ['sget, sset', 'Sprite pikselini oku, yaz'], ['map', 'Haritayı ekrana bas'], ['mget, mset', 'Harita karesini oku, yaz']] },
    { name: 'Ses', items: [['sfx', 'Efekt çal'], ['music', 'Müziği başlat, -1 ile durdur']] },
    { name: 'Tuş ve matematik', items: [['btn, btnp', 'Tuş basılı mı, yeni mi basıldı'], ['rnd, srand', 'Rastgele sayı'], ['mid, min, max', 'Değeri sınırla'], ['sin, cos', '1 = tam tur'], ['t()', 'Geçen saniye']] }
  ],
  keys: [
    ['Ctrl + Enter', 'Çalıştır'], ['Esc', 'Durdur, koda dön'], ['Ctrl + S', '.leau dosyası olarak indir'], ['Ctrl + /', 'Seçili satırları yorum yap'],
    ['Ctrl + Z', 'Geri al'], ['Boşluk', 'Ses sekmelerinde çal, durdur'], ['Alt + tık', 'Tıkladığın rengi ya da karoyu seç'], ['← → ↑ ↓', 'Oyunda yön'], ['Z / C', 'Oyunda A tuşu'], ['X / V', 'Oyunda B tuşu']
  ]
};

// Leau Arcade page: Leau's own example games, played with Leau's own engine.
// id: the cart in Leau's carts folder, shots/leau-oyun-<id>.png is a frame from the game. learn: what its code is worth opening for
const LEAU_GAMES = [
  { id: 'star-drift', name: 'Star Drift', genre: 'Nişancı', color: 12, tagline: 'Dalga dalga gelen düşmanları vur.',
    text: 'Yıldızların arasında yukarıdan gelen düşmanları vur. Her dalgada biraz daha hızlanırlar; mor olanlar sana ateş eder. Üç canın var.',
    controls: [['← → ↑ ↓', 'Uç'], ['Z', 'Basılı tut, ateş et']], learn: 'Mermi, düşman ve patlama listeleri' },
  { id: 'brickfall', name: 'Brickfall', genre: 'Tuğla kırma', color: 9, tagline: 'Topu düşürmeden bütün tuğlaları kır.',
    text: 'Topun çubuğun neresine çarptığı, hangi açıyla sekeceğini belirler. Kenarla vurursan ulaşamadığın köşelere gönderirsin. Her bölümde top hızlanır.',
    controls: [['← →', 'Çubuğu kaydır'], ['Z', 'Topu at']], learn: 'Sekme açısı ve çarpışma' },
  { id: 'glow-worm', name: 'Glow Worm', genre: 'Solucan', color: 11, tagline: 'Kıvılcımları ye, kendini ısırma.',
    text: 'Yediğin her kıvılcımla uzarsın, yedikçe de hızlanırsın. Duvara ya da kendi kuyruğuna çarpınca biter.',
    controls: [['← → ↑ ↓', 'Yön ver'], ['Z', 'Başla']], learn: 'Izgara üzerinde hareket' },
  { id: 'lumen', name: 'Lumen', genre: 'Bulmaca', color: 10, tagline: 'Bütün ışıkları söndür.',
    text: 'Bir kareye bastığında komşuları da değişir: yanan söner, sönen yanar. Acele yok, süre de yok. Her bölümün mutlaka bir çözümü var.',
    controls: [['← → ↑ ↓', 'Kare seç'], ['Z', 'Işığı çevir'], ['X', 'Bölümü baştan al']], learn: 'Çözümü garanti bulmaca üretmek' },
  { id: 'tiny-quest', name: 'Tiny Quest', genre: 'Macera', color: 3, tagline: 'Üç anahtarı bul, kapıyı aç, sandığa ulaş.',
    text: 'Ormanda ve göllerin arasında üç anahtar saklı. Hepsini bulunca taş duvarların kapısı açılır. Balçıklara dokunma, üç kalbin var.',
    controls: [['← → ↑ ↓', 'Yürü'], ['Z', 'Bitince yeniden başla']], learn: 'Sprite, harita ve kamera' },
  { id: 'puck-duel', name: 'Puck Duel', genre: 'Hava hokeyi', color: 8, tagline: 'Bilgisayara karşı beş gole kadar.',
    text: 'Alttaki kırmızı raket senin. Diske hareket hâlindeyken vurursan daha hızlı gider. Goller arttıkça bilgisayar da hızlanır; beşe ilk ulaşan kazanır.',
    controls: [['← → ↑ ↓', 'Raketi oynat'], ['Z', 'Yeni maç']], learn: 'Basit bir rakip yapay zekâsı' },
  { id: 'beat-lanes', name: 'Beat Lanes', genre: 'Ritim', color: 14, tagline: 'Notalar çizgiye gelince doğru oka bas.',
    text: 'Notalar müzikle birlikte düşer. Dairenin tam içindeyken bas; on vuruşta bir puan çarpanın artar, kaçırınca sıfırlanır. Sesi açmayı unutma.',
    controls: [['← ↓ ↑ →', 'Dört şerit'], ['Z', 'Başla']], learn: 'Müzikle eş zamanlı oyun' },
  { id: 'night-road', name: 'Night Road', genre: '3D yarış', color: 2, tagline: 'Gece yolunda üç tur, zamana karşı.',
    text: 'Mor tepelerin altında üç tur at. Virajlar seni dışarı savurur, yoldan çıkarsan yavaşlarsın, öndeki araca çarparsan hızın düşer.',
    controls: [['↑ / Z', 'Gaz'], ['↓ / X', 'Fren'], ['← →', 'Direksiyon']], learn: 'Satır satır çizilen sahte 3D yol' },
  { id: 'deep-maze', name: 'Deep Maze', genre: '3D labirent', color: 13, tagline: 'Labirentin içinden yeşil kapıyı bul.',
    text: 'Duvarların arasında birinci şahıs gözünden yürürsün. Kaybolunca haritaya bak. Her kapının ardında yeni bir labirent var.',
    controls: [['↑ ↓', 'Yürü'], ['← →', 'Dön'], ['X', 'Harita'], ['Z', 'Sonraki labirent']], learn: 'Işın göndererek 3D duvar çizmek' },
  { id: 'vector-run', name: 'Vector Run', genre: '3D uçuş', color: 1, tagline: 'Altın halkalardan geç, bloklardan kaç.',
    text: 'Çizgilerden kurulu bir dünyada hızlanarak uçarsın. Halkalar puan verir; küplere ve piramitlere üç kez çarpınca kalkanın biter.',
    controls: [['← → ↑ ↓', 'Uç'], ['Z', 'Başla']], learn: 'Tel kafes 3D modeller' }
];
