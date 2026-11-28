'use client'

import { useState } from 'react'
import GuessRow from './GuessRow'
import type { GuessComparison } from '@/lib/types'
import type { TileColorScheme } from '@/lib/tileColorScheme'

interface Props {
  comparisons: GuessComparison[]
  scheme: TileColorScheme
}

// All guess rows (and their column labels) share one horizontal scroll
// container, so on narrow screens they swipe together instead of row by row.
export default function GuessList({ comparisons, scheme }: Props) {
  // Once scrolled, the sticky agent column needs an opaque background so the
  // tiles sliding under it don't show through (see GuessRow).
  const [scrolled, setScrolled] = useState(false)

  return (
    <div data-guess-list className="w-full">
      <div
        data-guess-scroller
        data-scrolled={scrolled}
        onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}
        className="group/guesses overflow-x-auto"
        style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'thin', scrollbarColor: '#52525b transparent' }}
      >
        {/* w-max + min-w-full: rows are as wide as the widest row, never narrower than the screen */}
        <div className="flex flex-col gap-2 w-max min-w-full pb-1">
          {[...comparisons].reverse().map((c, i) => (
            <GuessRow key={c.agent.id} comparison={c} guessNumber={comparisons.length - i} scheme={scheme} />
          ))}
        </div>
      </div>
    </div>
  )
}
