'use client'

import { useEffect, useRef } from 'react'

type Rocket = { x: number; y: number; vx: number; vy: number; color: string; size: number }
type Spark = {
  x: number; y: number; vx: number; vy: number
  age: number; life: number
  color: string
  width: number
  /** Share of its speed the spark keeps after one second. */
  drag: number
  gravity: number
  /** Length of the streak, in seconds of travel. */
  tail: number
}
type Glow = { x: number; y: number; r: number; age: number; color: string }

const COLORS = ['#f5d06f', '#f08a9b', '#7fd6e6', '#b9a5f5', '#f3b27a']
const GOLD = '#ffd873'
const ROCKET_GRAVITY = 260
const GLOW_LIFE = 1.2
/** Overall strength. Turn this down first if the fireworks distract from the game. */
const OPACITY = 0.6

const rand = (min: number, max: number) => min + Math.random() * (max - min)
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)]

/**
 * New Year's fireworks: one rocket at a time, bursting as a soft peony, a ring
 * or a golden willow. Shown and toggled by SeasonalEffect. Kept calm on
 * purpose, since people are playing on top of it, and never flashes the whole
 * screen (photosensitive visitors).
 */
export default function FireworksCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let w = 0, h = 0, raf = 0, last = performance.now()
    let untilNext = 0.5
    let rockets: Rocket[] = []
    let sparks: Spark[] = []
    let glows: Glow[] = []

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.lineCap = 'round'
      ctx!.globalCompositeOperation = 'lighter'
    }

    function launch() {
      const phone = w < 768
      // Wide screens: only at the sides, where the game panel isn't in the way.
      const side = rand(0.04, 0.2)
      const x = phone ? rand(0.1, 0.9) : Math.random() < 0.5 ? side : 1 - side
      // Phones: the panel fills the upper part, so half burst in the gap below it.
      const rise = h * (phone && Math.random() < 0.5 ? rand(0.18, 0.36) : rand(0.5, 0.88))
      rockets.push({
        x: x * w, y: h,
        vx: rand(-20, 20), vy: -Math.sqrt(2 * ROCKET_GRAVITY * rise),
        color: pick(), size: (phone ? 0.5 : 0.7) * rand(0.8, 1.2),
      })
    }

    function burst({ x, y, color, size }: Rocket) {
      glows.push({ x, y, r: 200 * size, age: 0, color })
      const count = w < 768 ? 45 : 70
      const add = (angle: number, v: number, s: Partial<Spark>) => sparks.push({
        x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
        age: 0, life: rand(1.5, 2.4), color, width: 1.7, drag: 0.14, gravity: 45, tail: 0.1, ...s,
      })
      const any = () => Math.random() * Math.PI * 2
      const kind = Math.random()

      if (kind < 0.35) {
        // Golden willow: long drooping trails.
        for (let i = 0; i < count; i++)
          add(any(), 400 * size * Math.sqrt(Math.random()), { color: GOLD, life: rand(2.2, 3.2), gravity: 75, drag: 0.16, tail: 0.22, width: 1.5 })
      } else if (kind < 0.6) {
        // Ring around a contrasting core.
        const core = pick()
        for (let i = 0; i < count * 0.6; i++)
          add((i / (count * 0.6)) * Math.PI * 2, 520 * size * rand(0.97, 1.03), { life: rand(1.7, 2.1), width: 1.9 })
        for (let i = 0; i < count * 0.4; i++) add(any(), 230 * size * Math.sqrt(Math.random()), { color: core })
      } else {
        // Peony in two colours.
        const second = pick()
        for (let i = 0; i < count; i++)
          add(any(), 540 * size * Math.sqrt(rand(0.05, 1)), { color: i % 3 ? color : second })
      }
    }

    function streak(x: number, y: number, dx: number, dy: number, width: number, color: string, alpha: number) {
      ctx!.beginPath()
      ctx!.moveTo(x - dx, y - dy)
      ctx!.lineTo(x, y)
      ctx!.strokeStyle = color
      // Wide and faint underneath for the glow, thin and bright on top.
      ctx!.globalAlpha = alpha * OPACITY * 0.2
      ctx!.lineWidth = width * 3.5
      ctx!.stroke()
      ctx!.globalAlpha = alpha * OPACITY
      ctx!.lineWidth = width
      ctx!.stroke()
    }

    function frame(now: number) {
      // Clamp dt so a backgrounded tab doesn't jump on return.
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx!.clearRect(0, 0, w, h)

      untilNext -= dt
      if (untilNext <= 0) {
        launch()
        untilNext = rand(2, 4)
      }

      glows = glows.filter(g => {
        g.age += dt
        if (g.age >= GLOW_LIFE) return false
        const fade = Math.min(g.age / 0.25, 1) * (1 - g.age / GLOW_LIFE)
        const grad = ctx!.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r)
        grad.addColorStop(0, g.color)
        grad.addColorStop(1, g.color + '00')
        ctx!.globalAlpha = 0.3 * OPACITY * fade
        ctx!.fillStyle = grad
        ctx!.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2)
        return true
      })

      rockets = rockets.filter(r => {
        r.vy += ROCKET_GRAVITY * dt
        r.x += r.vx * dt
        r.y += r.vy * dt
        if (r.vy > -40) {
          burst(r)
          return false
        }
        // Embers falling off the rocket.
        if (Math.random() < dt * 18)
          sparks.push({ x: r.x, y: r.y, vx: rand(-25, 25), vy: rand(0, 50), age: 0, life: rand(0.3, 0.7), color: GOLD, width: 1.4, drag: 0.3, gravity: 90, tail: 0.04 })
        streak(r.x, r.y, r.vx * 0.07, r.vy * 0.07, 1.8, GOLD, 0.8)
        return true
      })

      sparks = sparks.filter(s => {
        s.age += dt
        if (s.age >= s.life) return false
        const drag = Math.pow(s.drag, dt)
        s.vx *= drag
        s.vy = s.vy * drag + s.gravity * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        // Fade out gently over the last two thirds.
        const left = 1 - s.age / s.life
        streak(s.x, s.y, s.vx * s.tail, s.vy * s.tail, s.width, s.color, Math.min(1, left * 1.5))
        return true
      })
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
