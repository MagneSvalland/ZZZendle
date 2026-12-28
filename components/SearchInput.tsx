'use client'

import { GAME, IS_WUWA } from '@/lib/game'
import { memo, useState, useRef, useEffect } from 'react'
import AgentIcon from './AgentIcon'
import type { Agent } from '@/lib/types'

interface Props {
  agents: Agent[]
  guessedIds: string[]
  disabled: boolean
  onGuess: (agentId: string) => void
}

// How well a name matches the query, best first: 0 = the name starts with it,
// 1 = a later word does ("anby" finds "Soldier 0 - Anby"), 2 = it appears
// anywhere in the name, so even one letter gives a list to browse. -1 = no
// match. Icons come from one preloaded sprite, so long lists cost no requests.
function matchRank(name: string, query: string): number {
  const n = name.toLowerCase()
  if (n.startsWith(query)) return 0
  if (n.split(/[\s-]+/).some(word => word.startsWith(query))) return 1
  return n.includes(query) ? 2 : -1
}

// Which list row a mouse event landed on, or -1 (e.g. the scrollbar).
function rowIndex(target: EventTarget): number {
  const row = (target as Element).closest<HTMLElement>('[data-index]')
  return row ? Number(row.dataset.index) : -1
}

const Row = memo(function Row({ agent, index, active }: { agent: Agent; index: number; active: boolean }) {
  return (
    // content-visibility: rows scrolled out of view cost nothing to draw.
    <li data-index={index} className="[content-visibility:auto] [contain-intrinsic-size:auto_56px]">
      <button
        type="button"
        className={`
          flex w-full items-center gap-3 px-4 py-2.5 text-left border-l-2
          ${active
            ? 'bg-yellow-500/10 text-white border-yellow-500/60'
            : 'text-zinc-300 border-transparent'
          }
        `}
      >
        <div className="relative w-8 h-8 rounded-full overflow-hidden bg-zinc-800 shrink-0 border border-zinc-700/50">
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-zinc-500">
            {agent.name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)}
          </span>
          <AgentIcon agent={agent} sizes="32px" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">{agent.name}</div>
          <div className="text-[11px] text-zinc-500">
            {agent.attribute} · {agent.faction}
          </div>
        </div>
        <span
          className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded ${
            agent.rank === 'S' || agent.rank === '5'
              ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20'
              : agent.rank === 'I' || agent.rank === '4'
              ? 'bg-purple-500/15 text-purple-400 border border-purple-500/20'
              : 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
          }`}
        >
          {IS_WUWA ? GAME.rankLabel(agent.rank) : agent.rank}
        </span>
      </button>
    </li>
  )
})

export default function SearchInput({ agents, guessedIds, disabled, onGuess }: Props) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const q = query.trim().toLowerCase()
  const available = agents.filter((agent) => !guessedIds.includes(agent.id))
  // An empty box lists everyone A-Z, to browse when no name comes to mind.
  const displayed = !q ? available.sort((a, b) => a.name.localeCompare(b.name)) : available
    .map((agent) => {
      // Aliases (e.g. "Eldreda" for Sunbringer) count as a word match, so the
      // agent's real name still sorts first when both match. Only word starts
      // count: a hit in the middle of an unseen alias would look random.
      const aliasHit = agent.aliases?.some(alias => [0, 1].includes(matchRank(alias, q)))
      const rank = matchRank(agent.name, q)
      return { agent, rank: aliasHit && rank !== 0 ? 1 : rank }
    })
    .filter((m) => m.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map((m) => m.agent)

  // Nothing is preselected while browsing, so Enter on an empty box never guesses.
  useEffect(() => {
    setHighlighted(q ? 0 : -1)
  }, [q])

  function moveHighlight(to: number) {
    setHighlighted(to)
    listRef.current?.children[to]?.scrollIntoView({ block: 'nearest' })
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function select(agent: Agent) {
    onGuess(agent.id)
    setQuery('')
    setHighlighted(-1)
    setOpen(false)
    inputRef.current?.focus()
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open || displayed.length === 0) {
      if (e.key === 'Enter' && q && displayed.length === 1) {
        select(displayed[0])
      } else if (e.key === 'ArrowDown') {
        setOpen(true)
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      moveHighlight(Math.min(highlighted + 1, displayed.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      moveHighlight(Math.max(highlighted - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (displayed[highlighted]) select(displayed[highlighted])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <input
        ref={inputRef}
        type="text"
        value={query}
        disabled={disabled}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={disabled ? 'Game over' : IS_WUWA ? 'Search for a resonator…' : 'Search for an agent…'}
        className="
          w-full rounded-xl border border-zinc-700/60 bg-zinc-900/80 px-4 py-3
          text-white placeholder-zinc-600 outline-none
          transition-colors duration-100
          focus:border-yellow-500/60 focus:ring-2 focus:ring-yellow-500/15
          focus:shadow-[0_0_20px_rgb(var(--glow)/0.10)]
          disabled:cursor-not-allowed disabled:opacity-40
        "
      />

      {open && displayed.length > 0 && !disabled && (
        // One handler for the whole list, so moving the highlight only redraws
        // the two rows that change. No backdrop blur here: the panel already has
        // one, and a blur inside a blur makes opening the list stutter.
        <ul
          ref={listRef}
          data-agent-list
          onMouseDown={(e) => {
            const agent = displayed[rowIndex(e.target)]
            if (!agent) return
            e.preventDefault()
            select(agent)
          }}
          onMouseMove={(e) => {
            const i = rowIndex(e.target)
            if (i >= 0) setHighlighted(i)
          }}
          className="absolute z-50 mt-1.5 w-full rounded-xl border border-zinc-700/50 bg-zinc-900 shadow-2xl shadow-black/60 max-h-64 overflow-y-auto overscroll-contain"
        >
          {displayed.map((agent, i) => (
            <Row key={agent.id} agent={agent} index={i} active={i === highlighted} />
          ))}
        </ul>
      )}
    </div>
  )
}
