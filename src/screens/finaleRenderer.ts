import { easeInOut, getFinaleMoment } from './finaleTimeline'

type Snowflake = { x: number; y: number; speed: number; size: number; drift: number }
type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; color: string; size: number }
type Rocket = { x: number; y: number; targetY: number; speed: number; color: string }

const fireworkColors = ['#f8d991', '#fff1db', '#efb0c9', '#c8b9ed', '#f3a5a1', '#b8d9e8']
const trainDoorStart = 0.64
const trainDoorWidth = 0.095
const trainDoorCenter = trainDoorStart + trainDoorWidth / 2
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const mix = (a: number, b: number, amount: number) => a + (b - a) * amount

export class FinaleRenderer {
  private readonly context: CanvasRenderingContext2D
  private readonly canvas: HTMLCanvasElement
  private readonly background = document.createElement('canvas')
  private readonly backgroundContext = this.background.getContext('2d')
  private snow: Snowflake[] = []
  private sparks: Spark[] = []
  private rockets: Rocket[] = []
  private lastFirework = 0
  private lastAmbientLook = 0
  private reducedMotion = false

  constructor(canvas: HTMLCanvasElement, reducedMotion: boolean) {
	const context = canvas.getContext('2d', { alpha: false })
	if (!context) throw new Error('Canvas 2D is not available')
	this.canvas = canvas
	this.context = context
	this.reducedMotion = reducedMotion
  }

  resize(width: number, height: number) {
	const pixelScale = Math.min(1, 520 / width, 760 / height)
	const pixelWidth = Math.max(1, Math.round(width * pixelScale))
	const pixelHeight = Math.max(1, Math.round(height * pixelScale))
	this.canvas.width = pixelWidth
	this.canvas.height = pixelHeight
	this.background.width = pixelWidth
	this.background.height = pixelHeight
	this.context.imageSmoothingEnabled = false
	this.backgroundContext!.imageSmoothingEnabled = false
	this.drawBackground(pixelWidth, pixelHeight)
	this.snow = Array.from({ length: this.reducedMotion ? 0 : 70 }, () => ({
	  x: Math.random() * pixelWidth,
	  y: Math.random() * pixelHeight,
	  speed: 5 + Math.random() * 12,
	  size: Math.random() < 0.75 ? 1 : 2,
	  drift: (Math.random() - 0.5) * 5,
	}))
  }

  setReducedMotion(reduced: boolean) {
	this.reducedMotion = reduced
	if (reduced) {
	  this.snow = []
	  this.rockets = []
	  this.sparks = []
	}
  }

  render(seconds: number, delta: number) {
	const ctx = this.context
	const width = this.canvas.width
	const height = this.canvas.height
	const moment = getFinaleMoment(seconds)
	ctx.imageSmoothingEnabled = false
	ctx.globalAlpha = 1
	ctx.drawImage(this.background, 0, 0)

	this.drawStars(seconds, width, height)
	this.drawTrain(seconds, moment, width, height)
	this.drawLampGlow(seconds, width, height)
	this.drawSnow(delta, width, height)
	this.maybeLaunchFirework(seconds, width, height)
	this.drawFireworks(delta, height)
	this.drawCharacters(seconds, moment, width, height)
	this.drawWish(seconds, moment, width, height)

	ctx.fillStyle = `rgba(8, 10, 28, ${1 - moment.sceneFade})`
	ctx.fillRect(0, 0, width, height)
	ctx.globalAlpha = 1
  }

  private rect(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, width: number, height: number) {
	ctx.fillStyle = color
	ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(width)), Math.max(1, Math.round(height)))
  }

  private drawBackground(width: number, height: number) {
	const ctx = this.backgroundContext!
	const w = width
	const h = height
	const horizon = h * 0.59
	const r = (color: string, x: number, y: number, rw: number, rh: number) => this.rect(ctx, color, x, y, rw, rh)

	const sky = ctx.createLinearGradient(0, 0, 0, h)
	sky.addColorStop(0, '#11152f')
	sky.addColorStop(0.52, '#262344')
	sky.addColorStop(1, '#5d5268')
	ctx.fillStyle = sky
	ctx.fillRect(0, 0, w, h)

	r('#30304f', 0, horizon * 0.54, w, h * 0.28)
	this.drawMountain(ctx, w * 0.03, horizon * 0.91, w * 0.52, h * 0.32, '#3a3b5d', '#a8b0c2')
	this.drawMountain(ctx, w * 0.40, horizon * 0.98, w * 0.50, h * 0.37, '#343653', '#b8bec9')
	this.drawMountain(ctx, w * 0.74, horizon * 0.90, w * 0.42, h * 0.28, '#44415f', '#c1c2cb')
	r('#c2c7d0', 0, horizon * 1.15, w, h * 0.025)

	this.drawPine(ctx, w * 0.03, horizon * 0.99, h * 0.20)
	this.drawPine(ctx, w * 0.94, horizon * 0.99, h * 0.24)
	this.drawPine(ctx, w * 0.84, horizon * 1.01, h * 0.15)

	this.drawStation(ctx, w, h, horizon)
	this.drawCatenary(ctx, w, h, horizon)

	const platformY = h * 0.67
	r('#5f6275', 0, platformY, w, h * 0.045)
	r('#c7c7cf', 0, platformY, w, h * 0.009)
	r('#8c8a93', 0, platformY + h * 0.045, w, h * 0.025)
	for (let x = 0; x < w; x += Math.max(8, w * 0.035)) {
	  r('#aaa8ac', x, platformY + h * 0.055, w * 0.013, h * 0.009)
	}

	this.drawLamp(ctx, w * 0.86, platformY - h * 0.22, h)
	this.drawLamp(ctx, w * 0.25, platformY - h * 0.14, h)

	const trackY = h * 0.78
	r('#252b3b', 0, trackY, w, h * 0.11)
	r('#95919a', 0, trackY + h * 0.018, w, h * 0.009)
	r('#777984', 0, trackY + h * 0.075, w, h * 0.01)
	for (let x = -w * 0.03; x < w; x += Math.max(7, w * 0.045)) {
	  r('#594e56', x, trackY - h * 0.008, w * 0.023, h * 0.105)
	  r('#bcb7bb', x + w * 0.004, trackY - h * 0.008, w * 0.006, h * 0.105)
	}
	r('#e5e3e7', 0, h * 0.90, w, h * 0.10)
	r('#b5b4bd', 0, h * 0.90, w, h * 0.01)
	this.drawSnowbanks(ctx, w, h)
  }

  private drawMountain(ctx: CanvasRenderingContext2D, x: number, base: number, width: number, height: number, color: string, snow: string) {
	ctx.fillStyle = color
	ctx.beginPath()
	ctx.moveTo(x, base)
	ctx.lineTo(x + width * 0.18, base - height * 0.52)
	ctx.lineTo(x + width * 0.29, base - height * 0.34)
	ctx.lineTo(x + width * 0.53, base - height)
	ctx.lineTo(x + width * 0.67, base - height * 0.48)
	ctx.lineTo(x + width * 0.78, base - height * 0.66)
	ctx.lineTo(x + width, base)
	ctx.closePath()
	ctx.fill()
	ctx.fillStyle = snow
	ctx.beginPath()
	ctx.moveTo(x + width * 0.39, base - height * 0.62)
	ctx.lineTo(x + width * 0.53, base - height)
	ctx.lineTo(x + width * 0.64, base - height * 0.59)
	ctx.lineTo(x + width * 0.56, base - height * 0.67)
	ctx.lineTo(x + width * 0.50, base - height * 0.58)
	ctx.lineTo(x + width * 0.46, base - height * 0.7)
	ctx.closePath()
	ctx.fill()
  }

  private drawPine(ctx: CanvasRenderingContext2D, x: number, base: number, height: number) {
	const trunk = Math.max(2, height * 0.08)
	this.rect(ctx, '#514855', x - trunk / 2, base - height * 0.22, trunk, height * 0.24)
	for (let level = 0; level < 4; level++) {
	  const top = base - height + level * height * 0.18
	  const half = height * (0.17 + level * 0.045)
	  this.rect(ctx, '#243c42', x - half, top + height * 0.10, half * 2, height * 0.09)
	  this.rect(ctx, '#e1e4e6', x - half * 0.72, top + height * 0.075, half * 1.45, height * 0.045)
	  this.rect(ctx, '#31504b', x - half * 0.48, top, half * 0.96, height * 0.11)
	  this.rect(ctx, '#e4e7e8', x - half * 0.28, top - height * 0.012, half * 0.56, height * 0.027)
	}
  }

  private drawStation(ctx: CanvasRenderingContext2D, w: number, h: number, y: number) {
	const x = w * 0.015
	const bw = w * 0.34
	const bh = h * 0.15
	const base = y + h * 0.005
	this.rect(ctx, '#342d3b', x, base - bh, bw, bh)
	this.rect(ctx, '#725a55', x + bw * 0.04, base - bh * 0.92, bw * 0.92, bh * 0.90)
	this.rect(ctx, '#a18c7e', x + bw * 0.04, base - bh * 0.92, bw * 0.92, bh * 0.08)
	for (let i = 0; i < 4; i++) {
	  const wx = x + bw * (0.09 + i * 0.22)
	  this.rect(ctx, '#332c39', wx, base - bh * 0.67, bw * 0.14, bh * 0.40)
	  this.rect(ctx, '#f4c77c', wx + bw * 0.018, base - bh * 0.64, bw * 0.105, bh * 0.34)
	  this.rect(ctx, '#8e694e', wx + bw * 0.065, base - bh * 0.64, bw * 0.018, bh * 0.34)
	  this.rect(ctx, '#8e694e', wx + bw * 0.018, base - bh * 0.48, bw * 0.105, bh * 0.025)
	}
	this.rect(ctx, '#342d3b', x + bw * 0.4, base - bh * 0.44, bw * 0.17, bh * 0.44)
	this.rect(ctx, '#c6b7a7', x + bw * 0.42, base - bh * 0.42, bw * 0.13, bh * 0.40)
	ctx.fillStyle = '#4b3940'
	ctx.beginPath()
	ctx.moveTo(x - bw * 0.06, base - bh * 0.92)
	ctx.lineTo(x + bw * 0.15, base - bh * 1.35)
	ctx.lineTo(x + bw * 0.51, base - bh * 1.42)
	ctx.lineTo(x + bw * 0.80, base - bh * 1.28)
	ctx.lineTo(x + bw * 1.06, base - bh * 0.92)
	ctx.closePath()
	ctx.fill()
	ctx.fillStyle = '#d6dbe0'
	ctx.beginPath()
	ctx.moveTo(x - bw * 0.08, base - bh * 0.96)
	ctx.lineTo(x + bw * 0.15, base - bh * 1.4)
	ctx.lineTo(x + bw * 0.50, base - bh * 1.47)
	ctx.lineTo(x + bw * 0.81, base - bh * 1.33)
	ctx.lineTo(x + bw * 1.08, base - bh * 0.97)
	ctx.lineTo(x + bw * 0.97, base - bh * 0.93)
	ctx.lineTo(x + bw * 0.79, base - bh * 1.20)
	ctx.lineTo(x + bw * 0.49, base - bh * 1.31)
	ctx.lineTo(x + bw * 0.17, base - bh * 1.28)
	ctx.lineTo(x - bw * 0.02, base - bh * 0.91)
	ctx.closePath()
	ctx.fill()
	this.rect(ctx, '#b7c1ca', x + bw * 0.50, base - bh * 1.52, bw * 0.025, bh * 0.18)
	this.rect(ctx, '#d7dce0', x + bw * 0.48, base - bh * 1.53, bw * 0.07, bh * 0.035)
  }

  private drawCatenary(ctx: CanvasRenderingContext2D, w: number, h: number, horizon: number) {
	const top = h * 0.12
	this.rect(ctx, '#687080', w * 0.72, top, w * 0.006, horizon * 0.95)
	this.rect(ctx, '#687080', w * 0.48, top + h * 0.06, w * 0.005, horizon * 0.89)
	this.rect(ctx, '#818694', w * 0.45, top + h * 0.03, w * 0.32, h * 0.006)
	this.rect(ctx, '#818694', w * 0.65, top, w * 0.25, h * 0.006)
	this.rect(ctx, '#737b8c', w * 0.52, top + h * 0.04, w * 0.003, h * 0.035)
	this.rect(ctx, '#737b8c', w * 0.78, top + h * 0.01, w * 0.003, h * 0.035)
	ctx.strokeStyle = '#6f7584'
	ctx.lineWidth = Math.max(1, w * 0.002)
	ctx.beginPath()
	ctx.moveTo(w * 0.45, top + h * 0.03)
	ctx.quadraticCurveTo(w * 0.6, top + h * 0.085, w * 0.77, top + h * 0.03)
	ctx.stroke()
  }

  private drawLamp(ctx: CanvasRenderingContext2D, x: number, y: number, h: number) {
	this.rect(ctx, '#35384b', x, y, Math.max(2, h * 0.006), h * 0.26)
	this.rect(ctx, '#575266', x - h * 0.018, y - h * 0.018, h * 0.042, h * 0.035)
	this.rect(ctx, '#ffe4a0', x - h * 0.012, y - h * 0.013, h * 0.03, h * 0.022)
	this.rect(ctx, '#cbb796', x - h * 0.022, y - h * 0.021, h * 0.05, h * 0.006)
  }

  private drawSnowbanks(ctx: CanvasRenderingContext2D, w: number, h: number) {
	for (let i = 0; i < 7; i++) {
	  const x = w * i / 6
	  this.rect(ctx, '#e4e5e9', x, h * (0.885 + (i % 2) * 0.008), w * 0.18, h * 0.025)
	  this.rect(ctx, '#f2f1f0', x + w * 0.025, h * (0.878 + (i % 2) * 0.008), w * 0.11, h * 0.012)
	}
	this.rect(ctx, '#e5e8ec', 0, h * 0.67, w, h * 0.012)
  }

  private drawStars(seconds: number, w: number, h: number) {
	const ctx = this.context
	for (let i = 0; i < 45; i++) {
	  const x = ((i * 73 + 19) % 997) / 997 * w
	  const y = ((i * 47 + 13) % 389) / 389 * h * 0.48
	  const blink = 0.35 + (Math.sin(seconds * 1.6 + i * 2.7) + 1) * 0.24
	  this.rect(ctx, `rgba(255, 239, 211, ${blink})`, x, y, i % 8 === 0 ? 2 : 1, i % 8 === 0 ? 2 : 1)
	}
  }

  private drawTrain(seconds: number, moment: ReturnType<typeof getFinaleMoment>, w: number, h: number) {
	if (seconds < 4.8 || moment.trainDeparture > 0.999) return
	const approach = moment.trainProgress
	const width = w * 0.86
	const trainAtStop = w * 0.065
	const x = mix(w + width * 0.12, trainAtStop, approach) - moment.trainDeparture * (width + w * 0.25)
	const y = h * 0.50
	const trainH = h * 0.145
	const ctx = this.context
	const doors = moment.doorOpen
	const body = ctx.createLinearGradient(0, y, 0, y + trainH)
	body.addColorStop(0, '#e5e7e8')
	body.addColorStop(0.58, '#c9cdd1')
	body.addColorStop(1, '#858b96')
	ctx.fillStyle = body
	ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(trainH))
	this.rect(ctx, '#9d3542', x, y + trainH * 0.66, width, trainH * 0.24)
	this.rect(ctx, '#f0d7d1', x, y + trainH * 0.6, width, trainH * 0.055)
	this.rect(ctx, '#eff0ef', x + width * 0.02, y + trainH * 0.045, width * 0.95, trainH * 0.08)
	for (let i = 0; i < 7; i++) {
	  const wx = x + width * (0.035 + i * 0.128)
	  this.rect(ctx, '#30384e', wx, y + trainH * 0.16, width * 0.092, trainH * 0.36)
	  this.rect(ctx, '#ffc978', wx + width * 0.008, y + trainH * 0.18, width * 0.076, trainH * 0.31)
	  this.rect(ctx, '#e59f5f', wx + width * 0.04, y + trainH * 0.18, width * 0.008, trainH * 0.31)
	}
	const doorX = x + width * trainDoorStart
	this.rect(ctx, '#565967', doorX, y + trainH * 0.12, width * trainDoorWidth, trainH * 0.72)
	if (doors > 0.03) {
	  this.rect(ctx, '#272c3e', doorX + width * 0.012, y + trainH * 0.14, width * 0.071, trainH * 0.65)
		  this.rect(ctx, '#ffe0a2', doorX + width * 0.012, y + trainH * 0.15, width * 0.071, trainH * 0.61)
		  this.rect(ctx, '#34394b', doorX + width * 0.012, y + trainH * 0.14, width * 0.035 * (1 - doors), trainH * 0.65)
		  this.rect(ctx, '#34394b', doorX + width * (0.048 + 0.035 * doors), y + trainH * 0.14, width * 0.035 * (1 - doors), trainH * 0.65)
	  this.rect(ctx, '#f6d29a', doorX + width * 0.01, y + trainH * 0.84, width * 0.08, trainH * 0.04)
	  if (seconds > 10.8 && seconds < 12.5) this.drawPerson(this.context, doorX + width * trainDoorWidth / 2, y + trainH * 0.56, 1, 'light', seconds, 0.1, false, false)
	}
	for (let i = 0; i < 4; i++) {
	  const wheelX = x + width * (0.13 + i * 0.23)
	  this.rect(ctx, '#333743', wheelX, y + trainH * 0.91, width * 0.09, trainH * 0.11)
	  this.rect(ctx, '#858890', wheelX + width * 0.018, y + trainH * 0.93, width * 0.022, trainH * 0.065)
	  this.rect(ctx, '#858890', wheelX + width * 0.055, y + trainH * 0.93, width * 0.022, trainH * 0.065)
	}
	this.rect(ctx, '#fff0bf', x + width * 0.012, y + trainH * 0.51, width * 0.018, trainH * 0.07)
	this.rect(ctx, '#d97176', x + width * 0.97, y + trainH * 0.53, width * 0.014, trainH * 0.06)
	const light = ctx.createRadialGradient(x + width * 0.01, y + trainH * 0.56, 0, x + width * 0.01, y + trainH * 0.56, w * 0.23)
	light.addColorStop(0, 'rgba(255, 224, 160, 0.14)')
	light.addColorStop(1, 'rgba(255, 224, 160, 0)')
	ctx.fillStyle = light
	ctx.fillRect(0, y - h * 0.1, w, h * 0.35)
	if (seconds >= 5 && seconds < 10) {
	  this.rect(ctx, '#fff1cd', x + width * 0.012, y + trainH * 0.48, width * 0.015, trainH * 0.1)
	}
  }

  private drawLampGlow(seconds: number, w: number, h: number) {
	const ctx = this.context
	for (const [x, y, radius] of [[w * 0.86, h * 0.68, h * 0.22], [w * 0.25, h * 0.69, h * 0.15]]) {
	  const pulse = 0.075 + Math.sin(seconds * 1.3 + x) * 0.012
	  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
	  gradient.addColorStop(0, `rgba(255, 206, 126, ${pulse})`)
	  gradient.addColorStop(1, 'rgba(255, 206, 126, 0)')
	  ctx.fillStyle = gradient
	  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
	}
  }

  private drawSnow(delta: number, w: number, h: number) {
	if (this.reducedMotion) return
	const ctx = this.context
	ctx.fillStyle = 'rgba(246, 245, 248, 0.86)'
	for (const flake of this.snow) {
	  flake.y += flake.speed * delta
	  flake.x += (flake.drift + Math.sin(flake.y * 0.035) * 2) * delta
	  if (flake.y > h) { flake.y = -2; flake.x = Math.random() * w }
	  if (flake.x < 0) flake.x = w
	  if (flake.x > w) flake.x = 0
	  ctx.fillRect(Math.round(flake.x), Math.round(flake.y), flake.size, flake.size)
	}
  }

  private maybeLaunchFirework(seconds: number, w: number, h: number) {
	if (this.reducedMotion) return
	if (seconds >= 24 && seconds <= 30 && this.lastFirework < 24) {
	  this.lastFirework = 24
	  this.launchRocket(w * 0.28, h * 0.43)
	  return
	}
	if (seconds >= 26 && seconds <= 33 && this.lastFirework < 26) {
	  this.lastFirework = 26
	  this.launchRocket(w * 0.72, h * 0.38)
	  return
	}
	if (seconds >= 29 && seconds <= 36 && this.lastFirework < 29) {
	  this.lastFirework = 29
	  this.launchRocket(w * 0.49, h * 0.32)
	  return
	}
	if (seconds >= 35 && seconds - this.lastFirework > 10 + Math.random() * 4) {
	  this.lastFirework = seconds
	  this.launchRocket(w * (0.22 + Math.random() * 0.58), h * (0.29 + Math.random() * 0.16))
	}
  }

  private launchRocket(x: number, targetY: number) {
	this.rockets.push({ x, y: this.canvas.height * 0.82, targetY, speed: this.canvas.height * 0.38, color: fireworkColors[Math.floor(Math.random() * fireworkColors.length)] })
  }

  private burst(x: number, y: number, color: string) {
	const count = 24 + Math.floor(Math.random() * 15)
	for (let i = 0; i < count; i++) {
	  const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.18
	  const speed = 16 + Math.random() * this.canvas.height * 0.065
	  this.sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: 0.9 + Math.random() * 0.7, color: Math.random() < 0.12 ? '#fff7dd' : color, size: Math.random() < 0.8 ? 2 : 1 })
	}
  }

  private drawFireworks(delta: number, h: number) {
	const ctx = this.context
	for (let index = this.rockets.length - 1; index >= 0; index--) {
	  const rocket = this.rockets[index]
	  rocket.y -= rocket.speed * delta
	  this.rect(ctx, rocket.color, rocket.x, rocket.y, 2, 4)
	  this.rect(ctx, 'rgba(255, 232, 184, 0.45)', rocket.x, rocket.y + 4, 1, 6)
	  if (rocket.y <= rocket.targetY) {
		this.burst(rocket.x, rocket.y, rocket.color)
		this.rockets.splice(index, 1)
	  }
	}
	for (let index = this.sparks.length - 1; index >= 0; index--) {
	  const spark = this.sparks[index]
	  spark.age += delta
	  if (spark.age >= spark.life) { this.sparks.splice(index, 1); continue }
	  spark.x += spark.vx * delta
	  spark.y += spark.vy * delta
	  spark.vy += h * 0.018 * delta
	  spark.vx *= Math.pow(0.985, delta * 60)
	  ctx.globalAlpha = (1 - spark.age / spark.life) * 0.83
	  this.rect(ctx, spark.color, spark.x, spark.y, spark.size, spark.size)
	}
	ctx.globalAlpha = 1
  }

  private drawCharacters(seconds: number, moment: ReturnType<typeof getFinaleMoment>, w: number, h: number) {
	const baseline = h * 0.72
	const trainDoorX = w * 0.065 + w * 0.86 * trainDoorCenter
	const terezkaX = mix(trainDoorX, w * 0.55, easeInOut((seconds - 11.6) / 8.3))
	const boyfriendX = mix(w * 0.37, w * 0.475, easeInOut((seconds - 18) / 2.4))
	const greetingX = mix(w * 0.39, w * 0.565, moment.baileyGreeting)
	const circle = seconds > 19 && seconds < 22 ? Math.sin((seconds - 19) * 2.5) * w * 0.025 : 0
	const baileyX = seconds < 12 ? w * 0.39 : seconds < 18.1 ? greetingX : seconds < 22 ? w * 0.46 + circle : w * 0.405
	const pet = moment.petting
	const crouch = pet * 0.46
	const handHold = moment.holdingHands > 0.75
	const reunion = moment.reunion
	const coupleDistance = mix(w * 0.12, w * 0.048, reunion)
	const maleX = seconds >= 18 ? w * 0.5 - coupleDistance / 2 : boyfriendX
	const femaleX = seconds >= 18 ? w * 0.5 + coupleDistance / 2 : terezkaX
	const terezkaBase = mix(h * 0.65, baseline, easeInOut((seconds - 10.8) / 1.2))

	this.drawShadow(this.context, maleX, baseline, h * 0.035)
	this.drawShadow(this.context, femaleX, baseline, h * 0.033)
	this.drawShadow(this.context, baileyX, baseline, h * 0.026)

	this.drawPerson(this.context, maleX, baseline - crouch * h * 0.16, 1.12, 'dark', seconds, seconds < 18 ? 0 : reunion, handHold, seconds >= 24)
	if (moment.terezkaVisible > 0) {
	  this.context.globalAlpha = moment.terezkaVisible
	  this.drawPerson(this.context, femaleX, terezkaBase - crouch * h * 0.14, 1, 'light', seconds, seconds < 18 ? 0 : reunion, handHold, seconds >= 24)
	  this.drawSuitcase(this.context, seconds < 18 ? terezkaX + w * 0.045 : w * 0.595, baseline - h * 0.035, seconds > 11.4 ? 1 : 0)
	  this.context.globalAlpha = 1
	}
	this.drawBailey(this.context, baileyX, baseline, seconds, moment, h)
	if (seconds > 15.7 && seconds < 18.4) this.drawHearts(seconds, baileyX + w * 0.025, baseline - h * 0.12, false)
	if (seconds > 20.1 && seconds < 23.8) this.drawHearts(seconds, w * 0.50, baseline - h * 0.16, true)
	if (seconds > 35 && seconds - this.lastAmbientLook > 11) this.lastAmbientLook = seconds
	if (seconds > 35 && seconds - this.lastAmbientLook < 1.4) {
	  this.drawTinyHeart(this.context, w * 0.51, baseline - h * 0.18, 0.65)
	}
  }

  private drawShadow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
	ctx.fillStyle = 'rgba(31, 31, 44, 0.34)'
	ctx.beginPath()
	ctx.ellipse(x, y, radius, radius * 0.26, 0, 0, Math.PI * 2)
	ctx.fill()
  }

  private drawPerson(ctx: CanvasRenderingContext2D, centerX: number, baseY: number, scale: number, coat: 'dark' | 'light', seconds: number, hug: number, holdingHands: boolean, facingAway: boolean) {
	const s = this.canvas.height * 0.0048 * scale
	const bob = this.reducedMotion ? 0 : Math.sin(seconds * 3.1 + centerX) * s * 0.7
	const skin = '#e8b795'
	const hair = coat === 'light' ? '#684b3e' : '#4d3e3a'
	const hairSway = coat === 'light' && !this.reducedMotion ? Math.sin(seconds * 2.1) * s : 0
	const step = !this.reducedMotion && ((coat === 'dark' && seconds > 18 && seconds < 21.5) || (coat === 'light' && seconds > 11.6 && seconds < 19.5)) ? Math.sin(seconds * 8 + centerX) * s * 1.5 : 0
	const jacket = coat === 'dark' ? '#293044' : '#e5d7c7'
	const shadow = coat === 'dark' ? '#171e30' : '#b6a697'
	const headX = centerX - s * 3
	const r = (color: string, x: number, y: number, width: number, height: number) => this.rect(ctx, color, x, y, width, height)

	r('#293047', centerX - s * 8, baseY - s * 5, s * 6, s * 4)
	r('#252b3d', centerX + s * 1, baseY - s * 5, s * 6, s * 4)
	r('#777a83', centerX - s * 9, baseY - s * 2, s * 8, s * 2)
	r('#777a83', centerX, baseY - s * 2, s * 8, s * 2)
	r(shadow, centerX - s * 8 - step, baseY - s * 18 + bob, s * 5, s * 13)
	r(shadow, centerX + s * 2 + step, baseY - s * 18 + bob, s * 5, s * 13)
	r(jacket, centerX - s * 9, baseY - s * 21 + bob, s * 18, s * 13)
	r(shadow, centerX - s * 9, baseY - s * 10 + bob, s * 18, s * 2)
	r(coat === 'dark' ? '#45516a' : '#f0e5d8', centerX - s * 2, baseY - s * 20 + bob, s * 2, s * 10)
	r(skin, centerX - s * 3, baseY - s * 25 + bob, s * 7, s * 6)
	r(hair, headX - s, baseY - s * 26 + bob, s * 9, s * 4)
	r(hair, headX - s * 2, baseY - s * 23 + bob, s * 3, s * 6)
	if (coat === 'light') {
	  r(hair, centerX + s * 4 + hairSway, baseY - s * 21 + bob, s * 3, s * 10)
	  r(hair, centerX + s * 5 + hairSway, baseY - s * 13 + bob, s * 2, s * 3)
	}
	if (!facingAway && Math.floor(seconds * 2.1 + centerX) % 17 !== 0) r('#332b32', centerX + s, baseY - s * 23 + bob, s * 1.5, s * 1.5)
	if (facingAway) r(hair, centerX - s * 4, baseY - s * 23 + bob, s * 8, s * 4)
	if (hug > 0.35) {
	  r(jacket, centerX + s * (coat === 'dark' ? 5 : -10), baseY - s * 19 + bob, s * 7, s * 3)
	  r(skin, centerX + s * (coat === 'dark' ? 10 : -11), baseY - s * 19 + bob, s * 2, s * 2)
	}
	if (holdingHands) {
	  r(skin, centerX + s * (coat === 'dark' ? 8 : -11), baseY - s * 16 + bob, s * 3, s * 2)
	}
  }

  private drawSuitcase(ctx: CanvasRenderingContext2D, x: number, baseY: number, visible: number) {
	if (visible < 0.5) return
	const s = this.canvas.height * 0.004
	this.rect(ctx, '#806050', x, baseY - s * 10, s * 10, s * 10)
	this.rect(ctx, '#b5896a', x + s, baseY - s * 9, s * 8, s * 8)
	this.rect(ctx, '#564644', x + s * 3, baseY - s * 12, s * 4, s * 2)
	this.rect(ctx, '#d7b18b', x + s * 2, baseY - s * 7, s * 2, s * 1)
	this.rect(ctx, '#514a4a', x + s * 2, baseY, s * 2, s * 1.5)
	this.rect(ctx, '#514a4a', x + s * 7, baseY, s * 2, s * 1.5)
  }

  private drawBailey(ctx: CanvasRenderingContext2D, x: number, baseY: number, seconds: number, moment: ReturnType<typeof getFinaleMoment>, h: number) {
	const s = h * 0.0032
	const excited = seconds > 12 && seconds < 18.5
	const jumping = moment.baileyJump
	const pet = moment.petting
	const run = seconds > 12 && seconds < 15
	const wagSpeed = excited ? 18 : 4
	const earBounce = run && !this.reducedMotion ? Math.sin(seconds * 14) * s * 2 : 0
	const bob = this.reducedMotion ? 0 : Math.sin(seconds * (run ? 14 : 3.2)) * (run ? 3 : 1.1) * s
	const lift = jumping * s * 9
	const bodyY = baseY - s * 8 - lift + bob
	const gold = '#c98c43'
	const honey = '#e3ad62'
	const cream = '#f2d69f'
	const dark = '#563d35'
	const r = (color: string, rx: number, ry: number, rw: number, rh: number) => this.rect(ctx, color, rx, ry, rw, rh)
	const sit = seconds < 12 || seconds > 24
	const lookUp = seconds > 35 ? seconds - this.lastAmbientLook < 1.4 : seconds < 12 && Math.sin(seconds * 0.7) > 0.86

	ctx.save()
	if (run) {
	  ctx.translate(x, 0)
	  ctx.rotate(Math.sin(seconds * 14) * 0.05)
	  ctx.translate(-x, 0)
	}
	r(gold, x - s * 12, bodyY - s * 7, s * 24, s * 10)
	r(honey, x - s * 10, bodyY - s * 9, s * 18, s * 3)
	r(cream, x - s * 3, bodyY - s * 4, s * 13, s * 6)
	const tailY = bodyY - s * 6 + Math.sin(seconds * wagSpeed) * s * 2
	r(gold, x - s * 16, tailY, s * 7, s * 4)
	r(honey, x - s * 19, tailY - s * 2, s * 5, s * 4)
	r(cream, x - s * 20, tailY - s * 2, s * 3, s * 3)

	if (sit) {
	  r(gold, x - s * 8, bodyY + s * 4, s * 6, s * 10)
	  r(gold, x + s * 4, bodyY + s * 4, s * 6, s * 10)
	  r(cream, x - s * 10, bodyY + s * 12, s * 9, s * 3)
	  r(cream, x + s * 1, bodyY + s * 12, s * 10, s * 3)
	} else {
	  const footMove = run ? Math.sin(seconds * 14) * s * 4 : 0
	  r(gold, x - s * 9, bodyY + s * 5, s * 5, s * 7 + footMove)
	  r(gold, x + s * 4, bodyY + s * 5, s * 5, s * 7 - footMove)
	  r(cream, x - s * 10, bodyY + s * 10 + footMove, s * 7, s * 3)
	  r(cream, x + s * 2, bodyY + s * 10 - footMove, s * 8, s * 3)
	}
	ctx.save()
	if (lookUp) ctx.translate(0, -s * 2)
	r(honey, x + s * 5, bodyY - s * 13 - lift * 0.4, s * 10, s * 12)
	r(gold, x + s * 5, bodyY - s * 14 - lift * 0.4, s * 11, s * 5)
	r(gold, x + s * 4, bodyY - s * 14 - lift * 0.4, s * 4, s * 9 + earBounce)
	r(dark, x + s * 5, bodyY - s * 10 - lift * 0.4, s * 3, s * 5 + earBounce)
	r(dark, x + s * 14, bodyY - s * 9 - lift * 0.4, s * 3, s * 5 + earBounce)
	r(honey, x + s * 12, bodyY - s * 8 - lift * 0.4, s * 5, s * 4)
	r('#2c2630', x + s * 16, bodyY - s * 9 - lift * 0.4, s * 3, s * 3)
	r('#ee9d9f', x + s * 14, bodyY - s * 5 - lift * 0.4, s * 5, s * 3)
	r('#fff4e8', x + s * 10, bodyY - s * 11 - lift * 0.4, s * 2, s * 2)
	r('#fff4e8', x + s * 15, bodyY - s * 11 - lift * 0.4, s * 2, s * 2)
	r(dark, x + s * 11, bodyY - s * 11 - lift * 0.4, s * 1, s * 1)
	r(dark, x + s * 16, bodyY - s * 11 - lift * 0.4, s * 1, s * 1)
	ctx.restore()

	if (jumping > 0.4) {
	  r(gold, x + s * 10, bodyY - s * 1, s * 4, s * 8)
	  r(gold, x + s * 14, bodyY - s * 1, s * 5, s * 7)
	  r(cream, x + s * 12, bodyY + s * 6, s * 4, s * 2)
	}
	if (pet > 0.25) r('#d4a47f', x + s * 14, bodyY - s * 17, s * 4, s * 2)
	ctx.restore()
	if (seconds < 12 && Math.sin(seconds * 0.7) > 0.86) this.drawTinyHeart(ctx, x + s * 13, bodyY - s * 19, 0.45)
  }

  private drawHearts(seconds: number, x: number, y: number, red: boolean) {
	const cycle = seconds % 1.5
	this.drawTinyHeart(this.context, x + Math.sin(cycle * 4) * 6, y - cycle * this.canvas.height * 0.025, red ? 1 : 0.7)
  }

  private drawTinyHeart(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
	const s = Math.max(1, this.canvas.height * 0.003 * scale)
	const color = '#e98c9d'
	this.rect(ctx, color, x - s * 3, y - s * 2, s * 3, s * 3)
	this.rect(ctx, color, x, y - s * 2, s * 3, s * 3)
	this.rect(ctx, color, x - s * 4, y, s * 8, s * 2)
	this.rect(ctx, color, x - s * 3, y + s * 2, s * 6, s * 2)
	this.rect(ctx, color, x - s * 2, y + s * 4, s * 4, s * 2)
	this.rect(ctx, color, x - s, y + s * 6, s * 2, s)
  }

  private drawWish(seconds: number, moment: ReturnType<typeof getFinaleMoment>, w: number, h: number) {
	if (moment.wish <= 0) return
	const alpha = clamp(moment.wish, 0, 1)
	const ctx = this.context
	const title = seconds > 29.4 ? 'Šťastný nový rok, Terezka moja! ❤️' : 'Šťastný nový rok, Terezka moja!'
	const lines: Array<[string, number, string, string]> = [
	  [title, h * 0.095, 'rgba(255, 246, 228, 0.98)', 'bold'],
	  ['Ľúbim Ťa.', h * 0.14, 'rgba(246, 208, 153, 0.98)', '600'],
	  ['2027', h * 0.215, 'rgba(255, 221, 143, 1)', '900'],
	  ['Náš príbeh pokračuje.', h * 0.27, 'rgba(237, 222, 211, 0.92)', '500'],
	]
	ctx.save()
	ctx.textAlign = 'center'
	ctx.textBaseline = 'middle'
	for (const [text, y, color, weight] of lines) {
	  const stagger = text === 'Šťastný nový rok, Terezka moja! ❤️' ? 0 : text === 'Ľúbim Ťa.' ? 0.2 : text === '2027' ? 0.42 : 0.62
	  const lineAlpha = clamp((moment.wish - stagger) / Math.max(0.18, 1 - stagger), 0, 1)
	  if (lineAlpha <= 0) continue
	  const fontSize = text === '2027' ? Math.min(h * 0.085, w * 0.12) : text === 'Náš príbeh pokračuje.' ? Math.min(h * 0.028, w * 0.034) : Math.min(h * 0.045, w * 0.047)
	  ctx.globalAlpha = alpha * lineAlpha
	  ctx.font = `${weight} ${Math.round(fontSize)}px Georgia, 'Times New Roman', serif`
	  ctx.shadowColor = 'rgba(25, 20, 38, 0.86)'
	  ctx.shadowBlur = 4
	  ctx.shadowOffsetY = 2
	  ctx.fillStyle = color
	  ctx.fillText(text, w * 0.5, y, w * 0.94)
	}
	ctx.restore()
  }
}
