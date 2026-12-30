'use client'

import { useEffect, useRef } from 'react'

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; alpha: number }

/** December snowfall. Shown and toggled by SeasonalEffect. */
export default function SnowCanvas() {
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
