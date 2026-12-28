import { atlas, type Pose } from './atlas'
import { Stage, clamp, mix, cue } from './stage'
import { setting } from './station'

type TailKey = 'stand' | 'back' | 'look' | 'sit'
// The left tips of the tail sprites are hinged separately. The root overlaps
// the body by a few pixels. No coordinate is shared with the face or tongue.
const tails: Record<TailKey, readonly [number, number, number]> = {
  stand: [0.21, 0.56, 0.63],
  sit: [0.24, 0.7, 1],
  back: [0.28, 0.75, 1],
  look: [0.26, 0.75, 1],
}
function wag(s: Stage, key: TailKey, x: number, y: number, h: number, angle: number) {
  const [sx, sy, sw, sh] = atlas[key],
    [fraction, top, end] = tails[key]
  const cut = Math.floor(sw * fraction)
  const c = s.c
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(h / sh, h / sh)
  c.translate(-sw / 2, -sh)
  c.drawImage(s.art[0], sx + cut, sy, sw - cut, sh, cut, 0, sw - cut, sh)
  const a = key === 'stand' ? 0 : Math.floor(top * sh)
  const bottom = Math.ceil(end * sh)
  const pivot = key === 'stand' ? 0.422 * sh : 0.901 * sh
  c.translate(cut, pivot)
  c.rotate(angle)
  c.drawImage(s.art[0], sx, sy + a, cut + 4, bottom - a, -cut, a - pivot, cut + 4, bottom - a)
  c.restore()
}
const wave = (t: number) => 0.5 + 0.5 * Math.sin(t)
export function actors(s: Stage, t: number) {
  const { w } = s
  const { foot, rail, size, reach } = setting(s)
  const cx = w / 2,
    R = reach / size
  // Local coordinates are measured in units of one standing boyfriend.
  const X = (x: number) => cx + x * size,
    Y = (y: number) => foot + y * size
  const draw = (name: Pose, x: number, y: number, h: number, anchor = 0.5, flip = false) =>
    s.sprite(name, X(x), Y(y), size * h, anchor, flip)
  const shadow = (x: number, y: number, r: number, a = 0.6) => s.shade(X(x), Y(y), size * r, a)
  const pop = (when: number, x: number, y: number, len = 1.6) => {
    const f = (t - when) / len
    if (f < 0 || f > 1) return
    s.opacity(Math.min(cue(f, 0, 0.14), 1 - cue(f, 0.54, 1)), () => {
      s.heart(X(x + 0.018 * Math.sin(6 * f)), Y(y - 0.23 * f), size * (0.009 + 0.006 * Math.sin(f * 3)))
    })
  }

  // Leave faint tracks only after each footfall. A little trail from the suitcase
  // and a semicircle of paw prints survive the final pose.
  const paw = (x: number, y: number, direction: number) => {
    const g = s.c
    g.save()
    g.translate(X(x), Y(y))
    g.rotate(direction)
    const p = size * 0.0057
    s.rect(-1.5 * p, 0, p * 3, 2 * p, '#343364')
    for (let i = 0; i < 3; i++)
      s.rect((i - 1) * p * 1.72 - 0.5 * p, (-1.63 - (i === 1 ? 0.93 : 0)) * p, p, p, '#424978')
    g.restore()
  }
  for (let i = 0; i < 12; i++) {
    const angle = ((i + 0.5) * Math.PI) / 12
    s.opacity(0.49 * cue(t, 22.26 + i * 0.125, 22.45 + i * 0.129), () => {
      paw(0.457 * Math.cos(angle), 0.19 * Math.sin(angle) + (i % 2 ? 0.02 : -0.02), -angle)
    })
  }
  for (let i = 0; i < 6; i++)
    s.opacity(0.31 * cue(t, 17.92 + 0.27 * i, 18.05 + 0.28 * i), () => {
      const x = X(mix(-0.83 * R, -0.21, i / 6)),
        y = Y(i % 2 ? -0.004 : 0.034)
      s.rect(x, y, 0.067 * size, 0.012 * size, '#525581')
      s.rect(x + size * 0.076, y, 0.021 * size, 0.012 * size, '#525581')
    })
  // The door is stationary while she crosses its threshold.
  const doorY = (rail - foot) / size
  const stepTime = clamp((t - 10.5) / 1.65)
  const steps = Math.sin(Math.PI * stepTime * 3) ** 2
  const land = cue(t, 10.48, 12.12)
  const greetX = Math.max(0.405, R * 0.53)
  const fromDoor = mix(R, greetX, land)
  const fromStep = mix(doorY - 0.209, 0, land) - steps * 0.019
  const homeX = -R * 0.89
  const match = cue(t, 17.69, 19.65)
  const hisX = mix(homeX, -0.148, match),
    herX = mix(greetX, 0.129, cue(t, 18.48, 19.65))
  const breathe = 0.006 * Math.sin(t * 2.7)
  const joined = t >= 19.65
  const pet = t >= 13.74 && t < 16.75

  // Her bag comes through the door behind her, then stays where she left it.

  if (t >= 12.12) {
    const bagX = greetX + 0.348
    shadow(bagX, -0.008, 0.19, 0.4)
    draw('case', bagX, -0.008, 0.474)
  }
  const dogIdle = (x: number, y: number, key: TailKey, fast = false) => {
    shadow(x, y, 0.286)
    const a =
      key === 'stand' ? (fast ? 0.18 : 0.11) * Math.sin(t * (fast ? 18 : 8)) : 0.13 * wave(t * 6)
    wag(s, key, X(x), Y(y), (0.445 + 0.004 * Math.sin(6 * t)) * size, a)
  }
  function gallop(x: number, y: number, phase: number, flip: boolean) {
    const f = phase % 1
    const frames = [
      ['tuck', 0.421],
      ['run', 0.394],
      ['land', 0.45],
      ['stand', 0.422],
    ] as const
    const [frame, height] = frames[Math.floor(f * 4)]!
    const lift = 0.081 * Math.sin(Math.PI * f) ** 2
    shadow(x, y, 0.35, 0.53 - lift * 2)
    draw(frame, x, y - lift, height, 0.5, flip)
  }
  // Run behind the couple on the return half of a small oval.
  function orbit() {
    const a = Math.PI * 2 * cue(t, 19.93, 24.47)
    const x = -0.475 * Math.cos(a),
      y = -0.155 * Math.sin(a)
    gallop(x, y, (a * 0.475) / 0.498, a > Math.PI)
  }
  if (t >= 19.93 && t < 22.2) orbit()

  // One mutually exclusive pose per actor, including combined contact frames.
  if (joined) {
    shadow(0, 0, 0.51)
    if (t < 20.38 || (t >= 23.67 && t < 24.49)) draw('hands', 0, 0, 1 + breathe, 0.475)
    else if (t < 23.67) draw('embrace', 0, 0, 1 + breathe, 0.454)
    else draw('together', 0, 0, 1 + breathe * 0.48)
    pop(20.64, 0.01, -1.03, 2.4)
    if (t > 36) pop(36 + Math.floor((t - 36) / 14) * 14, 0, -1.05, 2.2)
  } else {
    const progress = (hisX - homeX) / (-0.148 - homeX)
    const swing = progress * (R > 1.1 ? 3 : 2)
    const stride = (['man', 'pass', 'stride', 'man'] as const)[Math.floor(swing * 4) % 4]!
    shadow(hisX, 0, 0.251)
    draw(
      progress > 0 && progress < 1 ? stride : 'man',
      hisX,
      0,
      1 + breathe - 0.02 * Math.sin(swing * Math.PI) ** 2,
      stride === 'pass' ? 0.54 : 0.5,
    )
    if (t >= 10.32) {
      if (pet) {
        shadow(greetX, 0, 0.26)
        shadow(greetX - 0.35, 0, 0.32)
        if (t < 14.55) draw('greet', greetX, 0, 0.926 + 0.008 * Math.sin(10 * t), 0.685)
        else draw('nuzzle', greetX, 0, 0.714 + 0.008 * Math.sin(6 * t), 0.739)
        pop(13.9, greetX - 0.22, -0.95)
        pop(15.06, greetX - 0.31, -0.724)
      } else if (t < 12.12) {
        const exit = cue(t, 10.32, 10.6)
        shadow(fromDoor, fromStep, 0.216, land * 0.6)
        s.opacity(exit, () => {
          if (land < 0.26)
            draw(steps > 0.26 ? 'step' : 'woman', fromDoor, fromStep, 0.695 + 0.264 * land)
          else draw('pull', fromDoor, fromStep, 0.695 + 0.264 * land, 0.36)
        })
      } else {
        shadow(herX, 0, 0.24)
        if (t < 17.16 && t >= 16.75) draw('lean', greetX, 0, 0.802, 0.59)
        else {
          const cycle = cue(t, 18.48, 19.65) * 2
          const move = cycle > 0 && cycle < 2
          const pose = move
            ? (['woman', 'step', 'walking', 'woman'] as const)[Math.floor(cycle * 4) % 4]!
            : 'woman'
          draw(pose, herX, 0, 0.962 - breathe - 0.014 * Math.sin(cycle * Math.PI) ** 2, 0.443)
        }
      }
    }
  }

  if (t < 5.7) {
    dogIdle(homeX - 0.257, 0.037, t >= 2 && t <= 3.56 ? 'look' : 'sit')
  } else if (t < 12.14) {
    dogIdle(homeX - 0.226 + 0.071 * cue(t, 5.7, 6.12), 0.069, 'stand', t > 9.6)
  } else if (t < 13.37) {
    const f = (t - 12.14) / 1.23
    gallop(mix(homeX - 0.155, greetX - 0.524, f), 0.069 + 0.044 * Math.sin(f * Math.PI), 3 * f, false)
  } else if (t < 13.74) {
    const f = cue(t, 13.37, 13.74)
    shadow(greetX - 0.43, 0.037, 0.27)
    draw('jump', greetX - 0.48 + f * 0.102, 0.036 - 0.114 * f, 0.705)
  } else if (t >= 16.75 && t < 17.14) {
    dogIdle(greetX - 0.38, 0.04, 'stand', true)
  } else if (t >= 17.14 && t < 18.84) {
    const f = cue(t, 17.14, 18.84)
    gallop(mix(greetX - 0.38, -0.453, f), 0.054 + 0.123 * Math.sin(f * Math.PI), f * 3, true)
  } else if (t >= 18.84 && t < 19.93) dogIdle(-0.453, 0.033, 'sit')
  else if (t >= 22.2 && t < 24.47) orbit()
  else if (t >= 24.47) {
    const glance = (t - 24.47) % 11.82
    dogIdle(-0.51, 0.03, glance > 6.1 && glance < 8.85 ? 'look' : 'back')
  }
}
