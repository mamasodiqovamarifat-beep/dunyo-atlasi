export interface NaturalFeature {
  id: string;
  kind: 'river' | 'mountain' | 'desert';
  nameUz: string;
  continentUz: string;
  metricLabel: string;
  metricValue: string;
  coords: [number, number]; // [lon, lat] for marker / label
  pathCoords?: Array<[number, number]>; // for rivers
  summaryUz: string;
  factUz: string;
}

export const NATURAL_FEATURES: NaturalFeature[] = [
  // DARYOLAR (RIVERS)
  {
    id: 'nile',
    kind: 'river',
    nameUz: 'Nil daryosi',
    continentUz: 'Afrika',
    metricLabel: 'Uzunligi',
    metricValue: '6 650 km',
    coords: [31.5, 22.0],
    pathCoords: [
      [32.5, 0.5],
      [31.5, 5.0],
      [32.5, 15.6],
      [32.8, 24.0],
      [31.2, 30.0],
      [31.0, 31.4],
    ],
    summaryUz:
      "Afrikaning shimoli-sharqidan janubdan shimolga oqib, O'rta yer dengiziga quyiladigan buyuk daryo. Qadimgi Misr sivilizatsiyasi aynan Nil vodiysida rivojlangan.",
    factUz:
      "Oq Nil va Moviy Nil daryolari Sudan poytaxti Xartumda qo'shilib, Nilni hosil qiladi.",
  },
  {
    id: 'amazon',
    kind: 'river',
    nameUz: 'Amazonka daryosi',
    continentUz: 'Janubiy Amerika',
    metricLabel: 'Uzunligi',
    metricValue: '6 400+ km',
    coords: [-60.0, -3.5],
    pathCoords: [
      [-76.0, -10.5],
      [-73.2, -3.8],
      [-65.0, -3.2],
      [-60.0, -3.1],
      [-55.0, -2.0],
      [-49.5, -0.5],
    ],
    summaryUz:
      "Dunyodagi eng sersuv va havzasi eng katta daryo. And tog'laridan boshlanib, Amazoniya tropik o'rmonlari orqali Atlantika okeaniga quyiladi.",
    factUz:
      "Amazonka dunyo okeaniga quyiladigan barcha daryo suvlarining qariyb 20 foizini yolg'iz o'zi beradi.",
  },
  {
    id: 'yangtze',
    kind: 'river',
    nameUz: 'Yanszi daryosi',
    continentUz: 'Osiyo',
    metricLabel: 'Uzunligi',
    metricValue: '6 300 km',
    coords: [111.0, 30.5],
    pathCoords: [
      [94.0, 33.5],
      [100.0, 27.5],
      [106.5, 29.5],
      [114.3, 30.6],
      [121.5, 31.4],
    ],
    summaryUz:
      "Osiyo qit'asidagi eng uzun va dunyoda uchinchi eng uzun daryo. Tibet tog'ligidan boshlanib, Sharqiy Xitoy dengiziga quyiladi.",
    factUz:
      "Yanszi daryosida dunyodagi eng yirik gidroelektr stansiyasi — 'Uch dara' (Three Gorges) to'g'oni qurilgan.",
  },
  {
    id: 'mississippi',
    kind: 'river',
    nameUz: 'Missisipi daryosi',
    continentUz: 'Shimoliy Amerika',
    metricLabel: 'Uzunligi (Missuri bilan)',
    metricValue: '6 275 km',
    coords: [-90.5, 34.0],
    pathCoords: [
      [-95.2, 47.2],
      [-93.2, 44.9],
      [-90.2, 38.6],
      [-90.8, 32.3],
      [-89.3, 29.2],
    ],
    summaryUz:
      "Shimoliy Amerikadagi eng yirik daryo tizimi bo'lib, AQSH markaziy tekisliklaridan oqib Meksika ko'rfaziga quyiladi.",
    factUz:
      "Daryo nomi indeyslar tilidan 'Buyuk daryo' yoki 'Suvlar otasi' degan ma'noni anglatadi.",
  },
  {
    id: 'amudarya',
    kind: 'river',
    nameUz: 'Amudaryo',
    continentUz: 'Osiyo (Markaziy Osiyo)',
    metricLabel: 'Uzunligi (Panj bilan)',
    metricValue: '2 540 km',
    coords: [63.5, 39.5],
    pathCoords: [
      [72.5, 37.0],
      [67.5, 37.2],
      [63.6, 39.1],
      [60.6, 41.5],
      [59.5, 43.2],
    ],
    summaryUz:
      "Markaziy Osiyodagi eng sersuv daryo. Pomir tog'laridan boshlanib, O'zbekiston va Turkmaniston hududlaridan oqib o'tadi.",
    factUz:
      "Qadimda Amudaryo 'Oksus' va 'Jayhun' nomlari bilan mashhur bo'lgan.",
  },
  {
    id: 'danube',
    kind: 'river',
    nameUz: 'Dunay daryosi',
    continentUz: 'Yevropa',
    metricLabel: 'Uzunligi',
    metricValue: '2 850 km',
    coords: [19.0, 46.5],
    pathCoords: [
      [8.5, 48.0],
      [16.3, 48.2],
      [19.0, 47.5],
      [20.5, 44.8],
      [28.8, 45.2],
    ],
    summaryUz:
      "Yevropadagi Volgadan keyin ikkinchi eng uzun daryo. Germaniyadagi Shvarsvald tog'laridan boshlanib, Qora dengizga quyiladi.",
    factUz:
      "Dunay dunyodagi eng ko'p — 10 ta davlat hududidan oqib o'tadigan xalqaro daryodir.",
  },

  // TOG'LAR (MOUNTAINS)
  {
    id: 'himalayas',
    kind: 'mountain',
    nameUz: "Himolay tog'lari",
    continentUz: 'Osiyo',
    metricLabel: 'Eng baland nuqtasi',
    metricValue: 'Everest (8 848 m)',
    coords: [86.9, 28.0],
    summaryUz:
      "Sayyoramizdagi eng baland tog' tizmasi bo'lib, Hindiston va Yevroosiyo litosfera plitalari to'qnashuvidan hosil bo'lgan.",
    factUz:
      "Dunyodagi 8000 metrdan baland 14 ta cho'qqining ko'pchiligi Himolay va qo'shni Qoraqurum tog'larida joylashgan.",
  },
  {
    id: 'andes',
    kind: 'mountain',
    nameUz: "And tog'lari",
    continentUz: 'Janubiy Amerika',
    metricLabel: 'Uzunligi / Cho‘qqisi',
    metricValue: '9 000 km · Akonkagua (6 961 m)',
    coords: [-69.5, -24.0],
    summaryUz:
      "Quruqlikdagi eng uzun tog' tizmasi bo'lib, Janubiy Amerikaning g'arbiy qirg'og'i bo'ylab 7 ta davlat hududidan cho'zilgan.",
    factUz:
      "Akonkagua cho'qqisi Osiyodan tashqaridagi eng baland tog' cho'qqisidir.",
  },
  {
    id: 'alps',
    kind: 'mountain',
    nameUz: "Alp tog'lari",
    continentUz: 'Yevropa',
    metricLabel: 'Eng baland nuqtasi',
    metricValue: 'Monblan (4 807 m)',
    coords: [9.5, 46.5],
    summaryUz:
      "G'arbiy va Markaziy Yevropadagi eng baland tog' tizimi. Fransiya, Shveysariya, Italiya va Avstriya kabi davlatlardan o'tadi.",
    factUz:
      "Yevropaning yirik daryolari — Reyn, Rona va Po Alp muzliklaridan suv oladi.",
  },
  {
    id: 'tianshan',
    kind: 'mountain',
    nameUz: "Tyanshan va Pomir tog'lari",
    continentUz: 'Osiyo (Markaziy Osiyo)',
    metricLabel: 'Balandligi',
    metricValue: '7 439 m / 7 495 m',
    coords: [74.5, 41.0],
    summaryUz:
      "Markaziy Osiyoning sharqiy va janubiy qismida joylashgan ulkan tog' tizimlari. O'zbekiston, Qirg'iziston, Tojikiston va Qozog'iston hududlarini qamrab oladi.",
    factUz:
      "Tyanshan nomi xitoychadan 'Osmon tog'lari' degan ma'noni anglatadi.",
  },
  {
    id: 'kilimanjaro',
    kind: 'mountain',
    nameUz: "Kilimanjaro vulqon tog'i",
    continentUz: 'Afrika',
    metricLabel: 'Balandligi',
    metricValue: '5 895 m',
    coords: [37.35, -3.07],
    summaryUz:
      "Afrika qit'asining eng baland cho'qqisi. Tanzaniya hududida ekvatorga yaqin joylashgan yakka stratovulqondir.",
    factUz:
      "Ekvator yaqinida joylashganiga qaramay, cho'qqisi abadiy qor va muzliklar bilan qoplangan.",
  },

  // CHO'LLAR (DESERTS)
  {
    id: 'sahara',
    kind: 'desert',
    nameUz: "Sahroi Kabir cho'li",
    continentUz: 'Afrika',
    metricLabel: 'Maydoni',
    metricValue: '9.2 mln km²',
    coords: [12.0, 23.0],
    summaryUz:
      "Dunyodagi eng katta issiq cho'l. Shimoliy Afrikaning Atlantika okeanidan Qizil dengizgacha bo'lgan qismini egallaydi.",
    factUz:
      "Sahroi Kabir hududiga deyarli butun AQSH yoki Xitoy hududi sig'ib ketadi.",
  },
  {
    id: 'karakum_kyzylkum',
    kind: 'desert',
    nameUz: "Qizilqum va Qoraqum cho'llari",
    continentUz: 'Osiyo (Markaziy Osiyo)',
    metricLabel: 'Umumiy maydoni',
    metricValue: '~650 000 km²',
    coords: [62.5, 41.2],
    summaryUz:
      "Amudaryo va Sirdaryo oralig'ida Qizilqum (O'zbekiston, Qozog'iston), Amudaryodan g'arbda esa Qoraqum (Turkmaniston) cho'li joylashgan.",
    factUz:
      "Qizilqum cho'li oltin, uran va tabiiy gaz kabi qazilma boyliklarga nihoyatda boy.",
  },
  {
    id: 'gobi',
    kind: 'desert',
    nameUz: "Gobi cho'li",
    continentUz: 'Osiyo',
    metricLabel: 'Maydoni',
    metricValue: '1.3 mln km²',
    coords: [104.0, 42.5],
    summaryUz:
      "Mo'g'uliston va Shimoliy Xitoyda joylashgan Osiyoning eng yirik sovuq-mo''tadil toshloq cho'li.",
    factUz:
      "Gobi cho'li Himolay tog'larining 'yomg'ir soyasi' ta'sirida vujudga kelgan va dinozavr qoldiqlari ko'p topiladigan hududdir.",
  },
  {
    id: 'atacama',
    kind: 'desert',
    nameUz: "Atakama cho'li",
    continentUz: 'Janubiy Amerika',
    metricLabel: 'Xususiyati',
    metricValue: "Eng quruq cho'l",
    coords: [-69.2, -23.8],
    summaryUz:
      "Chilining shimolida, And tog'lari va Tinch okeani oralig'ida joylashgan yer yuzidagi eng quruq qutbsiz cho'l.",
    factUz:
      "Atakama cho'lining ayrim hududlarida o'nlab yillar davomida bir tomchi ham yomg'ir yog'magan.",
  },
];
