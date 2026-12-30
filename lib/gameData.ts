// The active game's data files (see lib/game.ts). Import data from here, not
// from '@/data/...', or the WuWa build ends up showing ZZZ agents.
//
// 'active-game-data' is an alias for ./data/zzz or ./data/wuwa (next.config.ts,
// vitest.config.ts), so each site only ships its own data.
import { IS_WUWA } from './game'
import type { Agent } from './types'
import type { SplashConfig } from './scheduleLogic'
import type { SplashFocus } from './splashPlan'
import * as data from 'active-game-data'

export type FrozenPicks = Record<string, { classic: string | null; emoji: string | null; quote: string | null }>

interface IconSprite { url: string; cols: number; rows: number; index: Record<string, number> }

export const agents = data.agents as Agent[]
export const schedule = data.schedule as Record<string, string>
export const classicOverrides = data.classicOverrides as Record<string, string>
export const dailyPicks = data.dailyPicks as FrozenPicks
export const splashConfig = data.splashConfig as SplashConfig
export const splashFocus = data.splashFocus as unknown as SplashFocus
export const iconSprite = data.iconSprite as IconSprite

/** Folder of the active game's data files, relative to the project root. */
export const DATA_DIR = IS_WUWA ? 'data/wuwa' : 'data'
