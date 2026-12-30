// Runs Splash mode by itself: who, which picture (default or skin) and which
// part of it to zoom in on, for any date. The result only depends on the date
// and the data files, so every visitor gets the same puzzle and nobody has to
// plan ahead.
//
// Anything set by hand still wins:
//   schedule.json       date -> character
//   splash-config.json  date -> picture, and optionally the zoom point
//
// What it does on its own:
//   - character: one that hasn't been shown for a long time. Those marked
//     splash_boost in agents.json come back sooner and are picked more often
//   - a character with an available_from date gets that day (or the first one
//     after it), even if someone else was scheduled
//   - picture: a character's default art and skins take turns, with at least
//     two skin turns for each turn of the default art
//   - zoom point: each picture rotates through its points in splash-focus.json
import { agents, schedule, splashConfig, splashFocus } from './gameData'
import { GAME } from './game'
import { addDays, type SplashConfig } from './scheduleLogic'
import { seedHash } from './seedHash'
import type { Agent } from './types'

/** Portrait path -> zoom points, [x, y] in % (scripts/build-splash-focus.mjs). */
export type SplashFocus = Record<string, [number, number][]>

export interface SplashDay { agentId: string; portrait: string | null; x: number; y: number }

export interface SplashData {
  agents: Agent[]
  schedule: Record<string, string>
  splashConfig?: SplashConfig
  splashFocus?: SplashFocus
}

// Earlier days keep the picture and crop they were played with.
export const AUTO_FROM = '2027-01-01'
/** Share of the characters that must have been shown since someone's last turn. */
const COOLDOWN_SHARE = 0.7
/** The same for characters with splash_boost, who also get this many tickets in the draw. */
const BOOST_COOLDOWN_SHARE = 0.45
const BOOST_TICKETS = 2
/** Skin turns between two turns of the default art. */
const SKINS_PER_DEFAULT = 2

const picturesOf = (a: Agent) => [...(a.alt_splash_images ?? []), a.splash_image].filter((p): p is string => !!p)

/** The character's own default point ("center 60%" or "50% 42%"). */
function defaultPoint(a: Agent): [number, number] {
  const m = a.splash_focus?.match(/^(?:center|([\d.]+)%)\s+([\d.]+)%$/)
  return m ? [m[1] ? parseFloat(m[1]) : 50, parseFloat(m[2])] : [50, 65]
}

export function buildSplashPlan(through: string, data: SplashData): Map<string, SplashDay> {
  const { agents, schedule, splashConfig = {}, splashFocus = {} } = data
  const byId = new Map(agents.map(a => [a.id, a]))
  const scheduled = new Set(Object.values(schedule))
  const newcomers = agents.filter(a => a.available_from && a.available_from >= AUTO_FROM && !scheduled.has(a.id))
  const plan = new Map<string, SplashDay>()
  const agentLast = new Map<string, number>()
  const pictureLast = new Map<string, number>()
  const pictureCount = new Map<string, number>()
  const skinRun = new Map<string, number>() // skin turns since the default art

  const pickAgent = (d: string, day: number): Agent | undefined => {
    const pool = agents.filter(a => a.splash_image && (!a.available_from || a.available_from <= d))
    const rested = pool.filter(a => {
      const cooldown = Math.floor(pool.length * (a.splash_boost ? BOOST_COOLDOWN_SHARE : COOLDOWN_SHARE))
      return day - (agentLast.get(a.id) ?? -Infinity) > cooldown
    })
    const tickets = rested.flatMap(a => Array<Agent>(a.splash_boost ? BOOST_TICKETS : 1).fill(a))
    return tickets[seedHash(d + 'splash') % tickets.length]
  }

  for (let d = GAME.launchDate, day = 0; d <= through; d = addDays(d, 1), day++) {
    const auto = d >= AUTO_FROM
    const agent = (auto && newcomers.find(a => a.available_from! <= d && !agentLast.has(a.id)))
      || byId.get(schedule[d])
      || (auto ? pickAgent(d, day) : undefined)
    if (!agent) continue

    const pictures = picturesOf(agent)
    const manual = splashConfig[d] && pictures.includes(splashConfig[d].portrait) ? splashConfig[d] : undefined
    let portrait = manual?.portrait ?? agent.splash_image
    if (!manual && auto && agentLast.has(agent.id)) {
      // Longest ago first. Skins are listed before the default art, so one
      // that has never been shown comes up at the character's next turn.
      const last = (p: string) => pictureLast.get(p) ?? -1
      const skins = pictures.filter(p => p !== agent.splash_image)
      const skinsOnly = skins.length > 0 && (skinRun.get(agent.id) ?? 0) < SKINS_PER_DEFAULT
      const options = skinsOnly ? skins : pictures
      portrait = options.reduce((a, b) => (last(b) < last(a) ? b : a), options[0])
    }

    let [x, y] = defaultPoint(agent)
    const points = portrait ? splashFocus[portrait] ?? [] : []
    if (manual?.focus != null) [x, y] = [manual.focusX ?? 50, manual.focus]
    else if (auto && points.length > 0) [x, y] = points[(pictureCount.get(portrait!) ?? 0) % points.length]

    plan.set(d, { agentId: agent.id, portrait, x, y })
    agentLast.set(agent.id, day)
    if (portrait) {
      skinRun.set(agent.id, portrait === agent.splash_image ? 0 : (skinRun.get(agent.id) ?? 0) + 1)
      pictureLast.set(portrait, day)
      // A zoom point set by hand doesn't use up a turn in the rotation.
      if (manual?.focus == null) pictureCount.set(portrait, (pictureCount.get(portrait) ?? 0) + 1)
    }
  }
  return plan
}

let livePlan = new Map<string, SplashDay>()
let liveThrough = ''

/** Today's (or any date's) splash puzzle. Null before launch. */
export function getSplashDay(date: string): SplashDay | null {
  if (date > liveThrough) {
    livePlan = buildSplashPlan(date, { agents, schedule, splashConfig, splashFocus })
    liveThrough = date
  }
  return livePlan.get(date) ?? null
}

/**
 * What to show for a given character, also when it isn't that date's answer
 * (debug, an older saved round). Pass `picture` to ask for a specific one.
 */
export function getSplashView(agent: Agent, date: string, picture?: string | null): { portrait: string | null; x: number; y: number } {
  const day = getSplashDay(date)
  if (day?.agentId === agent.id && (!picture || day.portrait === picture)) return day
  const portrait = picture ?? agent.splash_image ?? agent.alt_splash_images?.[0] ?? null
  const [x, y] = (portrait && splashFocus[portrait]?.[0]) || defaultPoint(agent)
  return { portrait, x, y }
}
