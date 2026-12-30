// Local page for moving, adding and removing Splash zoom points in both games.
// "Save" writes data/splash-focus.json and data/wuwa/splash-focus.json.
// It never commits or pushes. Only reachable from this computer.
//
//   npm run splash-editor   ->  http://localhost:3010

import { createServer } from 'http'
import { readFile, writeFile } from 'fs/promises'
import path from 'path'

const ROOT = process.cwd()
const PORT = Number(process.env.SPLASH_EDITOR_PORT ?? 3010)
const HOSTS = [`localhost:${PORT}`, `127.0.0.1:${PORT}`]
const GAMES = { ZZZ: 'data', WuWa: 'data/wuwa' }
const MAX_POINTS = 4 // as in build-splash-focus.mjs
const TYPES = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' }

const focusFile = game => path.join(ROOT, GAMES[game], 'splash-focus.json')
const readJson = async file => JSON.parse(await readFile(file, 'utf-8'))

async function load() {
  const pictures = []
  for (const [game, dir] of Object.entries(GAMES)) {
    const agents = await readJson(path.join(ROOT, dir, 'agents.json'))
    const focus = await readJson(focusFile(game))
    for (const a of agents) {
      const own = [a.splash_image, ...(a.alt_splash_images ?? [])]
      own.forEach((src, i) => {
        if (!src || !focus[src]) return
        const name = i === 0 ? a.name : `${a.name} - ${a.alt_splash_names?.[i - 1] ?? 'skin'}`
        pictures.push({ game, src, name, boost: !!a.splash_boost, points: focus[src] })
      })
    }
  }
  return pictures
}

const isPoint = p => Array.isArray(p) && p.length === 2 && p.every(n => Number.isInteger(n) && n >= 0 && n <= 100)

/** Checks everything before writing anything. Other entries keep what is on disk. */
async function save(changes) {
  if (!Array.isArray(changes) || changes.length === 0) throw new Error('Nothing to save')
  const files = new Map()
  for (const { game, src, points } of changes) {
    if (!Object.hasOwn(GAMES, game)) throw new Error(`Unknown game: ${game}`)
    if (!files.has(game)) {
      const text = await readFile(focusFile(game), 'utf-8')
      files.set(game, { focus: JSON.parse(text), eol: text.includes('\r\n') ? '\r\n' : '\n' })
    }
    const { focus } = files.get(game)
    if (!Object.hasOwn(focus, src)) throw new Error(`Unknown picture: ${src}`)
    if (!Array.isArray(points) || points.length < 1 || points.length > MAX_POINTS || !points.every(isPoint)) {
      throw new Error(`Needs 1-${MAX_POINTS} valid points: ${src}`)
    }
    focus[src] = points
  }
  for (const [game, { focus, eol }] of files) {
    // One line per picture, same as build-splash-focus.mjs.
    const lines = Object.entries(focus).map(([src, points]) => `  ${JSON.stringify(src)}: ${JSON.stringify(points)}`)
    await writeFile(focusFile(game), `{\n${lines.join(',\n')}\n}\n`.replaceAll('\n', eol))
  }
}

// Runs in the browser.
function client() {
  const ZOOM = 5.2 // SPLASH_ZOOM_LEVELS[0] in lib/splashZoom.ts
  const $ = s => document.querySelector(s)
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e }
  let pictures = []
  const changed = () => pictures.filter(p => !same(p.points, p.saved))

  function status(text) {
    const n = changed().length
    $('#save').disabled = n === 0
    $('#save').textContent = n ? `Save ${n} picture${n > 1 ? 's' : ''}` : 'Save'
    if (text !== undefined) $('#status').textContent = text
  }

  function draw(p) {
    const [x, y] = p.points[p.active]
    const { width: w, height: h } = p.img.getBoundingClientRect()
    const size = w / ZOOM
    Object.assign(p.box.style, { width: `${size}px`, height: `${size}px`, left: `${(w - size) * x / 100}px`, top: `${(h - size) * y / 100}px` })
    p.card.classList.toggle('changed', !same(p.points, p.saved))
    p.crops.replaceChildren(...p.points.map(([px, py], i) => {
      const crop = el('button', { className: 'crop' + (i === p.active ? ' active' : ''), title: 'Select this crop', onclick: () => { p.active = i; draw(p) } })
      crop.style.backgroundImage = `url("${encodeURI(p.src)}")`
      crop.style.backgroundPosition = `${px}% ${py}%`
      const remove = el('button', { textContent: 'Remove', disabled: p.points.length === 1, onclick: () => { p.points.splice(i, 1); p.active = 0; draw(p); status('') } })
      return el('div', {}, crop, el('div', { className: 'row' }, `${px}%, ${py}%`, remove))
    }))
    p.add.disabled = p.points.length >= 4
    p.undo.disabled = same(p.points, p.saved)
  }

  function build(p) {
    p.saved = structuredClone(p.points)
    p.active = 0
    p.img = el('img', { src: encodeURI(p.src), loading: 'lazy', draggable: false, onload: () => draw(p) })
    p.box = el('div', { className: 'box' })
    const portrait = el('div', { className: 'portrait' }, p.img, p.box)
    const move = e => {
      const r = p.img.getBoundingClientRect(), size = r.width / ZOOM
      const pct = (v, full) => Math.round(Math.max(0, Math.min(1, (v - size / 2) / (full - size))) * 100)
      p.points[p.active] = [pct(e.clientX - r.left, r.width), pct(e.clientY - r.top, r.height)]
      draw(p); status('')
    }
    portrait.onpointerdown = e => { portrait.setPointerCapture(e.pointerId); move(e) }
    portrait.onpointermove = e => { if (e.buttons & 1) move(e) }
    p.crops = el('div', { className: 'crops' })
    p.add = el('button', { textContent: 'Add crop', onclick: () => { p.points.push([50, 50]); p.active = p.points.length - 1; draw(p); status('') } })
    p.undo = el('button', { textContent: 'Undo changes', onclick: () => { p.points = structuredClone(p.saved); p.active = 0; draw(p); status('') } })
    p.card = el('section', {}, el('h3', { textContent: `${p.name} (${p.game})` }),
      el('div', { className: 'body' }, portrait, el('div', {}, p.crops, el('div', { className: 'row' }, p.add, p.undo))))
    $('#list').append(p.card)
    draw(p)
  }

  function filter() {
    const q = $('#search').value.trim().toLowerCase(), f = $('#filter').value
    for (const p of pictures) {
      const show = p.name.toLowerCase().includes(q)
        && (f === 'all' || f === p.game || (f === 'boost' && p.boost) || (f === 'changed' && !same(p.points, p.saved)))
      p.card.hidden = !show
      if (show) draw(p)
    }
  }

  $('#search').oninput = filter
  $('#filter').onchange = filter
  $('#save').onclick = async () => {
    const list = changed()
    const sent = list.map(({ game, src, points }) => ({ game, src, points: structuredClone(points) }))
    $('#save').disabled = true
    try {
      const res = await fetch('/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sent) })
      if (!res.ok) throw new Error(await res.text())
      list.forEach((p, i) => { p.saved = sent[i].points; draw(p) })
      status(`Saved ${list.length} at ${new Date().toLocaleTimeString()}`)
    } catch (err) { status(`Not saved: ${err.message}`) }
  }
  addEventListener('beforeunload', e => { if (changed().length) e.preventDefault() })
  addEventListener('resize', () => pictures.forEach(p => { if (!p.card.hidden) draw(p) }))
  fetch('/pictures').then(r => r.json()).then(list => { pictures = list; list.forEach(build); status(`${list.length} pictures`) })
}

const PAGE = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Splash editor</title><style>
body{background:#111;color:#eee;font:14px system-ui;margin:0 20px 40px}
header{position:sticky;top:0;z-index:2;background:#111;padding:14px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
h1{font-size:20px;margin:0}h3{margin:0 0 8px;font-size:15px}
button,input,select{font:inherit;padding:5px 10px}#save{background:#fc0;color:#111;border:0;border-radius:4px;font-weight:600}#save:disabled{opacity:.4}
#list{display:grid;grid-template-columns:repeat(auto-fill,minmax(560px,1fr));gap:12px}
section{background:#1c1c1c;padding:12px;border-radius:8px;border:2px solid transparent}section.changed{border-color:#fc0}section[hidden]{display:none}
.body{display:flex;gap:14px;align-items:flex-start}
.portrait{position:relative;flex:none;cursor:crosshair;touch-action:none;background:#333}.portrait img{display:block;width:210px;min-height:60px;user-select:none}
.box{position:absolute;box-sizing:border-box;border:2px solid #fc0;box-shadow:0 0 0 1px #000;pointer-events:none}
.crops{display:grid;grid-template-columns:150px 150px;gap:10px;margin-bottom:10px}
.crop{display:block;width:150px;height:150px;padding:0;border:2px solid #444;background:#333 no-repeat;background-size:520%;cursor:pointer}.crop.active{border-color:#fc0}
.row{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:4px;font-size:12px}
</style><header><h1>Splash editor</h1><button id="save" disabled>Save</button>
<input id="search" type="search" placeholder="Search name" aria-label="Search name">
<select id="filter" aria-label="Filter"><option value="all">All</option><option>ZZZ</option><option>WuWa</option><option value="boost">Shown more often</option><option value="changed">Unsaved changes</option></select>
<span id="status" role="status">Loading...</span></header>
<p>Select a crop, then click or drag on the picture to move it. Save writes the files; it does not commit or deploy.</p>
<div id="list"></div><script>(${client})()</script></html>`

const server = createServer(async (req, res) => {
  const send = (code, type, body) => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body) }
  try {
    // Other websites open in the browser must not be able to use this server.
    if (!HOSTS.includes(req.headers.host)) return send(403, 'text/plain', 'Forbidden')
    const { pathname } = new URL(req.url, `http://localhost:${PORT}`)
    if (req.method === 'POST' && pathname === '/save') {
      if (!HOSTS.some(h => req.headers.origin === `http://${h}`)) return send(403, 'text/plain', 'Forbidden')
      let body = ''
      for await (const chunk of req) body += chunk
      try { await save(JSON.parse(body)) } catch (err) { return send(400, 'text/plain', err.message) }
      return send(200, 'text/plain', 'ok')
    }
    if (pathname === '/') return send(200, 'text/html; charset=utf-8', PAGE)
    if (pathname === '/pictures') return send(200, 'application/json', JSON.stringify(await load()))
    const images = path.join(ROOT, 'public', 'images')
    const file = path.join(ROOT, 'public', decodeURIComponent(pathname))
    const type = TYPES[path.extname(file).toLowerCase()]
    if (type && file.startsWith(images + path.sep)) return send(200, type, await readFile(file))
    send(404, 'text/plain', 'Not found')
  } catch (err) {
    send(err.code === 'ENOENT' ? 404 : 500, 'text/plain', err.message)
  }
})
server.on('error', err => {
  console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is busy. Is the splash editor already running?` : err.message)
  process.exit(1)
})
server.listen(PORT, '127.0.0.1', () => console.log(`Splash editor: http://localhost:${PORT}`))
