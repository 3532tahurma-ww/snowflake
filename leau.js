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
