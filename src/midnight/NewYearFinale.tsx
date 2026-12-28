import * as React from 'react'
import { loadArt } from './stage'
import { createScene } from './scene'
import { enterFinale } from './audio'
import './midnight.css'

export interface NewYearFinaleProps {
  soundtrack?: HTMLAudioElement | null
  className?: string
  onReplay?: () => void
  showReplay?: boolean
}

export default function NewYearFinale({
  soundtrack,
  className = '',
  onReplay,
  showReplay = true,
}: NewYearFinaleProps) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = React.useState<'loading' | 'playing' | 'end' | 'error'>('loading')
  const [iteration, replay] = React.useReducer((i: number) => i + 1, 0)

  React.useEffect(() => {
    if (soundtrack) return enterFinale(soundtrack)
  }, [soundtrack])

  React.useEffect(() => {
    const canvas = ref.current!
    const media = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null
    let stopped = false,
      frame = 0,
      last = 0,
      elapsed = 0,
      ended = false
    let draw: ReturnType<typeof createScene> | undefined
    const still = () => Boolean(media?.matches) && iteration === 0
    const paint = () => {
      if (!draw || stopped) return
      draw(still() ? 43.8 : elapsed)
      if (!ended && (still() || elapsed >= 35)) {
        ended = true
        setPhase('end')
      }
    }
    const size = () => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      const factor = Math.min(window.devicePixelRatio || 1, 2.4, Math.sqrt(2350000 / (w * h)))
      canvas.width = Math.round(w * factor)
      canvas.height = Math.round(h * factor)
      paint()
    }
    const tick = (now: number) => {
      if (stopped || document.hidden || still()) return
      if (!last || now - last >= 1000 / 30 - 1) {
        if (last) elapsed += Math.min(0.1, (now - last) / 1000)
        last = now
        paint()
      }
      frame = requestAnimationFrame(tick)
    }
    const resume = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (!draw || stopped || document.hidden) return
      if (still()) paint()
      else frame = requestAnimationFrame(tick)
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(size)
    observer?.observe(canvas)
    window.addEventListener('resize', size)
    document.addEventListener('visibilitychange', resume)
    media?.addEventListener('change', resume)
    void Promise.all([
      loadArt(),
      document.fonts
        ?.load('32px LomnicaPixel', 'Šťastný nový rok, Ňufi. Ľúbim Ťa.')
        .catch(() => undefined),
    ])
      .then(([art]) => {
        if (stopped) return
        draw = createScene(canvas, art)
        setPhase('playing')
        size()
        resume()
      })
      .catch(() => {
        if (!stopped) setPhase('error')
      })
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', size)
      document.removeEventListener('visibilitychange', resume)
      media?.removeEventListener('change', resume)
    }
  }, [iteration])
  return (
    <section className={'midnight-2027 ' + className} aria-label="Polnoc na stanici">
      <canvas
        ref={ref}
        role="img"
        aria-label="Terezka vystúpi z vlaku. Bailey sa na ňu od radosti vrhne. Objímeme sa a všetci traja sledujeme ohňostroj. Šťastný nový rok, Ňufi. Ľúbim Ťa. 2027. Náš príbeh pokračuje."
      />
      {phase === 'loading' && (
        <div className="mn-loading" role="status">
          ✦
        </div>
      )}
      {phase === 'error' && (
        <div className="mn-loading">
          Šťastný nový rok, Ňufi ❤️
          <br />
          Ľúbim Ťa.
        </div>
      )}
      {phase === 'end' && showReplay && (
        <button
          type="button"
          className="mn-replay"
          title="Prehrať odznova"
          aria-label="Prehrať odznova"
          onClick={() => {
            if (onReplay) onReplay()
            else {
              setPhase('loading')
              replay()
            }
          }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M3 4v6h6M3.3 10a9 9 0 1 1 2.4 8.3" />
          </svg>
        </button>
      )}
    </section>
  )
}
