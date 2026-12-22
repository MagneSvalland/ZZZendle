import { GAME, IS_WUWA } from '@/lib/game'
import { ImageResponse } from 'next/og'
import { readFileSync } from 'fs'
import { join } from 'path'

// Link preview image (Discord, Reddit, X, Google). Generated once at build
// time — no request-time rendering.

export const alt = `${GAME.siteName} – Daily ${GAME.gameName} Wordle`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  const mark = IS_WUWA && readFileSync(join(process.cwd(), 'public/images/wuwa/mark-180.png')).toString('base64')
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: IS_WUWA
            ? 'linear-gradient(135deg, #071016 0%, #0d1c24 60%, #1d4450 100%)'
            : 'linear-gradient(135deg, #09090b 0%, #18181b 60%, #422006 100%)',
          color: 'white',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {mark && <img alt="" width={150} height={150} style={{ borderRadius: 28, marginBottom: 8 }} src={`data:image/png;base64,${mark}`} />}
        <div style={{ display: 'flex', fontSize: 168, fontWeight: 900, letterSpacing: '-0.04em' }}>
          <span style={{ color: 'white' }}>{IS_WUWA ? 'WUWA' : 'ZZZ'}</span>
          <span style={{ color: IS_WUWA ? '#e2c88c' : '#facc15' }}>{IS_WUWA ? 'NDLE' : 'endle'}</span>
        </div>
        <div style={{ marginTop: 16, fontSize: 48, color: '#e4e4e7' }}>{`Daily ${GAME.gameName} Wordle`}</div>
        <div style={{ marginTop: 28, fontSize: 30, color: '#a1a1aa' }}>
          Classic · Quote · Emoji · Splash · Endless
        </div>
      </div>
    ),
    size,
  )
}
