import { IS_WUWA } from '@/lib/game'

// Line under the mode tabs. WuWa gets a sound waveform (the game's own motif:
// everything there is a frequency); ZZZ keeps the plain gradient line.

const BARS = Array.from({ length: 97 }, (_, i) => {
  const x = (i - 48) / 48
  const envelope = Math.exp(-x * x * 5)
  const wave = Math.abs(Math.sin(i * 0.9) * 0.6 + Math.sin(i * 0.37 + 1) * 0.4)
  // Rounded so the server and browser render the exact same string.
  return Math.round((0.8 + 17 * envelope * (0.25 + 0.75 * wave)) * 100) / 100
})

export default function SectionDivider() {
  if (!IS_WUWA) {
    return <div className="w-full h-px bg-gradient-to-r from-transparent via-zinc-700/60 to-transparent" />
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 388 36" preserveAspectRatio="none" className="wuwa-wave h-9 w-full text-yellow-400">
      {BARS.map((h, i) => (
        <rect
          key={i}
          x={i * 4 + 1.4}
          y={18 - h}
          width="1.2"
          height={h * 2}
          fill="currentColor"
          style={{ animationDelay: `${(i % 12) * -0.21}s` }}
        />
      ))}
    </svg>
  )
}
