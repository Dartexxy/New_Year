import { Stage, cue, type Art } from './stage'
import { stars, fireworks, snow, lettering } from './sky'
import { actors } from './actors'
import { train, valley, platform, lights } from './station'

// The camera rises as the last coach clears the station. Accelerate and
// settle gradually. The sky and distant ridge move much less than the tracks.
function camera(t: number) {
  const x = cue(t, 24.9, 32.8)
  const lift = x * x * (3 - 2 * x)
  return { lift, near: 1 - 0.09 * lift, far: 1 + 0.052 * (1 - lift) }
}

export function createScene(canvas: HTMLCanvasElement, art: Art) {
  const c = canvas.getContext('2d', { alpha: false })!
  const stage = new Stage(c, art)
  const hills = document.createElement('canvas')
  const ground = document.createElement('canvas')
  const background = new Stage(hills.getContext('2d', { alpha: false })!, art)
  const station = new Stage(ground.getContext('2d')!, art)
  hills.width = 0
  return function render(t: number, clean = false) {
    const { w, h } = stage
    if (!w || !h) return
    const bleed = Math.ceil(w * 0.06) + 1
    if (w !== hills.width || h !== hills.height) {
      hills.width = w
      hills.height = h
      ground.width = w + 2 * bleed
      ground.height = h
      station.viewWidth = w
      station.c.translate(bleed, 0)
      valley(background)
      platform(station, bleed)
    }
    const { lift, near, far } = camera(t)
    c.save()
    c.translate(w * 0.5 * (1 - far), h * 0.82 * (1 - far))
    c.scale(far, far)
    c.drawImage(hills, 0, 0)
    stars(stage, t)
    fireworks(stage, t)
    c.restore()
    c.save()
    // Anchor the framing on the couple. Keep Bailey's paws inside the safe area.
    c.translate(w * 0.5 * (1 - near), h * (0.821 * (1 - near) + 0.115 * lift))
    c.scale(near, near)
    c.drawImage(ground, -bleed, 0)
    train(stage, t)
    lights(stage, t)
    actors(stage, t)
    c.restore()
    snow(stage, t, false)
    snow(stage, t, true)
    if (!clean) lettering(stage, t)
    stage.opacity(1 - cue(t, 0, 1.48), () => stage.rect(0, 0, w, h, '#030423'))
  }
}
