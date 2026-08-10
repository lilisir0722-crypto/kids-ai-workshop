type Props = {
  art?: string;
  size?: "sm" | "lg";
};

/** Decorative cover illustration (MVP: SVG scenes, no external image API). */
export function CoverArt({ art = "island", size = "lg" }: Props) {
  const dim = size === "lg" ? "h-36 w-36 sm:h-44 sm:w-44" : "h-20 w-20";

  return (
    <div
      className={`${dim} shrink-0 overflow-hidden rounded-2xl bg-paper/15 ring-2 ring-paper/30`}
      aria-hidden
    >
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7ec8d3" />
            <stop offset="100%" stopColor="#1f6f7a" />
          </linearGradient>
          <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8d5b5" />
            <stop offset="100%" stopColor="#c4a484" />
          </linearGradient>
        </defs>
        <rect width="160" height="160" fill="url(#sky)" />
        <circle cx="128" cy="36" r="18" fill="#f0c14a" opacity="0.9" />
        <ellipse cx="80" cy="138" rx="90" ry="36" fill="url(#sand)" />
        <ellipse cx="80" cy="128" rx="70" ry="18" fill="#1f6f7a" opacity="0.45" />

        {art === "fox" ? <Fox /> : null}
        {art === "dragon" ? <Dragon /> : null}
        {art === "cat" ? <Cat /> : null}
        {art === "bear" ? <Bear /> : null}
        {art === "robot" ? <Robot /> : null}
        {art === "card" ? <Card /> : null}
        {art === "island" || !["fox", "dragon", "cat", "bear", "robot", "card"].includes(art) ? (
          <Island />
        ) : null}
      </svg>
    </div>
  );
}

function Fox() {
  return (
    <g transform="translate(48 58)">
      <ellipse cx="32" cy="48" rx="28" ry="22" fill="#e07a3a" />
      <circle cx="18" cy="28" r="16" fill="#e07a3a" />
      <circle cx="46" cy="28" r="16" fill="#e07a3a" />
      <polygon points="8,18 14,2 22,20" fill="#e07a3a" />
      <polygon points="42,20 50,2 56,18" fill="#e07a3a" />
      <circle cx="24" cy="30" r="2.5" fill="#1a2e28" />
      <circle cx="40" cy="30" r="2.5" fill="#1a2e28" />
      <ellipse cx="32" cy="40" rx="6" ry="4" fill="#f7f0e4" />
      <path d="M52 50 Q70 40 68 62 Q58 58 52 50" fill="#e07a3a" />
    </g>
  );
}

function Dragon() {
  return (
    <g transform="translate(40 50)">
      <ellipse cx="40" cy="50" rx="36" ry="24" fill="#3a9b6a" />
      <circle cx="62" cy="32" r="18" fill="#3a9b6a" />
      <polygon points="48,20 54,4 60,22" fill="#2f7d54" />
      <polygon points="60,18 68,2 72,20" fill="#2f7d54" />
      <circle cx="68" cy="30" r="2.5" fill="#1a2e28" />
      <path d="M10 48 Q0 30 18 28" stroke="#2f7d54" strokeWidth="6" fill="none" />
    </g>
  );
}

function Cat() {
  return (
    <g transform="translate(50 55)">
      <ellipse cx="30" cy="50" rx="26" ry="20" fill="#d4a574" />
      <circle cx="30" cy="28" r="18" fill="#d4a574" />
      <polygon points="14,18 18,4 26,18" fill="#d4a574" />
      <polygon points="34,18 42,4 46,18" fill="#d4a574" />
      <circle cx="23" cy="28" r="2" fill="#1a2e28" />
      <circle cx="37" cy="28" r="2" fill="#1a2e28" />
    </g>
  );
}

function Bear() {
  return (
    <g transform="translate(48 52)">
      <circle cx="16" cy="22" r="12" fill="#8b5a2b" />
      <circle cx="48" cy="22" r="12" fill="#8b5a2b" />
      <ellipse cx="32" cy="48" rx="30" ry="26" fill="#8b5a2b" />
      <circle cx="32" cy="36" r="20" fill="#8b5a2b" />
      <ellipse cx="32" cy="44" rx="10" ry="8" fill="#e8d5b5" />
      <circle cx="24" cy="34" r="2.5" fill="#1a2e28" />
      <circle cx="40" cy="34" r="2.5" fill="#1a2e28" />
    </g>
  );
}

function Robot() {
  return (
    <g transform="translate(52 48)">
      <rect x="12" y="20" width="40" height="36" rx="6" fill="#b8e0e8" />
      <rect x="20" y="8" width="24" height="16" rx="4" fill="#7ec8d3" />
      <circle cx="28" cy="16" r="3" fill="#1f6f7a" />
      <circle cx="40" cy="16" r="3" fill="#1f6f7a" />
      <rect x="22" y="32" width="20" height="8" rx="2" fill="#1f6f7a" />
    </g>
  );
}

function Card() {
  return (
    <g transform="translate(48 45)">
      <IslandMini />
      <rect x="28" y="20" width="36" height="48" rx="4" fill="#f7f0e4" stroke="#f0c14a" strokeWidth="3" />
      <circle cx="46" cy="40" r="8" fill="#f0c14a" opacity="0.85" />
      <text x="46" y="44" textAnchor="middle" fontSize="12" fill="#1f6f7a">
        ★
      </text>
    </g>
  );
}

function Island() {
  return (
    <g transform="translate(40 55)">
      <rect x="36" y="20" width="8" height="40" rx="2" fill="#8b5a2b" />
      <ellipse cx="40" cy="18" rx="28" ry="14" fill="#3a9b6a" />
      <ellipse cx="22" cy="28" rx="14" ry="8" fill="#4fb87a" />
      <ellipse cx="58" cy="28" rx="14" ry="8" fill="#4fb87a" />
      <path d="M70 55 L78 20 L86 55 Z" fill="#c4a484" />
      <circle cx="78" cy="16" r="10" fill="#3a9b6a" />
    </g>
  );
}

function IslandMini() {
  return (
    <g opacity="0.35">
      <ellipse cx="20" cy="70" rx="40" ry="12" fill="#3a9b6a" />
    </g>
  );
}
