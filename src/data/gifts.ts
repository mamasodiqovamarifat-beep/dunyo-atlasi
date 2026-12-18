export type GiftRarity = 'Oltin' | 'Zumrad' | 'Olmos';

export type GiftIconId =
  | 'globe'
  | 'compass'
  | 'crown'
  | 'binoculars'
  | 'plane'
  | 'map'
  | 'ship'
  | 'medal'
  | 'satellite'
  | 'backpack';

export interface GeoGift {
  id: string;
  nameUz: string;
  rarity: GiftRarity;
  descriptionUz: string;
  iconId: GiftIconId;
  cardGradient: string;
  iconBg: string;
  badgeClass: string;
}

export const GEO_GIFTS: GeoGift[] = [
  {
    id: 'golden-globe',
    nameUz: 'Oltin Globus',
    rarity: 'Olmos',
    descriptionUz: 'Dunyo xaritasini eng tez va aniq bilgan bilimdon uchun oliy mukofot!',
    iconId: 'globe',
    cardGradient: 'from-amber-200/85 via-yellow-100/80 to-orange-200/85',
    iconBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white',
    badgeClass: 'bg-amber-600 text-white',
  },
  {
    id: 'magic-compass',
    nameUz: 'Sehrli Kompas',
    rarity: 'Oltin',
    descriptionUz: "Har doim to'g'ri yo'lni ko'rsatuvchi mohir sayyoh belgisi!",
    iconId: 'compass',
    cardGradient: 'from-sky-200/85 via-cyan-100/80 to-blue-200/85',
    iconBg: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white',
    badgeClass: 'bg-sky-600 text-white',
  },
  {
    id: 'scholar-crown',
    nameUz: 'Bilimdon Toji',
    rarity: 'Olmos',
    descriptionUz: 'Sinfdagi eng kuchli geografiya chempioniga topshiriladigan toj!',
    iconId: 'crown',
    cardGradient: 'from-violet-200/85 via-fuchsia-100/80 to-purple-200/85',
    iconBg: 'bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white',
    badgeClass: 'bg-violet-600 text-white',
  },
  {
    id: 'explorer-binoculars',
    nameUz: 'Kuzatuvchi Durbini',
    rarity: 'Zumrad',
    descriptionUz: "Uzoq qit'alar va tog' cho'qqilarini bir zumda topgan zukko o'quvchi uchun!",
    iconId: 'binoculars',
    cardGradient: 'from-emerald-200/85 via-teal-100/80 to-green-200/85',
    iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white',
    badgeClass: 'bg-emerald-600 text-white',
  },
  {
    id: 'travel-plane',
    nameUz: 'Sayyoh Samolyoti',
    rarity: 'Oltin',
    descriptionUz: 'Poytaxtlarni yashin tezligida topgan tezkor sayohatchi sovg‘asi!',
    iconId: 'plane',
    cardGradient: 'from-cyan-200/85 via-sky-100/80 to-indigo-200/85',
    iconBg: 'bg-gradient-to-br from-cyan-500 to-indigo-600 text-white',
    badgeClass: 'bg-indigo-600 text-white',
  },
  {
    id: 'ancient-map',
    nameUz: 'Sehrli Xarita',
    rarity: 'Zumrad',
    descriptionUz: "Dunyoning barcha davlatlari sirini ochgan kashfiyotchi o'quvchiga!",
    iconId: 'map',
    cardGradient: 'from-lime-200/85 via-emerald-100/80 to-teal-200/85',
    iconBg: 'bg-gradient-to-br from-lime-600 to-emerald-600 text-white',
    badgeClass: 'bg-emerald-700 text-white',
  },
  {
    id: 'ocean-ship',
    nameUz: 'Okean Kemasi',
    rarity: 'Zumrad',
    descriptionUz: 'Tinch va Atlantika okeanlaridan qo‘rqmaydigan jasur dengizchi uchun!',
    iconId: 'ship',
    cardGradient: 'from-blue-200/85 via-sky-100/80 to-cyan-200/85',
    iconBg: 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white',
    badgeClass: 'bg-blue-600 text-white',
  },
  {
    id: 'star-medal',
    nameUz: 'Yulduz Medali',
    rarity: 'Oltin',
    descriptionUz: 'Ajoyib g‘alaba va tezkor fikrlash uchun faxriy yulduz medali!',
    iconId: 'medal',
    cardGradient: 'from-rose-200/85 via-pink-100/80 to-amber-200/85',
    iconBg: 'bg-gradient-to-br from-rose-500 to-amber-500 text-white',
    badgeClass: 'bg-rose-600 text-white',
  },
  {
    id: 'geo-satellite',
    nameUz: "Koinot Yo'ldoshi",
    rarity: 'Olmos',
    descriptionUz: 'Yer sharini koinotdan kuzatuvchi eng bilimli geograf uchun nodir sovg‘a!',
    iconId: 'satellite',
    cardGradient: 'from-indigo-200/85 via-sky-100/80 to-violet-200/85',
    iconBg: 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white',
    badgeClass: 'bg-indigo-700 text-white',
  },
  {
    id: 'explorer-backpack',
    nameUz: 'Ekspeditsiya Ryukzagi',
    rarity: 'Zumrad',
    descriptionUz: 'Har bir bellashuvga tayyor haqiqiy geografik ekspeditsiya a’zosiga!',
    iconId: 'backpack',
    cardGradient: 'from-orange-200/85 via-amber-100/80 to-yellow-200/85',
    iconBg: 'bg-gradient-to-br from-orange-500 to-amber-600 text-white',
    badgeClass: 'bg-orange-600 text-white',
  },
];

export function pickVictoryGift(winnerScore: number, ownedIds: string[]): GeoGift {
  const highTier = winnerScore >= 50;
  const preferredPool = GEO_GIFTS.filter((g) =>
    highTier ? g.rarity === 'Olmos' || g.rarity === 'Oltin' : g.rarity !== 'Olmos'
  );
  const unownedPreferred = preferredPool.filter((g) => !ownedIds.includes(g.id));
  const pool =
    unownedPreferred.length > 0
      ? unownedPreferred
      : preferredPool.length > 0
      ? preferredPool
      : GEO_GIFTS;
  return pool[Math.floor(Math.random() * pool.length)];
}
