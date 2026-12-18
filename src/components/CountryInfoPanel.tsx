import React from 'react';
import {
  Compass,
  Crosshair,
  Globe2,
  MapPin,
  Mountain,
  Users,
  Waves,
} from 'lucide-react';
import { CountryInfo } from '../data/countries';
import { OceanInfo } from '../data/oceans';
import { NaturalFeature } from '../data/naturalFeatures';
import { RaceInfo, getCountryRaceLabelUz } from '../data/races';
import { CountryFlag } from './CountryFlag';

export type SelectedGeoEntity =
  | { kind: 'country'; data: CountryInfo }
  | { kind: 'ocean'; data: OceanInfo }
  | { kind: 'natural'; data: NaturalFeature }
  | { kind: 'race'; data: RaceInfo };

interface CountryInfoPanelProps {
  entity: SelectedGeoEntity | null;
  onFocusOnMap: (key: string) => void;
  onQuickSelectUzbekistan: () => void;
}

export const CountryInfoPanel: React.FC<CountryInfoPanelProps> = ({
  entity,
  onFocusOnMap,
  onQuickSelectUzbekistan,
}) => {
  if (!entity) {
    return (
      <div className="h-full rounded-xl border border-white/65 bg-gradient-to-br from-sky-100/78 via-violet-50/74 to-amber-100/78 backdrop-blur-md p-6 flex flex-col justify-between gap-6 shadow-sm">
        <div className="space-y-4">
          <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-xs">
            <Globe2 className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Xaritadan obyektni tanlang
            </h2>
            <p className="text-sm text-slate-800 leading-relaxed">
              Istalgan davlat, okean, daryo, tog' yoki irqiy hududni bosing — barcha geografik
              ma'lumotlar shu yerda ochiladi.
            </p>
          </div>

          <div className="pt-2 border-t border-white/60 space-y-2.5 text-sm text-slate-800">
            <div className="flex items-start gap-2.5">
              <Compass className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
              <span>Siyosiy, Tabiiy va Irqlar xaritalari o'rtasida yuqoridan almashing.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>Okeanlar ustiga bosib chuqurligi va maydonini bilib oling.</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onQuickSelectUzbekistan}
          className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white text-sm font-semibold transition-all shadow-xs cursor-pointer whitespace-nowrap"
        >
          O'zbekistonni ko'rish
        </button>
      </div>
    );
  }

  // --- OCEAN CARD ---
  if (entity.kind === 'ocean') {
    const ocean = entity.data;
    return (
      <div
        key={ocean.id}
        className="h-full rounded-xl border border-white/65 bg-gradient-to-br from-cyan-100/80 via-sky-100/75 to-blue-200/80 backdrop-blur-md p-6 flex flex-col justify-between gap-5 shadow-sm animate-subtle-pop"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-11 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-xs">
              <Waves className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">
                {ocean.nameUz}
              </h2>
              <p className="text-sm font-medium text-sky-900 mt-1">
                Dunyo okeani · {ocean.nameEn}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/60">
            <div className="p-3 rounded-lg bg-white/55 border border-white/70">
              <div className="text-xs text-sky-900 font-medium">Maydoni</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5 font-mono-tabular">
                {ocean.area}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/55 border border-white/70">
              <div className="text-xs text-sky-900 font-medium">O'rtacha chuqurligi</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5 font-mono-tabular">
                {ocean.avgDepth}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/55 border border-white/70 col-span-2">
              <div className="text-xs text-sky-900 font-medium">Eng chuqur joyi</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {ocean.deepestPointUz} — <span className="font-mono-tabular">{ocean.maxDepth}</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-800 space-y-1">
            <span className="font-semibold text-sky-950">Tutash qit'alar: </span>
            <span>{ocean.borderingContinentsUz}</span>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/60">
            <h3 className="text-xs font-semibold text-sky-900">Qisqacha ma'lumot</h3>
            <p className="text-sm text-slate-900 leading-relaxed">{ocean.summaryUz}</p>
          </div>

          <div className="p-3.5 rounded-lg bg-sky-200/55 border border-white/70 space-y-1">
            <div className="text-xs font-semibold text-sky-950">Qiziqarli geografik fakt</div>
            <p className="text-xs text-sky-950 leading-relaxed">{ocean.factUz}</p>
          </div>
        </div>
      </div>
    );
  }

  // --- NATURAL FEATURE CARD ---
  if (entity.kind === 'natural') {
    const feat = entity.data;
    return (
      <div
        key={feat.id}
        className="h-full rounded-xl border border-white/65 bg-gradient-to-br from-emerald-100/80 via-teal-50/75 to-lime-100/80 backdrop-blur-md p-6 flex flex-col justify-between gap-5 shadow-sm animate-subtle-pop"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-11 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shrink-0 shadow-xs">
              <Mountain className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">
                {feat.nameUz}
              </h2>
              <p className="text-sm font-medium text-emerald-900 mt-1">
                Tabiiy geografiya · {feat.continentUz}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-white/55 border border-white/70">
            <div className="text-xs text-emerald-900 font-medium">{feat.metricLabel}</div>
            <div className="text-base font-bold text-slate-900 mt-0.5 font-mono-tabular">
              {feat.metricValue}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/60">
            <h3 className="text-xs font-semibold text-emerald-900">Qisqacha ma'lumot</h3>
            <p className="text-sm text-slate-900 leading-relaxed">{feat.summaryUz}</p>
          </div>

          <div className="p-3.5 rounded-lg bg-emerald-200/55 border border-white/70 space-y-1">
            <div className="text-xs font-semibold text-emerald-950">Qiziqarli geografik fakt</div>
            <p className="text-xs text-emerald-950 leading-relaxed">{feat.factUz}</p>
          </div>
        </div>
      </div>
    );
  }

  // --- HUMAN RACE CARD ---
  if (entity.kind === 'race') {
    const race = entity.data;
    return (
      <div
        key={race.id}
        className="h-full rounded-xl border border-white/65 bg-gradient-to-br from-amber-100/80 via-orange-50/75 to-rose-100/80 backdrop-blur-md p-6 flex flex-col justify-between gap-5 shadow-sm animate-subtle-pop"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-11 rounded-lg border border-white/80 flex items-center justify-center text-slate-900 shrink-0 shadow-xs"
              style={{ backgroundColor: race.color }}
            >
              <Users className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">
                {race.nameUz}
              </h2>
              <p className="text-sm font-medium text-amber-900 mt-1">
                Antropologiya · Insoniyat irqlari
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/60">
            <div className="p-3 rounded-lg bg-white/55 border border-white/70">
              <div className="text-xs text-amber-900 font-medium">Asosiy tarqalish hududlari</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5 leading-snug">
                {race.regionsUz}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/55 border border-white/70">
              <div className="text-xs text-amber-900 font-medium">Tashqi antropologik belgilari</div>
              <div className="text-sm text-slate-900 mt-0.5 leading-snug">{race.traitsUz}</div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/60">
            <h3 className="text-xs font-semibold text-amber-900">Ilmiy tushuncha</h3>
            <p className="text-sm text-slate-900 leading-relaxed">{race.summaryUz}</p>
          </div>

          <div className="p-3.5 rounded-lg bg-amber-200/55 border border-white/70 space-y-1">
            <div className="text-xs font-semibold text-amber-950">Muhim eslatma</div>
            <p className="text-xs text-amber-950 leading-relaxed">{race.factUz}</p>
          </div>
        </div>
      </div>
    );
  }

  // --- COUNTRY CARD ---
  const country = entity.data;
  const raceLabel = getCountryRaceLabelUz(country);

  return (
    <div
      key={country.key}
      className="h-full rounded-xl border border-white/65 bg-gradient-to-br from-sky-100/80 via-indigo-50/75 to-emerald-100/78 backdrop-blur-md p-6 flex flex-col justify-between gap-5 shadow-sm animate-subtle-pop"
    >
      <div className="space-y-4">
        {/* Header with Flag and Names */}
        <div className="flex items-start gap-4">
          <CountryFlag iso2={country.iso2} name={country.nameUz} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">
              {country.nameUz}
            </h2>
            <p className="text-sm font-medium text-indigo-900 mt-1">
              {country.continent} · {country.regionUz}
            </p>
          </div>
        </div>

        {/* Key Geographic Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/60">
          <div className="p-3 rounded-lg bg-sky-200/50 border border-white/75">
            <div className="text-xs text-sky-900 font-medium">Poytaxti</div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5 truncate" title={country.capitalUz}>
              {country.capitalUz}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-emerald-200/50 border border-white/75">
            <div className="text-xs text-emerald-900 font-medium">Aholisi</div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5 font-mono-tabular">
              {country.population}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-amber-200/50 border border-white/75">
            <div className="text-xs text-amber-900 font-medium">Maydoni</div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5 font-mono-tabular">
              {country.area}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-violet-200/50 border border-white/75">
            <div className="text-xs text-violet-900 font-medium">Davlat tili</div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5 truncate" title={country.languageUz}>
              {country.languageUz}
            </div>
          </div>
        </div>

        {/* Anthropological Race & Currency */}
        <div className="p-3 rounded-lg bg-white/55 border border-white/70 space-y-1">
          <div className="text-xs text-indigo-900 font-medium">Asosiy irqiy tarkibi</div>
          <div className="text-xs font-semibold text-slate-900 leading-snug">{raceLabel}</div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-800 px-1">
          <span>Pul birligi</span>
          <span className="font-semibold text-slate-900">{country.currencyUz}</span>
        </div>

        {/* Educational Summary */}
        <div className="space-y-1.5 pt-2 border-t border-white/60">
          <h3 className="text-xs font-semibold text-indigo-900">Qisqacha ma'lumot</h3>
          <p className="text-sm text-slate-900 leading-relaxed">{country.summaryUz}</p>
        </div>

        {/* Geography Fact */}
        <div className="p-3.5 rounded-lg bg-sky-200/55 border border-white/75 space-y-1">
          <div className="text-xs font-semibold text-sky-950">Qiziqarli geografik fakt</div>
          <p className="text-xs text-sky-950 leading-relaxed">{country.factUz}</p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2 border-t border-white/60">
        <button
          type="button"
          onClick={() => onFocusOnMap(country.key)}
          className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white text-sm font-semibold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Crosshair className="w-4 h-4" />
          <span>Xaritada yaqinlashtirish</span>
        </button>
      </div>
    </div>
  );
};
