// Minerva page: everything the introduction lists. Update it when Minerva itself gains templates, lessons or mechanics.
// go: the address inside Minerva that a link opens
const MINERVA = {
  kinds: [
    { name: 'Uygulama', go: '#/yeni/app', shot: 'shots/minerva-tasarim.jpg', text: 'Web sayfası, form, panel ya da küçük bir araç. Tasarım sekmesinde hazır parçalarla kurulur.',
      templates: [['Boş uygulama', 'Temel stil hazır, parçaları sen eklersin'], ['Yapılacaklar', 'Ekleme, işaretleme, silme ve kalıcı kayıt'], ['Tanıtım sayfası', 'Menü, kartlar, soru-cevap, iletişim formu'], ['Yönetim paneli', 'Sayı kutuları, grafik ve tablo']] },
    { name: '2D oyun', go: '#/yeni/game2d', shot: 'shots/minerva.jpg', text: 'Minerva\'nın kendi motoruyla çalışır. Karakterleri, bölümleri ve sesleri de atölyede hazırlarsın.',
      templates: [['Boş oyun', 'Hareket eden tek bir nesne'], ['Platformer', 'Haritalı bölüm, altın, düşman, bayrak'], ['Kuşbakışı macera', 'Anahtar, kapı ve kovalayan gölgeler'], ['Kutu bulmacası', 'Izgara hareketi, geri alma, iki bölüm'], ['Gece Nöbeti', 'Dalga dalga düşman, ateş, can, skor']] },
    { name: '3D', go: '#/yeni/game3d', shot: 'shots/minerva-3d.jpg', text: 'Three.js üzerine kurulu bir katman. Sahneyi editörde dizer, hareketi ve kamerayı birkaç satırla yazarsın.',
      templates: [['3D başlangıç', 'Yürüyen karakter ve düzenlenebilir sahne'], ['Ada', 'Zıplayarak küre toplama oyunu'], ['Ürün vitrini', 'Dönen model ve renk seçimi'], ['Saf Three.js', 'Yardımcı katman olmadan']] },
    { name: 'Boş', go: '#/yeni/files', shot: 'shots/minerva-bos.jpg', text: 'Şablon istemiyorsan yalnızca dosyalar ve editör.',
      templates: [['HTML + CSS + JS', 'Üç sade dosya'], ['Tek boş dosya', 'Not veya kod yazmak için']] }
  ],
  editors: [
    { name: 'Sprite', shot: 'shots/minerva-sprite.jpg', text: 'Karakterlerini piksel piksel çiz. Birden çok kare eklersen animasyon olur.',
      points: ['Kalem, silgi, doldurma ve renk seçme', 'Aynalı çizim: bir yarıyı çiz, öteki kendiliğinden gelsin', 'Bilgisayarındaki bir görseli piksele çevirme'] },
    { name: 'Harita', shot: 'shots/minerva-harita.jpg', text: 'Bölümünü karolarla çiz: zemin, engel, altın, başlangıç noktası. Oyunda tek satırla açılır.',
      points: ['Karolara kendi sprite\'larını giydirme', 'Katı karolar oyuncuyu kendiliğinden durdurur', 'Sütun, satır ve karo boyutu sana kalmış'] },
    { name: 'Ses', shot: 'shots/minerva-ses.jpg', text: 'Efekti dosya aramadan üret. Bir türe bas, beğenene kadar tekrarla; her basış yeni bir varyasyon verir.',
      points: ['Zıplama, altın, lazer, patlama, darbe, güçlenme ve tık', 'Beş dalga türü: kare, üçgen, testere, sinüs, gürültü', 'Frekans, süre, titreşim ve ton sıçraması için kaydırıcılar'] },
    { name: 'Tasarım', shot: 'shots/minerva-tasarim.jpg', text: 'Sayfanı tıklayarak kur. Yaptığın her değişiklik doğrudan HTML ve CSS dosyalarına yazılır, yani istediğin an koda dönebilirsin.',
      points: ['Düzen, temel, form, etkileşim ve veri başlıklarında 30 hazır parça', 'Açık, Koyu, Orman ve Gece temaları; ana renk, köşe ve boşluk ayarları', 'Masaüstü, tablet ve telefon genişliğinde görünüm'] },
    { name: '3D sahne', shot: 'shots/minerva-sahne.jpg', text: 'Kutu, küre, silindir, koni ve düzlemlerle bölümünü kur, sonra oyununda çağır.',
      points: ['Taşı, döndür, boyutlandır; istersen ızgaraya oturt', 'Nesneleri listeden seçip sayılarla düzenle', 'Katı işaretlediğin nesneye karakter çarpar'] }
  ],
  mechanics: [
    { name: 'Hareket', items: [['sekiz-yon-hareket', '8 yönlü hareket'], ['platformer-ziplamasi', 'Platformer zıplaması'], ['dash', 'Dash (atılma)'], ['duvar-ziplamasi', 'Çift ve duvar zıplaması'], ['izgara-hareketi', 'Izgara hareketi']] },
    { name: 'Savaş', items: [['mermi-ve-ates', 'Mermi ve ateş etme'], ['dusman-takibi', 'Düşman takibi'], ['can-ve-hasar', 'Can ve hasar'], ['dalga-sistemi', 'Dalga sistemi']] },
    { name: 'Dünya', items: [['tilemap', 'Haritadan bölüm kurma'], ['sprite-animasyonu', 'Sprite animasyonu'], ['paralaks', 'Paralaks arka plan'], ['hareketli-platform', 'Hareketli platform'], ['anahtar-ve-kapi', 'Anahtar ve kapı']] },
    { name: 'Sistemler', items: [['diyalog', 'Diyalog kutusu'], ['envanter', 'Envanter'], ['kaydetme', 'Kaydetme ve yükleme']] },
    { name: '3D', items: [['3d-hareket', '3D hareket ve kamera'], ['3d-secim', 'Tıklayarak seçme'], ['3d-isik', 'Işık ve malzeme']] }
  ],
  tracks: [
    { id: 'html', name: 'HTML', text: 'Sayfanın içeriği ve yapısı', items: [['etiketler', 'Etiketler'], ['baglanti-gorsel', 'Bağlantı ve görsel'], ['listeler', 'Listeler'], ['form', 'Form alanları'], ['anlamli-yapi', 'Anlamlı yapı']] },
    { id: 'css', name: 'CSS', text: 'Renk, boşluk ve yerleşim', items: [['seciciler', 'Seçiciler'], ['kutu-modeli', 'Kutu modeli'], ['flexbox', 'Flexbox'], ['grid', 'Grid'], ['degiskenler-ve-hover', 'Değişken ve hover'], ['duyarli', 'Duyarlı tasarım']] },
    { id: 'js', name: 'JavaScript', text: 'Mantık, olaylar ve veri', items: [['degiskenler', 'Değişkenler'], ['kosullar', 'Koşullar'], ['fonksiyonlar', 'Fonksiyonlar'], ['diziler', 'Diziler ve döngü'], ['nesneler', 'Nesneler'], ['dom', 'Sayfayı değiştirmek'], ['olaylar', 'Olaylar'], ['kayit', 'Veriyi saklamak'], ['async', 'Beklemek: async ve fetch']] }
  ],
  // A complete game, from Minerva's own "Boş oyun" template
  code: `const game = Minerva.create({ width: 640, height: 360 });

game.scene('main', {
  enter() {
    game.addBounds();
    game.add({
      x: 304, y: 164, w: 32, h: 32, color: '#e6b84c',
      update(dt) {
        this.vx = game.input.axis('left', 'right') * 200;
        this.vy = game.input.axis('up', 'down') * 200;
        game.moveAndCollide(this, dt);
      },
    });
  },
});

game.start('main');`,
  keys: [
    ['Ctrl + Enter', 'Çalıştır'], ['Tab', 'Öneriyi kabul et, ul>li*3 gibi kısaltmayı aç'], ['Ctrl + Boşluk', 'Önerileri göster'], ['F1', 'İmleçteki komutun açıklaması'],
    ['Alt + C', 'Koddaki rengi gör ve değiştir'], ['Ctrl + P', 'Dosya aç'], ['Ctrl + F', 'Bul ve değiştir'], ['Ctrl + B', 'Dosya listesini gizle'],
    ['Ctrl + /', 'Satırı yorum yap'], ['Alt + ↑ / ↓', 'Satırı taşı'], ['Ctrl + Shift + D', 'Satırı çoğalt']
  ]
};
