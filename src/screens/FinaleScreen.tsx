import { useEffect, useRef, type RefObject } from 'react'
import styles from './FinaleScreen.module.css'
import { FinaleRenderer } from './finaleRenderer'

type FinaleScreenProps = {
  headingRef: RefObject<HTMLHeadingElement | null>
  onReplay: () => void
}

export default function FinaleScreen({ headingRef, onReplay }: FinaleScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (!canvas.getContext('2d')) return
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const renderer = new FinaleRenderer(canvas, motionPreference.matches)
    let animationFrame = 0
    let elapsed = 0
    let lastTimestamp: number | null = null
    let disposed = false

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      renderer.resize(bounds.width, bounds.height)
    }
    const onMotionChange = (event: MediaQueryListEvent) => renderer.setReducedMotion(event.matches)
    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationFrame)
        animationFrame = 0
        lastTimestamp = null
      } else if (animationFrame === 0) {
        animationFrame = requestAnimationFrame(draw)
      }
    }
    const draw = (timestamp: number) => {
      if (disposed || document.hidden) return
      const delta = lastTimestamp === null ? 0 : Math.min((timestamp - lastTimestamp) / 1000, 0.1)
      lastTimestamp = timestamp
      elapsed += delta
      renderer.render(elapsed, delta)
      animationFrame = requestAnimationFrame(draw)
    }

    resize()
    animationFrame = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    motionPreference.addEventListener('change', onMotionChange)
    document.addEventListener('visibilitychange', onVisibilityChange)
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    return () => {
      disposed = true
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resize)
      motionPreference.removeEventListener('change', onMotionChange)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      observer.disconnect()
    }
  }, [])

  return (
    <section className={styles.scene} aria-label="Silvestrovská noc na zasneženej stanici">
      <p className={styles.screenReaderText}>09 – NOVÝ ROK</p>
      <h1 ref={headingRef} className={styles.screenReaderText} tabIndex={-1}>Šťastný nový rok, Terezka moja! ❤️</h1>
      <canvas ref={canvasRef} className={`${styles.canvas} fireworks-canvas`} aria-hidden="true" />
      <p className={styles.screenReaderText}>Terezka vystúpi z vlaku a Bailey ju nadšene privíta. Potom sa všetci traja objímu a spoločne sledujú ohňostroj.</p>
      <p className={styles.screenReaderText}>Ľúbim Ťa.</p>
      <p className={styles.screenReaderText}>2027</p>
      <p className={styles.screenReaderText}>Náš príbeh pokračuje.</p>
      <button className={styles.replay} type="button" onClick={onReplay}>Prehrať odznova</button>
    </section>
  )
}
