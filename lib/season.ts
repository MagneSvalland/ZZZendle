// Seasonal decorations (December snow + Santa hat on the logo).
//
// The season is decided in the browser, not at build time: pages are
// statically rendered, so a server-side date check would freeze whatever
// month the last deploy happened in. SEASON_SCRIPT runs in <head> before
// first paint and tags <html data-season="xmas">; CSS then shows the
// decorations, so the markup is identical on server and client (no
// hydration mismatch) and nothing pops in after load.
//
// Add ?xmas=1 to the URL to preview outside December.

export const SEASON_SCRIPT = `try{if(new Date().getMonth()===11||/[?&]xmas=1/.test(location.search))document.documentElement.dataset.season='xmas'}catch(e){}`

export function isSeasonActive(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.season === 'xmas'
}
