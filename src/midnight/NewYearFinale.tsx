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
  const [loadingOverlay, setLoadingOverlay] = React.useState<'waiting' | 'visible' | 'leaving' | 'hidden'>('waiting')
  const [longWait, setLongWait] = React.useState(false)
  const [iteration, replay] = React.useReducer((i: number) => i + 1, 0)
  const audioReady = phase === 'playing' || phase === 'end'

  React.useEffect(() => {
    if (!soundtrack || !audioReady) return
    try {
      return enterFinale(soundtrack)
    } catch (error) {
      console.warn('Finale soundtrack synchronization failed.', error)
    }
  }, [soundtrack, audioReady])

  React.useEffect(() => {
    const canvas = ref.current!
    const media = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null
    let stopped = false,
      frame = 0,
      last = 0,
      elapsed = 0,
      ended = false,
      loaderShown = false,
      loaderTimer = 0,
      messageTimer = 0,
      leaveTimer = 0
    let draw: ReturnType<typeof createScene> | undefined
    const still = () => Boolean(media?.matches) && iteration === 0
    const paint = () => {
      if (!draw || stopped) return false
      draw(still() ? 43.8 : elapsed)
      if (!ended && (still() || elapsed >= 35)) {
        ended = true
        setPhase('end')
      }
      return true
    }
    const size = () => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return false
      const factor = Math.min(window.devicePixelRatio || 1, 2.4, Math.sqrt(2350000 / (w * h)))
      canvas.width = Math.round(w * factor)
      canvas.height = Math.round(h * factor)
      return paint()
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
    setLoadingOverlay('waiting')
    setLongWait(false)
    loaderTimer = window.setTimeout(() => {
      if (!stopped) {
        loaderShown = true
        setLoadingOverlay('visible')
      }
    }, 180)
    messageTimer = window.setTimeout(() => {
      if (!stopped) setLongWait(true)
    }, 10000)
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
        if (!canvas.getContext('2d', { alpha: false })) throw new Error('Canvas rendering is unavailable')
        draw = createScene(canvas, art)
        if (!size()) throw new Error('Finale frame could not be rendered')
        window.clearTimeout(loaderTimer)
        window.clearTimeout(messageTimer)
        setPhase(still() ? 'end' : 'playing')
        if (loaderShown) {
          setLoadingOverlay('leaving')
          leaveTimer = window.setTimeout(() => setLoadingOverlay('hidden'), 360)
        } else {
          setLoadingOverlay('hidden')
        }
        resume()
      })
      .catch(() => {
        if (stopped) return
        window.clearTimeout(loaderTimer)
        window.clearTimeout(messageTimer)
        setLoadingOverlay('visible')
        setPhase('error')
      })
    return () => {
      stopped = true
      window.clearTimeout(loaderTimer)
      window.clearTimeout(messageTimer)
      window.clearTimeout(leaveTimer)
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
      {(loadingOverlay === 'visible' || loadingOverlay === 'leaving' || phase === 'error') && (
        <div className={`mn-loading${loadingOverlay === 'leaving' ? ' is-leaving' : ''}`} role="status" aria-live="polite">
          <span className="mn-loading-stars" aria-hidden="true"><i /><i /><i /><i /></span>
          <div className="mn-loading-copy">
            {phase === 'error' ? (
              <>
                <p className="mn-loading-title">Niečo sa cestou pokazilo. Skúsime to ešte raz? ❤️</p>
                <button type="button" className="mn-loading-retry" onClick={() => {
                  setPhase('loading')
                  setLoadingOverlay('waiting')
                  setLongWait(false)
                  replay()
                }}>Skúsiť znova</button>
              </>
            ) : (
              <>
                <p className="mn-loading-title">Ešte jedna zastávka...</p>
                <p className="mn-loading-message">{longWait ? 'Ešte chvíľočku, už tam skoro sme. ❤️' : 'Chvíľočku strpenia, prosím. ❤️'}</p>
              </>
            )}
          </div>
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
