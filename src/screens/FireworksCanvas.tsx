import { useEffect, useRef } from 'react'

type Particle = {
  x: number
  y: number
  previousX: number
  previousY: number
  velocityX: number
  velocityY: number
  age: number
  lifetime: number
  color: string
  size: number
}

type Glow = {
  x: number
  y: number
  age: number
  color: string
  radius: number
}

const colors = ['#f7d879', '#f3b4cf', '#c5b5f4', '#fff0dc']
const openingTimes = [0.12, 0.48, 0.84, 1.22, 1.62]
const maxParticles = 420

export default function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
	const canvas = canvasRef.current
	const context = canvas?.getContext('2d')
	if (!canvas || !context) return

	const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
	const particles: Particle[] = []
	const glows: Glow[] = []
	let width = 0
	let height = 0
	let pixelRatio = 1
	let elapsed = 0
	let nextAmbientBurst = 2.2
	let openingIndex = 0
	let frameId: number | null = null
	let lastFrameTime: number | null = null
	let openingStarted = false

	function resize() {
	  pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)
	  width = window.innerWidth
	  height = window.innerHeight
	  canvas!.width = Math.round(width * pixelRatio)
	  canvas!.height = Math.round(height * pixelRatio)
	  canvas!.style.width = `${width}px`
	  canvas!.style.height = `${height}px`
	  context!.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
	}

	function burst(x: number, y: number) {
	  const color = colors[Math.floor(Math.random() * colors.length)]
	  const count = 48 + Math.floor(Math.random() * 22)
	  const radius = Math.min(width, height) * (0.075 + Math.random() * 0.055)
	  glows.push({ x, y, age: 0, color, radius: radius * 2.3 })

	  for (let index = 0; index < count && particles.length < maxParticles; index++) {
		const angle = (index / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.09
		const speed = 65 + Math.random() * radius * 2.7
		particles.push({
		  x,
		  y,
		  previousX: x,
		  previousY: y,
		  velocityX: Math.cos(angle) * speed,
		  velocityY: Math.sin(angle) * speed,
		  age: 0,
		  lifetime: 1.15 + Math.random() * 0.9,
		  color,
		  size: 0.8 + Math.random() * 1.3,
		})
	  }
	}

	function randomBurst() {
	  burst(width * (0.08 + Math.random() * 0.84), height * (0.12 + Math.random() * 0.65))
	}

	function draw(now: number) {
	  const delta = lastFrameTime === null ? 0 : Math.min((now - lastFrameTime) / 1000, 0.05)
	  lastFrameTime = now
	  elapsed += delta
	  context!.clearRect(0, 0, width, height)

	  while (openingIndex < openingTimes.length && elapsed >= openingTimes[openingIndex]) {
		randomBurst()
		openingIndex++
	  }
	  if (elapsed >= nextAmbientBurst) {
		randomBurst()
		nextAmbientBurst = elapsed + 1.7 + Math.random() * 2.1
	  }

	  for (let index = glows.length - 1; index >= 0; index--) {
		const glow = glows[index]
		glow.age += delta
		if (glow.age >= 0.8) {
		  glows.splice(index, 1)
		  continue
		}
		const strength = (1 - glow.age / 0.8) * 0.12
		const gradient = context!.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, glow.radius)
		gradient.addColorStop(0, glow.color)
		gradient.addColorStop(1, 'transparent')
		context!.globalAlpha = strength
		context!.fillStyle = gradient
		context!.fillRect(glow.x - glow.radius, glow.y - glow.radius, glow.radius * 2, glow.radius * 2)
	  }

	  context!.globalAlpha = 1
	  for (let index = particles.length - 1; index >= 0; index--) {
		const particle = particles[index]
		particle.age += delta
		if (particle.age >= particle.lifetime) {
		  particles.splice(index, 1)
		  continue
		}

		particle.previousX = particle.x
		particle.previousY = particle.y
		particle.x += particle.velocityX * delta
		particle.y += particle.velocityY * delta
		particle.velocityY += 34 * delta
		const drag = Math.pow(0.984, delta * 60)
		particle.velocityX *= drag
		particle.velocityY *= drag

		const opacity = Math.min(1, (particle.lifetime - particle.age) * 1.8)
		context!.globalAlpha = opacity
		context!.strokeStyle = particle.color
		context!.lineWidth = particle.size
		context!.beginPath()
		context!.moveTo(particle.previousX, particle.previousY)
		context!.lineTo(particle.x, particle.y)
		context!.stroke()
		context!.fillStyle = particle.color
		context!.beginPath()
		context!.arc(particle.x, particle.y, particle.size * 0.65, 0, Math.PI * 2)
		context!.fill()
	  }
	  context!.globalAlpha = 1
	  frameId = window.requestAnimationFrame(draw)
	}

	function stop() {
	  if (frameId !== null) window.cancelAnimationFrame(frameId)
	  frameId = null
	  lastFrameTime = null
	}

	function start() {
	  if (mediaQuery.matches || document.hidden || frameId !== null) return
	  if (!openingStarted) {
		openingStarted = true
		randomBurst()
	  }
	  frameId = window.requestAnimationFrame(draw)
	}

	function updateMotionPreference() {
	  if (mediaQuery.matches) {
		stop()
		context!.clearRect(0, 0, width, height)
	  } else {
		start()
	  }
	}

	function updateVisibility() {
	  if (document.hidden) stop()
	  else start()
	}

	resize()
	start()
	window.addEventListener('resize', resize)
	mediaQuery.addEventListener('change', updateMotionPreference)
	document.addEventListener('visibilitychange', updateVisibility)

	return () => {
	  stop()
	  window.removeEventListener('resize', resize)
	  mediaQuery.removeEventListener('change', updateMotionPreference)
	  document.removeEventListener('visibilitychange', updateVisibility)
	}
  }, [])

  return <canvas ref={canvasRef} className='fireworks-canvas' aria-hidden='true' />
}
