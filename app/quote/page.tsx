import { GAME } from '@/lib/game'
import QuoteGame from '@/components/QuoteGame'
import AboutSection from '@/components/AboutSection'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  path: '/quote',
  title: `Quote Mode – Guess the ${GAME.shortName} ${GAME.noun[0].toUpperCase() + GAME.noun.slice(1)} from a Voice Line`,
  description: `Guess the daily ${GAME.gameName} ${GAME.noun} from one of their in-game quotes. A ${GAME.shortName} Wordle quote mode with a new voice line every day.`,
})

export default function QuotePage() {
  return (
    <main className="flex-1 flex flex-col">
      <QuoteGame />
      <AboutSection mode="quote" />
    </main>
  )
}
