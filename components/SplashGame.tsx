'use client'

import { GAME } from '@/lib/game'
import { useState, useEffect } from 'react'
import type { Agent } from '@/lib/types'
import GenericModeGame, { type RenderChallengeProps } from './GenericModeGame'
import { SPLASH_CONFIG_KEY, type SplashConfig } from './SplashConfigurator'
import { getEffectiveDate, isLocalOrigin } from '@/lib/date'
import { SPLASH_ZOOM_LEVELS } from '@/lib/splashZoom'
import { getSplashView } from '@/lib/splashPlan'

// Defined at module level so React preserves state across parent re-renders
function SplashChallenge({
  wrongGuesses,
  isOver,
  targetAgent,
}: {
  wrongGuesses: number
  isOver: boolean
  targetAgent: Agent
}) {
  const [view, setView] = useState<{ portrait: string | null; x: number; y: number } | null>(null)
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    const today = getEffectiveDate()
    let next = getSplashView(targetAgent, today)

    // Only trust a localStorage override on a local dev server — see
    // isLocalOrigin's comment. On any other origin (including the live
    // site) this is skipped entirely, so a stale local edit can never
    // silently override the deployed data.
    if (isLocalOrigin()) {
      try {
        const cfg: SplashConfig = JSON.parse(localStorage.getItem(SPLASH_CONFIG_KEY) ?? '{}')
        const day = cfg[today]
        const portraits = [targetAgent.splash_image, ...(targetAgent.alt_splash_images ?? [])]
        // Ignore a stale entry for some other agent entirely — its focus
        // was picked for a different image.
        if (day?.focus != null && portraits.includes(day.portrait)) {
          next = { portrait: day.portrait, x: day.focusX ?? 50, y: day.focus }
        }
      } catch { /* ignore */ }
    }
    // Set after mount: the date (and a debug override of it) is only known in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setView(next)
  }, [targetAgent])

  const portraitSrc = view?.portrait ?? null

  // Portraits cropped to fit the zoom crop (e.g. Remielle's wings cut off)
  // can name an uncropped version to show in full once the round is over.
  const fullSrc = portraitSrc ? targetAgent.splash_full_images?.[portraitSrc] : undefined
  const shownSrc = isOver && fullSrc ? fullSrc : portraitSrc

  // Revealed after the round: which skin (or Sunbringer form) was shown.
  const altIdx = portraitSrc ? (targetAgent.alt_splash_images ?? []).indexOf(portraitSrc) : -1
  const variantName = altIdx >= 0 ? targetAgent.alt_splash_names?.[altIdx] : undefined

  const bgSize = isOver
    ? 'contain'
    : `${SPLASH_ZOOM_LEVELS[Math.min(wrongGuesses, SPLASH_ZOOM_LEVELS.length - 1)]}%`

  if (!view) {
    return <div className="w-72 h-72 rounded-xl bg-zinc-800 border border-zinc-700/50 animate-pulse" />
  }

  if (imageError || !portraitSrc) {
    return (
      <div className="w-72 h-72 rounded-xl bg-zinc-800 border border-zinc-700/50 flex flex-col items-center justify-center gap-3 text-center px-6">
        <span className="text-4xl">🖼️</span>
        <p className="text-zinc-500 text-sm leading-relaxed">
          No splash art available for this {GAME.noun}.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-[10px] text-yellow-500 uppercase tracking-widest font-semibold">
        Who is this {GAME.noun}?
      </div>

      {/* Hidden img for error detection */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={portraitSrc}
        alt=""
        className="hidden"
        onError={() => setImageError(true)}
      />
      {/* Preload the uncropped version so the reveal doesn't flash empty */}
      {fullSrc && !isOver && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={fullSrc} alt="" className="hidden" />
      )}

      <div
        className="w-72 h-72 rounded-xl overflow-hidden border border-zinc-700/50 bg-zinc-800 relative"
        aria-label={`Cropped splash art, guess the ${GAME.noun}`}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            // Double-quoted url() — an unquoted one can't contain a literal
            // apostrophe, and encodeURI() doesn't escape it either (it's in
            // JS's "unreserved" set). Breaks portraits like
            // "Agent_Sigrid_de_L'Azur" otherwise.
            backgroundImage: `url("${shownSrc}")`,
            backgroundSize: bgSize,
            backgroundPosition: `${view.x}% ${view.y}%`,
            backgroundRepeat: 'no-repeat',
            transition: 'background-size 0.4s ease',
          }}
        />
      </div>

      {isOver && variantName && (
        <div className="text-xs text-zinc-400">
          {targetAgent.name} - {variantName}
        </div>
      )}
    </div>
  )
}

function getSplashHints(_agent: Agent): string[] {
  return []
}

function renderSplashChallenge({ wrongGuesses, isOver, targetAgent }: RenderChallengeProps) {
  return (
    <SplashChallenge
      wrongGuesses={wrongGuesses}
      isOver={isOver}
      targetAgent={targetAgent}
    />
  )
}

export default function SplashGame() {
  return (
    <GenericModeGame
      mode="splash"
      renderChallenge={renderSplashChallenge}
      getHints={getSplashHints}
    />
  )
}
