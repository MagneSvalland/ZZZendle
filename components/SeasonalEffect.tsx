'use client'

import { storageKey } from '@/lib/game'
import { useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { getSeason, type Season } from '@/lib/season'
import SnowCanvas from './SnowCanvas'
import FireworksCanvas from './FireworksCanvas'

const EFFECTS: Record<Season, { name: string; icon: string; lsKey: string; Canvas: () => React.JSX.Element }> = {
  xmas: { name: 'snow', icon: '❄', lsKey: storageKey('snow'), Canvas: SnowCanvas },
  newyear: { name: 'fireworks', icon: '🎆', lsKey: storageKey('fireworks'), Canvas: FireworksCanvas },
}

function readPref(season: Season): boolean | null {
  try {
    const v = localStorage.getItem(EFFECTS[season].lsKey)
    if (v === 'on') return true
    if (v === 'off') return false
    // Whoever turned the snow off doesn't want fireworks popping up instead.
    if (season === 'newyear' && localStorage.getItem(EFFECTS.xmas.lsKey) === 'off') return false
    return null
  } catch {
    return null
  }
}

function writePref(season: Season, on: boolean) {
  try { localStorage.setItem(EFFECTS[season].lsKey, on ? 'on' : 'off') } catch {}
}

const listeners = new Set<() => void>()
function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}
function notify() {
  listeners.forEach(cb => cb())
}

function getState(): 'hidden' | `${Season}:${'on' | 'off'}` {
  const season = getSeason()
  if (!season) return 'hidden'
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return `${season}:${(readPref(season) ?? !reduced) ? 'on' : 'off'}`
}

/**
 * The season's animation over the page background (snow or fireworks), plus
 * its on/off toggle, rendered next to the background picker. Off by default
 * for visitors who prefer reduced motion; the choice is remembered.
 */
export default function SeasonalEffect() {
  // 'hidden' outside the seasons and during SSR, so the server markup never
  // includes the toggle.
  const state = useSyncExternalStore(subscribe, getState, () => 'hidden' as const)
  if (state === 'hidden') return null
  const [season, value] = state.split(':') as [Season, 'on' | 'off']
  const on = value === 'on'
  const { name, icon, Canvas } = EFFECTS[season]

  return (
    <>
      {/* Portaled to <body>: the toggle sits inside the picker's fixed z-50
          box, which would otherwise lift the effect above the page content. */}
      {on && createPortal(<Canvas />, document.body)}
      <button
        type="button"
        onClick={() => { writePref(season, !on); notify() }}
        title={`Turn ${name} ${on ? 'off' : 'on'}`}
        aria-pressed={on}
        className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-[10px] text-yellow-500/80 backdrop-blur-sm transition-colors hover:text-yellow-300"
      >
        {icon} {name} {value}
      </button>
    </>
  )
}
