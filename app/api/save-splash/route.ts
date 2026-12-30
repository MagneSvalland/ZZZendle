import { NextRequest, NextResponse } from 'next/server'
import { exec } from 'child_process'
import { writeFile } from 'fs/promises'
import path from 'path'
import { promisify } from 'util'
import { compactFutureSchedule, dropMismatchedSplash, fillGaps, portraitsByAgent, remapDates } from '@/lib/scheduleLogic'
import { agents, DATA_DIR } from '@/lib/gameData'
import { IS_WUWA } from '@/lib/game'
import { getEffectiveDate } from '@/lib/date'
import { isDevRequest } from '@/lib/devAuth'
import { getSplashDay } from '@/lib/splashPlan'

const execAsync = promisify(exec)

export async function POST(req: NextRequest) {
  if (!isDevRequest(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }
  const { splashConfig, extSchedule, removeDates, agentOverride, clearDates } = await req.json()
  const toRemove: string[] = Array.isArray(removeDates) ? removeDates : []
  const overrides: Record<string, string> = agentOverride ?? {}

  const root = path.join(process.cwd())
  const splashPath = path.join(root, DATA_DIR, 'splash-config.json')
  const schedulePath = path.join(root, DATA_DIR, 'schedule.json')

  // Set once the data files are written — a later git failure must still
  // tell the client its staged days landed, or a retry re-adds them.
  let written = false
  try {
    const { readFile } = await import('fs/promises')

    // Merge with what's already on disk instead of replacing the file
    // wholesale — the browser's local `splashConfig` only reflects what that
    // session has loaded/edited, so a blind overwrite silently discards any
    // entries written by other sessions (or edited directly) since this page
    // was last loaded.
    const existingSplash = JSON.parse(await readFile(splashPath, 'utf-8').catch(() => '{}'))
    let mergedSplash = { ...existingSplash, ...splashConfig }
    for (const d of [...toRemove, ...(clearDates ?? [])]) delete mergedSplash[d]

    const hasExt = extSchedule && Object.keys(extSchedule).length > 0
    const hasOverrides = Object.keys(overrides).length > 0
    let compactedSchedule: Record<string, string> | null = null
    if (hasExt || toRemove.length > 0 || hasOverrides) {
      const existing = JSON.parse(await readFile(schedulePath, 'utf-8'))
      let merged: Record<string, string> = { ...existing, ...(extSchedule ?? {}) }
      // Reassign which agent sits on an already-scheduled date — e.g. from
      // the ◀ ▶ swap arrows. Applied after merging in new ext days, before
      // removals, so a removed date always ends up gone regardless of order.
      for (const [date, agentId] of Object.entries(overrides)) merged[date] = agentId
      merged = fillGaps(merged, getEffectiveDate(), d => getSplashDay(d)?.agentId)
      for (const d of toRemove) delete merged[d]
      // Close whatever gap the removal (or anything else) left behind —
      // every day from today onward packs back-to-back, so e.g. removing a
      // middle day's agent shifts every later day up by one instead of
      // leaving that day blank. Per-day splash-config entries move with
      // their day so a shifted day keeps its saved zoom focus.
      const { schedule: compacted, dateMap } = compactFutureSchedule(merged, getEffectiveDate())
      compactedSchedule = compacted
      mergedSplash = remapDates(mergedSplash, dateMap)
    }

    const finalSchedule = compactedSchedule ?? JSON.parse(await readFile(schedulePath, 'utf-8'))
    mergedSplash = dropMismatchedSplash(mergedSplash, finalSchedule, portraitsByAgent(agents), getEffectiveDate())

    const sortedSplash = Object.fromEntries(
      Object.entries(mergedSplash).sort(([a], [b]) => a.localeCompare(b))
    )
    await writeFile(splashPath, JSON.stringify(sortedSplash, null, 2))

    if (compactedSchedule) {
      const sorted = Object.fromEntries(
        Object.entries(compactedSchedule).sort(([a], [b]) => a.localeCompare(b))
      )
      await writeFile(schedulePath, JSON.stringify(sorted, null, 2))
    }
    written = true

    // Lock today's and tomorrow's classic/emoji/quote answers (from what is
    // live on main) before this schedule change ships — a new splash agent
    // reshuffles every unfrozen seeded pick.
    await execAsync('npm run freeze-picks', { cwd: root })

    // WuWa saves only write the files; committing and pushing them is manual.
    if (IS_WUWA) return NextResponse.json({ ok: true })

    await execAsync('git add data/splash-config.json data/schedule.json data/daily-picks.json', { cwd: root })
    await execAsync('git commit -m "data: sync splash config from admin panel"', { cwd: root })
    await execAsync('git push', { cwd: root })

    return NextResponse.json({ ok: true })
  } catch (err) {
    // exec errors only say "Command failed: <cmd>" in their first line —
    // git's actual reason is in stderr, which is what's worth showing.
    const stderr = (err as { stderr?: string })?.stderr?.trim()
    const msg = stderr || (err instanceof Error ? err.message : String(err))
    return NextResponse.json({ ok: false, error: msg, written }, { status: 500 })
  }
}

