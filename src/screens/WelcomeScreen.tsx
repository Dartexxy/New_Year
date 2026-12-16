import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type WelcomeScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }

export default function WelcomeScreen({ headingRef }: WelcomeScreenProps) {
  return <section className='chapter welcome'><div className='orb orb-a'/><div className='orb orb-b'/><p className='kicker'>WRAPPED</p><ChapterHeading headingRef={headingRef}>2026</ChapterHeading><h2>Náš rok 2026</h2><p className='lead'>Rok, ktorý začal úplne obyčajne. A potom sa stalo niečo veľmi neobyčajné.</p></section>
}
