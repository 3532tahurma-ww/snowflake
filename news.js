// Snowflake News posts, newest first. Release and update posts for the apps are added automatically
// from the GitHub dates; write one here when there is something to tell.
// Fields: date (YYYY-MM-DD), title, body, items (optional ["…", …] list), img (optional, an app post falls back to its cover),
//         type ('Yenilik', 'Güncelleme', 'Düzeltme', 'Duyuru'), app (id from apps.js, leave out for Snowflake itself)
// Example:
//   { date: '2027-01-05', app: 'emily', type: 'Güncelleme', title: 'Çarşamba günü eklendi',
//     body: 'Emily\'nin üçüncü iş günü oynanabilir.', items: ['Yeni mini oyun', 'Kayıt hatası düzeltildi'] }
const NEWS = [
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
