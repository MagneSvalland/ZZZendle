import { describe, expect, it } from 'vitest'
import { SEASON_SCRIPT } from './season'

function seasonOn(date: Date, search = ''): string | undefined {
  const document = { documentElement: { dataset: {} as { season?: string } } }
  const FakeDate = function () { return date }
  new Function('Date', 'location', 'document', SEASON_SCRIPT)(FakeDate, { search }, document)
  return document.documentElement.dataset.season
}

describe('SEASON_SCRIPT', () => {
  it.each([
    [new Date(2026, 10, 30), undefined],
    [new Date(2026, 11, 1), 'xmas'],
    [new Date(2026, 11, 29, 23, 59), 'xmas'],
    [new Date(2026, 11, 30), 'newyear'],
    [new Date(2026, 11, 31, 23, 59), 'newyear'],
    [new Date(2027, 0, 1, 23, 59), 'newyear'],
    [new Date(2027, 0, 2), undefined],
  ])('%s -> %s', (date, season) => {
    expect(seasonOn(date)).toBe(season)
  })

  it('can be previewed from the URL on any date', () => {
    expect(seasonOn(new Date(2026, 5, 1), '?season=newyear')).toBe('newyear')
    expect(seasonOn(new Date(2026, 11, 31), '?a=1&season=xmas')).toBe('xmas')
    expect(seasonOn(new Date(2026, 5, 1), '?season=nope')).toBeUndefined()
  })
})
