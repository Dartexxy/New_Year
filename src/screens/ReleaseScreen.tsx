import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type ReleaseScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }

export default function ReleaseScreen({ headingRef }: ReleaseScreenProps) {
  return <section className='chapter release'><p className='kicker'>06 — CHANGELOG</p><ChapterHeading headingRef={headingRef}>Vzťah 2027.0</ChapterHeading><p className='release-date'>Vydanie: 1. január 2027</p><div className='release-grid'><article><h2>Nové funkcie</h2><ul><li>Rozšírená podpora spánkových nocí</li><li>Kooperatívna LEGO hra</li><li>Vylepšené distribúcie trubičiek</li><li>Dobrodružstvá fotografovania železnice</li></ul></article><article><h2>Známe problémy</h2><ul><li>UNO diplomatické napätie</li><li>Nedeterministické ZSSK príchody</li><li>Nečakané aplikácie od priateľa</li><li>Chýbanie si medzi návštevami</li></ul></article></div><article className='breaking'><h2>Breaking changes</h2><p>Žiadne. Spätná kompatibilita so všetkými objatiami a pusinkami zachovaná.</p></article></section>
}
