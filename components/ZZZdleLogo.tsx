import { IS_WUWA } from '@/lib/game'

interface Props {
  className?: string
  zSize?: string
  dleSize?: string
}

export default function ZZZdleLogo({
  zSize = 'text-4xl',
  dleSize = 'text-4xl',
}: Props) {
  if (IS_WUWA) return <WuWandleLogo />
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

const MARK_STAR = 'M32 3Q36.6 26.4 54 31Q36.6 35.6 32 62Q27.4 35.6 10 31Q27.4 26.4 32 3Z'

// WuWa wordmark: a Tacet Mark style star in front of the name.
function WuWandleLogo() {
  return (
    <h1 aria-label="WuWandle" className="flex items-center leading-none select-none font-semibold uppercase text-2xl max-[380px]:text-xl max-[340px]:text-base sm:text-4xl">
      {/* Same drawing as public/images/wuwa/mark.svg (the favicon) */}
      <svg aria-hidden="true" viewBox="0 0 64 64" className="mr-[0.15em] h-[1.25em] w-[1.25em] sm:mr-[0.2em] sm:h-[1.5em] sm:w-[1.5em] shrink-0 drop-shadow-[0_0_6px_rgb(var(--glow)/0.45)]">
        <mask id="wuwa-gap">
          <rect width="64" height="64" fill="#fff" />
          <path d={MARK_STAR} fill="#000" stroke="#000" strokeWidth="3.4" />
        </mask>
        <path
          mask="url(#wuwa-gap)"
          fill="#fff"
          d="M15.5 15Q18.5 28 29.5 31Q18.5 34 15.5 50.5Q12.5 34 1.5 31Q12.5 28 15.5 15ZM48.5 15Q51.5 28 62.5 31Q51.5 34 48.5 50.5Q45.5 34 34.5 31Q45.5 28 48.5 15Z"
        />
        <path
          className="fill-yellow-400"
          fillRule="evenodd"
          d={`${MARK_STAR}M32 18Q34.4 28.6 42.5 31Q34.4 33.4 32 47Q29.6 33.4 21.5 31Q29.6 28.6 32 18Z`}
        />
        <path className="wuwa-gem" d="M32 24.5l2.6 6.5-2.6 8.5-2.6-8.5z" fill="rgb(var(--glow-2))" />
      </svg>
      <span aria-hidden="true" className="text-white" style={{ letterSpacing: '0.08em' }}>WuWa</span>
      <span aria-hidden="true" className="text-yellow-400" style={{ letterSpacing: '0.08em' }}>ndle</span>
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
