/** Optional transport for an existing, ordinary HTMLAudioElement.
 * No soundtrack ships in this package. The app remains the owner of the media.
 */
export const FINALE_MUSIC_START_SECONDS = 745
export const FINALE_START = FINALE_MUSIC_START_SECONDS

export function enterFinale(main: HTMLAudioElement) {
  const loopBefore = main.loop
  let disposed = false
  let next: HTMLAudioElement | null = null
  let previousVolume = main.volume
  let applied = previousVolume
  let frame = 0,
    guard = 0
  let pending = false,
    ramping = false,
    returning = false
  const valid = () => Number.isFinite(main.duration) && main.duration > FINALE_START + 1
  const setGain = (gain: number) => {
    main.volume = Math.min(1, Math.max(0, gain))
    applied = main.volume
  }
  function release() {
    window.clearTimeout(guard)
    cancelAnimationFrame(frame)
    if (next) {
      next.pause()
      next.removeAttribute('src')
      next.load()
      next = null
    }
    if (ramping) setGain(previousVolume)
    pending = ramping = returning = false
  }
  function fallback() {
    release()
    if (!disposed && valid() && main.currentTime < FINALE_START) main.currentTime = FINALE_START
  }
  function handBack() {
    if (!returning || !next || main.seeking || main.readyState < 2) return
    release()
  }
  function transition(seconds: number) {
    if (disposed || pending || main.paused || !valid()) return
    if (main.muted || main.volume === 0 || !main.currentSrc) {
      if (main.currentTime < FINALE_START) main.currentTime = FINALE_START
      return
    }
    pending = true
    const incoming = new Audio()
    next = incoming
    incoming.preload = 'auto'
    incoming.volume = 0
    // On platforms without software volume, never risk a double playback.
    if (incoming.volume !== 0) {
      fallback()
      return
    }
    const failed = () => {
      if (incoming === next) fallback()
    }
    incoming.onerror = failed
    incoming.src = main.currentSrc
    incoming.playbackRate = main.playbackRate
    incoming.currentTime = FINALE_START
    guard = window.setTimeout(failed, 5500)
    void incoming
      .play()
      .then(() => {
        if (disposed || incoming !== next) return
        if (main.paused) {
          release()
          return
        }
        if (incoming.currentTime < FINALE_START - 0.1) {
          failed()
          return
        }
        previousVolume = applied = main.volume
        ramping = true
        const start = performance.now()
        const duration =
          1000 *
          Math.min(
            seconds,
            Math.max(0.05, (main.duration - main.currentTime) / main.playbackRate - 0.09),
          )
        const fade = () => {
          if (incoming !== next) return
          const part = Math.min(1, (performance.now() - start) / duration)
          const angle = part * Math.PI * 0.5
          setGain(previousVolume * Math.cos(angle))
          incoming.volume = previousVolume * Math.sin(angle)
          if (part < 1) {
            frame = requestAnimationFrame(fade)
            return
          }
          // Retain the original element, refs and transport controls after the fade.
          setGain(0)
          returning = true
          main.currentTime = incoming.currentTime
          window.clearTimeout(guard)
          guard = window.setTimeout(failed, 1500)
        }
        fade()
      })
      .catch(failed)
  }
  function volume() {
    if (next) next.muted = main.muted
    if (ramping && main.volume !== applied) {
      previousVolume = main.volume
      fallback()
    }
  }
  function start() {
    if (disposed) return
    main.loop = false
    if (!valid() || main.paused) return
    if (main.currentTime < FINALE_START) transition(2.75)
  }
  function nearEnd() {
    if (
      !disposed &&
      valid() &&
      !pending &&
      !main.paused &&
      main.currentTime >= FINALE_START &&
      main.duration - main.currentTime < Math.min(1.45, (main.duration - FINALE_START) / 3)
    ) {
      transition(0.74)
    }
  }
  function ended() {
    if (disposed || !valid()) return
    // Covers blocked secondary playback, background tabs and cold buffers.
    release()
    main.currentTime = FINALE_START
    void main.play().catch(() => {})
  }
  function pause() {
    if (!main.ended && !disposed) {
      if (ramping && next) main.currentTime = next.currentTime
      release()
    }
  }
  main.addEventListener('loadedmetadata', start)
  main.addEventListener('play', start)
  main.addEventListener('volumechange', volume)
  main.addEventListener('pause', pause)
  main.addEventListener('timeupdate', nearEnd)
  main.addEventListener('seeked', handBack)
  main.addEventListener('canplay', handBack)
  main.addEventListener('ended', ended)
  queueMicrotask(start)
  return () => {
    disposed = true
    main.removeEventListener('loadedmetadata', start)
    main.removeEventListener('play', start)
    main.removeEventListener('volumechange', volume)
    main.removeEventListener('pause', pause)
    main.removeEventListener('timeupdate', nearEnd)
    main.removeEventListener('seeked', handBack)
    main.removeEventListener('canplay', handBack)
    main.removeEventListener('ended', ended)
    release()
    main.loop = loopBefore
  }
}
