interface Props {
  className?: string
  zSize?: string
  dleSize?: string
}

export default function ZZZdleLogo({
  zSize = 'text-4xl',
  dleSize = 'text-4xl',
}: Props) {
  // Rendered as the page's <h1> — it's the only heading at the top of each
  // game page (each page shows exactly one logo).
  return (
    <h1 className="flex items-end leading-none select-none">
      <span
        className={`relative font-black ${zSize} text-white tracking-tighter leading-none`}
        style={{ letterSpacing: '-0.06em', fontStyle: 'oblique 6deg' }}
      >
        <SantaHat />
        ZZZ
      </span>
      <span
        className={`font-black ${dleSize} text-yellow-400 leading-none pb-0.5`}
        style={{ letterSpacing: '-0.01em' }}
      >
        endle
      </span>
    </h1>
  )
}

// Hidden unless <html data-season="xmas"> (see lib/season.ts). Sized in em so
// it follows the logo's responsive text size.
function SantaHat() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 52"
      className="xmas-only pointer-events-none absolute"
      style={{ width: '0.78em', left: '-0.18em', top: '-0.4em', transform: 'rotate(-18deg)' }}
    >
      {/* hat body, flopping to the right */}
      <path d="M8 40 C 14 18, 30 4, 46 6 C 54 7, 58 14, 56 24 C 50 16, 42 16, 40 22 C 38 30, 44 36, 46 40 Z" fill="#d42a2a" />
      <path d="M8 40 C 14 18, 30 4, 46 6 C 40 10, 30 22, 26 40 Z" fill="#b51f1f" />
      {/* fur brim */}
      <rect x="2" y="36" width="50" height="12" rx="6" fill="#f4f4f5" />
      {/* pompom */}
      <circle cx="56" cy="27" r="7" fill="#f4f4f5" />
    </svg>
  )
}
