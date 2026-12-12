export function BrandIcon({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect width="512" height="512" rx="112" fill="#2F5BF5" />
      <polygon
        points="150,130 150,318 318,224"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth="44"
        strokeLinejoin="round"
      />
      <g
        fill="#2F5BF5"
        stroke="#2F5BF5"
        strokeWidth="36"
        strokeLinejoin="round"
      >
        <rect x="236" y="262" width="204" height="138" rx="42" />
        <path d="M266 372 L262 446 L330 394 Z" />
      </g>
      <g
        fill="#FFD84D"
        stroke="#FFD84D"
        strokeWidth="8"
        strokeLinejoin="round"
      >
        <rect x="236" y="262" width="204" height="138" rx="42" />
        <path d="M266 372 L262 446 L330 394 Z" />
      </g>
      <polygon
        points="338.0,284.0 349.8,313.8 381.7,315.8 357.0,336.2 365.0,367.2 338.0,350.0 311.0,367.2 319.0,336.2 294.3,315.8 326.2,313.8"
        fill="#1F1F24"
        stroke="#1F1F24"
        strokeWidth="8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
