// Camera domain: per-stage camera behaviour (forced modes, scripted cameras).

export { applyCameraRules } from './cameraRules'
export type { CameraRules, FixedCameraRules } from './cameraRules'
export * from './constants'

export function setupCamera() {
  // the camera starts on the player's own preference; stages apply their rules on enter
}
