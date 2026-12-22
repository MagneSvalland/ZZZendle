'use client'

import { storageKey } from '@/lib/game'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { isSeasonActive } from '@/lib/season'

const LS_KEY = storageKey('snow')

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; alpha: number }

function readPref(): boolean | null {
  try {
    const v = localStorage.getItem(LS_KEY)
    return v === 'on' ? true : v === 'off' ? false : null
  } catch {
    return null
  }
}

function writePref(on: boolean) {
  try { localStorage.setItem(LS_KEY, on ? 'on' : 'off') } catch {}
}

const listeners = new Set<() => void>()
function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}
function notify() {
  listeners.forEach(cb => cb())
}

function getSnowState(): 'hidden' | 'on' | 'off' {
  if (!isSeasonActive()) return 'hidden'
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (readPref() ?? !reduced) ? 'on' : 'off'
}

/**
 * December snowfall over the page background, plus its on/off toggle
 * (rendered next to the background picker). Off by default for visitors who
 * prefer reduced motion; the choice is remembered.
 */
export default function Snowfall() {
  // 'hidden' outside the season and during SSR, so the server markup never
  // includes the toggle.
  const state = useSyncExternalStore(subscribe, getSnowState, () => 'hidden' as const)
  if (state === 'hidden') return null
  const on = state === 'on'

  return (
    <>
      {/* Portaled to <body>: the toggle sits inside the picker's fixed z-50
          box, which would otherwise lift the snow above the page content. */}
      {on && createPortal(<SnowCanvas />, document.body)}
      <button
        type="button"
        onClick={() => { writePref(!on); notify() }}
        title={on ? 'Turn snow off' : 'Turn snow on'}
        aria-pressed={on}
        className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-[10px] text-yellow-500/80 backdrop-blur-sm transition-colors hover:text-yellow-300"
      >
        ❄ snow {on ? 'on' : 'off'}
      </button>
    </>
  )
}

function SnowCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let w = 0, h = 0, raf = 0, last = performance.now()
    let flakes: Flake[] = []

    const makeFlake = (anyY: boolean): Flake => ({
      x: Math.random() * w,
      y: anyY ? Math.random() * h : -5,
      r: 0.8 + Math.random() * 2.2,
      speed: 20 + Math.random() * 45,
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.5,
    })

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Density scales with screen area: ~60 flakes on a phone, ~150 on desktop.
      const count = Math.round(Math.min(150, Math.max(50, (w * h) / 12000)))
      flakes = Array.from({ length: count }, (_, i) => flakes[i] ?? makeFlake(true))
    }

    function frame(now: number) {
      // Clamp dt so a backgrounded tab doesn't teleport every flake on return.
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx!.clearRect(0, 0, w, h)
      ctx!.fillStyle = '#fff'
      for (const f of flakes) {
        f.y += f.speed * dt
        f.phase += dt
        const x = f.x + Math.sin(f.phase) * f.drift
        if (f.y - f.r > h) Object.assign(f, makeFlake(false))
        ctx!.globalAlpha = f.alpha
        ctx!.beginPath()
        ctx!.arc(x, f.y, f.r, 0, Math.PI * 2)
        ctx!.fill()
      }
      raf = requestAnimationFrame(frame)
    }

    resize()
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // z-[5]: above the background overlay (z-0), below page content (z-10).
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5]" />
}
