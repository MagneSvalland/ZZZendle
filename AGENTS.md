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
- Today's and tomorrow's puzzles must not change under players. Run
  `npm run freeze-picks` before changing agents or the schedule.

**Image Debug** (`/debug`, needs the dev login) lists the next 30 days, all
editable. "save & deploy" commits and pushes the current branch for ZZZ, so be
on `main`. For WuWa it only writes the files. Never press it in a test.

## Adding a new character

The maintainer says when, for example "add Kafka to ZZZ". Wait for the release:
a character on a wiki may not be out yet. Fields are in `README.md`; copy a
recent entry in `agents.json` for the rest (WuWa also has `splash_full_images`).

1. Run `npm run freeze-picks`.
2. Get facts, icon, portrait and skins from the official wikis. Both have open
   JSON APIs, so no browser is needed:
   - ZZZ, HoYoWiki: POST `{"menu_id":"8","page_num":1,"page_size":50,"filters":[],"use_es":true}`
     to `https://sg-wiki-api.hoyolab.com/hoyowiki/zzz/wapi/get_entry_page_list`,
     then GET `https://sg-wiki-api-static.hoyolab.com/hoyowiki/zzz/wapi/entry_page?entry_page_id=<id>`.
     Headers: `x-rpc-language: en-us`, `x-rpc-wiki_app: zzz`, `Referer: https://wiki.hoyolab.com/`.
   - WuWa, Kuro's wiki (Chinese): POST form data `catalogueId=1105&page=1&limit=200`
     to `https://api.kurobbs.com/wiki/core/catalogue/item/getPage`, then `id=<entryId>`
     (from `content.linkConfig.entryId`) to `.../item/getEntryDetail`. Header: `wiki_type: 9`.
     Large outfit art is often missing there; ask the maintainer for it.
   - Fandom blocks automated image downloads. Don't work around it.
3. Save portraits and skins as WebP, quality 85, up to 1700 px wide, on a
   transparent background. Never enlarge a small picture: ask for a better one.
   ZZZ files are named `.png` even though they are WebP.
4. Set `available_from` to the release date. Suggest quotes and emojis, and have
   the maintainer look at them.
5. Run `npm run sprite` for the game (WuWa: `node scripts/with-game.mjs wuwa "npm run sprite"`),
   look at the new zoom points, run `npm test` and open a PR.

Zoom points are in % of the picture. When replacing a picture, keep exactly the
same framing, or they will hit something else. Compare every crop before and after.

`npm run splash-editor` lets the maintainer move zoom points by hand. Save only
writes the files; they still have to be committed.

### If the pictures are missing locally

The maintainer hides them on one computer with git sparse-checkout. They are not
deleted, so don't "restore" or commit anything. Scripts, `npm run dev` and the
splash editor need them: run `git sparse-checkout disable` first, and hide them
again when done. In Git Bash, pipe the patterns, or it rewrites the paths:

```
printf '%s\n' '/*' '!/Images/' '!/public/images/' '!/public/*.jpeg' '!/public/*_background.*' '!/public/dhs8uis-*' '!/docs/**/*.png' '!/docs/**/*.jpg' '!/docs/**/*.jpeg' '!/docs/**/*.webp' | git sparse-checkout set --no-cone --stdin
```

## Seasonal decorations

They switch by the visitor's date in `lib/season.ts`: snow Dec 1-29, fireworks
Dec 30 - Jan 1. Preview with `?season=xmas` or `?season=newyear`. Keep effects
calm: a bigger fireworks version was tried and was too distracting. No party
hat on the logo. Ideas and dates for later: `docs/seasonal-ideas.md`.

## Working locally

The maintainer often has `npm run dev` running. Check ports 3000 and 3001
first, use the servers that are there, and don't stop them.
