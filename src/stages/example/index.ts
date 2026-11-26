import { defineStage } from '../types'

// Template stage: copy this folder to start a new stage, then add it to stageList.ts.
export const exampleStage = defineStage({
  id: 'example',
  title: 'Example Stage',
  flags: ['exampleDone'],
  camera: { kind: 'free' },
  enter(ctx) {
    // spawn the stage's entities with ctx.spawn(); call ctx.setFlag('exampleDone') to complete it
  }
})
