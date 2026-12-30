# Seasonal events - ideas

Christmas (snow + Santa hat) and New Year (fireworks) are live from
December 2026. The plan is to see how
players react before building more. These ideas are parked until then.

## How seasons work today

- `lib/season.ts`: `SEASON_SCRIPT` runs in `<head>` and sets
  `<html data-season>` to `xmas` (Dec 1-29) or `newyear` (Dec 30 - Jan 1).
  Preview any date with `?season=xmas` or `?season=newyear`.
- CSS `.xmas-only` elements only show in that season.
- `components/SeasonalEffect.tsx`: picks the animation (`SnowCanvas` or
  `FireworksCanvas`) and the on/off toggle, remembered in localStorage.

New seasons can reuse this: add a season name to the script (e.g.
`halloween`), a `.<season>-only` CSS rule and an entry in `SeasonalEffect`.

## Fixed dates

| Date | Event | Idea |
|---|---|---|
| Dec 30 - Jan 1 | New Year | Done: fireworks instead of snow, no Santa hat |
| Feb 6, 2027 (moves each year) | Lunar New Year | Lanterns / red details. Fits ZZZ's Chinese-inspired agents (Yixuan, Ju Fufu, Yunkui Summit) |
| Feb 14 | Valentine's | Hearts on the logo, "pairs" of agents in splash that day |
| Apr 1 | April Fools | A harmless joke, e.g. splash image mirrored or upside down for the day |
| Jun 20 | ZZZendle's birthday (launch 2026-06-20) | "1 year" badge, maybe stats on how many have played |
| Jul 4 | ZZZ global launch anniversary (2024) | Anniversary background |
| Oct 31 | Halloween | Ghosts / bats instead of snow, Spook Shack agents in splash |
| December | Christmas | Done: snow + Santa hat. Possible extras: Christmas background as December default, winter skins in splash, advent calendar (one "door" per solved day, Dec 1-24), Christmas emoji hints, Dec 24/25 special round |

## Recurring

- **Agent birthdays**: add a `birthday` field to `data/agents.json` (the wiki
  lists most, e.g. Sunbringer Mar 20). On the day: small cake on the logo and a
  "Happy birthday, X!" line. Gives small events all year. Recommended first.
- **New game versions**: put the new agent in splash on release day (done for
  Sunbringer on 3.4).
- **December stats**: "You solved X of 24 days" with a small badge.
