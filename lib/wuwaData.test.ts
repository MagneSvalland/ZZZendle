import { describe, it, expect } from 'vitest'
import { existsSync } from 'fs'
import path from 'path'
import agentsData from '@/data/wuwa/agents.json'
import schedule from '@/data/wuwa/schedule.json'
import splashConfig from '@/data/wuwa/splash-config.json'
import dailyPicksData from '@/data/wuwa/daily-picks.json'
import type { Agent } from './types'
import { computePickIds, type FrozenPicks } from './getAgentOfTheDay'
import { getEffectiveDate } from './date'

const agents = agentsData as unknown as Agent[]
const ids = new Set(agents.map(a => a.id))
const inPublic = (p: string | null) => !!p && existsSync(path.join(process.cwd(), 'public', p))

describe('WuWa data', () => {
  it('has unique ids', () => {
    expect(ids.size).toBe(agents.length)
  })

  it('gives every resonator images, quotes, five emojis and all classic columns', () => {
    const broken = agents.filter(a =>
      !inPublic(a.icon_image) || !inPublic(a.splash_image) ||
      !inPublic(a.splash_full_images?.[a.splash_image!] ?? null) ||
      a.quotes.length < 2 || a.quotes.some(q => !q.trim()) || a.emojis.length !== 5 ||
      !a.faction || !a.attribute || !a.specialty || !a.rank || !a.gender || !/^\d+\.\d+$/.test(a.release_version))
    expect(broken.map(a => a.name)).toEqual([])
  })

  it('only schedules resonators that exist', () => {
    expect(Object.values(schedule).filter(id => !ids.has(id))).toEqual([])
  })

  it('only plans outfits that belong to that day\'s answer and have both images', () => {
    for (const [date, day] of Object.entries(splashConfig)) {
      const agent = agents.find(a => a.id === (schedule as Record<string, string>)[date])
      expect([agent?.splash_image, ...(agent?.alt_splash_images ?? [])], date).toContain(day.portrait)
    }
    const outfits = agents.flatMap(a => (a.alt_splash_images ?? []).map(src => [src, a.splash_full_images?.[src] ?? null]))
    expect(outfits.filter(([cutout, full]) => !inPublic(cutout) || !inPublic(full))).toEqual([])
    // The reveal should only say the resonator's name, not the outfit's.
    expect(agents.filter(a => a.alt_splash_names).map(a => a.name)).toEqual([])
  })

  it('fills classic, emoji and quote every day with different resonators', () => {
    const picks = computePickIds('2026-12-31', { agents, schedule, classicOverrides: {}, frozen: {} })
    for (const p of Object.values(picks)) {
      expect(p.classic && p.emoji && p.quote).toBeTruthy()
      expect(new Set([p.classic, p.emoji, p.quote]).size).toBe(3)
    }
  })
})

describe('WuWa frozen daily picks', () => {
  const frozen = dailyPicksData as FrozenPicks
  const dates = Object.keys(frozen).sort()
  const splash = schedule as Record<string, string>

  // Same rule as ZZZ (getAgentOfTheDay.test.ts): required on PRs that change the data.
  it.runIf(process.env.CHECK_FROZEN_PICKS)('covers today and tomorrow (ET) - run `npm run freeze-picks` before changing data', () => {
    const tomorrow = new Date(getEffectiveDate() + 'T12:00:00')
    tomorrow.setDate(tomorrow.getDate() + 1)
    expect(dates.at(-1)! >= tomorrow.toLocaleDateString('en-CA')).toBe(true)
  })

  it('only uses resonators that exist and never that day\'s splash answer', () => {
    expect(dates.length).toBeGreaterThan(0)
    for (const d of dates) {
      for (const id of Object.values(frozen[d])) {
        expect(ids.has(id!), `${d}: ${id}`).toBe(true)
        expect(id, `${d} clashes with splash`).not.toBe(splash[d])
      }
    }
  })

  it('stays put when a resonator is added or the splash schedule changes', () => {
    const newcomer = { ...agents[0], id: 'newcomer', available_from: dates[0] }
    const picks = computePickIds(dates.at(-1)!, {
      agents: [...agents, newcomer],
      schedule: Object.fromEntries(Object.keys(splash).map(d => [d, 'newcomer'])),
      classicOverrides: {},
      frozen,
    })
    for (const d of dates) expect(picks[d]).toEqual(frozen[d])
  })
})
