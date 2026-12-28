import { Stage, clamp, cue, rnd } from './stage'
import { atlas } from './atlas'

export function setting(s: Stage) {
  const { w, h } = s
  const size = Math.min(h * 0.219, w * 0.37)
  return { size, rail: h * 0.673, foot: h * 0.821, reach: Math.min(w * 0.273, size * 1.52) }
}

// The long horizontal layers are painted once per resize.
export function valley(s: Stage) {
  const { c, w, h, unit: u } = s
  const { rail: y } = setting(s)
  const wide = w / h >= 0.91
  const side = wide ? h * 1.019 : Math.max(w, 0.776 * h)
  const top = wide ? -0.1 * h : Math.max(0.005 * h, y - 0.814 * side)
  const grad = c.createLinearGradient(0, 0, 0, Math.max(1, top + side * 0.08))
  grad.addColorStop(0, '#03052b')
  grad.addColorStop(1, '#070836')
  c.fillStyle = grad
  c.fillRect(0, 0, w, h)
  const land = wide ? s.art[2] : s.art[1]
  const width = Math.ceil(Math.max(w, (side * land.width) / land.height))
  // Keep the high ridge to the right of the text on every aspect ratio.
  const x = Math.round(
    Math.max(w - width, Math.min(0, wide ? 0.608 * w - 0.673 * width : (w - width) * 0.5)),
  )
  c.drawImage(land, x, Math.floor(top), width, Math.ceil(side) + 1)
  if (top > 0) {
    const seam = c.createLinearGradient(0, top, 0, top + side * 0.082)
    seam.addColorStop(0, '#060633')
    seam.addColorStop(1, '#06063300')
    c.fillStyle = seam
    c.fillRect(0, 0, w, top + side * 0.083)
  }
  for (let i = 0; top > 0 && i < 150; i++) {
    const r = (0.35 + rnd(i * 2) * 0.9) * u
    s.opacity(0.35 + rnd(2 * i + 1) * 0.64, () =>
      s.rect(w * rnd(i + 75), rnd(i + 26) * Math.max(top + side * 0.05, 0), r, r, '#e1deff'),
    )
  }
  const cover = c.createLinearGradient(0, top, 0, y)
  cover.addColorStop(0, '#03052b40')
  cover.addColorStop(0.52, '#1c145200')
  cover.addColorStop(1, '#4436753f')
  c.fillStyle = cover
  c.fillRect(0, 0, w, y)
}

export function platform(s: Stage, bleed: number) {
  const { w, h, unit: u, c } = s
  const { size, rail: y } = setting(s)
  const base = y - 0.053 * h
  // A full-size station at the far platform. The side wings can leave the viewport.
  const hut = Math.min(0.39 * h, size * 1.82)
  const hutX = w * 0.145
  const tree = Math.min(h * 0.21, w * 0.248)
  for (let i = 0; i < 6; i++) {
    const f = tree * (1.15 - i * 0.14 + rnd(i * 21 + 1) * 0.31)
    s.sprite('fir', w - i * tree * 0.214, base + u * i, f, 0.5, true)
  }
  s.sprite('station', hutX, base, hut)
  s.glow(hutX, base - hut * 0.18, hut * 0.7, '#f68a39', 0.19, 0.54)
  // Far-side platform wall.
  s.rect(-bleed, base, w + 2 * bleed, 0.029 * h, '#444870')
  s.rect(-bleed, base, w + 2 * bleed, 3 * u, '#dfe5ff')
  s.rect(-bleed, base + 4 * u, w + 2 * bleed, 3 * u, '#9b95c1')
  for (let i = -bleed; i < w + bleed; i += size * 0.245)
    s.rect(i, base + 6 * u, u, 0.016 * h, '#252843')
  track(s, y - 0.031 * h, 0.052 * h, size * 0.222, bleed)
  // Snow-covered stone platform with warm reflected light and an untouched lip.
  const floor = y + 0.021 * h
  const snow = c.createLinearGradient(0, floor, 0, h)
  for (const [p, col] of [
    [0, '#787eba'],
    [0.045, '#d7e3ff'],
    [0.09, '#a7acdf'],
    [0.38, '#9296c7'],
    [0.64, '#6974a5'],
    [1, '#303665'],
  ] as const)
    snow.addColorStop(p, col)
  c.fillStyle = snow
  c.fillRect(-bleed, floor, w + 2 * bleed, h - floor)
  const n = w / u
  for (let i = 0; i < n * 2; i++) {
    const x = rnd(i + 300) * (w + 2 * bleed) - bleed,
      dy = rnd(i * 3 + 1000) * 0.3 * h
    const p = (0.48 + (dy / h) * 4) * u
    s.opacity(rnd(i) * 0.27, () =>
      s.rect(x, floor + dy, p * (1 + 13 * rnd(i * 7)), p, i % 3 ? '#e7e1ff' : '#333566'),
    )
  }
  for (let i = -bleed; i < w + bleed; i += u * 14)
    s.rect(i, floor + h * 0.016, u * 10, 1.3 * u, '#ffe0a2')
  // Pools of amber light break up the blue snow in front of the building.
  s.glow(hutX, y + u * 18, hut * 0.86, '#ffb886', 0.3, 0.26)

  // Second line on the near side of the island platform.
  const border = 0.897 * h
  s.rect(-bleed, border, w + 2 * bleed, h - border, '#313657')
  s.rect(-bleed, border, w + 2 * bleed, 0.006 * h, '#dde3fa')
  s.rect(-bleed, border + 0.007 * h, w + 2 * bleed, 0.007 * h, '#8188b3')
  for (let x = -bleed; x < w + bleed; x += 0.31 * size)
    s.rect(x, border, 0.014 * size, 0.021 * h, '#404471')
  track(s, h * 0.923, 0.097 * h, size * 0.36, bleed)
}

// Cross-ties, separate steel rail profiles, pads and a dusting of snow on ballast.
function track(s: Stage, y: number, height: number, pitch: number, bleed: number) {
  const w = s.w + 2 * bleed
  s.c.save()
  s.c.translate(-bleed, 0)
  const p = height
  s.rect(0, y, w, height, '#282640')
  for (let i = 0; i < (w / height) * 47; i++) {
    const x = rnd(i + 120) * w,
      yy = y + rnd(i * 2 + 71) * p
    const a = 0.024 + 0.044 * rnd(i + 10)
    s.rect(x, yy, p * a * 1.6, p * a, ['#444767', '#302c4a', '#545477', '#797bb1', '#252340'][i % 5]!)
  }
  const sleeper = pitch * 0.354
  for (let i = 0; i < w + pitch; i += pitch) {
    const x = i - sleeper * 0.5
    s.rect(x, y + height * 0.03, sleeper, height * 0.94, '#17192a')
    s.rect(x + sleeper * 0.05, y + height * 0.03, sleeper * 0.83, height * 0.86, '#575065')
    s.rect(x + sleeper * 0.4, y + height * 0.13, sleeper * 0.24, height * 0.61, '#474357')
    s.rect(x + sleeper * 0.05, y + height * 0.03, sleeper * 0.83, height * 0.064, '#9da4c9')
    for (let j = 0; j < 2; j++) {
      const by = y + height * (0.18 + 0.45 * j)
      s.rect(x - sleeper * 0.1, by - 0.04 * p, sleeper * 1.16, p * 0.26, '#211d37')
      s.rect(x + sleeper * 0.14, by + 0.14 * p, sleeper * 0.62, p * 0.064, '#68607b')
      s.rect(x + sleeper * 0.32, by + 0.14 * p, sleeper * 0.23, p * 0.036, '#a69fb0')
    }
    const a = rnd(i * 32 + 341)
    s.rect(x + sleeper, y + height * 0.8, pitch * 0.45 * a, height * 0.19, '#777daf')
    s.rect(x + sleeper, y + height * 0.76, pitch * 0.37 * a, height * 0.086, '#a6b1db')
  }
  for (const off of [0.18, 0.63]) {
    const by = y + height * off
    s.rect(0, by, w, p * 0.159, '#110f29')
    s.rect(0, by + 0.026 * p, w, p * 0.072, '#5d5971')
    s.rect(0, by, w, p * 0.037, '#c7cae8')
    s.rect(0, by + 0.121 * p, w, p * 0.019, '#706c89')
    for (let x = 0; x < w; x += pitch * 3.1) s.rect(x, by, pitch * rnd(x), p * 0.026, '#ffecba')
  }
  s.c.restore()
}

export function lights(s: Stage, t: number) {
  const { w, h } = s
  const { foot, size } = setting(s)
  const spread = Math.min(0.445 * w, 0.537 * h)
  for (const dir of [-1, 1]) {
    const x = w / 2 + dir * spread,
      lampH = size * 1.52,
      y = foot - 0.19 * size
    if (w > 1.44 * h) s.sprite('bench', x + dir * 0.175 * h, y, 0.133 * h)
    s.shade(x, y, 0.23 * size)
    s.glow(x, y, 0.97 * size, '#ffb362', 0.43, 0.22)
    s.sprite('lamp', x, y, lampH)
    const lampY = y - lampH * 0.804
    s.glow(x, lampY, 0.65 * size, '#ff942c', 0.48 + 0.034 * Math.cos(t * 2.7 + dir))
    s.glow(x, lampY, 0.17 * size, '#ffbf63', 0.68)
  }
  // An evergreen border in the near foreground.
  for (const dir of [-1, 1]) {
    const edge = dir < 0 ? 0 : w
    s.sprite('fir', edge + dir * 0.043 * h, h * 1.126, Math.min(w * 0.612, h * 0.441), 0.5, dir > 0)
    s.sprite('fir', edge - dir * 0.083 * h, h * 1.143, h * 0.244, 0.5, dir < 0)
  }
}

export function train(s: Stage, t: number) {
  if (t < 2 || t > 29.05) return
  const { rail: y, reach, size } = setting(s)
  const { c, w } = s

  // 460 043-3. One driving car at each end with a matching trailer.
  const k = size * 0.00604
  const car = atlas.engine[2] * k
  const pitch = car - 13 * k
  const stop = w / 2 + reach
  const arrival = clamp((t - 2.85) / 6.8),
    departure = clamp((t - 18.28) / 10.02)
  const doorOffset = 1143 * k
  const front = stop + car - doorOffset
  const door =
    stop -
    (front + size * 0.24) * (1 - arrival) ** 1.37 +
    (w - stop + 2 * pitch + doorOffset + size * 0.32 + w * 0.06) * departure ** 1.48
  const left = door - doorOffset
  const nose = left + car
  const rear = left - 2 * pitch
  const powerY = y - atlas.engine[3] * k
  const entry = cue(t, 9.78, 10.36) * (1 - cue(t, 17.3, 18.04))
  s.opacity(cue(t, 2, 2.85) * (1 - cue(t, 28.18, 29.05)), () => {
    const wire = '#292849'
    s.rect(-w * 0.1, powerY, w * 1.2, 1.9 * k, wire)
    const pitch = size * 4.9
    for (let i = w * 0.05 - pitch; i < w + pitch; i += pitch) {
      s.rect(i, powerY - 62 * k, 5 * k, 352 * k, wire)
      s.rect(i + 2 * k, powerY - 59 * k, 1.5 * k, 349 * k, '#645c7c')
      s.rect(i - 4 * k, powerY - 28 * k, 95 * k, 4 * k, wire)
      s.rect(i + 67 * k, powerY - 28 * k, 3 * k, 29 * k, wire)
      for (let j = 0; j < 48; j++) {
        const d = j / 48
        const rise = 13 + 11 * (d * 2 - 1) ** 2
        s.rect(i + pitch * d, powerY - rise * k, pitch / 48 + 1, 1.25 * k, wire)
        if (j % 8 === 0) s.rect(i + pitch * d, powerY - rise * k, k, rise * k, wire)
      }
    }
  })
  // Three identical wheel baselines, bodies and rooflines. The rear motor faces left.
  const height = atlas.engine[3] * k
  s.glow(nose + 42 * k, y - 84 * k, 280 * k, '#ffb96a', 0.33, 0.23)
  s.sprite('engine', left, y, height, 0)
  s.sprite('coach', left - pitch, y, height, 0)
  s.sprite('engine', rear + car, y, height, 0, true)
  const [ex, ey] = atlas.engine
  // Restore the two asymmetrical markings on the mirrored side panel.
  if (rear < w * 1.06 && rear + 290 * k > -w * 0.06) {
    for (const [x, top, width, h] of [
      [1641, 166, 65, 16],
      [1510, 132, 36, 33],
    ] as const) {
      c.drawImage(
        s.art[0],
        ex + x,
        ey + top,
        width,
        h,
        rear + car - (x + width) * k,
        y - height + top * k,
        width * k,
        h * k,
      )
    }
  }
  // Edge-on marker lights on the outer ends only.
  s.glow(nose - 19 * k, y - 204 * k, k * 62, '#ffce79', 0.65)
  s.glow(nose - 18 * k, y - 89 * k, k * 49, '#ffd991', 0.74)
  s.rect(rear + 16 * k, y - 213 * k, 5 * k, 18 * k, '#26253a')
  s.rect(rear + 15 * k, y - 95 * k, 6 * k, 14 * k, '#ff193e')
  s.glow(rear + 17 * k, y - 88 * k, k * 51, '#ff2048', 0.8)
  if (entry > 0) {
    // Slide out the paired vestibule doors, keeping the EMU body fixed.
    const [sx, sy] = atlas.open
    c.drawImage(
      s.art[0],
      sx + 84 - 36 * entry,
      sy + 53,
      72 * entry,
      128,
      door - 35 * entry * k,
      y - 167 * k,
      70 * entry * k,
      146 * k,
    )
    s.glow(door, y - 99 * k, 115 * k, '#ffb344', 0.51 * entry)
    s.glow(door, y - 12 * k, 117 * k, '#ffc252', 0.36 * entry, 0.25)
  }
}
