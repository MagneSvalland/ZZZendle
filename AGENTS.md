<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ZZZendle / WuWandle

One codebase, two sites: ZZZ (default, port 3000) and WuWa
(`NEXT_PUBLIC_GAME=wuwa`, port 3001). `npm run dev` starts both. Check UI
changes in both. See `README.md` for commands and structure.

The maintainer writes Norwegian. Answer in Norwegian; keep code, comments,
commits and site text in English.

## Splash mode runs by itself

`lib/splashPlan.ts` picks the character, picture and zoom point for every date
from 2027-01-01 on. Nobody has to plan days ahead, so don't extend
`schedule.json` by hand.

- `schedule.json` and `splash-config.json` are manual choices and always win,
  except that a new character takes its `available_from` date.
- Default art and skins take turns. Players like skins: keep them in rotation,
  and add new ones to `alt_splash_images`.
- `splash-focus.json` holds 1-4 zoom points per picture. New pictures get theirs
  from `npm run splash-focus` (also run by `npm run dev` and builds), but
  nothing checks them. Look at every new crop before committing. A crop must:
  - be on the character, not on empty background or flat cloth
  - not show the whole face, or a name printed on the gear
  - not be a close-up of chest, crotch or up a skirt. Arms, legs and midriff
    are fine where they are a natural part of the picture
- Today's and tomorrow's puzzles must not change under players. Run
  `npm run freeze-picks` before changing agents or the schedule.

**Image Debug** (`/debug`, needs the dev login) lists the next 30 days, all
editable. "save & deploy" commits and pushes the current branch for ZZZ, so be
on `main`. For WuWa it only writes the files. Never press it in a test.

## Seasonal decorations

They switch by the visitor's date in `lib/season.ts`: snow Dec 1-29, fireworks
Dec 30 - Jan 1. Preview with `?season=xmas` or `?season=newyear`. Keep effects
calm: a bigger fireworks version was tried and was too distracting. No party
hat on the logo. Ideas and dates for later: `docs/seasonal-ideas.md`.

## Working locally

The maintainer often has `npm run dev` running. Check ports 3000 and 3001
first, use the servers that are there, and don't stop them.
