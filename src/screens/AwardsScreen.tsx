import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type AwardsScreenProps = {
  headingRef: RefObject<HTMLHeadingElement | null>
  revealed: Set<number>
  onReveal: (index: number) => void
}

type Award = [string, string, string, string]
const awards: Award[] = [['Nápoj roka', 'Capri-Sun', 'Za mimoriadny príspevok k diplomatickým vzťahom.', '🥤'], ['Slovo roka', 'garáda', 'Jazykovedná komisia stále zasadá.', '🗣️'], ['Filmový agent roka', 'Gorila 007', 'Licensed to Ape.', '🦍'], ['Programátorský objav roka', 'C++', 'Za výnimočné použitie UNO reverse.', '💻'], ['Dopravný zážitok roka', 'Slovenský Shinkansen', 'Rýchlosť je relatívny pojem.', '🚄'], ['Najlepšia herečka v hlavnej úlohe', 'Terezka', 'Konkurencia nemala šancu. ❤️', '🎭']]

export default function AwardsScreen({ headingRef, revealed, onReveal }: AwardsScreenProps) {
  return <section className='chapter awards'><p className='kicker'>05 — SLÁVNOSTNÉ ODOVZDÁVANIE</p><ChapterHeading headingRef={headingRef}>Slávnostné odovzdávanie cien za rok 2026!</ChapterHeading><div className='award-grid'>{awards.map((item, index) => <article key={item[0]} className={'award ' + (revealed.has(index) ? 'revealed' : '')}><span className='award-icon'>{revealed.has(index) ? item[3] : '✉️'}</span><p>{item[0]}</p>{revealed.has(index) ? <><h2>{item[1]}</h2><div className='caption'>{item[2]}</div></> : <button type='button' onClick={() => onReveal(index)}>Otvoriť obálku</button>}</article>)}</div></section>
}
