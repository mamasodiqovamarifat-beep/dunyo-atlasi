import { CountryInfo } from './countries';

export type RaceGroupId =
  | 'yevropoid'
  | 'mongoloid'
  | 'negroid'
  | 'avstraloid'
  | 'aralash';

export interface RaceInfo {
  id: RaceGroupId;
  nameUz: string;
  shortNameUz: string;
  color: string;
  hoverColor: string;
  regionsUz: string;
  traitsUz: string;
  summaryUz: string;
  factUz: string;
}

export const HUMAN_RACES: RaceInfo[] = [
  {
    id: 'yevropoid',
    nameUz: 'Yevropoid irqi',
    shortNameUz: 'Yevropoid',
    color: '#93c5fd',
    hoverColor: '#60a5fa',
    regionsUz: "Yevropa, G'arbiy Osiyo, Shimoliy Afrika, Shimoliy Hindiston hamda Amerika va Avstraliyaning ko'p qismi",
    traitsUz: "Teri rangi ochdan bug'doyranggacha, sochlari to'g'ri yoki to'lqinsimon, qirrali burun, yuz tuzilishi cho'zinchoq.",
    summaryUz:
      "Yer yuzidagi eng keng tarqalgan katta irqlardan biri. Tarixan Yevropa, Shimoliy Afrika va G'arbiy-Janubiy Osiyoda shakllanib, Buyuk geografik kashfiyotlardan so'ng Amerika va Avstraliyaga ham tarqalgan.",
    factUz:
      "Yevropoid irqi ichida shimoliy (och rangli) va janubiy (O'rta yer dengizi, Hind-O'rta yer — bug'doyrang) tarmoqlar ajratiladi.",
  },
  {
    id: 'mongoloid',
    nameUz: 'Mongoloid irqi',
    shortNameUz: 'Mongoloid',
    color: '#fcd34d',
    hoverColor: '#fbbf24',
    regionsUz: "Sharqiy Osiyo, Janubi-Sharqiy Osiyo, Shimoliy Osiyo hamda Amerikaning tub aholisi (indeyslar)",
    traitsUz: "Qora va to'g'ri qalin soch, ko'zning ichki burchagida epikantus burmasi, yonoq suyaklari biroz kengroq, bug'doyrang-sarg'ish teri.",
    summaryUz:
      "Asosan Osiyoning sharqiy va markaziy qismida shamol, sovuq va changli dasht iqlimiga moslashish jarayonida shakllangan irq. Amerikaning tub aholisi ham qadimda Bering bo'g'ozi orqali o'tgan shu irq tarmog'iga mansub.",
    factUz:
      "Ko'z qovog'idagi epikantus burmasi va zich kipriklar dastlab kuchli cho'l shamollari va qor yog'dusidan ko'zni himoya qilish uchun tabiiy moslashuv sifatida yuzaga kelgan.",
  },
  {
    id: 'negroid',
    nameUz: 'Negroid (Ekvatorial) irqi',
    shortNameUz: 'Negroid',
    color: '#fca5a5',
    hoverColor: '#f87171',
    regionsUz: "Afrikaning Sahroi Kabirdan janubiy qismi (Markaziy, G'arbiy, Sharqiy va Janubiy Afrika)",
    traitsUz: "To'q jigarrang yoki qora teri (melanin pigmenti yuqori), qalin jingalak soch, keng burun va qalin lablar.",
    summaryUz:
      "Issiq va quyoshli ekvatorial hamda tropik iqlim sharoitida shakllangan irq. Teridagi yuqori melanin darajasi ultrabinafsha nurlardan himoya qiladi, jingalak soch esa boshni qizib ketishdan asraydi.",
    factUz:
      "Sharqiy Afrika (Efiopiya, Somali) aholisining bir qismi Yevropoid va Negroid belgilari uyg'unlashgan Efiopiya o'tish tipiga kiradi.",
  },
  {
    id: 'avstraloid',
    nameUz: 'Avstraloid irqi',
    shortNameUz: 'Avstraloid',
    color: '#c4b5fd',
    hoverColor: '#a78bfa',
    regionsUz: "Avstraliya tub aholisi (aborigenlar), Papua-Yangi Gvineya, Melaneziya hamda Janubiy Osiyoning ayrim orol guruhlari",
    traitsUz: "To'q rangli teri, to'lqinsimon yoki jingalak qalin soch, qosh usti do'ngligi rivojlangan, soqol-mo'ylovi qalin.",
    summaryUz:
      "Okeaniya va Avstraliyaning qadimiy tub aholisini o'z ichiga olgan ekvatorial tarmoq. Hozirgi kunda Avstraliya va Yangi Zelandiyada aholining ko'pchiligini Yevropadan ko'chib kelganlar tashkil etadi.",
    factUz:
      "Avstraliya aborigenlari dunyodagi eng qadimiy uzluksiz madaniyatlardan birini (50 ming yildan ortiq) saqlab kelmoqda.",
  },
  {
    id: 'aralash',
    nameUz: "O'tish va aralash irqiy guruhlar",
    shortNameUz: "O'tish / Aralash",
    color: '#6ee7b7',
    hoverColor: '#34d399',
    regionsUz: "Markaziy Osiyo (Turon o'tish tipi), Lotin Amerikasi (Metis, Mulat, Sambo), Madagaskar, Janubiy Afrika",
    traitsUz: "Ikki yoki uch asosiy katta irq belgilarining tabiiy uyg'unlashuvi natijasida shakllangan xilma-xil tashqi ko'rinish.",
    summaryUz:
      "Markaziy Osiyo xalqlari (jumladan o'zbeklar va tojiklarning aksariyati hamda qozoq-qirg'izlarning o'tish guruhlari) Yevropoid va Mongoloid belgilari tutashgan Turon (Janubiy Sibir / Pomir-Farg'ona) hududida yashaydi. Lotin Amerikasida esa Metis (Yevropoid + Indeys) va Mulat (Yevropoid + Negroid) guruhlari keng tarqalgan.",
    factUz:
      "Ilmiy antropologiyada barcha insonlar bir biologik turga (Homo sapiens) mansub bo'lib, irqiy farqlar faqat tabiiy iqlim sharoitiga moslashuv bilan bog'liq tashqi belgilardir.",
  },
];

const RACE_BY_ID = new Map<RaceGroupId, RaceInfo>(HUMAN_RACES.map((r) => [r.id, r]));

export function getRaceInfo(id: RaceGroupId): RaceInfo {
  return RACE_BY_ID.get(id)!;
}

const MONGOLOID_KEYS = new Set([
  '156', // China
  '392', // Japan
  '410', // South Korea
  '408', // North Korea
  '496', // Mongolia
  '704', // Vietnam
  '764', // Thailand
  '116', // Cambodia
  '418', // Laos
  '104', // Myanmar
  '360', // Indonesia
  '458', // Malaysia
  '608', // Philippines
  '096', // Brunei
  '626', // Timor-Leste
  '158', // Taiwan
  '064', // Bhutan
  '304', // Greenland (Inuit)
]);

const AVSTRALOID_KEYS = new Set([
  '598', // Papua New Guinea
  '242', // Fiji
  '090', // Solomon Is.
  '548', // Vanuatu
  '540', // New Caledonia
]);

const MIXED_TRANSITION_KEYS = new Set([
  // Central Asia transition (Yevropoid + Mongoloid)
  '860', // Uzbekistan
  '398', // Kazakhstan
  '417', // Kyrgyzstan
  '762', // Tajikistan
  '795', // Turkmenistan
  '524', // Nepal
  // Latin America & Caribbean (Metis / Mulat / Mixed)
  '484', // Mexico
  '076', // Brazil
  '170', // Colombia
  '604', // Peru
  '068', // Bolivia
  '218', // Ecuador
  '862', // Venezuela
  '152', // Chile
  '600', // Paraguay
  '320', // Guatemala
  '340', // Honduras
  '222', // El Salvador
  '558', // Nicaragua
  '188', // Costa Rica
  '591', // Panama
  '084', // Belize
  '192', // Cuba
  '214', // Dominican Rep.
  '630', // Puerto Rico
  '328', // Guyana
  '740', // Suriname
  '780', // Trinidad and Tobago
  // Africa transition / mixed
  '450', // Madagascar (Austronesian + African)
  '231', // Ethiopia (Ethiopian transition type)
  '232', // Eritrea
  '706', // Somalia
  'Somaliland',
  '262', // Djibouti
  '710', // South Africa (Multiracial)
  '729', // Sudan
]);

const YEVROPOID_AFRICA_KEYS = new Set([
  '818', // Egypt
  '434', // Libya
  '788', // Tunisia
  '012', // Algeria
  '504', // Morocco
  '732', // W. Sahara
]);

export function getCountryRaceGroup(country: CountryInfo): RaceGroupId {
  if (MONGOLOID_KEYS.has(country.key)) return 'mongoloid';
  if (AVSTRALOID_KEYS.has(country.key)) return 'avstraloid';
  if (MIXED_TRANSITION_KEYS.has(country.key)) return 'aralash';
  if (YEVROPOID_AFRICA_KEYS.has(country.key)) return 'yevropoid';

  if (country.continent === 'Afrika') return 'negroid';
  if (country.continent === 'Yevropa') return 'yevropoid';
  if (country.continent === 'Osiyo') {
    // India, Pakistan, Bangladesh, Iran, Turkey, Arab countries, Caucasus, Afghanistan, Sri Lanka
    return 'yevropoid';
  }
  if (
    country.key === '840' || // USA
    country.key === '124' || // Canada
    country.key === '036' || // Australia
    country.key === '554' || // New Zealand
    country.key === '032' || // Argentina
    country.key === '858' || // Uruguay
    country.key === '238' // Falklands
  ) {
    return 'yevropoid';
  }
  if (country.continent === 'Shimoliy Amerika' || country.continent === 'Janubiy Amerika') {
    return 'negroid'; // Haiti, Jamaica, Bahamas predominantly Afro-descendant
  }
  return 'yevropoid';
}

export function getCountryRaceLabelUz(country: CountryInfo): string {
  const custom: Record<string, string> = {
    '860': "Yevropoid va Mongoloid o'tish tipi (Pomir-Farg'ona / Turon)",
    '398': "Mongoloid va Yevropoid o'tish tipi (Janubiy Sibir)",
    '417': "Mongoloid va Yevropoid o'tish tipi (Janubiy Sibir)",
    '762': "Yevropoid (Pomir-Farg'ona guruhi)",
    '795': "Yevropoid va Mongoloid o'tish tipi",
    '643': 'Yevropoid (asosiy) va Mongoloid (Sibir, Uzoq Sharq)',
    '840': 'Yevropoid (asosiy), Negroid, Mongoloid (indeyslar)',
    '124': 'Yevropoid (asosiy), Mongoloid (indeyslar, inuitlar)',
    '036': "Yevropoid (asosiy) va Avstraloid (tub aborigenlar)",
    '554': "Yevropoid va Polineziya (Maori)",
    '076': 'Aralash (Yevropoid, Negroid, Mongoloid — mulat va metislar)',
    '484': "Aralash (Metis — Yevropoid va Mongoloid/Indeys)",
    '356': "Yevropoid (janubiy tarmoq) va Avstraloid aralashuvi",
    '710': 'Negroid (asosiy) va Yevropoid',
    '231': "Efiopiya o'tish tipi (Negroid va Yevropoid oralig'i)",
    '010': 'Doimiy aholisi yo‘q (ilmiy ekspeditsiyalar)',
  };
  if (custom[country.key]) return custom[country.key];
  const group = getCountryRaceGroup(country);
  return getRaceInfo(group).nameUz;
}
