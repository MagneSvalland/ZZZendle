import { describe, it, expect } from 'vitest'
import { existsSync } from 'fs'
import path from 'path'
import agentsData from '@/data/wuwa/agents.json'
import schedule from '@/data/wuwa/schedule.json'
import type { Agent } from './types'
import { computePickIds } from './getAgentOfTheDay'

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

  it('fills classic, emoji and quote every day with different resonators', () => {
    const picks = computePickIds('2026-12-31', { agents, schedule, classicOverrides: {}, frozen: {} })
    for (const p of Object.values(picks)) {
      expect(p.classic && p.emoji && p.quote).toBeTruthy()
      expect(new Set([p.classic, p.emoji, p.quote]).size).toBe(3)
    }
  })
})
