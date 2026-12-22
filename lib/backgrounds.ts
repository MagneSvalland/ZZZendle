import { IS_WUWA } from './game'

// Single source of truth for the selectable page backgrounds. Shared by the
// root layout (server-rendered initial background) and BackgroundManager
// (the picker), so the first paint already shows the default and visitors
// don't download a background that gets swapped out immediately.
//
// On each game update: add the new agent's background, then set DEFAULT_KEY
// and FORCE_VERSION (in BackgroundManager) to its key.

export type BackgroundOption = {
  key: string
  label: string
  url: string
  /** Horizontal position in %, wide screens: keeps the character beside the game panel. */
  x?: number
  /** Same for portrait screens, where only a narrow slice shows: centers the character. */
  xNarrow?: number
}

const ZZZ_BACKGROUNDS: BackgroundOption[] = [
  { key: 'sunbringer', label: 'Sunbringer', url: '/sunbringer_background.webp' },
  { key: 'severian', label: 'Severian', url: '/severian_background.webp' },
  { key: 'phoenix', label: 'Phoenix', url: '/phoenix_background.jpeg' },
  { key: 'roxy', label: 'Roxy', url: '/roxy_background_2.jpeg' },
  { key: 'claret', label: 'Claret', url: '/claret_background.png' },
  { key: 'wise', label: 'Wise', url: '/wise_background.jpeg' },
  { key: 'remielle', label: 'Remielle', url: '/remielle_background.jpeg' },
  { key: 'original', label: 'Original', url: '/dhs8uis-2c9f5bda-287e-42a7-8d63-a51df778ead7.png' },
]

const wuwaBg = (key: string, label: string, x: number, xNarrow: number): BackgroundOption =>
  ({ key, label, url: `/images/wuwa/bg/${key}.webp`, x, xNarrow })

// Official character art from Kuro Games' site and the game itself.
const WUWA_BACKGROUNDS: BackgroundOption[] = [
  wuwaBg('anna-kv', 'Anna', 0, 9),
  wuwaBg('hsin', 'Hsin', 0, 66),
  wuwaBg('changli-fireworks', 'Changli', 0, 8),
  wuwaBg('lucy', 'Lucy', 0, 8),
  wuwaBg('carlotta-swim', 'Carlotta', 100, 97),
  wuwaBg('hsin-sky', 'Hsin and Suoming', 25, 82),
]

export const BACKGROUNDS = IS_WUWA ? WUWA_BACKGROUNDS : ZZZ_BACKGROUNDS

export const DEFAULT_KEY = IS_WUWA ? 'anna-kv' : 'sunbringer'

export const DEFAULT_BG = BACKGROUNDS.find(b => b.key === DEFAULT_KEY) ?? BACKGROUNDS[0]

/** Inline style for the background layer; .bg-image in globals.css picks the position. */
export function backgroundVars(bg: BackgroundOption): Record<string, string> {
  return {
    'background-image': `url("${bg.url}")`,
    '--bg-x': `${bg.x ?? 50}%`,
    '--bg-x-narrow': `${bg.xNarrow ?? 50}%`,
  }
}
