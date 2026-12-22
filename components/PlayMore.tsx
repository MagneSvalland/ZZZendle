'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { GAME, GAMES, siteHref, storageKey, type GameConfig } from '@/lib/game'
import { DAILY_MODES, loadDailyResults } from '@/lib/stats'

const SISTERS = GAMES.filter(g => g.id !== GAME.id && (g.live || process.env.NODE_ENV === 'development'))

// Long enough to take in the result first.
const POPUP_DELAY_MS = 2500

// Shown under the result once every daily mode is finished: a card for each
// sister game. Its picture only loads then. If the card is off screen (most
// phones), it also slides up as a pop-up, once a day.
export default function PlayMore({ mode, date }: { mode: string; date: string | null }) {
  // Only mounted in the browser once this mode is finished, so the saves can be
  // read right away. This mode counts as done even if its save isn't written yet.
  const [allDone] = useState(() => {
    const done = new Set([mode, ...(date ? loadDailyResults(date).map(r => r.mode) : [])])
    return DAILY_MODES.every(m => done.has(m))
  })
  const [popup, setPopup] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el || !date) return
    const shownKey = storageKey(`play-more-shown-${date}`)
    try {
      if (localStorage.getItem(shownKey)) return
    } catch { return }

    let onScreen = false
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      // Scrolled down to the card itself: the pop-up has done its job.
      if (onScreen) setPopup(false)
    }, { threshold: 0.7 })
    observer.observe(el)

    const timer = setTimeout(() => {
      if (onScreen) return
      try { localStorage.setItem(shownKey, '1') } catch { /* ignore */ }
      setPopup(true)
    }, POPUP_DELAY_MS)
    return () => { clearTimeout(timer); observer.disconnect() }
  }, [date])

  if (!allDone || SISTERS.length === 0) return null

  const heading = (
    <p className="px-1 text-sm text-zinc-300">
      <span className="font-semibold text-yellow-400">All {DAILY_MODES.length} daily modes done!</span> Want to play more?
    </p>
  )

  return (
    <>
      <section ref={sectionRef} aria-label="Play more" className="row-slide-in w-full flex flex-col gap-2">
        {heading}
        {SISTERS.map(g => <GameCard key={g.id} game={g} />)}
      </section>
      {/* In <body>, because the game panel's blur would trap position: fixed. */}
      {popup && createPortal(
        <div role="dialog" aria-label="Play more" className="popup-in fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md flex-col gap-2 rounded-2xl border border-white/15 bg-zinc-950/95 p-3 shadow-2xl shadow-black/80 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            {heading}
            <button
              type="button"
              onClick={() => setPopup(false)}
              aria-label="Close"
              className="-m-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:text-white"
            >
              ✕
            </button>
          </div>
          {SISTERS.map(g => <GameCard key={g.id} game={g} />)}
        </div>,
        document.body,
      )}
    </>
  )
}

function GameCard({ game: g }: { game: GameConfig }) {
  return (
    <a
      href={siteHref(g)}
      className="group relative flex min-h-28 items-center justify-between gap-4 overflow-hidden rounded-xl border border-white/15 bg-zinc-950 bg-cover bg-right px-5 py-4 transition-colors hover:border-white/40"
      style={{ backgroundImage: `linear-gradient(90deg, rgb(8 10 14 / 0.94) 25%, rgb(8 10 14 / 0.15) 85%), url(${g.card})` }}
    >
      <span className="flex flex-col gap-1">
        <span className="text-2xl font-black leading-none text-white">{g.siteName}</span>
        <span className="text-sm text-zinc-300">Guess today&apos;s {g.gameName} {g.noun}</span>
      </span>
      <span
        className="shrink-0 rounded-lg px-4 py-2 text-sm font-bold text-black transition-transform group-hover:translate-x-1"
        style={{ backgroundColor: g.accent }}
      >
        Play →
      </span>
    </a>
  )
}
