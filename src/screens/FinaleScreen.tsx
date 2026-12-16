import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type FinaleScreenProps = {
  headingRef: RefObject<HTMLHeadingElement | null>
  onReplay: () => void
}

export default function FinaleScreen({ headingRef, onReplay }: FinaleScreenProps) {
  return <section className='chapter finale'><div className='stars'/><p className='kicker'>09 — NOVÝ ROK</p><ChapterHeading headingRef={headingRef}>Šťastný nový rok, Terezka moja. ❤️</ChapterHeading><div className='final-year'>2027</div><button className='secondary-button' type='button' onClick={onReplay}>Prehrať odznova</button></section>
}
