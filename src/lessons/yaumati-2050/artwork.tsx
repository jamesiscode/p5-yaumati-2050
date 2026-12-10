import React from 'react';

export const FuturisticSkylineSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-40' }) => (
  <svg
    className={`${className} rounded-xl border border-slate-700/80 bg-[#0A1324]`}
    viewBox="0 0 900 165"
    preserveAspectRatio="xMidYMid slice"
    role="img"
    aria-label="Yaumati 2050 heritage and eco skyline illustration"
  >
    <defs>
      <linearGradient id="ymSky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0C1B33" />
        <stop offset="55%" stopColor="#12284A" />
        <stop offset="100%" stopColor="#0D2A2E" />
      </linearGradient>
      <linearGradient id="ymTower" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
      </linearGradient>
    </defs>
    <rect width="900" height="165" fill="url(#ymSky)" />
    {/* Subtle Architectural Grid */}
    <line x1="0" y1="138" x2="900" y2="138" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.5" />
    <line x1="0" y1="150" x2="900" y2="150" stroke="#34D399" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="8 6" />

    {/* Left: Preserved Tin Hau Temple & 1913 Heritage */}
    <rect x="44" y="84" width="106" height="54" rx="2" fill="#7F1D1D" stroke="#FBBF24" strokeWidth="1.5" />
    <path d="M32,84 Q97,46 162,84 Z" fill="#059669" stroke="#34D399" strokeWidth="1.5" />
    <rect x="85" y="106" width="24" height="32" fill="#FBBF24" opacity="0.85" />
    <text x="52" y="75" fontSize="10" fontWeight="700" fill="#FDE68A" fontFamily="IBM Plex Mono, monospace">
      HERITAGE 1876–1913
    </text>

    {/* Center: Eco-Towers, Vertical Forest & Skybridge */}
    <rect x="218" y="42" width="58" height="96" rx="3" fill="url(#ymTower)" stroke="#38BDF8" strokeWidth="1.5" />
    <ellipse cx="247" cy="38" rx="36" ry="9" fill="#10B981" />
    <rect x="320" y="24" width="68" height="114" rx="3" fill="url(#ymTower)" stroke="#818CF8" strokeWidth="1.5" />
    <ellipse cx="354" cy="20" rx="42" ry="10" fill="#34D399" />
    <path d="M276,72 Q298,58 320,72" fill="none" stroke="#FBBF24" strokeWidth="3" />
    <rect x="232" y="64" width="10" height="52" fill="#E0F2FE" opacity="0.35" />
    <rect x="252" y="64" width="10" height="52" fill="#E0F2FE" opacity="0.35" />
    <rect x="336" y="46" width="12" height="68" fill="#E0F2FE" opacity="0.35" />
    <rect x="360" y="46" width="12" height="68" fill="#E0F2FE" opacity="0.35" />

    {/* Right: Community Hub & Solar Sun */}
    <rect x="445" y="54" width="84" height="84" rx="3" fill="url(#ymTower)" stroke="#34D399" strokeWidth="1.5" />
    <path d="M445,138 L475,112 L529,112 L529,138 Z" fill="#0284C7" opacity="0.55" />
    <circle cx="598" cy="54" r="24" fill="none" stroke="#FBBF24" strokeWidth="2" opacity="0.8" />
    <circle cx="598" cy="54" r="11" fill="#FBBF24" />

    {/* Title Callout */}
    <text x="650" y="60" fontSize="21" fontWeight="800" fill="#F8FAFC" fontFamily="Outfit, sans-serif">
      YAUMATI 2050
    </text>
    <text x="650" y="84" fontSize="12" fontWeight="600" fill="#7DD3FC" fontFamily="Plus Jakarta Sans, sans-serif">
      Green · Caring · Inclusive Heritage
    </text>
    <text x="650" y="106" fontSize="11" fontWeight="500" fill="#94A3B8" fontFamily="Plus Jakarta Sans, sans-serif">
      Primary 5 NET Future Citizens Unit
    </text>
  </svg>
);

export const OldLandmarksSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <svg
    className={`${className} rounded-lg border border-slate-700/80 bg-[#0B1426]`}
    viewBox="0 0 360 140"
    role="img"
    aria-label="1950s Typhoon Shelter and 1876 Tin Hau Temple"
  >
    <rect width="360" height="140" fill="#0F1D36" />
    {/* Water & Wooden Junk */}
    <rect x="0" y="96" width="174" height="44" fill="#0369A1" opacity="0.7" />
    <path d="M22,96 L142,96 L124,116 L40,116 Z" fill="#B45309" />
    <polygon points="62,92 62,34 106,82" fill="#FBBF24" />
    <polygon points="110,92 110,48 142,84" fill="#F59E0B" />
    <text x="14" y="22" fontSize="11" fontWeight="700" fill="#7DD3FC" fontFamily="Plus Jakarta Sans, sans-serif">
      1950s Typhoon Shelter
    </text>
    {/* Divider */}
    <line x1="178" y1="12" x2="178" y2="128" stroke="#334155" strokeWidth="1" />
    {/* Tin Hau Temple */}
    <rect x="198" y="62" width="140" height="78" fill="#991B1B" />
    <path d="M186,62 Q268,26 350,62 Z" fill="#059669" />
    <rect x="252" y="94" width="32" height="46" fill="#FBBF24" />
    <text x="196" y="22" fontSize="11" fontWeight="700" fill="#6EE7B7" fontFamily="Plus Jakarta Sans, sans-serif">
      Tin Hau Temple (1876)
    </text>
  </svg>
);

export const ThenVsNowSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <svg
    className={`${className} rounded-lg border border-slate-700/80 bg-[#0B1426]`}
    viewBox="0 0 360 140"
    role="img"
    aria-label="Yaumati 1960 low shophouses versus 2026 modern city and MTR"
  >
    <rect x="0" y="0" width="178" height="140" fill="#1E293B" />
    <rect x="18" y="58" width="60" height="82" fill="#D97706" />
    <rect x="92" y="68" width="66" height="72" fill="#B45309" />
    <text x="16" y="24" fontSize="11" fontWeight="700" fill="#FDE68A" fontFamily="Plus Jakarta Sans, sans-serif">
      1960: Low Shophouses
    </text>
    <rect x="182" y="0" width="178" height="140" fill="#0F172A" />
    <rect x="198" y="28" width="44" height="112" fill="#0284C7" />
    <rect x="252" y="18" width="48" height="122" fill="#0D9488" />
    <circle cx="328" cy="100" r="16" fill="#DC2626" />
    <text x="316" y="104" fontSize="10" fontWeight="800" fill="#FFFFFF" fontFamily="IBM Plex Mono, monospace">
      MTR
    </text>
    <text x="196" y="18" fontSize="11" fontWeight="700" fill="#7DD3FC" fontFamily="Plus Jakarta Sans, sans-serif">
      2026: Modern City
    </text>
  </svg>
);

export const CommunityVoicesSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <svg
    className={`${className} rounded-lg border border-slate-700/80 bg-[#0B1426]`}
    viewBox="0 0 360 140"
    role="img"
    aria-label="Three Yaumati neighbours: Grandma Chan, Uncle Lee, and Mei-Ling"
  >
    <rect width="360" height="140" fill="#0F172A" />
    <circle cx="64" cy="48" r="20" fill="#F59E0B" />
    <text x="58" y="54" fontSize="14" fontWeight="800" fill="#0F172A">G</text>
    <text x="18" y="92" fontSize="11" fontWeight="700" fill="#FDE68A">Grandma Chan (82)</text>
    <text x="18" y="110" fontSize="9.5" fill="#CBD5E1">Clear wide pavements</text>

    <circle cx="180" cy="48" r="20" fill="#10B981" />
    <text x="174" y="54" fontSize="14" fontWeight="800" fill="#0F172A">U</text>
    <text x="140" y="92" fontSize="11" fontWeight="700" fill="#A7F3D0">Uncle Lee (60)</text>
    <text x="136" y="110" fontSize="9.5" fill="#CBD5E1">Shaded rest benches</text>

    <circle cx="296" cy="48" r="20" fill="#38BDF8" />
    <text x="290" y="54" fontSize="14" fontWeight="800" fill="#0F172A">M</text>
    <text x="256" y="92" fontSize="11" fontWeight="700" fill="#BAE6FD">Mei-Ling (P5)</text>
    <text x="252" y="110" fontSize="9.5" fill="#CBD5E1">Safe school crossing</text>
  </svg>
);

export const Tech2050Svg: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <svg
    className={`${className} rounded-lg border border-slate-700/80 bg-[#0B1426]`}
    viewBox="0 0 360 140"
    role="img"
    aria-label="Yaumati 2050 rooftop garden, solar lights, and accessible street lift"
  >
    <rect width="360" height="140" fill="#081326" />
    <rect x="24" y="58" width="84" height="82" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
    <ellipse cx="66" cy="50" rx="48" ry="14" fill="#10B981" />
    <text x="20" y="24" fontSize="11" fontWeight="700" fill="#6EE7B7">Rooftop Garden</text>

    <rect x="177" y="46" width="6" height="94" fill="#64748B" />
    <circle cx="180" cy="38" r="14" fill="#FBBF24" />
    <text x="146" y="20" fontSize="11" fontWeight="700" fill="#FDE68A">Solar Lights</text>

    <path d="M242,130 L334,74 L334,130 Z" fill="#0EA5E9" />
    <text x="242" y="24" fontSize="11" fontWeight="700" fill="#7DD3FC">Elderly Lift / Ramp</text>
  </svg>
);

export const ShowcaseStarSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <svg
    className={`${className} rounded-lg border border-slate-700/80 bg-[#0B1426]`}
    viewBox="0 0 360 140"
    role="img"
    aria-label="2050 Future Citizen Showcase Star Award"
  >
    <rect width="360" height="140" fill="#0F172A" />
    <polygon
      points="180,16 194,50 232,50 202,72 212,108 180,86 148,108 158,72 128,50 166,50"
      fill="#FBBF24"
    />
    <text x="98" y="128" fontSize="12" fontWeight="700" fill="#7DD3FC" fontFamily="Outfit, sans-serif">
      2050 Future Citizen Showcase
    </text>
  </svg>
);

export const OfflineCardArt: React.FC<{
  artId: 'landmarks' | 'thenNow' | 'voices' | 'tech2050' | 'showcase';
  className?: string;
}> = ({ artId, className }) => {
  switch (artId) {
    case 'landmarks':
      return <OldLandmarksSvg className={className} />;
    case 'thenNow':
      return <ThenVsNowSvg className={className} />;
    case 'voices':
      return <CommunityVoicesSvg className={className} />;
    case 'tech2050':
      return <Tech2050Svg className={className} />;
    case 'showcase':
      return <ShowcaseStarSvg className={className} />;
  }
};
