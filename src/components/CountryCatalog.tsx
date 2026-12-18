import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search, MapPin } from 'lucide-react';
import { COUNTRIES_DATA, ContinentUz, CountryInfo } from '../data/countries';
import { CountryFlag } from './CountryFlag';

interface CountryCatalogProps {
  onOpenOnMap: (country: CountryInfo) => void;
}

type SortField = 'nameUz' | 'popNum' | 'areaNum';

export const CountryCatalog: React.FC<CountryCatalogProps> = ({ onOpenOnMap }) => {
  const [query, setQuery] = useState('');
  const [continentFilter, setContinentFilter] = useState<ContinentUz | 'Barchasi'>('Barchasi');
  const [sortBy, setSortBy] = useState<SortField>('nameUz');
  const [sortAsc, setSortAsc] = useState(true);

  const continents: Array<ContinentUz | 'Barchasi'> = [
    'Barchasi',
    'Osiyo',
    'Yevropa',
    'Afrika',
    'Shimoliy Amerika',
    'Janubiy Amerika',
    'Okeaniya',
    'Antarktida',
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COUNTRIES_DATA.filter((c) => {
      if (continentFilter !== 'Barchasi' && c.continent !== continentFilter) return false;
      if (!q) return true;
      return (
        c.nameUz.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.capitalUz.toLowerCase().includes(q) ||
        c.regionUz.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'nameUz') {
        return sortAsc
          ? a.nameUz.localeCompare(b.nameUz)
          : b.nameUz.localeCompare(a.nameUz);
      }
      const diff = a[sortBy] - b[sortBy];
      return sortAsc ? diff : -diff;
    });
  }, [query, continentFilter, sortBy, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(field);
      setSortAsc(field === 'nameUz');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-gradient-to-r from-emerald-100/78 via-sky-50/74 to-indigo-100/78 backdrop-blur-md rounded-xl border border-white/65 p-4 sm:p-5 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Dunyo davlatlari katalogi
          </h1>
          <p className="text-sm text-slate-800 mt-1">
            {filtered.length} ta davlat va hudud ko'rsatilmoqda · Istalgan qatorni bosib xaritada ko'ring
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-sky-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Davlat yoki poytaxtni qidiring..."
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-white/80 bg-white/75 backdrop-blur-sm text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
          />
        </div>
      </div>

      {/* Continent Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white/45 backdrop-blur-md rounded-lg border border-white/65 shadow-sm w-fit">
        {continents.map((cont) => (
          <button
            key={cont}
            type="button"
            onClick={() => setContinentFilter(cont)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              continentFilter === cont
                ? 'bg-white/95 text-slate-900 shadow-xs'
                : 'text-slate-900/90 hover:bg-white/45'
            }`}
          >
            {cont}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-white/65 bg-gradient-to-b from-sky-100/80 via-cyan-50/74 to-indigo-100/80 backdrop-blur-md overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/70 bg-sky-100/70 text-xs font-semibold text-sky-950">
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('nameUz')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Davlat</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4">Poytaxti</th>
                <th className="py-3 px-4">Qit'a</th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('popNum')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Aholisi</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('areaNum')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Maydoni</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/55 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-700">
                    Qidiruv bo'yicha davlat topilmadi.
                  </td>
                </tr>
              ) : (
                filtered.map((country) => (
                  <tr
                    key={country.key}
                    onClick={() => onOpenOnMap(country)}
                    className="hover:bg-white/55 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <CountryFlag iso2={country.iso2} name={country.nameUz} size="sm" />
                        <div>
                          <div className="font-semibold text-slate-900">{country.nameUz}</div>
                          <div className="text-xs text-slate-500">{country.nameEn}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{country.capitalUz}</td>
                    <td className="py-3 px-4 text-slate-600">{country.continent}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-slate-800">
                      {country.population}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-slate-800">
                      {country.area}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800">
                        <MapPin className="w-3.5 h-3.5" />
                        Xaritada
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
