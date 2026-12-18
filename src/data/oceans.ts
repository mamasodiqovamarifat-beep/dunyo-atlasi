export interface OceanInfo {
  id: string;
  nameUz: string;
  nameEn: string;
  area: string;
  areaNum: number; // mln km^2
  avgDepth: string;
  maxDepth: string;
  deepestPointUz: string;
  labelCoords: Array<[number, number]>; // [lon, lat] positions on map
  summaryUz: string;
  factUz: string;
  borderingContinentsUz: string;
}

export const OCEANS_DATA: OceanInfo[] = [
  {
    id: 'pacific',
    nameUz: 'Tinch okeani',
    nameEn: 'Pacific Ocean',
    area: '165.25 mln km²',
    areaNum: 165.25,
    avgDepth: '4 280 m',
    maxDepth: '10 994 m',
    deepestPointUz: "Mariana botig'i (Chellenjer chuqurligi)",
    labelCoords: [
      [-145, 5],
      [162, -10],
    ],
    borderingContinentsUz: 'Osiyo, Avstraliya, Shimoliy Amerika, Janubiy Amerika, Antarktida',
    summaryUz:
      "Yer yuzidagi maydoni va hajmi jihatidan eng katta hamda eng chuqur okean. Sayyoramiz suv yuzasining qariyb yarmini, butun Yer yuzasining esa uchdan bir qismini egallaydi.",
    factUz:
      "Tinch okeani chekkalari bo'ylab dunyodagi eng faol vulqonlar va zilzilalar zonasi — 'Olov halqasi' joylashgan. Uni 1520-yilda Fernan Magellan tinch ob-havo tufayli shunday atagan.",
  },
  {
    id: 'atlantic',
    nameUz: 'Atlantika okeani',
    nameEn: 'Atlantic Ocean',
    area: '106.46 mln km²',
    areaNum: 106.46,
    avgDepth: '3 646 m',
    maxDepth: '8 376 m',
    deepestPointUz: "Puerto-Riko botig'i",
    labelCoords: [
      [-38, 26],
      [-18, -22],
    ],
    borderingContinentsUz: 'Yevropa, Afrika, Shimoliy Amerika, Janubiy Amerika, Antarktida',
    summaryUz:
      "Kattaligi bo'yicha ikkinchi okean bo'lib, S-simon shaklda shimoldan janubga cho'zilgan. Eng ko'p dengiz savdo yo'llari aynan shu okean orqali o'tadi.",
    factUz:
      "Atlantika okeanining tubidan shimoldan janubga qarab ulkan suv osti tog' tizmasi — O'rta Atlantika tizmasi o'tadi va uning suvi boshqa okeanlarga nisbatan sho'rroqdir.",
  },
  {
    id: 'indian',
    nameUz: 'Hind okeani',
    nameEn: 'Indian Ocean',
    area: '70.56 mln km²',
    areaNum: 70.56,
    avgDepth: '3 741 m',
    maxDepth: '7 725 m',
    deepestPointUz: "Zond (Yava) botig'i",
    labelCoords: [[76, -16]],
    borderingContinentsUz: 'Osiyo, Afrika, Avstraliya, Antarktida',
    summaryUz:
      "Kattaligi bo'yicha uchinchi okean bo'lib, asosan Janubiy yarim sharda joylashgan. Shimolda Osiyo materigi bilan o'ralgani uchun suvlari iliq bo'ladi.",
    factUz:
      "Hind okeanida har yarim yilda yo'nalishini o'zgartiradigan musson shamollari esadi. Qizil dengiz va Fors ko'rfazi uning eng sho'r dengizlaridir.",
  },
  {
    id: 'southern',
    nameUz: 'Janubiy okean',
    nameEn: 'Southern Ocean',
    area: '21.96 mln km²',
    areaNum: 21.96,
    avgDepth: '3 270 m',
    maxDepth: '7 236 m',
    deepestPointUz: "Janubiy Sandvich botig'i",
    labelCoords: [[15, -62]],
    borderingContinentsUz: 'Antarktida',
    summaryUz:
      "Antarktida materigini 60° janubiy kenglikdan janubroqda to'liq o'rab turuvchi to'rtinchi yirik okean. Sovuq suvlari va ulkan aysberglari bilan ajralib turadi.",
    factUz:
      "Janubiy okeanda G'arbiy shamollar oqimi (Antarktika aylanma oqimi) — dunyodagi eng kuchli va barcha meridianlarni kesib o'tuvchi yagona okean oqimi mavjud.",
  },
  {
    id: 'arctic',
    nameUz: 'Shimoliy Muz okeani',
    nameEn: 'Arctic Ocean',
    area: '14.06 mln km²',
    areaNum: 14.06,
    avgDepth: '1 205 m',
    maxDepth: '5 550 m',
    deepestPointUz: "Molloy chuqurligi (Grenlandiya dengizi)",
    labelCoords: [[5, 80]],
    borderingContinentsUz: 'Yevroosiyo, Shimoliy Amerika',
    summaryUz:
      "Dunyodagi maydoni jihatidan eng kichik va eng sayoz okean. Shimoliy qutb atrofida joylashgan bo'lib, yilning katta qismida suzuvchi muzlar bilan qoplanadi.",
    factUz:
      "Shimoliy Muz okeani maydonining qariyb yarmi sayoz materik sayozligi (shelf) hududidan iborat va uning suvi boshqa okeanlarga qaraganda chuchukroq.",
  },
];

export function detectOceanAtCoords(lon: number, lat: number): OceanInfo {
  if (lat >= 66.5) {
    return OCEANS_DATA.find((o) => o.id === 'arctic')!;
  }
  if (lat <= -60) {
    return OCEANS_DATA.find((o) => o.id === 'southern')!;
  }
  // Indian Ocean: roughly between 20E and 146.9E, south of Asia (lat <= 30)
  if (lon >= 20 && lon <= 146.9 && lat <= 30) {
    return OCEANS_DATA.find((o) => o.id === 'indian')!;
  }
  // Atlantic Ocean: roughly -70 to 20 (adjusted for Caribbean/Central America)
  const isAtlantic =
    (lon >= -70 && lon <= 20 && lat > -60) ||
    (lon >= -98 && lon < -70 && lat >= 16 && lat <= 32); // Gulf of Mexico / Caribbean
  if (isAtlantic) {
    return OCEANS_DATA.find((o) => o.id === 'atlantic')!;
  }
  return OCEANS_DATA.find((o) => o.id === 'pacific')!;
}
