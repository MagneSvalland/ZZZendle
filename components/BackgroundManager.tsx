'use client'

import { storageKey } from '@/lib/game'
import { useState, useEffect, useRef } from 'react'
import { BACKGROUNDS, DEFAULT_KEY, backgroundVars } from '@/lib/backgrounds'
import SeasonalEffect from './SeasonalEffect'
import HideUiButton from './HideUiButton'

const LS_KEY = storageKey('background')
// Bumped whenever a new background should be force-shown to everyone once,
// even visitors who already saved a different preference — otherwise a
// returning visitor's old choice silently wins and they never see that a
// new background exists unless they open the picker themselves. Set to the
// new background's key so bumping it and adding the option happen together.
const FORCE_VERSION = DEFAULT_KEY
const FORCE_KEY = storageKey('background-force-version')

function applyBg(key: string) {
  const bg = BACKGROUNDS.find(b => b.key === key) ?? BACKGROUNDS[0]
  const el = document.getElementById('zzz-bg-image')
  if (!el) return
  for (const [prop, value] of Object.entries(backgroundVars(bg))) el.style.setProperty(prop, value)
}

export default function BackgroundManager() {
  const [activeKey, setActiveKey] = useState(DEFAULT_KEY)
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let key: string
    if (localStorage.getItem(FORCE_KEY) !== FORCE_VERSION) {
      // First load since this background was introduced — reset everyone
      // to it once, regardless of any earlier saved choice. A manual pick
      // after this point is saved as usual and won't be forced again.
      key = DEFAULT_KEY
      localStorage.setItem(LS_KEY, key)
      localStorage.setItem(FORCE_KEY, FORCE_VERSION)
    } else {
      const saved = localStorage.getItem(LS_KEY)
      key = BACKGROUNDS.some(b => b.key === saved) ? saved! : DEFAULT_KEY
    }
    setActiveKey(key)
    applyBg(key)
  }, [])

  useEffect(() => {
    if (!open) return
    function onOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [open])

  function select(key: string) {
    setActiveKey(key)
    applyBg(key)
    localStorage.setItem(LS_KEY, key)
    setOpen(false)
  }

  return (
    <div ref={rootRef} className="z-50 sm:fixed sm:bottom-4 sm:left-4">
      {open && (
        <div className="absolute inset-x-4 bottom-12 mb-2 flex flex-wrap justify-center gap-2 sm:left-0 sm:right-auto sm:w-max sm:flex-nowrap rounded-xl border border-zinc-800 bg-zinc-900/95 p-3 shadow-2xl backdrop-blur-sm">
          {BACKGROUNDS.map(bg => (
            <button
              key={bg.key}
              type="button"
              onClick={() => select(bg.key)}
              title={bg.label}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-150 ${
                activeKey === bg.key
                  ? 'border-yellow-400 shadow-[0_0_8px_rgb(var(--glow)/0.5)]'
                  : 'border-zinc-700 opacity-80 hover:border-zinc-500 hover:opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bg.url} alt={bg.label} className="h-full w-full object-cover" />
              {activeKey === bg.key && (
                <div className="absolute top-0.5 right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-yellow-400">
                  <span className="text-[6px] font-black text-black">✓</span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          title="Change background"
          className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-[10px] text-yellow-500/80 backdrop-blur-sm transition-colors hover:text-yellow-300"
        >
          🖼 background
        </button>
        <SeasonalEffect />
        <HideUiButton onHide={() => setOpen(false)} />
      </div>
    </div>
  )
}
