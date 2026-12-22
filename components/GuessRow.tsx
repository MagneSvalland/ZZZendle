'use client'

import { GAME } from '@/lib/game'
import AgentIcon from './AgentIcon'
import type { Agent, GuessComparison, MatchResult } from '@/lib/types'
import { TILE_SCHEMES, DEFAULT_TILE_SCHEME, type TileColorScheme } from '@/lib/tileColorScheme'

// Mobile tiles are compact so 3-4 columns fit on a 375px screen; sm+ keeps
// the original 90px tiles. Faction gets a wider tile since its names are long,
// and only mobile breaks/hyphenates words (sm+ wraps exactly as before).
const TILE_BASE =
  'flex flex-col items-center justify-center rounded-md px-1 py-1.5 sm:px-2 sm:py-2 text-center text-[10px] sm:text-xs font-bold min-h-[52px] sm:min-h-[64px] shrink-0 transition-colors'
const TILE_W = 'w-[54px] sm:w-[90px]'
const TILE_W_WIDE = 'w-[82px] sm:w-[90px]'
const TILE_TEXT = 'max-w-full leading-tight break-words hyphens-auto sm:max-w-none sm:break-normal sm:hyphens-manual'
const LABEL = 'text-[10px] text-zinc-500 uppercase tracking-normal sm:tracking-wider'

function Tile({
  label,
  value,
  result,
  scheme,
  delay = 0,
  wide = false,
}: {
  label: string
  value: string
  result: MatchResult
  scheme: TileColorScheme
  delay?: number
  wide?: boolean
}) {
  const preset = TILE_SCHEMES[scheme]
  const color = preset[result]
  const icon = GAME.valueIcon(value)
  return (
    <div className="flex flex-col gap-1 items-center" style={{ perspective: '600px' }}>
      <span className={LABEL}>{label}</span>
      <div
        className={`tile-pop guess-tile ${TILE_BASE} ${wide ? TILE_W_WIDE : TILE_W} ${preset.tileShadow} ${color}`}
        style={{ animationDelay: `${delay}ms` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {icon && <img src={icon} alt="" className="mb-0.5 h-5 w-5 object-contain sm:h-6 sm:w-6" />}
        <span className={`${TILE_TEXT} ${preset.textShadow}`}>{value}</span>
      </div>
    </div>
  )
}

type ReleaseResult = 'exact' | 'earlier' | 'later' | 'none'

function ReleaseTile({
  version,
  result,
  scheme,
  delay = 0,
}: {
  version: string
  result: ReleaseResult
  scheme: TileColorScheme
  delay?: number
}) {
  const preset = TILE_SCHEMES[scheme]
  const color = result === 'exact' ? preset.exact : preset.none
  // 'earlier' = answer is a newer version → point up; 'later' = older → point down.
  const arrow = result === 'earlier' ? '▲' : result === 'later' ? '▼' : ''
  return (
    <div className="flex flex-col gap-1 items-center" style={{ perspective: '600px' }}>
      <span className={LABEL}>Version</span>
      <div className={`tile-pop guess-tile ${TILE_BASE} ${TILE_W} ${preset.tileShadow} ${color}`} style={{ animationDelay: `${delay}ms` }}>
        <span className={`leading-tight flex items-center gap-0.5 sm:gap-1 ${preset.textShadow}`}>
          {version}
          {arrow && <span className="text-xs sm:text-sm leading-none">{arrow}</span>}
        </span>
      </div>
    </div>
  )
}

function AgentAvatar({ agent }: { agent: Agent }) {
  return (
    <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-700/50">
      <span className="text-xs font-bold text-zinc-500 z-0">
        {agent.name
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)}
      </span>
      <AgentIcon agent={agent} sizes="40px" />
    </div>
  )
}

interface Props {
  comparison: GuessComparison
  guessNumber: number
  scheme?: TileColorScheme
}

export default function GuessRow({ comparison, guessNumber, scheme = DEFAULT_TILE_SCHEME }: Props) {
  const { agent, results, isCorrect } = comparison
  const preset = TILE_SCHEMES[scheme]

  return (
    <div
      className={`row-slide-in flex items-center gap-2 p-2 sm:gap-3 sm:p-3 rounded-xl border transition-colors ${
        isCorrect ? preset.correctRow : 'border-zinc-700/40 bg-zinc-900/40'
      }`}
    >
      {/* Agent info — sticky on the left while the tiles swipe underneath. On
          mobile only the portrait shows (name is its alt text); sm+ adds the name.
          The negative margins let the background cover the row padding; it only
          turns opaque once the list is scrolled (data-scrolled on GuessList). */}
      <div
        className="sticky left-0 z-10 self-stretch flex items-center gap-1.5 sm:gap-2 shrink-0 -my-2 py-2 -ml-2 pl-2 sm:-my-3 sm:py-3 sm:-ml-3 sm:pl-3 sm:pr-1 rounded-l-xl transition-colors group-data-[scrolled=true]/guesses:bg-zinc-900 group-data-[scrolled=true]/guesses:shadow-[6px_0_8px_-4px_rgba(0,0,0,0.6)]"
      >
        <span className="text-zinc-400 text-xs w-3 sm:text-sm sm:w-4 shrink-0">{guessNumber}.</span>
        <AgentAvatar agent={agent} />
        <div className="hidden sm:flex flex-col">
          <span
            className={`text-sm font-semibold leading-tight whitespace-nowrap ${
              isCorrect ? preset.correctName : 'text-white'
            }`}
          >
            {agent.name}
          </span>
          <span className="text-[10px] text-zinc-400">{GAME.rankLabel(agent.rank)}</span>
        </div>
      </div>

      {/* Tiles — scrolling is handled by the shared container in GuessList */}
      <div className="flex-1">
        <div className="flex sm:justify-end gap-1 sm:gap-2 pb-1">
          <Tile label={GAME.labels.faction} value={agent.faction}           result={results.faction}    scheme={scheme} delay={0} wide />
          <Tile label={GAME.labels.attribute} value={agent.attribute}         result={results.attribute}  scheme={scheme} delay={70} />
          <Tile label={GAME.labels.specialty} value={agent.specialty}         result={results.specialty}  scheme={scheme} delay={140} />
          <Tile label="Rarity"    value={GAME.rankLabel(agent.rank)} result={results.rank}       scheme={scheme} delay={210} />
          <Tile label="Gender"    value={agent.gender}            result={results.gender}     scheme={scheme} delay={280} />
          <ReleaseTile            version={agent.release_version} result={results.release}    scheme={scheme} delay={350} />
        </div>
      </div>
    </div>
  )
}
