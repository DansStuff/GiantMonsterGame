import { setupCore } from './core'
import { setupCamera } from './camera'
import { setupMotion } from './motion'
import { setupPlayer } from './player'
import { setupMonster } from './monster'
import { setupBirds } from './birds'
import { setupStages } from './stages'
import { setupUi } from './ui'
import { setupIntro } from './intro'
import { setupAudio } from './audio'

export function main() {
  setupCore()
  setupCamera()
  setupMotion()
  setupPlayer()
  setupMonster()
  setupBirds() // after setupMonster: the birds follow the colossus
  setupUi()
  setupIntro()
  setupAudio()
  setupStages() // last: a stage's enter() may rely on the other domains being set up
}
