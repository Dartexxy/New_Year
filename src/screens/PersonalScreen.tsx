import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type PersonalScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }

export default function PersonalScreen({ headingRef }: PersonalScreenProps) {
  return <section className='chapter personal'><p className='kicker'>08 — OSOBNÁ SPRÁVA</p><ChapterHeading headingRef={headingRef}>Pre Terezku</ChapterHeading><div className='letter'><p>Som veľmi rád, že si sa v roku 2026 stala súčasťou môjho života. ❤️</p><p>Za pár mesiacov sme spolu stihli zažiť toľko krásnych aj vtipných momentov. A veľmi sa teším na všetky tie, ktoré nás ešte len čakajú.</p><p>Ľúbim ťa, Terezka moja. ❤️</p></div></section>
}
