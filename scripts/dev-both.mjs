// Starts both games' dev servers, so the switch at the top of the page works
// locally: ZZZ on :3000, WuWa on :3001.   npm run dev
import { spawn } from 'child_process'

const NEXT = 'node_modules/next/dist/bin/next'

for (const [game, port] of [['zzz', '3000'], ['wuwa', '3001']]) {
  spawn(process.execPath, [NEXT, 'dev', '-p', port], {
    stdio: 'inherit',
    env: { ...process.env, NEXT_PUBLIC_GAME: game },
  })
}

// Ctrl+C reaches both servers directly; stay alive until they have shut down.
process.on('SIGINT', () => {})
