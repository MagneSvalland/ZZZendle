// Seasonal decorations:
//   xmas     December 1-29        snow + Santa hat on the logo
//   newyear  December 30 - Jan 1  fireworks
//
// The season is decided in the browser, not at build time: pages are
// statically rendered, so a server-side date check would freeze whatever
// month the last deploy happened in. SEASON_SCRIPT runs in <head> before
// first paint and tags <html data-season="...">; CSS then shows the
// decorations, so the markup is identical on server and client (no
// hydration mismatch) and nothing pops in after load.
//
// Add ?season=xmas or ?season=newyear to the URL to preview on any date.

export type Season = 'xmas' | 'newyear'

export const SEASON_SCRIPT = `try{var d=new Date(),m=d.getMonth(),n=d.getDate(),q=/[?&]season=(xmas|newyear)(?:&|$)/.exec(location.search),s=q?q[1]:(m===11&&n>=30)||(m===0&&n===1)?'newyear':m===11?'xmas':'';if(s)document.documentElement.dataset.season=s}catch(e){}`

export function getSeason(): Season | null {
  if (typeof document === 'undefined') return null
  const s = document.documentElement.dataset.season
  return s === 'xmas' || s === 'newyear' ? s : null
}
