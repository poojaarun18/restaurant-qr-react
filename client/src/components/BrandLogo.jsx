export function BrandLogo({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 drop-shadow-[0_8px_16px_rgba(180,83,9,0.35)] transition-transform duration-300 group-hover:scale-110 group-hover:[transform:perspective(400px)_rotateY(-18deg)_rotateX(10deg)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="restGoldBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="55%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="restEmerald" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#065F46" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
      </defs>

      {/* Circular Royal Gold & Emerald Restaurant Seal */}
      <circle cx="32" cy="32" r="29" fill="url(#restGoldBg)" />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        fill="url(#restEmerald)"
        stroke="#FEF3C7"
        strokeWidth="1.6"
      />

      {/* Chef Hat (Toque) at Top */}
      <path
        d="M23 23.5C20.5 23.5 19 21.5 19.5 19.2C20 17 22 15.8 24.2 16.2C25.5 13.8 28.5 12.5 32 12.5C35.5 12.5 38.5 13.8 39.8 16.2C42 15.8 44 17 44.5 19.2C45 21.5 43.5 23.5 41 23.5V27.5H23V23.5Z"
        fill="#FDFBF7"
      />
      <rect x="23" y="25.5" width="18" height="2.4" rx="1" fill="#FBBF24" />

      {/* Fork (Left) */}
      <path
        d="M21 32V38.5C21 40 22.2 41 23.5 41V50"
        stroke="#FEF3C7"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path d="M23.5 32V41" stroke="#FEF3C7" strokeWidth="2.3" strokeLinecap="round" />
      <path
        d="M26 32V38.5C26 40 24.8 41 23.5 41"
        stroke="#FEF3C7"
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Center Dinner Plate */}
      <circle cx="32" cy="41" r="6.5" stroke="#FBBF24" strokeWidth="2.2" fill="#064E3B" />
      <circle cx="32" cy="41" r="3" fill="#FBBF24" />

      {/* Spoon (Right) */}
      <ellipse cx="42" cy="35.5" rx="2.7" ry="4" fill="#FEF3C7" />
      <path d="M42 39.5V50" stroke="#FEF3C7" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
