import { setupCore } from './core'
import { setupPlayer } from './player'
import { setupMonster } from './monster'
import { setupUi } from './ui'

export function main() {
  setupCore()
  setupPlayer()
  setupMonster()
  setupUi()
}
