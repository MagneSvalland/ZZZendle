// Freezes classic/emoji/quote picks through tomorrow (ET) into the active
// game's daily-picks.json (data/ for ZZZ, data/wuwa/ for WuWa). Picks come from origin/main's data — what players
// are being served right now — not from this branch's possibly edited data,
// so freezing before a data change locks in today's puzzle as it is live.
// Existing entries are never overwritten.
//
// Splash days that were picked automatically are locked the same way, by
// writing them to schedule.json and splash-config.json.
//
//   npm run freeze-picks   (does both games; also runs as part of `npm run dev`)
import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import { computePickIds, type FrozenPicks } from '@/lib/getAgentOfTheDay'
import { getEffectiveDate } from '@/lib/date'
import { DATA_DIR } from '@/lib/gameData'
import { AUTO_FROM, buildSplashPlan } from '@/lib/splashPlan'
import type { Agent } from '@/lib/types'

const ROOT = path.resolve(__dirname, '..')
const OUT = path.join(ROOT, DATA_DIR, 'daily-picks.json')
const REF = 'origin/main'

// Runs on every `npm run dev` and admin-panel save, so being offline or
// outside a clone only skips the freeze — it never blocks the caller.
try {
  execSync('git fetch -q origin main', { cwd: ROOT, stdio: 'ignore' })
} catch {
  console.warn('freeze-picks: git fetch failed, using the last fetched origin/main')
}
const show = (file: string) =>
  execSync(`git show ${REF}:${DATA_DIR}/${file}`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
const fromMain = (file: string, fallback?: string) => {
  try {
    return JSON.parse(show(file))
  } catch (err) {
    if (fallback !== undefined) return JSON.parse(fallback)
    throw err
  }
}

let mainAgents: Agent[], mainSchedule: Record<string, string>
try {
  mainAgents = fromMain('agents.json')
  mainSchedule = fromMain('schedule.json')
} catch {
  console.warn(`freeze-picks: can't read ${REF}, skipping`)
  process.exit(0)
}

const tomorrow = new Date(getEffectiveDate() + 'T12:00:00')
tomorrow.setDate(tomorrow.getDate() + 1)
const through = tomorrow.toLocaleDateString('en-CA')

const mainSplash = {
  agents: mainAgents,
  schedule: mainSchedule,
  splashConfig: fromMain('splash-config.json', '{}'),
  splashFocus: fromMain('splash-focus.json', '{}'),
}

const existing: FrozenPicks = JSON.parse(fs.readFileSync(OUT, 'utf8'))
const live = computePickIds(through, {
  ...mainSplash,
  classicOverrides: fromMain('classic-overrides.json', '{}'),
  frozen: fromMain('daily-picks.json', '{}'),
})

const merged: FrozenPicks = { ...live, ...existing }
const dates = Object.keys(merged).sort()
// One line per day keeps the file (and its diffs) readable.
const lines = dates.map(d => `  ${JSON.stringify(d)}: ${JSON.stringify(merged[d])}`)
fs.writeFileSync(OUT, `{\n${lines.join(',\n')}\n}\n`)
console.log(`${DATA_DIR}/daily-picks.json: frozen through ${through} (${dates.length - Object.keys(existing).length} new days)`)

// Nothing to lock until automatic splash (splash-focus.json) is live on main.
if (Object.keys(mainSplash.splashFocus).length > 0) {
  const plan = buildSplashPlan(through, mainSplash)
  const lock = <T>(file: string, value: (d: string) => T | undefined) => {
    const full = path.join(ROOT, DATA_DIR, file)
    const current: Record<string, T> = JSON.parse(fs.readFileSync(full, 'utf8'))
    const added = [getEffectiveDate(), through].filter(d => d >= AUTO_FROM && !current[d] && value(d))
    if (added.length === 0) return
    for (const d of added) current[d] = value(d)!
    const sorted = Object.fromEntries(Object.entries(current).sort(([a], [b]) => a.localeCompare(b)))
    fs.writeFileSync(full, JSON.stringify(sorted, null, 2))
  }
  const schedule = () => JSON.parse(fs.readFileSync(path.join(ROOT, DATA_DIR, 'schedule.json'), 'utf8'))
  lock('schedule.json', d => plan.get(d)?.agentId)
  lock('splash-config.json', d => {
    const day = plan.get(d)
    // Skip a day this branch gave to someone else by hand.
    if (!day?.portrait || schedule()[d] !== day.agentId) return undefined
    return { portrait: day.portrait, focus: day.y, focusX: day.x }
  })
}
