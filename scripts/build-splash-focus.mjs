// Finds good zoom points for Splash mode in every portrait and skin, so a new
// picture works without anyone picking a point by hand. Several per picture,
// so the same picture doesn't start on the same crop every time.
//
// Runs automatically before `npm run dev` and `npm run build`. Only pictures
// missing from splash-focus.json are analysed: points already in the file have
// been looked over (or edited by hand) and are never touched. To redo a
// picture, delete its entry and run: npm run splash-focus
//
// A point is [x, y] in % as used by CSS background-position.

import sharp from 'sharp'
import { readFile, writeFile } from 'fs/promises'
import path from 'path'

const ROOT = process.cwd()
// Same switch as lib/game.ts
const DATA_DIR = process.env.NEXT_PUBLIC_GAME === 'wuwa' ? 'data/wuwa' : 'data'
const OUT = path.join(ROOT, DATA_DIR, 'splash-focus.json')

const W = 260 // analysis width
const ZOOM = 5.2 // the first, tightest zoom: SPLASH_ZOOM_LEVELS[0] in lib/splashZoom.ts
const POINTS = 4
/** At least this much of the crop must be the character, not empty background. */
const MIN_COVERAGE = 0.93
// A crop must never show the whole face: that gives the answer away at once.
// Faces can't be detected reliably here, so stay well below where they usually
// are. (Hand-checked points in the file may be higher up.)
const Y_MIN = 42
const Y_MAX = 88

async function findPoints(file) {
  const { data, info: { width: w, height: h } } = await sharp(file)
    .resize(W).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const size = Math.round(w / ZOOM)
  const candidates = []

  for (let y = Y_MIN; y <= Y_MAX; y += 2) {
    for (let x = 4; x <= 96; x += 3) {
      const left = Math.round((w - size) * x / 100)
      const top = Math.round((h - size) * y / 100)
      let solid = 0, edges = 0
      const colors = new Map()
      for (let j = top; j < top + size - 1; j++) {
        for (let i = left; i < left + size - 1; i++) {
          const p = (j * w + i) * 4
          if (data[p + 3] < 200) continue
          solid++
          const right = p + 4, below = p + w * 4
          for (let c = 0; c < 3; c++) edges += Math.min(60, Math.abs(data[p + c] - data[right + c]) + Math.abs(data[p + c] - data[below + c]))
          const key = (data[p] >> 6) << 4 | (data[p + 1] >> 6) << 2 | data[p + 2] >> 6
          colors.set(key, (colors.get(key) ?? 0) + 1)
        }
      }
      const coverage = solid / (size - 1) ** 2
      if (solid === 0) continue
      // How many colours the crop has, weighted by how evenly they are spread:
      // a flat patch of cloth, hair or skin scores low, a recognisable detail high.
      let entropy = 0
      for (const n of colors.values()) entropy -= (n / solid) * Math.log2(n / solid)
      candidates.push({ x, y, left, top, coverage, score: entropy + Math.min(edges / solid / 25, 1.6) })
    }
  }

  // Thin figures may not fill a crop anywhere: take the fullest ones instead.
  const fullest = Math.max(...candidates.map(c => c.coverage))
  const limit = Math.min(MIN_COVERAGE, fullest - 0.03)
  const pool = candidates.filter(c => c.coverage >= limit).sort((a, b) => b.score - a.score)

  // Best first, then the best that is clearly somewhere else on the character.
  const picked = []
  for (const gap of [1.1, 0.7]) {
    for (const c of pool) {
      if (picked.length === POINTS) break
      if (picked.every(p => Math.hypot(p.left - c.left, p.top - c.top) >= size * gap)) picked.push(c)
    }
  }
  return picked.map(c => [c.x, c.y])
}

const agents = JSON.parse(await readFile(path.join(ROOT, DATA_DIR, 'agents.json'), 'utf-8'))
const portraits = [...new Set(agents.flatMap(a => [a.splash_image, ...(a.alt_splash_images ?? [])]).filter(Boolean))]
const existingText = await readFile(OUT, 'utf-8').catch(() => '{}')
const existing = JSON.parse(existingText)

const missing = portraits.filter(p => !existing[p])
const found = Object.fromEntries(await Promise.all(missing.map(async p => [p, await findPoints(path.join(ROOT, 'public', p))])))

const lines = portraits.sort().map(p => `  ${JSON.stringify(p)}: ${JSON.stringify(existing[p] ?? found[p])}`)
const text = `{\n${lines.join(',\n')}\n}\n`
// Only write real changes: git may have checked the file out with CRLF.
if (existingText.replace(/\r\n/g, '\n') !== text) await writeFile(OUT, text)
console.log(`${DATA_DIR}/splash-focus.json: ${portraits.length} pictures, ${missing.length} new`)
