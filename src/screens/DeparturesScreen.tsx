import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type DeparturesScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }

const rows = [['R 2027', 'Spoločné zážitky', '00:00', 'Načas'], ['Ex 143', 'Objatia a pusinky', '00:01', 'Načas'], ['Os 007', 'Železničné dobrodružstvá', '2027', 'Plánovaný']]

export default function DeparturesScreen({ headingRef }: DeparturesScreenProps) {
  return <section className='chapter departures'><p className='kicker'>07 — ČASOVÝ PORIADOK</p><ChapterHeading headingRef={headingRef}>ODCHODY / DEPARTURES</ChapterHeading><div className='board'>{rows.map(row => <article key={row[0]}><span>{row[0]}</span><strong>{row[1]}</strong><time>{row[2]}</time><em>{row[3]}</em></article>)}</div><p className='board-footer'>Nový GVD obsahuje dostatočné časové rezervy. 😉</p></section>
}
