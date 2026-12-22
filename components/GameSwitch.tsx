import { GAME, GAMES, siteHref } from '@/lib/game'

const DEV = process.env.NODE_ENV === 'development'

// Links between the sister sites, in the empty strip above the game panel.
// Text only, so it adds no requests. A game that isn't live yet only shows in
// local development; with nothing to switch to, the whole bar stays hidden.
export default function GameSwitch() {
  const games = GAMES.filter(g => g.id === GAME.id || g.live || DEV)
  if (games.length < 2) return null

  return (
    <nav
      aria-label="Our games"
      className="absolute left-1/2 top-1 z-20 flex -translate-x-1/2 gap-0.5 rounded-full border border-white/10 bg-black/55 p-0.5 text-[11px] font-semibold leading-none backdrop-blur-sm sm:top-2.5"
    >
      {games.map(g => g.id === GAME.id ? (
        <span key={g.id} aria-current="true" className="whitespace-nowrap rounded-full bg-yellow-400/15 px-3 py-1.5 text-yellow-300">
          {g.siteName}
        </span>
      ) : (
        <a
          key={g.id}
          href={siteHref(g)}
          title={`Daily ${g.gameName} guessing game`}
          className="whitespace-nowrap rounded-full px-3 py-1.5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          {g.siteName}
        </a>
      ))}
    </nav>
  )
}
