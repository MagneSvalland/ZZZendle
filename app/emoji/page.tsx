import { GAME, IS_WUWA } from '@/lib/game'
import EmojiGame from '@/components/EmojiGame'
import AboutSection from '@/components/AboutSection'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  path: '/emoji',
  title: `Emoji Mode – Guess the ${GAME.shortName} ${GAME.noun[0].toUpperCase() + GAME.noun.slice(1)} from Emojis`,
  description: `Guess the daily ${GAME.gameName} ${GAME.noun} from emoji clues. More emojis are revealed with every guess in this ${IS_WUWA ? 'WuWa' : 'ZZZdle'} emoji mode.`,
})

export default function EmojiPage() {
  return (
    <main className="flex-1 flex flex-col">
      <EmojiGame />
      <AboutSection mode="emoji" />
    </main>
  )
}
