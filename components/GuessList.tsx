'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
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
  const scrollerRef = useRef<HTMLDivElement>(null)
  // Once scrolled, the sticky agent column needs an opaque background so the
  // tiles sliding under it don't show through (see GuessRow).
  const [scrolled, setScrolled] = useState(false)
  // Right-edge fade hints at more columns; hidden at the end or when nothing overflows.
  const [moreRight, setMoreRight] = useState(false)

  const update = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    setScrolled(el.scrollLeft > 0)
    setMoreRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)
    return () => ro.disconnect()
  }, [update])

  useEffect(update, [comparisons.length, update])

  return (
    <div data-guess-list className="relative w-full">
      <div
        ref={scrollerRef}
        data-guess-scroller
        data-scrolled={scrolled}
        onScroll={update}
        className="group/guesses overflow-x-auto"
        style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'thin', scrollbarColor: '#52525b transparent' }}
      >
        {/* w-max + min-w-full: rows are as wide as the widest row, never narrower than the screen */}
        <div className="flex flex-col gap-2 w-max min-w-full">
          {[...comparisons].reverse().map((c, i) => (
            <GuessRow key={c.agent.id} comparison={c} guessNumber={comparisons.length - i} scheme={scheme} />
          ))}
        </div>
      </div>
      <div
        aria-hidden
        data-guess-fade
        className={`pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-xl bg-gradient-to-l from-zinc-950/90 to-transparent transition-opacity duration-200 ${
          moreRight ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
