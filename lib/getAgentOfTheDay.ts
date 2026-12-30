import { agents, schedule, classicOverrides, dailyPicks, splashConfig, splashFocus, type FrozenPicks } from './gameData'
import { GAME } from './game'
import { addDays } from './scheduleLogic'
import { seedHash } from './seedHash'
import { buildSplashPlan, getSplashDay, type SplashData } from './splashPlan'
import type { Agent } from './types'

export type { FrozenPicks }

// classicOverrides: manual pins for classic mode (date -> agent id), checked before the seeded
// pick. Applied inside buildPickHistory (not layered on top of it) so the
// pin still counts toward the 30-day cooldown for later dates.
//
// dailyPicks: picks already shown to players (date -> agent ids), written by
// scripts/freeze-picks.ts from what is live on main. Any change to the data
// (a new agent, a splash schedule edit) reshuffles every later seeded pick,
// so a frozen day is never recomputed — otherwise a mid-day deploy swaps the
// puzzle under people who already solved it.

export interface PickData extends SplashData {
  classicOverrides: Record<string, string>
  frozen: FrozenPicks
}

const liveData: PickData = { agents, schedule, splashConfig, splashFocus, classicOverrides, frozen: dailyPicks }

export function getAgentOfTheDay(dateStr: string): Agent | null {
  const agentId = getSplashDay(dateStr)?.agentId
  if (!agentId) return null
  return agents.find((a) => a.id === agentId) ?? null
}

/** Returns IDs of splash agents within the last `days` days (including today). */
export function getRecentAgentIds(days: number): Set<string> {
  const result = new Set<string>()
  const now = new Date()
  for (let i = 0; i <= days; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const dateStr = d.toLocaleDateString('en-CA')
    const id = getSplashDay(dateStr)?.agentId
    if (id) result.add(id)
  }
  return result
}

const COOLDOWN_DAYS = 30
// Always start from launch so every date shares the same historical context.
const LAUNCH_DATE = GAME.launchDate

// Agents got several quotes on this date. Before it, each agent's first quote
// is used, so earlier days keep the line they were played with.
const QUOTE_VARIANTS_FROM = '2026-10-14'

const hasQuoteOn = (a: Agent, d: string) => a.quotes.length > 0 && (!a.quotes_from || a.quotes_from <= d)

/** The line quote mode shows for `agent` on `dateStr`. */
export function getQuoteForDay(agent: Agent, dateStr: string): string {
  if (agent.quotes.length === 0) return ''
  if (dateStr < QUOTE_VARIANTS_FROM) return agent.quotes[0]
  return agent.quotes[seedHash(dateStr + 'quote-line') % agent.quotes.length]
}

interface DayPicks { classic: Agent | null; emoji: Agent | null; quote: Agent | null }

/**
 * Builds cooldown-aware picks from LAUNCH_DATE up to and including targetDate.
 * Starting from a fixed origin guarantees every date is globally consistent —
 * calling this for any target always produces the same pick for any given day.
 * O(days_since_launch × COOLDOWN_DAYS) — fast for years.
 */
function buildPickHistory(targetDate: string, data: PickData = liveData): Map<string, DayPicks> {
  const { agents, classicOverrides, frozen } = data
  const byId = (id: string | null) => (id && agents.find(a => a.id === id)) || null
  const history = new Map<string, DayPicks>()
  const splash = buildSplashPlan(targetDate, data)
  let d = LAUNCH_DATE

  while (d <= targetDate) {
    const f = frozen[d]
    if (f) {
      history.set(d, { classic: byId(f.classic), emoji: byId(f.emoji), quote: byId(f.quote) })
      d = addDays(d, 1)
      continue
    }

    const splashId = splash.get(d)?.agentId
    const available = agents.filter(a => !a.available_from || a.available_from <= d)

    const classicRecent = new Set<string>()
    const emojiRecent   = new Set<string>()
    const quoteRecent   = new Set<string>()
    for (let j = 1; j <= COOLDOWN_DAYS; j++) {
      const prev = history.get(addDays(d, -j))
      if (prev?.classic) classicRecent.add(prev.classic.id)
      if (prev?.emoji)   emojiRecent.add(prev.emoji.id)
      if (prev?.quote)   quoteRecent.add(prev.quote.id)
    }

    const cPool  = available.filter(a => a.id !== splashId && !classicRecent.has(a.id))
    const cFinal = cPool.length > 0 ? cPool : available.filter(a => a.id !== splashId)
    const seededClassic = cFinal[seedHash(d + 'classic') % cFinal.length] ?? null
    const classic = classicOverrides[d]
      ? agents.find(a => a.id === classicOverrides[d]) ?? seededClassic
      : seededClassic

    const ePool  = available.filter(a => a.id !== splashId && a.id !== classic?.id && !emojiRecent.has(a.id))
    const eFinal = ePool.length > 0 ? ePool : available.filter(a => a.id !== splashId && a.id !== classic?.id)
    const emoji  = eFinal[seedHash(d + 'emoji') % eFinal.length] ?? null

    const qPool  = available.filter(a => hasQuoteOn(a, d) && a.id !== splashId && a.id !== classic?.id && a.id !== emoji?.id && !quoteRecent.has(a.id))
    const qFinal = qPool.length > 0 ? qPool : available.filter(a => hasQuoteOn(a, d) && a.id !== splashId && a.id !== classic?.id && a.id !== emoji?.id)
    const quote  = qFinal[seedHash(d + 'quote') % qFinal.length] ?? null

    history.set(d, { classic, emoji, quote })
    d = addDays(d, 1)
  }

  return history
}

/** Agent ids picked per date, launch through `targetDate`, from the given data. */
export function computePickIds(targetDate: string, data: PickData): FrozenPicks {
  const out: FrozenPicks = {}
  for (const [d, p] of buildPickHistory(targetDate, data)) {
    out[d] = { classic: p.classic?.id ?? null, emoji: p.emoji?.id ?? null, quote: p.quote?.id ?? null }
  }
  return out
}

/**
 * Returns a deterministic, mode-specific agent for the given date.
 * Splash comes from lib/splashPlan.ts.
 * Classic/emoji/quote use a seeded pick with a 30-day cooldown so
 * the same agent cannot repeat within the window across each mode.
 */
export function getAgentForMode(mode: string, dateStr: string): Agent | null {
  if (mode === 'splash') return getAgentOfTheDay(dateStr)

  const history = buildPickHistory(dateStr)
  const today   = history.get(dateStr)

  if (mode === 'classic') return today?.classic ?? null
  if (mode === 'emoji')   return today?.emoji   ?? null
  if (mode === 'quote')   return today?.quote   ?? null

  return null
}
