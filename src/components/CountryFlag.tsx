import React from 'react';

interface CountryFlagProps {
  iso2: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

// Hand-crafted crisp SVG flags for high-frequency classroom countries + graceful geometric fallback
const FLAG_SVGS: Record<string, React.ReactNode> = {
  UZ: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#0099B5" />
      <rect width="36" height="0.8" y="8" fill="#CE1126" />
      <rect width="36" height="6.4" y="8.8" fill="#FFFFFF" />
      <rect width="36" height="0.8" y="15.2" fill="#CE1126" />
      <rect width="36" height="8" y="16" fill="#1EB53A" />
      <circle cx="5.2" cy="4" r="2.2" fill="#FFFFFF" />
      <circle cx="6.0" cy="4" r="1.8" fill="#0099B5" />
      <circle cx="9.2" cy="2.6" r="0.45" fill="#FFFFFF" />
      <circle cx="11.0" cy="2.6" r="0.45" fill="#FFFFFF" />
      <circle cx="12.8" cy="2.6" r="0.45" fill="#FFFFFF" />
      <circle cx="9.2" cy="4.2" r="0.45" fill="#FFFFFF" />
      <circle cx="11.0" cy="4.2" r="0.45" fill="#FFFFFF" />
      <circle cx="12.8" cy="4.2" r="0.45" fill="#FFFFFF" />
      <circle cx="9.2" cy="5.8" r="0.45" fill="#FFFFFF" />
      <circle cx="11.0" cy="5.8" r="0.45" fill="#FFFFFF" />
      <circle cx="12.8" cy="5.8" r="0.45" fill="#FFFFFF" />
    </svg>
  ),
  KZ: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#00AFCA" />
      <circle cx="19" cy="11" r="4" fill="#FEC50C" />
      <path d="M12 16 Q19 19 26 16" stroke="#FEC50C" strokeWidth="1.5" fill="none" />
      <rect x="2" y="2" width="2" height="20" fill="#FEC50C" opacity="0.85" />
    </svg>
  ),
  KG: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#E8112D" />
      <circle cx="18" cy="12" r="5" fill="#FFEF00" />
      <circle cx="18" cy="12" r="3.4" fill="#E8112D" />
      <path d="M15.5 10.5 L20.5 13.5 M20.5 10.5 L15.5 13.5" stroke="#FFEF00" strokeWidth="1" />
    </svg>
  ),
  TJ: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="7" y="0" fill="#CC0000" />
      <rect width="36" height="10" y="7" fill="#FFFFFF" />
      <rect width="36" height="7" y="17" fill="#006600" />
      <path d="M15 13 Q18 9.5 21 13 Z" fill="#F8C300" />
    </svg>
  ),
  TM: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#00843D" />
      <rect x="5" width="5.5" height="24" fill="#D22630" />
      <circle cx="16" cy="6.5" r="2.2" fill="#FFFFFF" />
      <circle cx="17" cy="6.5" r="1.9" fill="#00843D" />
    </svg>
  ),
  AZ: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#00B5E2" />
      <rect width="36" height="8" y="8" fill="#EF3340" />
      <rect width="36" height="8" y="16" fill="#509E2F" />
      <circle cx="17.5" cy="12" r="2.6" fill="#FFFFFF" />
      <circle cx="18.3" cy="12" r="2.1" fill="#EF3340" />
    </svg>
  ),
  GE: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#FFFFFF" />
      <rect x="15.5" width="5" height="24" fill="#FF0000" />
      <rect y="9.5" width="36" height="5" fill="#FF0000" />
      <rect x="7" y="4" width="2" height="2" fill="#FF0000" />
      <rect x="27" y="4" width="2" height="2" fill="#FF0000" />
      <rect x="7" y="18" width="2" height="2" fill="#FF0000" />
      <rect x="27" y="18" width="2" height="2" fill="#FF0000" />
    </svg>
  ),
  TR: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#E30A17" />
      <circle cx="14" cy="12" r="5" fill="#FFFFFF" />
      <circle cx="15.4" cy="12" r="4" fill="#E30A17" />
      <polygon points="21,12 22.8,12.6 21.7,11 21.7,13 22.8,11.4" fill="#FFFFFF" />
    </svg>
  ),
  RU: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#FFFFFF" />
      <rect width="36" height="8" y="8" fill="#0039A6" />
      <rect width="36" height="8" y="16" fill="#D52B1E" />
    </svg>
  ),
  UA: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="12" y="0" fill="#0057B7" />
      <rect width="36" height="12" y="12" fill="#FFD700" />
    </svg>
  ),
  BY: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="16" y="0" fill="#C8313E" />
      <rect width="36" height="8" y="16" fill="#4AA657" />
      <rect width="4.5" height="24" fill="#FFFFFF" />
    </svg>
  ),
  DE: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#111111" />
      <rect width="36" height="8" y="8" fill="#DD0000" />
      <rect width="36" height="8" y="16" fill="#FFCE00" />
    </svg>
  ),
  FR: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#002395" />
      <rect width="12" height="24" x="12" fill="#FFFFFF" />
      <rect width="12" height="24" x="24" fill="#ED2939" />
    </svg>
  ),
  IT: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#009246" />
      <rect width="12" height="24" x="12" fill="#FFFFFF" />
      <rect width="12" height="24" x="24" fill="#CE2B37" />
    </svg>
  ),
  ES: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="6" y="0" fill="#AA151B" />
      <rect width="36" height="12" y="6" fill="#F1BF00" />
      <rect width="36" height="6" y="18" fill="#AA151B" />
      <rect x="8" y="9" width="4" height="6" rx="1" fill="#AA151B" />
    </svg>
  ),
  PT: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="14" height="24" x="0" fill="#006600" />
      <rect width="22" height="24" x="14" fill="#FF0000" />
      <circle cx="14" cy="12" r="4" fill="#FFCC00" />
    </svg>
  ),
  GB: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#012169" />
      <path d="M0 0 L36 24 M36 0 L0 24" stroke="#FFFFFF" strokeWidth="4.2" />
      <path d="M0 0 L36 24 M36 0 L0 24" stroke="#C8102E" strokeWidth="2.2" />
      <rect x="15" width="6" height="24" fill="#FFFFFF" />
      <rect y="9" width="36" height="6" fill="#FFFFFF" />
      <rect x="16.2" width="3.6" height="24" fill="#C8102E" />
      <rect y="10.2" width="36" height="3.6" fill="#C8102E" />
    </svg>
  ),
  CH: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#DA291C" />
      <rect x="15.5" y="5" width="5" height="14" fill="#FFFFFF" />
      <rect x="11" y="9.5" width="14" height="5" fill="#FFFFFF" />
    </svg>
  ),
  PL: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="12" y="0" fill="#FFFFFF" />
      <rect width="36" height="12" y="12" fill="#DC143C" />
    </svg>
  ),
  AT: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#ED2939" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#ED2939" />
    </svg>
  ),
  NL: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#AE1C28" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#21468B" />
    </svg>
  ),
  BE: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#111111" />
      <rect width="12" height="24" x="12" fill="#FAE042" />
      <rect width="12" height="24" x="24" fill="#ED2939" />
    </svg>
  ),
  SE: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#006AA7" />
      <rect x="10" width="4.5" height="24" fill="#FECC02" />
      <rect y="9.75" width="36" height="4.5" fill="#FECC02" />
    </svg>
  ),
  NO: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#BA0C2F" />
      <rect x="9" width="6" height="24" fill="#FFFFFF" />
      <rect y="9" width="36" height="6" fill="#FFFFFF" />
      <rect x="10.5" width="3" height="24" fill="#00205B" />
      <rect y="10.5" width="36" height="3" fill="#00205B" />
    </svg>
  ),
  FI: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#FFFFFF" />
      <rect x="10" width="5.5" height="24" fill="#003580" />
      <rect y="9.25" width="36" height="5.5" fill="#003580" />
    </svg>
  ),
  DK: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#C60C30" />
      <rect x="10" width="4" height="24" fill="#FFFFFF" />
      <rect y="10" width="36" height="4" fill="#FFFFFF" />
    </svg>
  ),
  GR: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#0D5EAF" />
      {[1, 3, 5, 7].map((i) => (
        <rect key={i} y={i * 2.66} width="36" height="2.66" fill="#FFFFFF" />
      ))}
      <rect width="13.3" height="13.3" fill="#0D5EAF" />
      <rect x="5.3" width="2.7" height="13.3" fill="#FFFFFF" />
      <rect y="5.3" width="13.3" height="2.7" fill="#FFFFFF" />
    </svg>
  ),
  IE: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#169B62" />
      <rect width="12" height="24" x="12" fill="#FFFFFF" />
      <rect width="12" height="24" x="24" fill="#FF883E" />
    </svg>
  ),
  IS: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#02529C" />
      <rect x="9" width="6" height="24" fill="#FFFFFF" />
      <rect y="9" width="36" height="6" fill="#FFFFFF" />
      <rect x="10.5" width="3" height="24" fill="#DC1E35" />
      <rect y="10.5" width="36" height="3" fill="#DC1E35" />
    </svg>
  ),
  CZ: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="12" y="0" fill="#FFFFFF" />
      <rect width="36" height="12" y="12" fill="#D7141A" />
      <polygon points="0,0 18,12 0,24" fill="#11457E" />
    </svg>
  ),
  HU: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#CD2A3E" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#436F4D" />
    </svg>
  ),
  RO: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#002B7F" />
      <rect width="12" height="24" x="12" fill="#FCD116" />
      <rect width="12" height="24" x="24" fill="#CE1126" />
    </svg>
  ),
  JP: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#FFFFFF" />
      <circle cx="18" cy="12" r="6.5" fill="#BC002D" />
    </svg>
  ),
  CN: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#DE2910" />
      <circle cx="7" cy="6.5" r="2.6" fill="#FFDE00" />
      <circle cx="11.5" cy="3.5" r="0.8" fill="#FFDE00" />
      <circle cx="13" cy="5.8" r="0.8" fill="#FFDE00" />
      <circle cx="12.5" cy="8.6" r="0.8" fill="#FFDE00" />
      <circle cx="10.2" cy="10.4" r="0.8" fill="#FFDE00" />
    </svg>
  ),
  KR: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#FFFFFF" />
      <circle cx="18" cy="12" r="5" fill="#CD2E3A" />
      <path d="M13 12 A5 5 0 0 0 23 12 A2.5 2.5 0 0 1 18 12 A2.5 2.5 0 0 0 13 12 Z" fill="#0047A0" />
      <rect x="6" y="4.5" width="4" height="1" transform="rotate(-35 8 5)" fill="#111111" />
      <rect x="26" y="4.5" width="4" height="1" transform="rotate(35 28 5)" fill="#111111" />
      <rect x="6" y="18.5" width="4" height="1" transform="rotate(35 8 19)" fill="#111111" />
      <rect x="26" y="18.5" width="4" height="1" transform="rotate(-35 28 19)" fill="#111111" />
    </svg>
  ),
  IN: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#FF9933" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#138808" />
      <circle cx="18" cy="12" r="3" fill="none" stroke="#000080" strokeWidth="1" />
    </svg>
  ),
  PK: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="9" height="24" fill="#FFFFFF" />
      <rect x="9" width="27" height="24" fill="#01411C" />
      <circle cx="22.5" cy="12" r="5" fill="#FFFFFF" />
      <circle cx="24" cy="11" r="4.2" fill="#01411C" />
    </svg>
  ),
  BD: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#006A4E" />
      <circle cx="16" cy="12" r="6" fill="#F42A41" />
    </svg>
  ),
  ID: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="12" y="0" fill="#FF0000" />
      <rect width="36" height="12" y="12" fill="#FFFFFF" />
    </svg>
  ),
  TH: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="4" y="0" fill="#A51931" />
      <rect width="36" height="4" y="4" fill="#FFFFFF" />
      <rect width="36" height="8" y="8" fill="#2D2A4A" />
      <rect width="36" height="4" y="16" fill="#FFFFFF" />
      <rect width="36" height="4" y="20" fill="#A51931" />
    </svg>
  ),
  VN: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#DA251D" />
      <polygon points="18,6 19.6,10.8 24.6,10.8 20.5,13.8 22.1,18.6 18,15.6 13.9,18.6 15.5,13.8 11.4,10.8 16.4,10.8" fill="#FFFF00" />
    </svg>
  ),
  MY: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={i * 1.71} width="36" height="1.71" fill="#CC0001" />
      ))}
      {[1, 3, 5, 7, 9, 11, 13].map((i) => (
        <rect key={i} y={i * 1.71} width="36" height="1.71" fill="#FFFFFF" />
      ))}
      <rect width="18" height="13.7" fill="#010066" />
      <circle cx="8" cy="6.8" r="3.5" fill="#FFCC00" />
      <circle cx="9.2" cy="6.8" r="3" fill="#010066" />
    </svg>
  ),
  SA: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#006C35" />
      <rect x="8" y="8" width="20" height="3.5" rx="1" fill="#FFFFFF" />
      <rect x="10" y="14.5" width="16" height="1.5" fill="#FFFFFF" />
    </svg>
  ),
  AE: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#00732F" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#000000" />
      <rect width="9" height="24" fill="#FF0000" />
    </svg>
  ),
  IR: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#239F40" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#DA0000" />
      <circle cx="18" cy="12" r="2.2" fill="#DA0000" />
    </svg>
  ),
  US: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#FFFFFF" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={i * 1.85} width="36" height="1.85" fill="#B22234" />
      ))}
      <rect width="15" height="13" fill="#3C3B6E" />
      {[2.5, 5.5, 8.5, 11.5].map((x) =>
        [2.5, 6.2, 9.8].map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="0.6" fill="#FFFFFF" />
        ))
      )}
    </svg>
  ),
  CA: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="9" height="24" x="0" fill="#D80621" />
      <rect width="18" height="24" x="9" fill="#FFFFFF" />
      <rect width="9" height="24" x="27" fill="#D80621" />
      <polygon points="18,5 19.8,9 23,8.5 21,12 22.5,14 19,14 19,18 17,18 17,14 13.5,14 15,12 13,8.5 16.2,9" fill="#D80621" />
    </svg>
  ),
  MX: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#006847" />
      <rect width="12" height="24" x="12" fill="#FFFFFF" />
      <rect width="12" height="24" x="24" fill="#CE1126" />
      <circle cx="18" cy="12" r="2.6" fill="#8B5A2B" />
    </svg>
  ),
  BR: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#009C3B" />
      <polygon points="18,3 32,12 18,21 4,12" fill="#FFDF00" />
      <circle cx="18" cy="12" r="4.5" fill="#002776" />
      <path d="M13.8 11.5 Q18 10 22.2 12.5" stroke="#FFFFFF" strokeWidth="0.9" fill="none" />
    </svg>
  ),
  AR: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#74ACDF" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#74ACDF" />
      <circle cx="18" cy="12" r="2.6" fill="#F6B40E" />
    </svg>
  ),
  CO: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="12" y="0" fill="#FCD116" />
      <rect width="36" height="6" y="12" fill="#003893" />
      <rect width="36" height="6" y="18" fill="#CE1126" />
    </svg>
  ),
  PE: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#D91023" />
      <rect width="12" height="24" x="12" fill="#FFFFFF" />
      <rect width="12" height="24" x="24" fill="#D91023" />
    </svg>
  ),
  CL: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="12" y="0" fill="#FFFFFF" />
      <rect width="36" height="12" y="12" fill="#D52B1E" />
      <rect width="12" height="12" fill="#0039A6" />
      <circle cx="6" cy="6" r="2" fill="#FFFFFF" />
    </svg>
  ),
  EG: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="8" y="0" fill="#CE1126" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#111111" />
      <circle cx="18" cy="12" r="2" fill="#C09300" />
    </svg>
  ),
  MA: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#C1272D" />
      <polygon points="18,7 19.6,11.5 24,11.5 20.5,14.2 21.8,18.5 18,15.8 14.2,18.5 15.5,14.2 12,11.5 16.4,11.5" fill="none" stroke="#006233" strokeWidth="1.2" />
    </svg>
  ),
  ZA: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="12" y="0" fill="#E03C31" />
      <rect width="36" height="12" y="12" fill="#001489" />
      <path d="M0 0 L15 12 L0 24" fill="#111111" stroke="#FFB81C" strokeWidth="2.5" />
      <path d="M0 2 L14 12 L36 12" fill="none" stroke="#007749" strokeWidth="4.5" />
      <path d="M0 22 L14 12" fill="none" stroke="#007749" strokeWidth="4.5" />
    </svg>
  ),
  NG: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#008751" />
      <rect width="12" height="24" x="12" fill="#FFFFFF" />
      <rect width="12" height="24" x="24" fill="#008751" />
    </svg>
  ),
  KE: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="7" y="0" fill="#111111" />
      <rect width="36" height="1.5" y="7" fill="#FFFFFF" />
      <rect width="36" height="7" y="8.5" fill="#BB0000" />
      <rect width="36" height="1.5" y="15.5" fill="#FFFFFF" />
      <rect width="36" height="7" y="17" fill="#006600" />
      <ellipse cx="18" cy="12" rx="2.5" ry="5" fill="#BB0000" stroke="#FFFFFF" strokeWidth="0.8" />
    </svg>
  ),
  AU: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#00008B" />
      <rect width="16" height="11" fill="#012169" />
      <rect x="6.5" width="3" height="11" fill="#FFFFFF" />
      <rect y="4" width="16" height="3" fill="#FFFFFF" />
      <rect x="7.2" width="1.6" height="11" fill="#C8102E" />
      <rect y="4.7" width="16" height="1.6" fill="#C8102E" />
      <circle cx="8" cy="17.5" r="2" fill="#FFFFFF" />
      <circle cx="27" cy="6" r="1.1" fill="#FFFFFF" />
      <circle cx="23" cy="10.5" r="1.1" fill="#FFFFFF" />
      <circle cx="30.5" cy="10" r="1.1" fill="#FFFFFF" />
      <circle cx="27" cy="17.5" r="1.2" fill="#FFFFFF" />
    </svg>
  ),
  NZ: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#00247D" />
      <rect width="16" height="11" fill="#012169" />
      <rect x="6.5" width="3" height="11" fill="#FFFFFF" />
      <rect y="4" width="16" height="3" fill="#FFFFFF" />
      <rect x="7.2" width="1.6" height="11" fill="#CC142B" />
      <rect y="4.7" width="16" height="1.6" fill="#CC142B" />
      <circle cx="27" cy="6" r="1.1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.5" />
      <circle cx="23.5" cy="11" r="1.1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.5" />
      <circle cx="30" cy="10.5" r="1.1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.5" />
      <circle cx="27" cy="17.5" r="1.2" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.5" />
    </svg>
  ),
  MN: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#DA2032" />
      <rect width="12" height="24" x="12" fill="#0066B3" />
      <rect width="12" height="24" x="24" fill="#DA2032" />
      <rect x="4" y="6" width="4" height="12" rx="1" fill="#FFD900" />
    </svg>
  ),
  NP: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#F1F5F9" />
      <polygon points="6,2 26,12 14,12 28,22 6,22" fill="#DC143C" stroke="#003893" strokeWidth="1.5" />
      <circle cx="12" cy="17" r="2" fill="#FFFFFF" />
    </svg>
  ),
  AF: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="12" height="24" x="0" fill="#111111" />
      <rect width="12" height="24" x="12" fill="#BF0000" />
      <rect width="12" height="24" x="24" fill="#007A36" />
      <circle cx="18" cy="12" r="2.8" fill="none" stroke="#FFFFFF" strokeWidth="0.9" />
    </svg>
  ),
  CU: (
    <svg viewBox="0 0 36 24" className="w-full h-full">
      <rect width="36" height="24" fill="#002A8F" />
      <rect y="4.8" width="36" height="4.8" fill="#FFFFFF" />
      <rect y="14.4" width="36" height="4.8" fill="#FFFFFF" />
      <polygon points="0,0 18,12 0,24" fill="#CF142B" />
      <circle cx="6.5" cy="12" r="2.1" fill="#FFFFFF" />
    </svg>
  ),
};

export const FLAG_SUPPORTED_ISO2 = Object.keys(FLAG_SVGS);

const sizeClasses: Record<NonNullable<CountryFlagProps['size']>, string> = {
  sm: 'w-7 h-5 rounded-sm',
  md: 'w-11 h-7 rounded',
  lg: 'w-16 h-11 rounded-md',
  xl: 'w-28 h-20 rounded-lg',
};

function isoToEmoji(iso2: string): string {
  if (!iso2 || iso2.length !== 2) return '';
  const codePoints = iso2
    .toUpperCase()
    .split('')
    .map((c) => 127397 + c.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export const CountryFlag: React.FC<CountryFlagProps> = ({
  iso2,
  name = '',
  size = 'md',
  className = '',
}) => {
  const code = iso2.toUpperCase();
  const customSvg = FLAG_SVGS[code];

  if (customSvg) {
    return (
      <div
        className={`overflow-hidden border border-slate-200/90 shrink-0 shadow-xs bg-white ${sizeClasses[size]} ${className}`}
        aria-label={`${name || code} bayrog'i`}
      >
        {customSvg}
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden border border-slate-200 shrink-0 bg-slate-100 flex items-center justify-center font-mono-tabular font-semibold text-slate-700 ${sizeClasses[size]} ${className}`}
      aria-label={`${name || code} bayrog'i`}
    >
      <span className={size === 'xl' ? 'text-2xl' : size === 'lg' ? 'text-lg' : 'text-xs'}>
        {isoToEmoji(code) || code}
      </span>
    </div>
  );
};
