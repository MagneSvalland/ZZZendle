import { GAME, IS_WUWA } from '@/lib/game'
import Link from 'next/link'

// Short, visible description below each game. The game itself renders almost
// no crawlable text, so this is what tells search engines what the page is
// (using the terms people actually search for — see lib/seo.ts).

export type AboutMode = 'classic' | 'quote' | 'emoji' | 'splash' | 'endless'

const MODES: { mode: AboutMode; href: string; label: string; blurb: string }[] = [
  { mode: 'classic', href: '/', label: 'Classic', blurb: `compare ${GAME.labels.faction.toLowerCase()}, ${GAME.labels.attribute.toLowerCase()}, ${GAME.labels.specialty.toLowerCase()}, rarity, gender and release version until you find the ${GAME.noun}.` },
  { mode: 'quote', href: '/quote', label: 'Quote', blurb: 'guess who said an in-game voice line.' },
  { mode: 'emoji', href: '/emoji', label: 'Emoji', blurb: `guess the ${GAME.noun} from a set of emoji clues.` },
  { mode: 'splash', href: '/splash', label: 'Splash', blurb: `guess the ${GAME.noun} from a zoomed-in crop of their splash art.` },
  { mode: 'endless', href: '/endless', label: 'Endless', blurb: `unlimited rounds with a random ${GAME.noun} each time.` },
]

const INTRO: Record<AboutMode, { heading: string; text: string }> = {
  classic: {
    heading: `Daily ${GAME.gameName} Wordle`,
    text: `${GAME.siteName} is a free daily guessing game for ${GAME.gameName} fans: a ${GAME.shortName} Wordle${IS_WUWA ? '' : ', or ZZZdle,'} where everyone gets the same mystery ${GAME.noun} each day. Every guess shows which traits match, so you can narrow it down in as few tries as possible.`,
  },
  quote: {
    heading: `${GAME.shortName} Quote Mode`,
    text: `Read a voice line from ${GAME.gameName} and guess which ${GAME.noun} said it. A new quote every day, the same for every player, like a Wordle for ${GAME.shortName} quotes.`,
  },
  emoji: {
    heading: `${GAME.shortName} Emoji Mode`,
    text: `Work out which ${GAME.gameName} ${GAME.noun} the emojis describe. More emoji hints unlock with each wrong guess, and there is a new ${GAME.noun} every day.`,
  },
  splash: {
    heading: `${GAME.shortName} Splash Art Mode`,
    text: `Start from a tight crop of an ${GAME.noun}’s splash art and guess who it is. Each wrong guess zooms out a little more. A new ${GAME.gameName} portrait every day.`,
  },
  endless: {
    heading: `Endless ${GAME.gameName} Wordle`,
    text: `No daily limit: guess random ${GAME.gameName} ${GAME.noun}s back-to-back for as long as you like. Perfect for practising before the daily ${IS_WUWA ? 'puzzle' : 'ZZZdle'}.`,
  },
}

export default function AboutSection({ mode }: { mode: AboutMode }) {
  const intro = INTRO[mode]
  // Collapsed by default to keep the page minimal: a single footer-sized
  // "About" line. The text stays in the HTML (search engines index content
  // in collapsed <details>), unlike display:none text, which Google treats
  // as hidden-text spam.
  return (
    <details className="group relative z-10 mx-4 sm:mx-auto mt-6 sm:w-full max-w-2xl text-center">
      <summary className="cursor-pointer list-none text-[10px] text-yellow-500/70 hover:text-yellow-300 transition-colors [&::-webkit-details-marker]:hidden">
        About {GAME.siteName} <span className="inline-block transition-transform group-open:rotate-180">▾</span>
      </summary>
      <section className="mt-2 rounded-xl border border-zinc-800/60 bg-zinc-950/70 px-4 py-3.5 text-left text-xs leading-relaxed text-zinc-400 backdrop-blur-sm">
        <h2 className="text-sm font-semibold text-zinc-300">{intro.heading}</h2>
        <p className="mt-1.5">{intro.text}</p>
        <h3 className="mt-4 font-semibold text-zinc-300">Game modes</h3>
        <ul className="mt-1.5 space-y-1">
          {MODES.map((m) => (
            <li key={m.mode}>
              <Link href={m.href} prefetch={false} className="text-yellow-500/80 hover:text-yellow-300 transition-colors">
                {m.label}
              </Link>
              {' – '}
              {m.blurb}
            </li>
          ))}
        </ul>
      </section>
    </details>
  )
}
