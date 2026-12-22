interface EmblemIconProps {
  size?: number;
  animate?: boolean;
  className?: string;
}

export function EmblemIcon({
  size = 76,
  animate = true,
  className = '',
}: EmblemIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`game-emblem ${animate ? 'game-emblem--breathing' : ''} ${className}`}
      aria-hidden="true"
    >
      {/* Outer brass instrument ring */}
      <circle cx="50" cy="50" r="44" stroke="#C4A35A" strokeWidth="2.5" />
      <circle
        cx="50"
        cy="50"
        r="38"
        stroke="#C4A35A"
        strokeWidth="1"
        strokeOpacity="0.45"
      />

      {/* Temperature gauge tick markings */}
      <path
        d="M50 8 V14 M50 86 V92 M8 50 H14 M86 50 H92 M20 20 L25 25 M75 75 L80 80 M80 20 L75 25 M25 75 L20 80"
        stroke="#C4A35A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Glowing ceramic core */}
      <circle cx="50" cy="56" r="14" fill="#E76F32" fillOpacity="0.22" />
      <path
        d="M50 38 L59 54 L50 70 L41 54 Z"
        fill="#E76F32"
        stroke="#F5E9D3"
        strokeWidth="1.2"
      />

      {/* Stylized bonsai branch & leaves */}
      <path
        d="M28 66 C34 52, 42 46, 50 42 C58 38, 65 30, 72 28"
        stroke="#6F4E37"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="70" cy="27" rx="8" ry="4.5" fill="#6B8E4E" />
      <ellipse cx="32" cy="48" rx="7" ry="4" fill="#2D6A4F" />
      <ellipse cx="62" cy="40" rx="6" ry="3.5" fill="#6B8E4E" />
    </svg>
  );
}
