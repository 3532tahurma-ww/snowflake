// Snowflake News posts, newest first. Release and update posts for the apps are added automatically
// from the GitHub dates; write one here when there is something to tell.
// Fields: date (YYYY-MM-DD), title, body, items (optional ["…", …] list), img (optional, an app post falls back to its cover),
//         type ('Yenilik', 'Güncelleme', 'Düzeltme', 'Duyuru'), app (id from apps.js, leave out for Snowflake itself),
//         page (optional HTML, gives the post its own devlog page)
// Example:
//   { date: '2027-01-05', app: 'emily', type: 'Güncelleme', title: 'Çarşamba günü eklendi',
//     body: 'Emily\'nin üçüncü iş günü oynanabilir.', items: ['Yeni mini oyun', 'Kayıt hatası düzeltildi'] }
const NEWS = [
  {
    date: '2027-01-02',
    app: 'leau',
    type: 'Yenilik',
    title: 'Leau Oyun Salonu açıldı: on küçük oyun',
    body: 'Uzay nişancısından ritim oyununa, sahte 3D yarıştan labirente on oyun Snowflake\'in içinde oynanıyor. Ana sayfadaki Leau panelinden bir kartuş seçmen yeter.',
    items: ['Klavye, kumanda ya da dokunmatik tuşlar', 'Her oyunun kodu tek tıkla Leau\'da açılıyor'],
    img: 'shots/leau-salon.jpg'
  },
  {
    date: '2027-01-02',
    app: 'leau',
    type: 'Güncelleme',
    title: 'Leau artık çiziyor, çalıyor ve paylaşıyor',
    body: 'Küçük konsola sprite, harita, ses efekti ve müzik editörleri geldi. Oyununu tek bir bağlantıyla gönderebilir ya da telefonda da oynanan bir HTML dosyası olarak indirebilirsin.',
    items: ['Dört yeni editör sekmesi', '4 kanallı ses ve müzik', 'Oyunun tamamını taşıyan bağlantılar', 'Dokunmatik tuşlu HTML çıktısı'],
    img: 'shots/leau-sprites.jpg'
  },
  {
    date: '2027-01-02',
    app: 'leau',
    type: 'Yenilik',
    title: 'Leau geldi: 128 piksellik oyun konsolu',
    body: 'Lua ile küçük oyunlar yazıp yanında hemen oynadığın fantezi konsol, kendi tanıtım sayfasıyla Snowflake\'te.',
    items: ['Kopyalayıp çalıştırabileceğin bir örnek oyun', 'Komutlar, renkler ve kısayollar tek sayfada']
  },
  {
    date: '2026-12-31',
    app: 'corvane-turkiye-roads',
    type: 'Güncelleme',
    title: 'Yol İstanbul\'a uzandı: Türkiye Roads 1.7',
    body: 'Yol ağı 290 km\'den 530 km\'ye çıktı. Ankara, Bolu, Bursa ve İstanbul haritada; şehirler, arabalar ve arayüz baştan elden geçti.',
    items: ['10 yeni güzergâh, 84 başlangıç yeri', 'Caddeli, ara sokaklı şehirler', 'Garajda 50 araba', 'Yeni arayüz ve fareyle bakış'],
    img: 'shots/news-corvane-tr-17-cover.jpg',
    page: `
      <p class="lead">Yılın son gününde Türkiye Roads'un haritası neredeyse iki katına çıktı. Yaklaşık 290 km olan yol ağı artık 530 km. Kuzeye Ankara'ya, oradan Bolu, Bursa ve İstanbul'a kadar sürebilirsin. Bu yazı 1.4'ten 1.7'ye kadar olan sürümleri anlatıyor.</p>

      <h2>Yeni yollar</h2>
      <p>Güzergâhlar ve yükseklikler gerçek veriden geliyor. Harita yatayda 1:10 ölçekli; aşağıdaki uzunluklar oyundaki uzunluklar.</p>
      <figure><img src="shots/news-corvane-tr-17-map.jpg" alt="Oyun haritasında Bandırma, Bursa, Eskişehir, Kütahya, Uşak ve Afyonkarahisar arasındaki yollar" loading="lazy"><figcaption>Oyunun haritasında Marmara ile Afyonkarahisar arası.</figcaption></figure>
      <h3>Marmara ve Bolu</h3>
      <table>
        <tr><th>Yol</th><th>Uzunluk</th></tr>
        <tr><td>Eskişehir – Bozüyük – Bursa – Yalova – İzmit – İstanbul</td><td>37,4 km</td></tr>
        <tr><td>İzmit – Adapazarı – Düzce – Bolu – Gerede – Ankara</td><td>34,1 km</td></tr>
        <tr><td>Bandırma yolu – Karacabey – Bursa</td><td>9,9 km</td></tr>
        <tr><td>Balıkesir – Susurluk – Bandırma</td><td>8,8 km</td></tr>
      </table>
      <h3>Ankara, Kuzey Ege ve Acıpayam</h3>
      <table>
        <tr><th>Yol</th><th>Uzunluk</th></tr>
        <tr><td>Afyonkarahisar – Kütahya – Eskişehir – Ankara</td><td>39,3 km</td></tr>
        <tr><td>Manisa – Balıkesir – Tavşanlı – Kütahya</td><td>35 km</td></tr>
        <tr><td>Konya – Cihanbeyli – Kulu – Ankara</td><td>24,9 km</td></tr>
        <tr><td>Salihli – Kula – Uşak – Afyonkarahisar</td><td>20,6 km</td></tr>
        <tr><td>Denizli – Acıpayam – Korkuteli – Antalya</td><td>17,9 km</td></tr>
        <tr><td>Afyonkarahisar – Bayat – Sivrihisar</td><td>11,9 km</td></tr>
      </table>
      <p>Yola artık 84 farklı yerden çıkabilirsin.</p>
      <p>Yol üstünde göreceklerin de arttı: Anıtkabir, Bursa Ulu Cami, Kız Kulesi, Balıkesir saat kulesi, Kütahya'nın çini vazosu ve Kula'nın renkli evleri. Marmara ve Bolu'ya yaklaştıkça doğa da yeşilleniyor.</p>
      <figure><img src="shots/news-corvane-tr-17-ankara.jpg" alt="Ankara'da yoldan Anıtkabir'in görünüşü" loading="lazy"><figcaption>Ankara'da yoldan Anıtkabir.</figcaption></figure>
      <p>İstanbul yolu şimdilik Üsküdar'da bitiyor. Boğaz köprüsü karşıda görünüyor ama üzerinden geçilmiyor.</p>
      <figure><img src="shots/news-corvane-tr-17-istanbul.jpg" alt="Üsküdar kıyısı, solda Kız Kulesi, arkada Boğaz köprüsü" loading="lazy"><figcaption>Üsküdar: solda Kız Kulesi, arkada Boğaz köprüsü.</figcaption></figure>

      <h2>Şehirler şehre benzedi</h2>
      <ul>
        <li>Anayolun arkasında artık caddeler ve ara sokaklar var: kaldırımlar, dükkânlar, parklar, duraklar, park etmiş ve gezen arabalar.</li>
        <li>Her mahallenin ve sokağın adı levhasında yazıyor.</li>
        <li>Anayollarda yön levhaları yolun üstüne taşındı. Keskin virajlara viraj levhaları dizildi.</li>
      </ul>

      <h2>50 araba</h2>
      <figure><img src="shots/news-corvane-tr-17-garage.jpg" alt="Garaj ekranında Anka Bozkır E" loading="lazy"><figcaption>Garajdaki yeni arabalardan Anka Bozkır E.</figcaption></figure>
      <ul>
        <li>Garaja 40 yeni araba geldi, toplam 50 oldu. Küçük hatchback'ler, aile sedanları, SUV'lar, hibritler ve elektrikliler var. Hepsi baştan açık.</li>
        <li>Gövdeler düz kutulardan kurtuldu. Her modelin kendi çizgileri, farları, jantları ve iç mekânı var.</li>
        <li>Garajda arabayı fareyle çevirebilir, yaklaşabilir ve içine oturabilirsin.</li>
      </ul>

      <h2>Yeni arayüz, fareyle bakış</h2>
      <ul>
        <li>Menüler ve göstergeler yenilendi. Yazılar artık yol levhalarındaki karaktere benziyor.</li>
        <li>Sürerken fareyle etrafa bakabilirsin. <kbd>Y</kbd> bakışı sabitler ya da serbest bırakır, fare tekerleği dış kamerayı uzaklaştırır.</li>
        <li>Harita sokakları, binaları, parkları ve mahalle adlarını gösteriyor. Sürükleyebilir, tekerlekle yaklaşabilir, başlangıç yerini tıklayarak seçebilirsin.</li>
      </ul>

      <h2>Daha akıcı</h2>
      <ul>
        <li>Trafikteki arabalar arka planda hazırlanıyor, böylece sürüş sırasındaki takılmalar giderildi.</li>
        <li>Araç içindeki harita ekranı hafifledi.</li>
        <li>Ekran kartı yetişemezse çözünürlük kademeli olarak düşüyor, rahatlayınca geri çıkıyor.</li>
        <li>Büyüyen haritanın açılış süresi kısaltıldı.</li>
      </ul>

      <h2>Düzeltilenler</h2>
      <ul>
        <li>Boşlukta biten sokaklar kaldırıldı.</li>
        <li>Kırmızı ışığın hemen önünde tam hızla beliren arabalar düzeltildi.</li>
        <li>Bazı kavşaklarda iki yolun arasında kalan toprak şeritler kapatıldı.</li>
        <li>Sokak ağızlarını kapatan park etmiş arabalar kaldırıldı.</li>
      </ul>
      <p>Polis, görev, süre ve ceza hâlâ yok. Bir şehir seç, radyoyu aç, istediğin yöne sür.</p>
      <p class="credits">Yol verisi © OpenStreetMap katkıcıları (ODbL). Yükseklik verisi: Copernicus WorldDEM-30, © DLR e.V. 2010-2014 ve © Airbus Defence and Space GmbH 2014-2018; AB ve ESA tarafından COPERNICUS kapsamında sağlanmıştır. Araba markaları ve modelleri kurgusaldır.</p>`
  },
  {
    date: '2026-12-31',
    app: 'leiden',
    type: 'Güncelleme',
    title: 'Leiden yenilendi: yeni ikon, yeni görünüm',
    body: 'Planların, paran, notların ve yeteneklerin tek uygulamada. Leiden artık ana sayfanın en başında.',
    items: ['Yeni ikon ve kapak', 'Mor beyaz yeni tema']
  },
  {
    date: '2026-12-30',
    app: 'minerva',
    type: 'Yenilik',
    title: 'Minerva Snowflake\'te, hem de kendi sayfasıyla',
    body: 'Tarayıcıda web uygulaması, 2D oyun ve 3D sahne yapabileceğin atölye artık burada. Ana sayfadaki panelden tanıtım sayfasına geçebilirsin.',
    items: ['Editörler gerçek ekran görüntüleriyle tek tek anlatılıyor', 'Mekanik ve ders adlarına tıklayınca Minerva doğrudan o sayfada açılıyor']
  },
  {
    date: '2026-12-29',
    type: 'Duyuru',
    title: 'Snowflake News açıldı',
    body: 'Snowflake\'te ve içindeki uygulamalarda ne değişti, artık tek bir akışta. Her uygulamanın kendi güncellemeleri kendi sayfasında da duruyor.',
    items: ['Yeni yayınlanan ve güncellenen uygulamalar akışa kendiliğinden düşer', 'Snowflake, uygulamalar, oyunlar ve favorilerin için ayrı filtreler']
  },
  {
    date: '2026-12-29',
    type: 'Yenilik',
    title: 'Yeni logo, yeni açılış: Let it snow everywhere!',
    body: 'Snowflake\'in logosu baştan çizildi: beyaz zeminde mavi bir kar tanesi. Açılışta adımız harf harf donarak beliriyor, O harfi de o kar tanesinin kendisi.',
    items: ['Sayfa geçişlerinde dönen kar tanesi', 'Yeni slogan'],
    img: 'shots/news-opening.jpg'
  },
  {
    date: '2026-12-29',
    type: 'Yenilik',
    title: 'Her uygulamanın artık bir kapağı var',
    body: 'Bütün uygulama ve oyunlara kendi kapakları çizildi. Kartlar büyüdü, uygulama sayfaları da kapağı bütün gösterecek şekilde yenilendi.',
    items: ['Kapağa tıklayınca tam ekran açılır', 'Fiyat, etiketler ve Aç düğmesi kapağın yanında'],
    img: 'shots/news-covers.jpg'
  }
];
