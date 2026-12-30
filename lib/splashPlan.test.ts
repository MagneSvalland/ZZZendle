import { describe, it, expect } from 'vitest'
import zzzAgents from '@/data/agents.json'
import zzzSchedule from '@/data/schedule.json'
import zzzConfig from '@/data/splash-config.json'
import zzzFocus from '@/data/splash-focus.json'
import wuwaAgents from '@/data/wuwa/agents.json'
import wuwaSchedule from '@/data/wuwa/schedule.json'
import wuwaConfig from '@/data/wuwa/splash-config.json'
import wuwaFocus from '@/data/wuwa/splash-focus.json'
import { AUTO_FROM, buildSplashPlan, type SplashData } from './splashPlan'
import { addDays } from './scheduleLogic'

const load = (agents: unknown, schedule: unknown, splashConfig: unknown, splashFocus: unknown) =>
  ({ agents, schedule, splashConfig, splashFocus }) as Required<SplashData>
const games = {
  ZZZ: load(zzzAgents, zzzSchedule, zzzConfig, zzzFocus),
  WuWa: load(wuwaAgents, wuwaSchedule, wuwaConfig, wuwaFocus),
}
const END = '2028-12-31'
const autoDays = (data: SplashData, end = END) => [...buildSplashPlan(end, data)].filter(([d]) => d >= AUTO_FROM)

describe.each(Object.entries(games))('automatic splash: %s', (_, data) => {
  const pictures = data.agents.flatMap(a => [a.splash_image!, ...(a.alt_splash_images ?? [])])
  const days = autoDays(data)

  it('has zoom points for every picture', () => {
    expect(pictures.filter(p => !data.splashFocus[p]?.length)).toEqual([])
  })

  it('fills every day with a picture of that day\'s character', () => {
    let d = AUTO_FROM
    for (const [date, day] of days) {
      expect(date).toBe(d)
      const agent = data.agents.find(a => a.id === day.agentId)!
      expect([agent.splash_image, ...(agent.alt_splash_images ?? [])], date).toContain(day.portrait)
      d = addDays(d, 1)
    }
    expect(d).toBe(addDays(END, 1))
  })

  it('leaves the schedule alone and spaces out its own picks', () => {
    const last = Object.keys(data.schedule).sort().at(-1)!
    const picks = days.map(([, day]) => day.agentId)
    days.forEach(([date, day], i) => {
      if (data.schedule[date]) expect(day.agentId, date).toBe(data.schedule[date])
      else if (date > last) {
        const gap = data.agents.find(a => a.id === day.agentId)!.splash_boost ? 22 : 35
        expect(picks.slice(Math.max(0, i - gap), i), date).not.toContain(day.agentId)
      }
    })
  })

  it('shows every picture, skins included, and never the same crop twice in a row', () => {
    expect(pictures.filter(p => !days.some(([, day]) => day.portrait === p))).toEqual([])
    for (const p of pictures) {
      const own = days.filter(([d, day]) => day.portrait === p && data.splashConfig[d]?.focus == null).map(([, v]) => `${v.x},${v.y}`)
      if (data.splashFocus[p].length > 1) own.slice(1).forEach((c, i) => expect(c, p).not.toBe(own[i]))
    }
  })

  it('shows boosted characters more often, without dropping the others', () => {
    const last = Object.keys(data.schedule).sort().at(-1)!
    const count = (id: string) => days.filter(([d, day]) => d > last && day.agentId === id).length
    const average = (list: typeof data.agents) => list.reduce((n, a) => n + count(a.id), 0) / list.length
    const boosted = data.agents.filter(a => a.splash_boost)
    const others = data.agents.filter(a => !a.splash_boost)
    expect(average(boosted)).toBeGreaterThan(average(others) * 1.3)
    expect(others.filter(a => count(a.id) === 0).map(a => a.id)).toEqual([])
  })

  it('gives skins at least as many turns as the default art', () => {
    for (const a of data.agents.filter(a => a.alt_splash_images?.length)) {
      const own = days.filter(([d, day]) => day.agentId === a.id && !data.splashConfig[d])
      const defaults = own.filter(([, day]) => day.portrait === a.splash_image).length
      expect(own.length - defaults, a.id).toBeGreaterThanOrEqual(defaults)
    }
  })

  it('gives the same answer however far ahead it is asked', () => {
    const short = buildSplashPlan('2027-06-01', data)
    const long = buildSplashPlan(END, data)
    for (const [d, day] of short) expect(long.get(d)).toEqual(day)
  })

  it('puts a new character on its release day', () => {
    const newcomer = { ...data.agents[0], id: 'newcomer', available_from: '2027-01-20' }
    const plan = buildSplashPlan('2027-02-10', { ...data, agents: [...data.agents, newcomer] })
    const shown = [...plan].filter(([, day]) => day.agentId === 'newcomer').map(([d]) => d)
    expect(shown).toEqual(['2027-01-20'])
  })
})
