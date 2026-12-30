import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type Adventure = {
  id: string
  icon: string
  title: string
  description: string
  photo?: { src: string; alt: string; objectPosition?: string }
  illustration?: 'liptov-teplicka'
  emphasis?: 'milestone'
}

const adventures: Adventure[] = [
  { id: 'sutovsky-waterfall', icon: '🏞️', title: 'Šútovský vodopád', description: 'Miesto, kde sme sa prvýkrát stretli. ❤️', emphasis: 'milestone' },
  { id: 'butkov', icon: '🤝', title: 'Butkov', description: 'Prvýkrát sme sa chytili za ruky.' },
  { id: 'cutkovska-valley', icon: '❤️', title: 'Čutkovská dolina', description: 'Miesto, kde sme sa stali párom. ❤️', emphasis: 'milestone' },
  { id: 'bziny-bus-stop', icon: '🚏', title: 'Bziny – autobusová zastávka', description: 'Miesto mnohých lúčení, ale aj nášho prvého bozku. ❤️', emphasis: 'milestone' },
  { id: 'zilina', icon: '🚆', title: 'Žilina', description: 'Prvé spoločné sledovanie vlakov a premiéra diek na lavičke.' },
  { id: 'ruzomberska-kalvaria', icon: '⛪', title: 'Ružomberská kalvária', description: 'Krásny výhľad na Mondi SCP. Must see atrakcia. 😄' },
  { id: 'liptovsky-mikulas', icon: '🏛️', title: 'Liptovský Mikuláš', description: 'Návšteva múzea a spoločné chvíle na vyhliadke.' },
  { id: 'hrebienok', icon: '❄️', title: 'Hrebienok', description: 'Ľadový dóm a prechádzka k Rainerovej chate.' },
  { id: 'povazska-tepla', icon: '🚂', title: 'Považská Teplá', description: 'Prekvapenie v podobe šiestich vlakov, medzi ktorými nechýbala ani Laminátka.' },
  { id: 'cafes', icon: '☕', title: 'Kaviarne', description: 'Partie kariet a hodiny príjemných rozhovorov.' },
  { id: 'kosice', icon: '🎡', title: 'Košice', description: 'Vianočné trhy a Košické oko.' },
  { id: 'ruzinsky-viadukt', icon: '🚆', title: 'Trainspotting pri Ružínskom viadukte', description: 'Spoločné sledovanie vlakov pri viadukte.' },
  { id: 'liptovska-teplicka', icon: '🏔️', title: 'Liptovská Teplička', description: 'Zimný piknik s výhľadom na Tatry, pečivko, mliečko, vietor, túlenie sa pod dekami a jeden voľne pobehujúci zlatý retriever. 🥰', illustration: 'liptov-teplicka' },
]

type AdventuresScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }

export default function AdventuresScreen({ headingRef }: AdventuresScreenProps) {
  return <section className='chapter adventures'><p className='kicker'>03 – DOBRODRUŽSTVÁ</p><ChapterHeading headingRef={headingRef}>Naša mapa momentov</ChapterHeading><div className='memory-grid'>{adventures.map((memory, index) => { const isFinalAdventure = memory.illustration === 'liptov-teplicka'; return <article key={memory.id} className={`memory-card${memory.emphasis ? ' memory-card-milestone' : ''}${isFinalAdventure ? ' memory-card-final' : ''}`} style={{ animationDelay: `${Math.min(index * 70, 700)}ms` }}><span className='memory-number' aria-hidden='true'>{String(index + 1).padStart(2, '0')}</span>{isFinalAdventure ? <div className='liptov-illustration' role='img' aria-label='Útulný zimný piknik pod dreveným prístreškom pri Vysokých Tatrách'><span className='winter-tatras' aria-hidden='true'/><span className='picnic-shelter' aria-hidden='true'><i/><b/><em/></span><span className='picnic-couple' aria-hidden='true'><i className='couple-man'/><i className='couple-terezka'/></span><span className='picnic-table' aria-hidden='true'><i/><b/></span><span className='golden-retriever' aria-hidden='true'/></div> : memory.photo ? <img className='memory-photo' src={memory.photo.src} alt={memory.photo.alt} style={{ objectPosition: memory.photo.objectPosition }} loading='lazy' /> : <div className='memory-icon' aria-hidden='true'>{memory.icon}</div>}{isFinalAdventure && <p className='memory-final-label'>✨ Posledné dobrodružstvo roka 2026</p>}<h2>{memory.title}</h2><p>{memory.description}</p></article> })}</div><aside className='memory-future' style={{ animationDelay: `${Math.min(adventures.length * 70, 770)}ms` }}><p className='memory-future-title'>A to sme ešte len začali...</p><p>V roku 2027 nás čaká ešte veľa miest, na ktorých si vytvoríme ďalšie spoločné spomienky. ❤️</p></aside></section>
}
