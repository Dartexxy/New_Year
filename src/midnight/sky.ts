import { Stage, clamp, cue, rnd } from './stage'

// All particle paths are analytic. Replay, pause and seeking are deterministic.
export function fireworks(s: Stage, t: number) {
  if (t < 24.6) return
  const { w, h, unit: u } = s
  const interval = 1.18
  const current = Math.floor((t - 24.6) / interval)
  for (let n = Math.max(0, current - 3); n <= current; n++) {
    const dt = t - 24.6 - n * interval
    const hue = ['#ffbe63', '#fe779a', '#8edfff', '#ffd37e', '#d888ff', '#ff8a79'][n % 6]!
    const x = w * (n % 2 ? 0.84 : 0.16) + (rnd(n) - 0.5) * Math.min(0.102 * w, 0.13 * h)
    const y = h * (0.103 + 0.166 * rnd(611 + n))
    const r = Math.min(w * 0.21, h * 0.162) * (0.8 + rnd(n * 62) * 0.52)
    const rise = 1.06
    if (dt < rise) {
      for (let j = 0; j < 20; j++) {
        const f = clamp((dt - j * 0.019) / rise)
        const py = y + (h * 0.437 - y) * (1 - f) ** 1.68
        const px = x + (1 - f) * r * 0.38 * (n % 2 ? -1 : 1)
        const p = u * (j === 0 ? 2.45 : 1.16)
        s.opacity(1 - j / 20, () => s.rect(px, py, p, p * 2.2, j === 0 ? '#fff9c7' : hue))
        if (!j) s.glow(px, py, 12 * u, hue, 0.7)
      }
    } else {
      const k = dt - rise
      if (k > 2.87) continue
      s.glow(x, y, r * 1.52, hue, 0.36 * Math.exp(-k * 1.26))
      s.glow(x, y, r * 0.54, hue, 0.72 * Math.exp(-k * 6))
      s.glow(x, h * 0.79, r * 1.62, hue, 0.19 * Math.exp(-k * 2.2), 0.4)
      for (let i = 0; i < 80; i++) {
        const seed = i + n * 247
        const a = (i / 80) * Math.PI * 2 + 0.047 * rnd(seed)
        const mag = r * (i % 3 === 0 ? 0.405 + 0.34 * rnd(seed) : 0.78 + 0.22 * rnd(seed))
        const fade = 1 - cue(k, 0.77 + rnd(seed + 5) * 0.64, 1.95 + rnd(seed + 1) * 0.92)
        if (fade === 0) continue
        const speed = 1.97 + rnd(seed + 8) * 0.58
        const vx = Math.sin(a) * mag,
          vy = Math.cos(a) * mag
        for (let j = 0; j < 6; j++) {
          const elapsed = Math.max(0, k - j * 0.032 * (1 + k))
          const step = 1 - Math.exp(-elapsed * speed)
          const px = x + vx * step,
            py = y + vy * step + elapsed * elapsed * r * 0.097
          const d = Math.max(1, Math.round((1 - j * 0.111) * u * (1.52 + rnd(seed + 10) * 1.41)))
          s.opacity(fade * (j === 0 ? 1 : 0.86 - j * 0.121), () => {
            s.rect(px, py, d, d, j || i % 4 === 0 ? hue : '#fffae8')
            if (!j && i % 5 === 0 && Math.cos(11 * k + seed) > 0.62) s.spark(px, py, 3.8 * u, '#fff6cc')
          })
        }
      }
    }
  }
}

export function stars(s: Stage, t: number) {
  const { w, h, unit: u } = s
  for (let i = 0; i < 54; i++) {
    const p = Math.max(0, Math.sin(t * 1.64 + i * 3.1)) ** 5
    if (p > 0.05)
      s.opacity(0.82 * p, () =>
        s.spark(rnd(2 * i + 771) * w, rnd(2 * i + 503) * h * 0.33, u * (1.1 + 2.3 * p), '#fff4cd'),
      )
  }
}

export function snow(s: Stage, t: number, front: boolean) {
  const { w, h, unit: u } = s
  const count = Math.floor((front ? 53 : 149) * Math.max(1, (w / h) * 1.21))
  for (let i = 0; i < count; i++) {
    const n = i + (front ? 725 : 0)
    const y = (rnd(600 + n) + t * (0.018 + rnd(2 * n) * 0.046) * (front ? 1.26 : 1)) % 1
    const x = (rnd(n + 46) + t * 0.008 + Math.sin(t * 0.68 + i) * 0.023) % 1
    const r = (0.79 + rnd(3 * n) * 1.55) * (front ? 1.56 : 1) * u
    const a = front ? 0.63 : 0.75
    s.opacity(a * (0.4 + rnd(n + 235) * 0.6), () => s.rect(x * w, y * h, r, r, '#fffaff'))
  }
}

export function lettering(s: Stage, t: number) {
  if (t < 28.36) return
  const { c, w, h, unit: u } = s
  const portrait = w / h < 0.91
  const scale = Math.min(w * 0.087, h * 0.058)
  const titleY = h * (portrait ? 0.135 : 0.105),
    lineY = h * (portrait ? 0.227 : 0.192)
  const font = (size: number) => {
    c.font = '400 ' + Math.round(size) + 'px LomnicaPixel, monospace'
  }
  c.save()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  function line(text: string, y: number, size: number, start: number, color: string, pad = 0) {
    const value = cue(t, start, start + 1.48)
    if (!value) return
    font(size)
    const factor = Math.min(1, (w * 0.9 - pad) / c.measureText(text).width)
    font(size * factor)
    const mid = w * 0.5 - pad * 0.5,
      py = y + (1 - value) * u * 6
    s.opacity(value, () => {
      c.shadowColor = '#080523'
      c.shadowBlur = 6 * u
      c.fillStyle = '#351a43'
      c.fillText(text, mid, py + u * 2)
      c.fillStyle = color
      c.fillText(text, mid, py)
      c.shadowBlur = 0
      if (pad) s.heart(mid + c.measureText(text).width / 2 + pad * 0.65, py, pad / 11.75)
    })
  }
  s.opacity(cue(t, 28.36, 30), () => {
    const sz = Math.min(h * 0.137, w * 0.249)
    font(sz)
    const tw = c.measureText('2027').width
    const gold = c.createLinearGradient(0, titleY - sz * 0.33, 0, titleY + sz * 0.34)
    gold.addColorStop(0, '#fffce7')
    gold.addColorStop(0.42, '#ffeeb6')
    gold.addColorStop(0.62, '#ffc26c')
    gold.addColorStop(1, '#ff9b62')
    s.glow(w / 2, titleY, tw * 0.93, '#ed804e', 0.23, 0.56)
    c.fillStyle = '#812e42'
    c.fillText('2027', w / 2, titleY + sz * 0.049)
    c.fillStyle = gold
    c.fillText('2027', w / 2, titleY)
    for (const dir of [-1, 1]) {
      const x = w / 2 + dir * (tw * 0.5 + sz * 0.18)
      s.spark(x, titleY, 0.071 * sz, '#ffe194')
      s.rect(dir < 0 ? x - sz * 0.38 : x + sz * 0.113, titleY, sz * 0.27, u, '#f8cb86')
      s.spark(x + dir * sz * 0.441, titleY, 0.032 * sz, '#ffe194')
    }
  })
  line('Šťastný nový rok, Ňufi', lineY, scale, 29.52, '#fff5d8')
  line('Ľúbim Ťa.', lineY + scale * 1.08, scale * 0.86, 30.96, '#ffdaa5', scale * 0.63)
  line('Náš príbeh pokračuje.', lineY + scale * 1.948, scale * 0.582, 32.61, '#ebdafa')
  c.restore()
}
