interface LevelPreviewArtProps {
  levelId: 'level-1' | 'level-2';
}

export function LevelPreviewArt({ levelId }: LevelPreviewArtProps) {
  if (levelId === 'level-1') {
    return (
      <svg
        viewBox="0 0 420 130"
        className="level-preview__svg"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="l1-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B3D32" />
            <stop offset="55%" stopColor="#3B694F" />
            <stop offset="100%" stopColor="#D97F43" />
          </linearGradient>
          <radialGradient id="l1-sun" cx="72%" cy="48%" r="35%">
            <stop offset="0%" stopColor="#F5E9D3" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#E76F32" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E76F32" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="420" height="130" fill="url(#l1-sky)" />
        <rect width="420" height="130" fill="url(#l1-sun)" />

        {/* Sunrise disc */}
        <circle cx="302" cy="64" r="18" fill="#F5E9D3" fillOpacity="0.85" />

        {/* Distant mountains */}
        <path
          d="M0 95 Q85 52 175 82 T340 62 L420 82 L420 130 L0 130 Z"
          fill="#16352A"
          fillOpacity="0.85"
        />

        {/* Morning mist */}
        <rect x="0" y="78" width="420" height="16" fill="#F5E9D3" fillOpacity="0.14" />

        {/* Stone terraces */}
        <rect x="0" y="96" width="420" height="34" fill="#122B22" />
        <rect x="18" y="92" width="165" height="6" fill="#465951" />
        <rect x="220" y="98" width="180" height="6" fill="#3B4D45" />

        {/* Two ceramic kilns */}
        <path d="M135 96 A16 16 0 0 1 167 96 Z" fill="#2A1F1A" />
        <path d="M147 96 A4 4 0 0 1 155 96 Z" fill="#E76F32" />
        <path d="M250 102 A16 16 0 0 1 282 102 Z" fill="#2A1F1A" />
        <path d="M262 102 A4 4 0 0 1 270 102 Z" fill="#E76F32" />

        {/* Bonsai trees */}
        <rect x="52" y="88" width="28" height="8" fill="#1E4237" />
        <path d="M66 88 Q62 72 70 62" stroke="#4B3323" strokeWidth="4" fill="none" />
        <ellipse cx="70" cy="58" rx="18" ry="8" fill="#2D6A4F" />
        <ellipse cx="58" cy="64" rx="12" ry="6" fill="#6B8E4E" />

        <rect x="330" y="90" width="24" height="7" fill="#1E4237" />
        <path d="M342 90 Q346 76 338 66" stroke="#4B3323" strokeWidth="3.5" fill="none" />
        <ellipse cx="338" cy="62" rx="15" ry="7" fill="#2D6A4F" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 420 130"
      className="level-preview__svg"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="l2-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#091524" />
          <stop offset="55%" stopColor="#0E2926" />
          <stop offset="100%" stopColor="#081A15" />
        </linearGradient>
      </defs>

      <rect width="420" height="130" fill="url(#l2-sky)" />

      {/* Moon */}
      <circle cx="88" cy="34" r="14" fill="#F5E9D3" fillOpacity="0.82" />

      {/* Dense evening vegetation & hills */}
      <path
        d="M0 98 Q95 68 205 90 T420 80 L420 130 L0 130 Z"
        fill="#0B221B"
      />

      {/* Four glowing kilns */}
      {[75, 165, 255, 345].map((kx) => (
        <g key={kx}>
          <path d={`M${kx - 14} 106 A14 14 0 0 1 ${kx + 14} 106 Z`} fill="#201815" />
          <path d={`M${kx - 4} 106 A4 4 0 0 1 ${kx + 4} 106 Z`} fill="#E76F32" />
        </g>
      ))}

      {/* Overgrown twisted branches */}
      <path
        d="M0 24 Q90 48 160 22 T310 38 T420 18"
        stroke="#2E2017"
        strokeWidth="5"
        fill="none"
      />
      <path
        d="M28 125 Q55 78 105 64"
        stroke="#3A281C"
        strokeWidth="4.5"
        fill="none"
      />

      {/* Hanging lanterns */}
      {[120, 210, 305].map((lx) => (
        <g key={lx}>
          <line x1={lx} y1="26" x2={lx} y2="44" stroke="#C4A35A" strokeWidth="1" />
          <rect x={lx - 5} y="44" width="10" height="12" rx="2" fill="#E76F32" fillOpacity="0.85" />
        </g>
      ))}
    </svg>
  );
}
