// The active game's data files (see lib/game.ts). Import data from here, not
// from '@/data/...', or the WuWa build ends up showing ZZZ agents.
import { IS_WUWA } from './game'
import type { Agent } from './types'
import zzzAgents from '@/data/agents.json'
import zzzSchedule from '@/data/schedule.json'
import zzzOverrides from '@/data/classic-overrides.json'
import zzzPicks from '@/data/daily-picks.json'
import zzzSprite from '@/data/agent-icon-sprite.json'
import wuwaAgents from '@/data/wuwa/agents.json'
import wuwaSchedule from '@/data/wuwa/schedule.json'
import wuwaOverrides from '@/data/wuwa/classic-overrides.json'
import wuwaPicks from '@/data/wuwa/daily-picks.json'
import wuwaSprite from '@/data/wuwa/agent-icon-sprite.json'

export type FrozenPicks = Record<string, { classic: string | null; emoji: string | null; quote: string | null }>

interface IconSprite { url: string; cols: number; rows: number; index: Record<string, number> }

export const agents = (IS_WUWA ? wuwaAgents : zzzAgents) as Agent[]
export const schedule = (IS_WUWA ? wuwaSchedule : zzzSchedule) as Record<string, string>
export const classicOverrides = (IS_WUWA ? wuwaOverrides : zzzOverrides) as Record<string, string>
export const dailyPicks = (IS_WUWA ? wuwaPicks : zzzPicks) as FrozenPicks
export const iconSprite = (IS_WUWA ? wuwaSprite : zzzSprite) as IconSprite

/** Folder of the active game's data files, relative to the project root. */
export const DATA_DIR = IS_WUWA ? 'data/wuwa' : 'data'
