'use client'

import { GAME } from '@/lib/game'
import { useEffect, useState } from 'react'
import type { GlobalSummary } from '@/lib/globalStats'

// "Today's average: 4.7 guesses · You're in the top 12%" on the result panel.
// The first visit after finishing POSTs the result (recording it); later
// visits only GET. Renders nothing while loading, when the stats backend
// isn't configured (e.g. local dev without Redis) or when a request fails.

const sentKey = (mode: string, date: string) => `${GAME.storagePrefix}-stats-sent-${mode}-${date}`

export default function GlobalStatsLine({
  mode,
  date,
  guessCount,
  disabled,
}: {
  mode: string
  date: string | null
  guessCount: number
  disabled?: boolean
}) {
  const [summary, setSummary] = useState<GlobalSummary | null>(null)

  useEffect(() => {
    if (disabled || !date || guessCount < 1) return
    // Claim the submission before the request goes out, not after it
    // returns: a second run of this effect (React Strict Mode in dev, or a
    // remount) would otherwise POST again before the cookie exists and count
    // the result twice. Released if the POST doesn't go through.
    const k = sentKey(mode, date)
    let sent = false
    try {
      sent = localStorage.getItem(k) === '1'
      if (!sent) localStorage.setItem(k, '1')
    } catch { /* ignore */ }
    const release = () => {
      if (!sent) try { localStorage.removeItem(k) } catch { /* ignore */ }
    }

    const req = sent
      ? fetch(`/api/stats?${new URLSearchParams({ mode, date, guesses: String(guessCount) })}`)
      : fetch('/api/stats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode, date, guesses: guessCount }),
        })

    let cancelled = false
    req
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!d?.enabled) release()
        if (cancelled || !d?.enabled) return
        setSummary(d.summary ?? null)
      })
      .catch(release)
    return () => { cancelled = true }
  }, [mode, date, guessCount, disabled])

  if (!summary) return null

  if (summary.first) {
    return <p className="text-yellow-400 text-xs font-semibold">You&apos;re the first to solve today&apos;s puzzle! 🎉</p>
  }

  return (
    <p className="text-zinc-400 text-xs">
      Today&apos;s average: <span className="text-zinc-200 font-semibold">{summary.average.toFixed(1)}</span> guesses
      {summary.soloBest ? (
        <>
          {' · '}<span className="text-yellow-400 font-semibold">Best result today! 🏆</span>
        </>
      ) : summary.bestShare !== null ? (
        <>
          {' · '}You&apos;re among the <span className="text-yellow-400 font-semibold">{summary.bestShare}%</span> who
          got it in {guessCount === 1 ? '1 guess' : `${guessCount} guesses`}
        </>
      ) : summary.topPercent <= 50 && (
        <>
          {' · '}You&apos;re in the <span className="text-yellow-400 font-semibold">top {summary.topPercent}%</span>
        </>
      )}
    </p>
  )
}
