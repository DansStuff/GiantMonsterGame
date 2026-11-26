import { setupCore } from './core'
import { setupCamera } from './camera'
import { setupMotion } from './motion'
import { setupPlayer } from './player'
import { setupMonster } from './monster'
import { setupStages } from './stages'
import { setupUi } from './ui'
import { setupIntro } from './intro'

export function main() {
  setupCore()
  setupCamera()
  setupMotion()
  setupPlayer()
  setupMonster()
  setupUi()
  setupIntro()
  setupStages() // last: a stage's enter() may rely on the other domains being set up
}
