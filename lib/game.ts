// Which game this build is for. One codebase, two sites: ZZZ is the default,
// NEXT_PUBLIC_GAME=wuwa (npm run dev:wuwa) switches the data, theme and texts.
// Everything game-specific that isn't per-character data belongs here.

export const IS_WUWA = process.env.NEXT_PUBLIC_GAME === 'wuwa'

export interface GameConfig {
  id: 'zzz' | 'wuwa'
  /** Site name, also used in share texts. */
  siteName: string
  gameName: string
  /** Short form for headings ("ZZZ Quote Mode"). */
  shortName: string
  publisher: string
  /** What a playable character is called, singular. */
  noun: string
  /** Prefix of every localStorage key and cookie, so the games never read each other's saves. */
  storagePrefix: string
  /** First puzzle day: picks and puzzle numbers count from here. */
  launchDate: string
  labels: { faction: string; attribute: string; specialty: string }
  rankLabel: (rank: string) => string
  /** Small icon shown next to an attribute or specialty value, if the game has them. */
  valueIcon: (value: string) => string | null
  siteUrl: string
  devUrl: string
  /** Whether siteUrl is up, so the other sites can link to it. */
  live: boolean
  /** Banner picture and button colour of this game's card on the other sites. */
  card: string
  accent: string
}

const ZZZ: GameConfig = {
  id: 'zzz',
  siteName: 'ZZZendle',
  gameName: 'Zenless Zone Zero',
  shortName: 'ZZZ',
  publisher: 'HoYoverse',
  noun: 'agent',
  storagePrefix: 'zzzendle',
  launchDate: '2026-06-20',
  labels: { faction: 'Faction', attribute: 'Element', specialty: 'Specialty' },
  rankLabel: r => `${r}-Rank`,
  valueIcon: () => null,
  siteUrl: 'https://www.zzzendle.com',
  devUrl: 'http://localhost:3000',
  live: true,
  card: '/images/cards/zzz.webp',
  accent: '#facc15',
}

const WUWA_ICONS = new Set([
  'Aero', 'Electro', 'Fusion', 'Glacio', 'Havoc', 'Spectro',
  'Broadblade', 'Gauntlets', 'Pistols', 'Rectifier', 'Sword',
])

const WUWA: GameConfig = {
  id: 'wuwa',
  siteName: 'WuWandle',
  gameName: 'Wuthering Waves',
  shortName: 'WuWa',
  publisher: 'Kuro Games',
  noun: 'resonator',
  storagePrefix: 'wuwandle',
  launchDate: '2026-12-01',
  labels: { faction: 'Region', attribute: 'Attribute', specialty: 'Weapon' },
  rankLabel: r => `${r}★`,
  valueIcon: v => (WUWA_ICONS.has(v) ? `/images/wuwa/ui/${v}.webp` : null),
  // Planned address. Set live to true once the site is up there; until then
  // the link to it only shows in local development.
  siteUrl: 'https://wuwa.zzzendle.com',
  devUrl: 'http://localhost:3001',
  live: false,
  card: '/images/cards/wuwa.webp',
  accent: '#e2c88c',
}

/** Every game, in the order the switcher shows them. */
export const GAMES: GameConfig[] = [ZZZ, WUWA]

export const GAME: GameConfig = IS_WUWA ? WUWA : ZZZ

/** Where to link to a game: its local server in development, its site otherwise. */
export const siteHref = (g: GameConfig) => (process.env.NODE_ENV === 'development' ? g.devUrl : g.siteUrl)

export const storageKey = (key: string) => `${GAME.storagePrefix}-${key}`
