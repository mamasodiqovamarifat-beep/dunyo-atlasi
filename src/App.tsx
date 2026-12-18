import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { COUNTRIES_DATA, CountryInfo, findCountryByFeature } from './data/countries';
import { OCEANS_DATA, OceanInfo } from './data/oceans';
import { HUMAN_RACES, RaceInfo } from './data/races';
import { WorldMap, MapFocusRegion, MapStyleMode } from './components/WorldMap';
import { CountryInfoPanel, SelectedGeoEntity } from './components/CountryInfoPanel';
import { CountryCatalog } from './components/CountryCatalog';
import { TwoPlayerGames } from './components/TwoPlayerGames';
import { CountryFlag } from './components/CountryFlag';
import { soundFX } from './utils/sound';

type ActiveView = 'map' | 'games' | 'catalog';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('map');
  const [mapStyle, setMapStyle] = useState<MapStyleMode>('siyosiy');
  const [selectedEntity, setSelectedEntity] = useState<SelectedGeoEntity | null>(() => {
    const uz = findCountryByFeature('860', 'Uzbekistan');
    return uz ? { kind: 'country', data: uz } : null;
  });

  const [focusRegion, setFocusRegion] = useState<MapFocusRegion>('Dunyo');
  const [focusCountryKey, setFocusCountryKey] = useState<string | null>(null);
  const [bgImgFailed, setBgImgFailed] = useState(false);

  // Quick search in Map Explorer (countries + oceans)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { countries: [] as CountryInfo[], oceans: [] as OceanInfo[] };
    const countries = COUNTRIES_DATA.filter(
      (c) =>
        c.nameUz.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.capitalUz.toLowerCase().includes(q)
    ).slice(0, 6);
    const oceans = OCEANS_DATA.filter(
      (o) => o.nameUz.toLowerCase().includes(q) || o.nameEn.toLowerCase().includes(q)
    ).slice(0, 3);
    return { countries, oceans };
  }, [searchQuery]);

  const handleSelectFromMap = (
    country: CountryInfo | undefined,
    rawKey: string,
    rawName: string
  ) => {
    soundFX.playSelect();
    if (country) {
      setSelectedEntity({ kind: 'country', data: country });
    } else {
      setSelectedEntity({
        kind: 'country',
        data: {
          key: rawKey,
          iso2: '',
          nameUz: rawName,
          nameEn: rawName,
          capitalUz: "Ma'lumot aniqlanmoqda",
          continent: 'Osiyo',
          regionUz: 'Hudud',
          population: '—',
          popNum: 0,
          area: '—',
          areaNum: 0,
          languageUz: '—',
          currencyUz: '—',
          summaryUz: `${rawName} hududi interaktiv xaritada tanlandi.`,
          factUz: 'Boshqa davlatlarni bosib batafsil geografik maʼlumotlarni ko‘rishingiz mumkin.',
          gameTier: 3,
        },
      });
    }
  };

  const handleChooseCountryFromSearch = (country: CountryInfo) => {
    soundFX.playSelect();
    setSelectedEntity({ kind: 'country', data: country });
    setFocusCountryKey(country.key);
    setSearchQuery('');
    setSearchOpen(false);
  };

  const handleChooseOceanFromSearch = (ocean: OceanInfo) => {
    soundFX.playSelect();
    setSelectedEntity({ kind: 'ocean', data: ocean });
    setFocusRegion('Dunyo');
    setSearchQuery('');
    setSearchOpen(false);
  };

  const handleOpenCatalogCountryOnMap = (country: CountryInfo) => {
    setSelectedEntity({ kind: 'country', data: country });
    setActiveView('map');
    setFocusCountryKey(country.key);
    soundFX.playSelect();
  };

  const selectedCountryKey =
    selectedEntity?.kind === 'country' ? selectedEntity.data.key : null;
  const selectedOceanId =
    selectedEntity?.kind === 'ocean' ? selectedEntity.data.id : null;
  const selectedNaturalId =
    selectedEntity?.kind === 'natural' ? selectedEntity.data.id : null;

  return (
    <div className="relative min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Crisp High-Resolution Geography Landscape Background */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-slate-900">
        {!bgImgFailed && (
          <img
            src="/src/assets/images/geography_earth_panorama_1797242743315.jpg"
            alt="Tabiiy geografiya manzarasi — tog'lar, daryo deltasi va okean"
            referrerPolicy="no-referrer"
            onError={() => setBgImgFailed(true)}
            className="w-full h-full object-cover object-center opacity-100"
          />
        )}
        <div className="absolute inset-0 bg-slate-950/15" />
      </div>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-sky-100/78 via-cyan-50/75 to-indigo-100/78 backdrop-blur-md border-b border-white/65 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('map')}
            className="text-xl font-bold tracking-tight text-sky-950 font-display whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dunyo Atlasi
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            <button
              type="button"
              onClick={() => setActiveView('map')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'map'
                  ? 'border-sky-600 text-sky-950'
                  : 'border-transparent text-slate-700 hover:text-sky-950'
              }`}
            >
              Dunyo Xaritasi
            </button>
            <button
              type="button"
              onClick={() => setActiveView('games')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'games'
                  ? 'border-violet-600 text-violet-950'
                  : 'border-transparent text-slate-700 hover:text-violet-950'
              }`}
            >
              2 Kishi O'yinlari
            </button>
            <button
              type="button"
              onClick={() => setActiveView('catalog')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'catalog'
                  ? 'border-emerald-600 text-emerald-950'
                  : 'border-transparent text-slate-700 hover:text-emerald-950'
              }`}
            >
              Davlatlar Katalogi
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('games')}
              className="py-2 px-4 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white text-sm font-semibold transition-all shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Bellashuvni Boshlash
            </button>
          </div>
        </div>

        {/* Mobile Secondary Row */}
        <div className="md:hidden border-t border-white/50 px-4 py-2 flex items-center justify-around gap-2 text-xs font-semibold bg-sky-100/50">
          <button
            type="button"
            onClick={() => setActiveView('map')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap ${
              activeView === 'map' ? 'bg-white/90 text-sky-950 shadow-xs' : 'text-slate-700'
            }`}
          >
            Dunyo Xaritasi
          </button>
          <button
            type="button"
            onClick={() => setActiveView('games')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap ${
              activeView === 'games' ? 'bg-white/90 text-violet-950 shadow-xs' : 'text-slate-700'
            }`}
          >
            2 Kishi O'yinlari
          </button>
          <button
            type="button"
            onClick={() => setActiveView('catalog')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap ${
              activeView === 'catalog' ? 'bg-white/90 text-emerald-950 shadow-xs' : 'text-slate-700'
            }`}
          >
            Katalog
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeView === 'map' && (
          <div className="space-y-6">
            {/* Explore Page Header & Search Bar */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 bg-gradient-to-r from-sky-100/75 via-emerald-50/72 to-amber-100/75 backdrop-blur-md rounded-xl border border-white/65 p-4 sm:p-5 shadow-sm">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                  Interaktiv dunyo xaritasi
                </h1>
                <p className="text-sm sm:text-base text-slate-800 mt-1">
                  Siyosiy, Tabiiy va Irqlar xaritasi · Istalgan davlat, okean, daryo yoki tog‘ni
                  bosing.
                </p>
              </div>

              {/* Quick Country & Ocean Search Autocomplete */}
              <div className="relative w-full lg:w-80 z-20">
                <Search className="w-4 h-4 text-sky-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Davlat, poytaxt yoki okean..."
                  className="w-full h-10 pl-10 pr-9 rounded-lg border border-white/80 bg-white/75 backdrop-blur-sm text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchOpen(false);
                    }}
                    aria-label="Qidiruvni tozalash"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                {searchOpen &&
                  (searchResults.countries.length > 0 || searchResults.oceans.length > 0) && (
                    <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden divide-y divide-slate-100">
                      {searchResults.oceans.map((oc) => (
                        <button
                          key={oc.id}
                          type="button"
                          onClick={() => handleChooseOceanFromSearch(oc)}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-sky-50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div>
                            <div className="text-sm font-semibold text-sky-900">{oc.nameUz}</div>
                            <div className="text-xs text-slate-500">
                              Okean · Maydoni: {oc.area}
                            </div>
                          </div>
                        </button>
                      ))}
                      {searchResults.countries.map((c) => (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => handleChooseCountryFromSearch(c)}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-sky-50 transition-colors flex items-center gap-3 cursor-pointer"
                        >
                          <CountryFlag iso2={c.iso2} name={c.nameUz} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-slate-900 truncate">
                              {c.nameUz}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              Poytaxti: {c.capitalUz} · {c.continent}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            </div>

            {/* Two-Zone Educational Sandbox: Map Stage (65%) + Info Deck (35%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8">
                <WorldMap
                  mode="explore"
                  mapStyle={mapStyle}
                  onMapStyleChange={setMapStyle}
                  selectedKey={selectedCountryKey}
                  selectedOceanId={selectedOceanId}
                  selectedNaturalId={selectedNaturalId}
                  focusRegion={focusRegion}
                  onFocusRegionChange={(reg) => {
                    setFocusRegion(reg);
                    setFocusCountryKey(null);
                  }}
                  focusCountryKey={focusCountryKey}
                  onSelectCountry={handleSelectFromMap}
                  onSelectOcean={(ocean) => {
                    soundFX.playSelect();
                    setSelectedEntity({ kind: 'ocean', data: ocean });
                  }}
                  onSelectNatural={(feat) => {
                    soundFX.playSelect();
                    setSelectedEntity({ kind: 'natural', data: feat });
                  }}
                  onSelectRace={(race: RaceInfo) => {
                    soundFX.playSelect();
                    setSelectedEntity({ kind: 'race', data: race });
                  }}
                />
              </div>

              <div className="lg:col-span-4">
                <CountryInfoPanel
                  entity={selectedEntity}
                  onFocusOnMap={(key) => {
                    setFocusCountryKey(null);
                    window.requestAnimationFrame(() => setFocusCountryKey(key));
                  }}
                  onQuickSelectUzbekistan={() => {
                    const uz = findCountryByFeature('860', 'Uzbekistan');
                    if (uz) {
                      setSelectedEntity({ kind: 'country', data: uz });
                      setFocusCountryKey(uz.key);
                    }
                  }}
                />
              </div>
            </div>

            {/* Quick Explore Strip: Oceans & Races + 2-Player CTA */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-white/65 bg-gradient-to-br from-sky-100/78 via-cyan-100/72 to-blue-100/78 backdrop-blur-md shadow-sm space-y-2.5">
                <div className="text-sm font-bold text-sky-950">5 ta Dunyo okeani</div>
                <div className="flex flex-wrap gap-1.5">
                  {OCEANS_DATA.map((oc) => (
                    <button
                      key={oc.id}
                      type="button"
                      onClick={() => {
                        soundFX.playSelect();
                        setSelectedEntity({ kind: 'ocean', data: oc });
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        selectedOceanId === oc.id
                          ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                          : 'bg-white/70 text-sky-950 border-white/80 hover:bg-white/95'
                      }`}
                    >
                      {oc.nameUz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-white/65 bg-gradient-to-br from-amber-100/78 via-orange-50/72 to-rose-100/78 backdrop-blur-md shadow-sm space-y-2.5">
                <div className="text-sm font-bold text-amber-950">Insoniyat irqlari</div>
                <div className="flex flex-wrap gap-1.5">
                  {HUMAN_RACES.map((race) => (
                    <button
                      key={race.id}
                      type="button"
                      onClick={() => {
                        soundFX.playSelect();
                        setMapStyle('irqlar');
                        setSelectedEntity({ kind: 'race', data: race });
                      }}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold border border-white/80 bg-white/70 hover:bg-white/95 text-slate-900 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-slate-400/50"
                        style={{ backgroundColor: race.color }}
                      />
                      <span>{race.shortNameUz}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveView('games')}
                className="p-4 rounded-xl border border-white/50 bg-gradient-to-br from-violet-600/85 via-indigo-600/85 to-sky-600/85 hover:from-violet-600/95 hover:to-sky-600/95 backdrop-blur-md text-left transition-all cursor-pointer flex flex-col justify-center shadow-sm"
              >
                <div className="text-base font-bold text-white">2 O'quvchi Bellashuvi</div>
                <div className="text-xs text-sky-100 mt-1">
                  Doskaga chiqib o'ynang, g'olib bo'ling va maxsus sovg'alar (padarkalar) yutib oling!
                </div>
              </button>
            </div>
          </div>
        )}

        {activeView === 'games' && <TwoPlayerGames />}

        {activeView === 'catalog' && (
          <CountryCatalog onOpenOnMap={handleOpenCatalogCountryOnMap} />
        )}
      </main>

      <footer className="relative z-10 border-t border-white/60 bg-gradient-to-r from-sky-100/75 via-emerald-50/72 to-indigo-100/75 backdrop-blur-md mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-medium text-slate-800">
          <span>Dunyo Atlasi · Geografiya fani uchun interaktiv o'quv va bellashuv platformasi</span>
          <span>Siyosiy, tabiiy, okeanlar va irqlar xaritalari</span>
        </div>
      </footer>
    </div>
  );
}
