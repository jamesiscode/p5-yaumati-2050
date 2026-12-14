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

export type FruitKey =
  | 'apple'
  | 'banana'
  | 'blueberries'
  | 'grapes'
  | 'mango'
  | 'pomelo'
  | 'papaya'
  | 'lychee'
  | 'durian'
  | 'longan'
  | 'starfruit'
  | 'dragonfruit';

export const FruitSvgIcon: React.FC<{ fruit: FruitKey; className?: string }> = ({
  fruit,
  className = 'w-14 h-14',
}) => {
  switch (fruit) {
    case 'apple':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 15 C32 9 36 6 40 6" stroke="#78350F" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M33 13 C38 8 46 9 47 15 C42 18 36 17 33 13 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
          <path d="M32 18 C22 14 12 22 13 35 C14 48 23 56 30 55 C31.5 54.8 32.5 54.8 34 55 C41 56 50 48 51 35 C52 22 42 14 32 18 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2.5" />
          <path d="M21 24 C19 28 19 33 21 37" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'banana':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 44 C26 52 46 46 52 20 C53 16 50 13 47 14 C44 28 32 38 14 37 C11 37 11 41 16 44 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M22 49 C33 54 50 47 55 24 C56 20 53 18 51 19" fill="none" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
          <rect x="47" y="10" width="5" height="6" rx="1.5" transform="rotate(15 47 10)" fill="#78350F" />
        </svg>
      );
    case 'blueberries':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 16 C39 9 49 10 51 17 C44 20 37 19 32 16 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.6" />
          <circle cx="24" cy="34" r="13" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.4" />
          <circle cx="42" cy="36" r="12" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.4" />
          <circle cx="32" cy="45" r="11" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2.4" />
          <polygon points="21,21 24,25 27,21 25,27 23,27" fill="#1E3A8A" />
          <polygon points="39,24 42,27 45,24 43,29 41,29" fill="#1E3A8A" />
          <circle cx="19" cy="32" r="2.2" fill="#93C5FD" opacity="0.8" />
          <circle cx="38" cy="33" r="2" fill="#93C5FD" opacity="0.8" />
        </svg>
      );
    case 'grapes':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 8 L32 18" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          <path d="M33 13 C39 9 46 10 47 16 C41 18 36 17 33 13 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="7.5" fill="#9333EA" stroke="#581C87" strokeWidth="2" />
          <circle cx="39" cy="24" r="7.5" fill="#A855F7" stroke="#581C87" strokeWidth="2" />
          <circle cx="19" cy="35" r="7.5" fill="#7E22CE" stroke="#581C87" strokeWidth="2" />
          <circle cx="32" cy="34" r="7.5" fill="#A855F7" stroke="#581C87" strokeWidth="2" />
          <circle cx="44" cy="35" r="7.5" fill="#9333EA" stroke="#581C87" strokeWidth="2" />
          <circle cx="26" cy="45" r="7" fill="#9333EA" stroke="#581C87" strokeWidth="2" />
          <circle cx="38" cy="45" r="7" fill="#7E22CE" stroke="#581C87" strokeWidth="2" />
          <circle cx="32" cy="53" r="6.5" fill="#A855F7" stroke="#581C87" strokeWidth="2" />
        </svg>
      );
    case 'mango':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M26 14 C44 10 52 24 46 40 C40 53 22 54 16 44 C11 35 16 17 26 14 Z" fill="#FBBF24" stroke="#D97706" strokeWidth="2.5" />
          <path d="M24 14 C27 7 35 6 38 11 C33 15 28 15 24 14 Z" fill="#10B981" />
        </svg>
      );
    case 'pomelo':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 10 C42 12 52 24 52 36 C52 49 43 55 32 55 C21 55 12 49 12 36 C12 24 22 12 32 10 Z" fill="#A3E635" stroke="#4D7C0F" strokeWidth="2.5" />
          <path d="M32 10 C34 5 41 5 43 9 C38 12 34 12 32 10 Z" fill="#059669" />
          <circle cx="25" cy="34" r="1.5" fill="#4D7C0F" />
          <circle cx="38" cy="40" r="1.5" fill="#4D7C0F" />
          <circle cx="31" cy="26" r="1.5" fill="#4D7C0F" />
        </svg>
      );
    case 'papaya':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="34" rx="16" ry="22" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
          <ellipse cx="32" cy="35" rx="9" ry="14" fill="#FDBA74" />
          <circle cx="30" cy="31" r="1.8" fill="#1E293B" />
          <circle cx="34" cy="34" r="1.8" fill="#1E293B" />
          <circle cx="30" cy="38" r="1.8" fill="#1E293B" />
          <circle cx="34" cy="41" r="1.8" fill="#1E293B" />
          <path d="M32 12 L32 6" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'lychee':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 18 L24 8 M32 18 L40 9" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="37" r="14" fill="#F43F5E" stroke="#9F1239" strokeWidth="2.2" />
          <circle cx="41" cy="39" r="13" fill="#E11D48" stroke="#9F1239" strokeWidth="2.2" />
          <circle cx="21" cy="33" r="1.4" fill="#FFE4E6" />
          <circle cx="27" cy="40" r="1.4" fill="#FFE4E6" />
          <circle cx="40" cy="35" r="1.4" fill="#FFE4E6" />
        </svg>
      );
    case 'durian':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="32,8 37,15 45,12 45,20 53,23 48,30 54,37 47,42 49,50 40,49 32,56 24,49 15,50 17,42 10,37 16,30 11,23 19,20 19,12 27,15" fill="#84CC16" stroke="#3F6212" strokeWidth="2" />
          <ellipse cx="32" cy="34" rx="11" ry="13" fill="#FDE047" />
        </svg>
      );
    case 'longan':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 8 L22 24 M32 8 L42 24 M32 8 L32 32" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="22" cy="32" r="9.5" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="42" cy="32" r="9.5" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <circle cx="32" cy="46" r="10" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
        </svg>
      );
    case 'starfruit':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon
            points="32,8 38,24 55,24 41,34 46,51 32,41 18,51 23,34 9,24 26,24"
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="31" r="2" fill="#854D0E" />
        </svg>
      );
    case 'dragonfruit':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="35" rx="17" ry="20" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
          <path d="M22 18 L14 10 L26 14 M42 18 L50 10 L38 14 M16 34 L8 31 L16 39 M48 34 L56 31 L48 39" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
          <ellipse cx="32" cy="36" rx="10" ry="12" fill="#F8FAFC" />
          <circle cx="29" cy="33" r="1.4" fill="#0F172A" />
          <circle cx="35" cy="35" r="1.4" fill="#0F172A" />
          <circle cx="31" cy="40" r="1.4" fill="#0F172A" />
        </svg>
      );
  }
};

export type ExercisePoseKey =
  | 'arms_up'
  | 'running'
  | 'crouch'
  | 'side_twist'
  | 'touch_toes'
  | 'look_lr';

export const ExercisePoseSvg: React.FC<{ pose: ExercisePoseKey; className?: string }> = ({
  pose,
  className = 'w-16 h-16',
}) => {
  switch (pose) {
    case 'arms_up':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
          {/* Up arrows */}
          <path d="M15 24 L15 10 M11 14 L15 9 L19 14" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M57 24 L57 10 M53 14 L57 9 L61 14" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Head */}
          <circle cx="36" cy="23" r="8.5" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M28 21 C29 14 43 14 44 21 Z" fill="#1E293B" />
          {/* Arms stretched straight up */}
          <path d="M29 33 L21 14 M43 33 L51 14" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />
          <path d="M29 33 L21 14 M43 33 L51 14" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
          {/* Shirt & shorts */}
          <rect x="27" y="31" width="18" height="17" rx="4" fill="#0D9488" stroke="#1E293B" strokeWidth="2" />
          <rect x="28" y="47" width="16" height="8" rx="2" fill="#1E3A8A" stroke="#1E293B" strokeWidth="1.8" />
          {/* Legs */}
          <line x1="32" y1="55" x2="31" y2="66" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="55" x2="41" y2="66" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'running':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
          {/* Motion lines */}
          <line x1="8" y1="26" x2="18" y2="26" stroke="#CA8A04" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="6" y1="34" x2="15" y2="34" stroke="#CA8A04" strokeWidth="2.2" strokeLinecap="round" />
          {/* Head */}
          <circle cx="40" cy="18" r="8" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M32 16 C34 10 47 10 48 16 Z" fill="#1E293B" />
          {/* Bent running arms */}
          <path d="M35 30 L24 34 L21 26" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M41 30 L52 33 L56 26" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Torso leaned forward */}
          <path d="M34 26 L44 26 L40 44 L30 44 Z" fill="#0D9488" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          {/* Striding legs */}
          <path d="M33 44 L23 55 L17 53" stroke="#1E3A8A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M39 44 L48 53 L54 63" stroke="#1E3A8A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case 'crouch':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
          {/* Down arrows */}
          <path d="M36 8 L36 20 M31 15 L36 21 L41 15" stroke="#DB2777" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Low crouched figure */}
          <circle cx="36" cy="32" r="8" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M28 30 C29 24 43 24 44 30 Z" fill="#1E293B" />
          <rect x="27" y="40" width="18" height="13" rx="5" fill="#EC4899" stroke="#1E293B" strokeWidth="2" />
          {/* Arms tucked/out for balance */}
          <path d="M27 43 L19 49 M45 43 L53 49" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
          {/* Bent knees */}
          <path d="M30 53 L24 58 L28 65" stroke="#1E3A8A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M42 53 L48 58 L44 65" stroke="#1E3A8A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case 'side_twist':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
          {/* Curved twist arrows */}
          <path d="M16 42 C10 38 12 31 20 31" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <polygon points="20,28 24,31 19,34" fill="#0284C7" />
          <path d="M56 42 C62 38 60 31 52 31" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <polygon points="52,28 48,31 53,34" fill="#0284C7" />
          {/* Head */}
          <circle cx="36" cy="19" r="8.5" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M28 17 C29 11 43 11 44 17 Z" fill="#1E293B" />
          {/* Hands on hips / elbows out */}
          <path d="M27 30 L19 36 L27 43 M45 30 L53 36 L45 43" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Shirt & shorts */}
          <rect x="27" y="28" width="18" height="17" rx="4" fill="#2563EB" stroke="#1E293B" strokeWidth="2" />
          <rect x="28" y="45" width="16" height="8" rx="2" fill="#1E293B" />
          <line x1="31" y1="53" x2="29" y2="65" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="41" y1="53" x2="43" y2="65" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'touch_toes':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
          {/* Bend-down figure */}
          {/* Standing legs */}
          <line x1="25" y1="39" x2="25" y2="64" stroke="#1E3A8A" strokeWidth="5" strokeLinecap="round" />
          <line x1="32" y1="39" x2="32" y2="64" stroke="#1E3A8A" strokeWidth="5" strokeLinecap="round" />
          {/* Bent torso */}
          <path d="M24 38 C32 25 46 28 50 40 L43 44 C39 36 32 37 29 42 Z" fill="#F97316" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          {/* Head tucked forward */}
          <circle cx="49" cy="46" r="7.5" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          {/* Arms reaching down to toes */}
          <path d="M44 43 L37 62" stroke="#FDE68A" strokeWidth="4.5" strokeLinecap="round" />
          {/* Ground / toes cue */}
          <ellipse cx="30" cy="64" rx="10" ry="3" fill="#EA580C" opacity="0.35" />
        </svg>
      );
    case 'look_lr':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
          {/* Left & Right eye arrows */}
          <path d="M22 20 L10 20 M14 16 L9 20 L14 24" stroke="#9333EA" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M50 20 L62 20 M58 16 L63 20 L58 24" stroke="#9333EA" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Head */}
          <circle cx="36" cy="22" r="9" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M27 20 C28 12 44 12 45 20 Z" fill="#1E293B" />
          <circle cx="32" cy="22" r="1.4" fill="#1E293B" />
          <circle cx="40" cy="22" r="1.4" fill="#1E293B" />
          <path d="M33 26 Q36 28.5 39 26" stroke="#1E293B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {/* Torso */}
          <rect x="27" y="32" width="18" height="17" rx="4" fill="#9333EA" stroke="#1E293B" strokeWidth="2" />
          <path d="M27 35 L21 46 M45 35 L51 46" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
          <rect x="28" y="48" width="16" height="8" rx="2" fill="#1E3A8A" stroke="#1E293B" strokeWidth="1.6" />
          <line x1="32" y1="56" x2="32" y2="66" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="56" x2="40" y2="66" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
};

/* ============================================================================
   A3 WORKSHEET QUADRANT HEADER ICONS (Matching Official YCPS School PDFs)
   ============================================================================ */

export const SparkleStarSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="sparkGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#F97316" />
      </linearGradient>
    </defs>
    <path
      d="M24 3 L28.5 19.5 L45 24 L28.5 28.5 L24 45 L19.5 28.5 L3 24 L19.5 19.5 Z"
      fill="none"
      stroke="url(#sparkGrad)"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M24 11 L26.5 21.5 L37 24 L26.5 26.5 L24 37 L21.5 26.5 L11 24 L21.5 21.5 Z"
      fill="#FEF9C3"
      opacity="0.7"
    />
  </svg>
);

export const SearchGlassSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <circle cx="20" cy="20" r="12.5" fill="none" stroke="#0F172A" strokeWidth="4.2" />
    <line x1="29.5" y1="29.5" x2="42" y2="42" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

export const BrainWeightlifterSvg: React.FC<{ className?: string }> = ({
  className = 'w-14 h-10',
}) => (
  <svg viewBox="0 0 80 54" className={className} aria-hidden="true">
    {/* Dumbbell barbell bar */}
    <line x1="11" y1="16" x2="69" y2="16" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
    {/* Left & right blue dumbbell weights */}
    <rect x="6" y="8" width="5.5" height="16" rx="2" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.2" />
    <rect x="12" y="10.5" width="4" height="11" rx="1.5" fill="#60A5FA" stroke="#1E40AF" strokeWidth="1" />
    <rect x="68.5" y="8" width="5.5" height="16" rx="2" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.2" />
    <rect x="64" y="10.5" width="4" height="11" rx="1.5" fill="#60A5FA" stroke="#1E40AF" strokeWidth="1" />
    {/* Arms holding bar */}
    <path d="M26 32 L18 26 L18 17" fill="none" stroke="#FB7185" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M54 32 L62 26 L62 17" fill="none" stroke="#FB7185" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Pink brain body */}
    <path
      d="M25 27 C23 20 30 15 39 17 C41 15 51 16 54 22 C58 24 58 33 53 36 C52 40 46 41 40 39 C35 41 27 40 26 35 C22 33 22 29 25 27 Z"
      fill="#F9A8D4"
      stroke="#F472B6"
      strokeWidth="2"
    />
    {/* Brain folds */}
    <path d="M39 18 L39 38" stroke="#F472B6" strokeWidth="1.4" opacity="0.6" />
    <path d="M29 22 Q34 24 35 20" stroke="#F472B6" strokeWidth="1.4" fill="none" />
    <path d="M44 21 Q49 24 51 21" stroke="#F472B6" strokeWidth="1.4" fill="none" />
    {/* Cute eyes & smile */}
    <circle cx="34" cy="28" r="1.6" fill="#1E293B" />
    <circle cx="45" cy="28" r="1.6" fill="#1E293B" />
    <path d="M36 32 Q39.5 35 43 32" stroke="#1E293B" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    {/* Legs */}
    <path d="M34 40 L33 48 L30 48" fill="none" stroke="#FB7185" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M45 40 L46 48 L49 48" fill="none" stroke="#FB7185" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const WordBankCheckSvg: React.FC<{ className?: string }> = ({ className = 'w-10 h-9' }) => (
  <svg viewBox="0 0 52 46" className={className} aria-hidden="true">
    <rect x="4" y="4" width="28" height="36" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
    <line x1="10" y1="13" x2="26" y2="13" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="10" y1="21" x2="26" y2="21" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="10" y1="29" x2="20" y2="29" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="34" cy="30" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
    <path d="M28.5 30 L32.5 34 L40 25.5" fill="none" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

