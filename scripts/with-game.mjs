// Runs a command with NEXT_PUBLIC_GAME set (npm scripts can't set env vars the
// same way on Windows and Unix).   node scripts/with-game.mjs wuwa next dev
import { spawnSync } from 'child_process'

const [game, ...command] = process.argv.slice(2)
const { status } = spawnSync(command.join(' '), {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, NEXT_PUBLIC_GAME: game },
})
process.exit(status ?? 1)
