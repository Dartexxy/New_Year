/// <reference types="vite/client" />
import artUrl from './art/reunion.webp'
import tatryUrl from './art/tatry.webp'
import panoramaUrl from './art/panorama.webp'
import { atlas, type Pose } from './atlas'

export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const mix = (a: number, b: number, q: number) => a + (b - a) * q
export function cue(t: number, start: number, end: number) {
  const x = clamp((t - start) / (end - start))
  return x * x * (3 - 2 * x)
}
export const rnd = (i: number) => {
  const a = Math.sin(i * 173.75 + 11.03) * 7542.212
  return a - Math.floor(a)
}
const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => fail(new Error('Cannot load ' + src))
    img.src = src
  })
export function loadArt() {
  return Promise.all([load(artUrl), load(tatryUrl), load(panoramaUrl)] as const)
}
export type Art = Awaited<ReturnType<typeof loadArt>>

// All positions are in backing-store pixels. Art is positioned at foot level.
export class Stage {
  viewWidth?: number
  constructor(publicCtx: CanvasRenderingContext2D, art: Art) {
    this.c = publicCtx
    this.art = art
  }
  c: CanvasRenderingContext2D
  art: Art
  get w() {
    return this.viewWidth ?? this.c.canvas.width
  }
  get h() {
    return this.c.canvas.height
  }
  get unit() {
    return Math.min(this.w / 405, this.h / 610)
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.c.fillStyle = color
    this.c.fillRect(
      Math.round(x),
      Math.round(y),
      Math.max(1, Math.round(w)),
      Math.max(1, Math.round(h)),
    )
  }
  opacity(alpha: number, draw: () => void) {
    if (alpha <= 0) return
    const a = this.c.globalAlpha
    this.c.globalAlpha = a * clamp(alpha)
    draw()
    this.c.globalAlpha = a
  }
  sprite(key: Pose, x: number, y: number, h: number, anchor = 0.5, flip = false) {
    const c = this.c,
      [sx, sy, sw, sh] = atlas[key]
    const w = (h * sw) / sh
    if (x + w < -this.w * 0.1 || x - w > this.w * 1.1) return
    c.save()
    c.translate(Math.round(x), Math.round(y))
    if (flip) c.scale(-1, 1)
    c.drawImage(
      this.art[0],
      sx,
      sy,
      sw,
      sh,
      Math.round(-w * anchor),
      -Math.round(h),
      Math.round(w),
      Math.round(h),
    )
    c.restore()
  }
  glow(x: number, y: number, r: number, col: string, a: number, flat = 1) {
    const c = this.c
    if (a <= 0 || r <= 0 || x + r < 0 || x - r > this.w) return
    c.save()
    c.translate(x, y)
    c.scale(1, flat)
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha *= clamp(a)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, col)
    g.addColorStop(0.38, col + '66')
    g.addColorStop(1, col + '00')
    c.fillStyle = g
    c.fillRect(-r, -r, r * 2, r * 2)
    c.restore()
  }
  shade(x: number, y: number, r: number, alpha = 0.52) {
    const c = this.c
    c.save()
    c.translate(x, y)
    c.scale(1, 0.15)
    c.globalAlpha *= alpha
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, '#1a143d')
    g.addColorStop(0.5, '#352456bd')
    g.addColorStop(1, '#29194800')
    c.fillStyle = g
    c.fillRect(-r, -r, r * 2, r * 2)
    c.restore()
  }
  heart(x: number, y: number, px: number) {
    const bits = ['01100110', '12211221', '13222221', '12222221', '01222210', '00122100', '00011000']
    const p = Math.max(1, Math.round(px))
    this.glow(x, y, p * 11, '#ff496d', 0.5)
    bits.forEach((s, j) =>
      [...s].forEach((v, i) => {
        if (v !== '0')
          this.rect(x + (i - 4) * p, y + (j - 3) * p, p, p, ['', '#ab285c', '#ff5174', '#ffdad2'][+v]!)
      }),
    )
  }
  spark(x: number, y: number, r: number, color: string) {
    const p = Math.max(1, Math.round(r * 0.25))
    this.rect(x - p / 2, y - r, p, r * 2, color)
    this.rect(x - r * 0.8, y - p / 2, r * 1.6, p, color)
    this.rect(x - p, y - p, p * 2, p * 2, color)
  }
}
