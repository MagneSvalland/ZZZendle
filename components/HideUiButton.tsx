'use client'

import { useEffect, useState } from 'react'

/**
 * Hides everything except the wallpaper (see [data-ui-hidden] in globals.css).
 * While hidden, this button is the only thing left on screen; Escape works too.
 * Not remembered, so a reload always brings the game back.
 */
export default function HideUiButton({ onHide }: { onHide: () => void }) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (!hidden) return
    const root = document.documentElement
    root.setAttribute('data-ui-hidden', '')
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setHidden(false) }
    window.addEventListener('keydown', onKey)
    return () => {
      root.removeAttribute('data-ui-hidden')
      window.removeEventListener('keydown', onKey)
    }
  }, [hidden])

  const label = hidden ? 'Show the game' : 'Hide the game to see the background'

  return (
    <button
      type="button"
      onClick={() => { if (!hidden) onHide(); setHidden(!hidden) }}
      title={label}
      aria-label={label}
      className={`flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-[10px] text-yellow-500/80 backdrop-blur-sm transition-colors hover:text-yellow-300 ${
        hidden ? 'visible fixed bottom-4 left-4' : ''
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        {!hidden && <path d="M4 20 20 4" />}
      </svg>
      {hidden && 'show game'}
    </button>
  )
}
