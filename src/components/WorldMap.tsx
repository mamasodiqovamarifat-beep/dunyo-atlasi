import React, { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import {
  COUNTRIES_DATA,
  ContinentUz,
  CountryInfo,
  findCountryByFeature,
} from '../data/countries';
import { OCEANS_DATA, OceanInfo, detectOceanAtCoords } from '../data/oceans';
import { NATURAL_FEATURES, NaturalFeature } from '../data/naturalFeatures';
import {
  HUMAN_RACES,
  RaceInfo,
  getCountryRaceGroup,
  getRaceInfo,
} from '../data/races';

export type MapFocusRegion =
  | 'Dunyo'
  | 'Yevropa'
  | 'Osiyo'
  | 'Afrika'
  | 'Shimoliy Amerika'
  | 'Janubiy Amerika'
  | 'Okeaniya';

export type MapStyleMode = 'siyosiy' | 'tabiiy' | 'irqlar';

interface RegionPreset {
  scale: number;
  tx: number;
  ty: number;
}

const SVG_W = 960;
const SVG_H = 500;

const REGION_PRESETS: Record<MapFocusRegion, RegionPreset> = {
  Dunyo: { scale: 1, tx: 0, ty: 0 },
  Yevropa: { scale: 3.1, tx: -1120, ty: -140 },
  Osiyo: { scale: 2.05, tx: -770, ty: -135 },
  Afrika: { scale: 2.15, tx: -580, ty: -355 },
  'Shimoliy Amerika': { scale: 1.95, tx: -60, ty: -85 },
  'Janubiy Amerika': { scale: 2.35, tx: -295, ty: -510 },
  Okeaniya: { scale: 2.55, tx: -1320, ty: -480 },
};

const CONTINENT_FILLS: Record<ContinentUz, string> = {
  Osiyo: '#ebe3c7',
  Yevropa: '#d7e7d3',
  Afrika: '#f2dcc0',
  'Shimoliy Amerika': '#d6e5f0',
  'Janubiy Amerika': '#dce9cc',
  Okeaniya: '#e3dcf0',
  Antarktida: '#f1f5f9',
};

const CONTINENT_HOVER_FILLS: Record<ContinentUz, string> = {
  Osiyo: '#c6daf0',
  Yevropa: '#c0d8ef',
  Afrika: '#cddff0',
  'Shimoliy Amerika': '#bad6ee',
  'Janubiy Amerika': '#c2dced',
  Okeaniya: '#c7d6ef',
  Antarktida: '#dbeafe',
};

// Natural biome/terrain coloration by country for Tabiiy Xarita
const ARID_DESERT_KEYS = new Set([
  '012', '434', '818', '732', '478', '466', '562', '148', '729', '504', '788',
  '682', '512', '887', '784', '634', '414', '368', '400', '364', '004',
  '795', '860', '398', '496', '516', '072', '036',
]);
const TROPICAL_FOREST_KEYS = new Set([
  '076', '170', '604', '862', '328', '740', '180', '178', '266', '120',
  '360', '458', '096', '598', '704', '764', '116', '418', '104', '608', '450',
]);
const HIGH_MOUNTAIN_KEYS = new Set([
  '524', '064', '762', '417', '756', '040', '068', '152', '268', '051', '578',
]);
const ICE_TUNDRA_KEYS = new Set(['010', '304', '352', '260']);

function getNaturalFill(country?: CountryInfo): string {
  if (!country) return '#b6ce9c';
  if (ICE_TUNDRA_KEYS.has(country.key)) return '#eef4f8';
  if (HIGH_MOUNTAIN_KEYS.has(country.key)) return '#cbb799';
  if (ARID_DESERT_KEYS.has(country.key)) return '#e6cf9d';
  if (TROPICAL_FOREST_KEYS.has(country.key)) return '#7ab374';
  if (country.continent === 'Yevropa' || country.key === '124' || country.key === '643') {
    return '#9ec48f';
  }
  return '#aed097';
}

interface MapFeatureItem {
  key: string;
  pathD: string;
  centroid: [number, number];
  bounds: [[number, number], [number, number]];
  country?: CountryInfo;
  rawName: string;
}

interface WorldMapProps {
  mode: 'explore' | 'game';
  mapStyle?: MapStyleMode;
  onMapStyleChange?: (style: MapStyleMode) => void;
  selectedKey?: string | null;
  selectedOceanId?: string | null;
  selectedNaturalId?: string | null;
  correctKey?: string | null;
  wrongKey?: string | null;
  focusRegion?: MapFocusRegion;
  onFocusRegionChange?: (region: MapFocusRegion) => void;
  onSelectCountry: (country: CountryInfo | undefined, rawKey: string, rawName: string) => void;
  onSelectOcean?: (ocean: OceanInfo) => void;
  onSelectNatural?: (feat: NaturalFeature) => void;
  onSelectRace?: (race: RaceInfo) => void;
  focusCountryKey?: string | null;
  heightClass?: string;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  mode,
  mapStyle = 'siyosiy',
  onMapStyleChange,
  selectedKey,
  selectedOceanId,
  selectedNaturalId,
  correctKey,
  wrongKey,
  focusRegion = 'Dunyo',
  onFocusRegionChange,
  onSelectCountry,
  onSelectOcean,
  onSelectNatural,
  onSelectRace,
  focusCountryKey,
  heightClass = 'h-[450px] sm:h-[530px] lg:h-[600px]',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

  const [transform, setTransform] = useState<{ scale: number; tx: number; ty: number }>({
    scale: 1,
    tx: 0,
    ty: 0,
  });

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origTx: number;
    origTy: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origTx: 0,
    origTy: 0,
    moved: false,
  });

  const {
    projection,
    features,
    graticulePath,
    spherePath,
    equatorPath,
    tropicNorthPath,
    tropicSouthPath,
    projectedOceans,
    projectedNaturals,
  } = useMemo(() => {
    const proj = geoNaturalEarth1()
      .scale(175)
      .translate([SVG_W / 2, SVG_H / 2 + 16]);

    const pathGen = geoPath(proj);
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<{ name?: string }>;
    }>;
    const geoJson = feature(topology, topology.objects.countries);

    const items: MapFeatureItem[] = geoJson.features.map((f) => {
      const rawName = f.properties?.name || 'Unknown';
      const rawKey = f.id !== undefined && f.id !== null ? String(f.id) : rawName;
      const country = findCountryByFeature(f.id, rawName);
      const d = pathGen(f) || '';
      const centroid = pathGen.centroid(f);
      const bounds = pathGen.bounds(f);
      return {
        key: country ? country.key : rawKey,
        pathD: d,
        centroid: [
          Number.isFinite(centroid[0]) ? centroid[0] : SVG_W / 2,
          Number.isFinite(centroid[1]) ? centroid[1] : SVG_H / 2,
        ],
        bounds,
        country,
        rawName,
      };
    });

    const makeLatLine = (lat: number) =>
      pathGen({
        type: 'LineString',
        coordinates: Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]),
      }) || '';

    const oceansProj = OCEANS_DATA.map((oc) => ({
      ocean: oc,
      points: oc.labelCoords.map((c) => proj(c) || [SVG_W / 2, SVG_H / 2]),
    }));

    const natProj = NATURAL_FEATURES.map((nf) => {
      const pt = proj(nf.coords) || [SVG_W / 2, SVG_H / 2];
      const lineD = nf.pathCoords
        ? pathGen({ type: 'LineString', coordinates: nf.pathCoords }) || ''
        : '';
      return { feat: nf, pt, lineD };
    });

    return {
      projection: proj,
      features: items,
      graticulePath: pathGen(geoGraticule10()) || '',
      spherePath: pathGen({ type: 'Sphere' }) || '',
      equatorPath: makeLatLine(0),
      tropicNorthPath: makeLatLine(23.5),
      tropicSouthPath: makeLatLine(-23.5),
      projectedOceans: oceansProj,
      projectedNaturals: natProj,
    };
  }, []);

  const clampTransform = useCallback((scale: number, tx: number, ty: number) => {
    const clampedScale = Math.max(1, Math.min(7, scale));
    const maxTx = 80;
    const minTx = SVG_W - SVG_W * clampedScale - 80;
    const maxTy = 60;
    const minTy = SVG_H - SVG_H * clampedScale - 60;
    return {
      scale: clampedScale,
      tx: Math.max(minTx, Math.min(maxTx, tx)),
      ty: Math.max(minTy, Math.min(maxTy, ty)),
    };
  }, []);

  useEffect(() => {
    const preset = REGION_PRESETS[focusRegion];
    if (preset) {
      setTransform(clampTransform(preset.scale, preset.tx, preset.ty));
    }
  }, [focusRegion, clampTransform]);

  useEffect(() => {
    if (!focusCountryKey) return;
    const found = features.find((f) => f.key === focusCountryKey);
    if (!found) return;
    const [cx, cy] = found.centroid;
    const [[x0, y0], [x1, y1]] = found.bounds;
    const dx = Math.max(25, x1 - x0);
    const dy = Math.max(25, y1 - y0);
    const targetScale = Math.max(1.8, Math.min(4.8, 0.55 / Math.max(dx / SVG_W, dy / SVG_H)));
    const tx = SVG_W / 2 - cx * targetScale;
    const ty = SVG_H / 2 - cy * targetScale;
    setTransform(clampTransform(targetScale, tx, ty));
  }, [focusCountryKey, features, clampTransform]);

  const zoomAroundCenter = (factor: number) => {
    setTransform((prev) => {
      const nextScale = Math.max(1, Math.min(7, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      const cx = SVG_W / 2;
      const cy = SVG_H / 2;
      const nextTx = cx - (cx - prev.tx) * ratio;
      const nextTy = cy - (cy - prev.ty) * ratio;
      return clampTransform(nextScale, nextTx, nextTy);
    });
  };

  const resetZoom = () => {
    setTransform({ scale: 1, tx: 0, ty: 0 });
    if (onFocusRegionChange) onFocusRegionChange('Dunyo');
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const py = ((e.clientY - rect.top) / rect.height) * SVG_H;
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    setTransform((prev) => {
      const nextScale = Math.max(1, Math.min(7, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      const nextTx = px - (px - prev.tx) * ratio;
      const nextTy = py - (py - prev.ty) * ratio;
      return clampTransform(nextScale, nextTx, nextTy);
    });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origTx: transform.tx,
      origTy: transform.ty,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (svg) {
      const rect = svg.getBoundingClientRect();
      setHoverPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }

    if (!dragRef.current.active || !svg) return;
    const dxPx = e.clientX - dragRef.current.startX;
    const dyPx = e.clientY - dragRef.current.startY;
    if (Math.hypot(dxPx, dyPx) > 5) {
      dragRef.current.moved = true;
    }
    const rect = svg.getBoundingClientRect();
    const scaleX = SVG_W / rect.width;
    const scaleY = SVG_H / rect.height;
    setTransform((prev) =>
      clampTransform(
        prev.scale,
        dragRef.current.origTx + dxPx * scaleX,
        dragRef.current.origTy + dyPx * scaleY
      )
    );
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleOceanWaterClick = (e: React.MouseEvent<SVGPathElement>) => {
    if (dragRef.current.moved || mode !== 'explore' || !onSelectOcean) return;
    const svg = svgRef.current;
    if (!svg || !projection.invert) return;
    const rect = svg.getBoundingClientRect();
    const viewX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const viewY = ((e.clientY - rect.top) / rect.height) * SVG_H;
    const unzoomedX = (viewX - transform.tx) / transform.scale;
    const unzoomedY = (viewY - transform.ty) / transform.scale;
    const coords = projection.invert([unzoomedX, unzoomedY]);
    if (coords) {
      const [lon, lat] = coords;
      const ocean = detectOceanAtCoords(lon, lat);
      onSelectOcean(ocean);
    }
  };

  const hoveredItem = useMemo(
    () => (hoveredKey ? features.find((f) => f.key === hoveredKey) : undefined),
    [hoveredKey, features]
  );

  const selectedFeature = useMemo(
    () => (selectedKey ? features.find((f) => f.key === selectedKey) : undefined),
    [selectedKey, features]
  );

  const regions: MapFocusRegion[] = [
    'Dunyo',
    'Yevropa',
    'Osiyo',
    'Afrika',
    'Shimoliy Amerika',
    'Janubiy Amerika',
    'Okeaniya',
  ];

  const invScale = 1 / transform.scale;

  return (
    <div className="flex flex-col gap-3">
      {/* Top Toolbar: Map Mode Switcher (Siyosiy / Tabiiy / Irqlar) + Zoom */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {mode === 'explore' && onMapStyleChange ? (
          <div
            className="flex items-center gap-1 p-1 bg-gradient-to-r from-sky-100/75 via-cyan-50/72 to-indigo-100/75 backdrop-blur-md rounded-lg border border-white/65 shadow-sm"
            role="group"
            aria-label="Xarita ko'rinish turi"
          >
            {(
              [
                { id: 'siyosiy', label: 'Siyosiy xarita' },
                { id: 'tabiiy', label: 'Tabiiy xarita' },
                { id: 'irqlar', label: 'Irqlar xaritasi' },
              ] as Array<{ id: MapStyleMode; label: string }>
            ).map((tab) => {
              const isActive = mapStyle === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onMapStyleChange(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-xs'
                      : 'text-slate-800 hover:text-slate-950 hover:bg-white/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => zoomAroundCenter(1.35)}
            title="Yaqinlashtirish"
            aria-label="Xaritani yaqinlashtirish"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-white/65 bg-sky-100/75 backdrop-blur-md text-slate-900 hover:bg-white/85 transition-colors cursor-pointer shadow-xs"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomAroundCenter(0.75)}
            title="Uzoqlashtirish"
            aria-label="Xaritani uzoqlashtirish"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-white/65 bg-sky-100/75 backdrop-blur-md text-slate-900 hover:bg-white/85 transition-colors cursor-pointer shadow-xs"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            title="Asl holatga qaytarish"
            aria-label="Asl holatga qaytarish"
            className="h-9 px-3 flex items-center gap-1.5 rounded-lg border border-white/65 bg-sky-100/75 backdrop-blur-md text-xs font-semibold text-slate-900 hover:bg-white/85 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Asl holat</span>
          </button>
        </div>
      </div>

      {/* Continent Quick Focus Bar */}
      <div
        className="flex flex-wrap items-center gap-1 p-1 bg-white/45 backdrop-blur-md rounded-lg border border-white/65 shadow-sm w-fit"
        role="group"
        aria-label="Qit'alar bo'yicha xarita ko'rinishi"
      >
        {regions.map((reg) => {
          const active = focusRegion === reg;
          return (
            <button
              key={reg}
              type="button"
              onClick={() => {
                if (onFocusRegionChange) {
                  onFocusRegionChange(reg);
                } else {
                  const p = REGION_PRESETS[reg];
                  setTransform(clampTransform(p.scale, p.tx, p.ty));
                }
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white/95 text-slate-900 shadow-xs'
                  : 'text-slate-900/90 hover:bg-white/45'
              }`}
            >
              {reg}
            </button>
          );
        })}
      </div>

      {/* Interactive SVG Map Stage with Atmospheric Cartographic Background */}
      <div
        className={`relative w-full ${heightClass} rounded-xl border border-slate-300/80 bg-gradient-to-br from-[#0f2942] via-[#173b5c] to-[#0b1f33] overflow-hidden select-none shadow-sm`}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            handlePointerUp();
            setHoveredKey(null);
          }}
        >
          <defs>
            <radialGradient id="oceanBathymetry" cx="50%" cy="48%" r="60%">
              <stop offset="0%" stopColor={mapStyle === 'tabiiy' ? '#b8dcf7' : '#d8ecfc'} />
              <stop offset="68%" stopColor={mapStyle === 'tabiiy' ? '#90c2ea' : '#bdddf7'} />
              <stop offset="100%" stopColor={mapStyle === 'tabiiy' ? '#6ca5d4' : '#9ac7ec'} />
            </radialGradient>
            <filter id="landShadow" x="-2%" y="-2%" width="104%" height="104%">
              <feDropShadow dx="0" dy="0.5" stdDeviation="0.8" floodColor="#0f172a" floodOpacity="0.18" />
            </filter>
          </defs>

          <g transform={`translate(${transform.tx}, ${transform.ty}) scale(${transform.scale})`}>
            {/* Ocean Sphere */}
            <path
              d={spherePath}
              fill="url(#oceanBathymetry)"
              stroke="#6495c2"
              strokeWidth={1.1 * invScale}
              onClick={handleOceanWaterClick}
              className={mode === 'explore' ? 'cursor-pointer' : ''}
            />

            {/* Graticule grid */}
            <path
              d={graticulePath}
              fill="none"
              stroke={mapStyle === 'tabiiy' ? '#6ca6d4' : '#94bfe6'}
              strokeWidth={0.4 * invScale}
              strokeDasharray="2,2"
              className="pointer-events-none"
            />

            {/* Tropics & Equator Lines */}
            <path
              d={tropicNorthPath}
              fill="none"
              stroke="#4e89bd"
              strokeWidth={0.45 * invScale}
              strokeDasharray="4,3"
              opacity={0.7}
              className="pointer-events-none"
            />
            <path
              d={tropicSouthPath}
              fill="none"
              stroke="#4e89bd"
              strokeWidth={0.45 * invScale}
              strokeDasharray="4,3"
              opacity={0.7}
              className="pointer-events-none"
            />
            <path
              d={equatorPath}
              fill="none"
              stroke="#0369a1"
              strokeWidth={0.65 * invScale}
              strokeDasharray="5,3"
              opacity={0.75}
              className="pointer-events-none"
            />

            {/* Countries */}
            <g filter="url(#landShadow)">
              {features.map((item) => {
                const isSelected = selectedKey === item.key;
                const isCorrect = correctKey === item.key;
                const isWrong = wrongKey === item.key;
                const isHovered = hoveredKey === item.key;

                let fill = '#e2e8f0';
                let stroke = '#ffffff';
                let strokeWidth = 0.55 * invScale;

                if (mode === 'explore') {
                  if (mapStyle === 'tabiiy') {
                    fill = getNaturalFill(item.country);
                    stroke = 'rgba(255,255,255,0.35)';
                    strokeWidth = 0.35 * invScale;
                    if (isSelected) {
                      fill = '#0284c7';
                      stroke = '#082f49';
                      strokeWidth = 1.15 * invScale;
                    } else if (isHovered) {
                      fill = '#bae6fd';
                      stroke = '#0284c7';
                      strokeWidth = 0.85 * invScale;
                    }
                  } else if (mapStyle === 'irqlar') {
                    const raceId = item.country ? getCountryRaceGroup(item.country) : 'yevropoid';
                    const race = getRaceInfo(raceId);
                    fill = isHovered ? race.hoverColor : race.color;
                    stroke = '#64748b';
                    strokeWidth = 0.45 * invScale;
                    if (item.country?.key === '010') {
                      fill = '#e2e8f0';
                    }
                    if (isSelected) {
                      stroke = '#0f172a';
                      strokeWidth = 1.3 * invScale;
                    }
                  } else {
                    const cont = item.country?.continent || 'Osiyo';
                    fill = isHovered ? CONTINENT_HOVER_FILLS[cont] : CONTINENT_FILLS[cont];
                    stroke = '#7c8ea3';
                    if (isSelected) {
                      fill = '#0284c7';
                      stroke = '#082f49';
                      strokeWidth = 1.2 * invScale;
                    } else if (isHovered) {
                      stroke = '#0284c7';
                      strokeWidth = 0.95 * invScale;
                    }
                  }
                } else {
                  fill = isHovered ? '#bae6fd' : '#e2e8f0';
                  stroke = '#94a3b8';
                  if (isCorrect) {
                    fill = '#059669';
                    stroke = '#064e3b';
                    strokeWidth = 1.25 * invScale;
                  } else if (isWrong) {
                    fill = '#dc2626';
                    stroke = '#7f1d1d';
                    strokeWidth = 1.25 * invScale;
                  } else if (isSelected) {
                    fill = '#0284c7';
                    stroke = '#075985';
                    strokeWidth = 1.15 * invScale;
                  }
                }

                return (
                  <path
                    key={item.key + item.rawName}
                    d={item.pathD}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    className="transition-colors duration-100 cursor-pointer"
                    onPointerEnter={() => setHoveredKey(item.key)}
                    onClick={() => {
                      if (dragRef.current.moved) return;
                      onSelectCountry(item.country, item.key, item.rawName);
                    }}
                  />
                );
              })}
            </g>

            {/* Natural Physical Features Layer (Rivers, Mountains, Deserts) */}
            {mode === 'explore' && mapStyle === 'tabiiy' && (
              <g>
                {/* Rivers */}
                {projectedNaturals
                  .filter((n) => n.feat.kind === 'river' && n.lineD)
                  .map(({ feat, lineD }) => {
                    const isNatSel = selectedNaturalId === feat.id;
                    return (
                      <path
                        key={feat.id}
                        d={lineD}
                        fill="none"
                        stroke={isNatSel ? '#0369a1' : '#0284c7'}
                        strokeWidth={(isNatSel ? 2.6 : 1.6) * invScale}
                        strokeLinecap="round"
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!dragRef.current.moved && onSelectNatural) {
                            onSelectNatural(feat);
                          }
                        }}
                      />
                    );
                  })}

                {/* Feature Markers & Labels */}
                {projectedNaturals.map(({ feat, pt }) => {
                  const [x, y] = pt;
                  const isNatSel = selectedNaturalId === feat.id;
                  return (
                    <g
                      key={`${feat.id}-marker`}
                      transform={`translate(${x}, ${y})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!dragRef.current.moved && onSelectNatural) {
                          onSelectNatural(feat);
                        }
                      }}
                    >
                      {feat.kind === 'mountain' && (
                        <polygon
                          points={`0,${-5.5 * invScale} ${5 * invScale},${3.5 * invScale} ${-5 * invScale},${3.5 * invScale}`}
                          fill={isNatSel ? '#b45309' : '#78350f'}
                          stroke="#ffffff"
                          strokeWidth={0.9 * invScale}
                        />
                      )}
                      {feat.kind === 'desert' && (
                        <circle
                          r={3.8 * invScale}
                          fill={isNatSel ? '#d97706' : '#b45309'}
                          stroke="#fef3c7"
                          strokeWidth={0.9 * invScale}
                        />
                      )}
                      {feat.kind === 'river' && (
                        <circle
                          r={3.2 * invScale}
                          fill={isNatSel ? '#075985' : '#0284c7'}
                          stroke="#ffffff"
                          strokeWidth={0.9 * invScale}
                        />
                      )}
                      <text
                        y={-7 * invScale}
                        textAnchor="middle"
                        fontSize={8.5 * invScale}
                        fontWeight="700"
                        fill="#0f172a"
                        stroke="#ffffff"
                        strokeWidth={2.2 * invScale}
                        paintOrder="stroke"
                        className="pointer-events-none"
                      >
                        {feat.nameUz.replace(" tog'lari", '').replace(" cho'li", '').replace(' daryosi', '')}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Clickable Ocean Labels */}
            {mode === 'explore' &&
              projectedOceans.map(({ ocean, points }) =>
                points.map(([ox, oy], idx) => {
                  const isOceanSelected = selectedOceanId === ocean.id;
                  return (
                    <g
                      key={`${ocean.id}-${idx}`}
                      transform={`translate(${ox}, ${oy})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!dragRef.current.moved && onSelectOcean) {
                          onSelectOcean(ocean);
                        }
                      }}
                    >
                      <rect
                        x={-52 * invScale}
                        y={-10 * invScale}
                        width={104 * invScale}
                        height={18 * invScale}
                        rx={4 * invScale}
                        fill={isOceanSelected ? '#0369a1' : 'rgba(255,255,255,0.65)'}
                        stroke={isOceanSelected ? '#082f49' : 'rgba(14,116,144,0.35)'}
                        strokeWidth={0.7 * invScale}
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        y={-1 * invScale}
                        fontSize={8.8 * invScale}
                        fontWeight="700"
                        fontStyle="italic"
                        fill={isOceanSelected ? '#ffffff' : '#0c4a6e'}
                      >
                        {ocean.nameUz}
                      </text>
                    </g>
                  );
                })
              )}

            {/* Equator label */}
            <text
              x={68}
              y={SVG_H / 2 + 12}
              fontSize={7.5 * invScale}
              fontWeight="600"
              fill="#0369a1"
              opacity={0.75}
              className="pointer-events-none"
            >
              Ekvator 0°
            </text>

            {/* Pin marker for selected or revealed country */}
            {(selectedFeature || (correctKey && features.find((f) => f.key === correctKey))) &&
              (() => {
                const target =
                  (correctKey ? features.find((f) => f.key === correctKey) : undefined) ||
                  selectedFeature;
                if (!target) return null;
                const [cx, cy] = target.centroid;
                return (
                  <g transform={`translate(${cx}, ${cy})`} className="pointer-events-none">
                    <circle
                      r={4.5 * invScale}
                      fill={correctKey ? '#059669' : '#0284c7'}
                      stroke="#ffffff"
                      strokeWidth={1.5 * invScale}
                    />
                  </g>
                );
              })()}
          </g>
        </svg>

        {/* Compass Rose Overlay (Top-Right of Map Canvas) */}
        <div
          className="pointer-events-none absolute top-3 right-3 w-12 h-12 rounded-full bg-white/90 border border-slate-300/80 shadow-xs flex items-center justify-center backdrop-blur-xs"
          aria-hidden="true"
        >
          <svg viewBox="0 0 40 40" className="w-10 h-10">
            <text x="20" y="8" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#0369a1">
              Sh
            </text>
            <text x="20" y="37" textAnchor="middle" fontSize="6" fontWeight="700" fill="#64748b">
              J
            </text>
            <text x="5" y="22" textAnchor="middle" fontSize="6" fontWeight="700" fill="#64748b">
              G'
            </text>
            <text x="34.5" y="22" textAnchor="middle" fontSize="5.5" fontWeight="700" fill="#64748b">
              Shq
            </text>
            <polygon points="20,10 22.5,20 20,18 17.5,20" fill="#0284c7" />
            <polygon points="20,30 22.5,20 20,22 17.5,20" fill="#94a3b8" />
          </svg>
        </div>

        {/* Hover Readout in Explore Mode */}
        {hoveredItem && hoverPos && mode === 'explore' && (
          <div
            className="pointer-events-none absolute z-20 px-3 py-1.5 rounded-lg bg-slate-900/95 text-white text-xs shadow-md whitespace-nowrap"
            style={{
              left: Math.min(hoverPos.x + 14, 520),
              top: Math.max(hoverPos.y - 36, 10),
            }}
          >
            <div className="font-semibold">
              {hoveredItem.country?.nameUz || hoveredItem.rawName}
            </div>
            {hoveredItem.country && (
              <div className="text-[11px] text-slate-300">
                {mapStyle === 'irqlar'
                  ? `Irq: ${getRaceInfo(getCountryRaceGroup(hoveredItem.country)).shortNameUz}`
                  : `Poytaxt: ${hoveredItem.country.capitalUz} · ${hoveredItem.country.continent}`}
              </div>
            )}
          </div>
        )}

        {/* Bottom-left subtle map legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-white/92 border border-slate-200/90 text-[11px] text-slate-700 font-medium backdrop-blur-xs">
          {mode === 'explore'
            ? mapStyle === 'tabiiy'
              ? "Tabiiy xarita · Davlat, okean, tog' yoki daryoni bosing"
              : mapStyle === 'irqlar'
              ? "Irqlar xaritasi · Davlat yoki pastdagi irq nomini bosing"
              : `${COUNTRIES_DATA.length} ta davlat va 5 ta okean · Bosib ma'lumot oling`
            : "Davlatni topish uchun xaritadan bosing"}
        </div>
      </div>

      {/* Interactive Race Legend when Irqlar xaritasi is active */}
      {mode === 'explore' && mapStyle === 'irqlar' && (
        <div className="rounded-xl border border-white/65 bg-gradient-to-r from-amber-100/78 via-orange-50/72 to-rose-100/78 backdrop-blur-md p-3 flex flex-wrap items-center gap-2 shadow-sm">
          <span className="text-xs font-semibold text-amber-950 mr-1">
            Asosiy irqlar (bosib batafsil o'qing):
          </span>
          {HUMAN_RACES.map((race) => (
            <button
              key={race.id}
              type="button"
              onClick={() => onSelectRace && onSelectRace(race)}
              className="px-3 py-1.5 rounded-lg border border-white/80 bg-white/75 hover:bg-white/95 text-xs font-semibold text-slate-900 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span
                className="w-3.5 h-3.5 rounded-sm border border-slate-400/50 shrink-0"
                style={{ backgroundColor: race.color }}
              />
              <span>{race.shortNameUz}</span>
            </button>
          ))}
        </div>
      )}

      {/* Interactive Physical Legend when Tabiiy xarita is active */}
      {mode === 'explore' && mapStyle === 'tabiiy' && (
        <div className="rounded-xl border border-white/65 bg-gradient-to-r from-emerald-100/78 via-teal-50/72 to-sky-100/78 backdrop-blur-md p-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-emerald-950 shadow-sm">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-[#7ab374] border border-white/80" />
            <span>Tropik o'rmonlar</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-[#e6cf9d] border border-white/80" />
            <span>Cho'llar va dashtlar</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-[#cbb799] border border-white/80" />
            <span>Baland tog'lar</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-[#eef4f8] border border-white/80" />
            <span>Muzliklar va tundra</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-[#0284c7]" />
            <span>Yirik daryolar</span>
          </div>
        </div>
      )}
    </div>
  );
};
