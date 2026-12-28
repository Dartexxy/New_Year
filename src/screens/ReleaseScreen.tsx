import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type ReleaseScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }
type ReleaseIcon = 'plus-circle' | 'trending-up' | 'bug' | 'warning-triangle'
type ReleaseSectionData = {
  id: string
  title: string
  icon: ReleaseIcon
  tone: 'mint' | 'amber'
  items: { text: string; code?: string }[]
}

type ReleaseNotes = {
  sectionLabel: string
  title: string
  releaseDate: string
  status: string
  sections: ReleaseSectionData[]
  breakingChanges: { id: string; title: string; message: string }
  footer: string[]
}

const releaseNotes: ReleaseNotes = {
  sectionLabel: '06 — CHANGELOG',
  title: 'Vzťah 2027.0',
  releaseDate: 'Vydanie: 1. január 2027',
  status: 'Stable release',
  sections: [
  {
    id: 'new-features',
    title: 'Nové funkcie',
    icon: 'plus-circle',
    tone: 'mint',
    items: [{ text: 'Podpora viacdňových návštev' }, { text: 'Spoločné fotografické expedície' }, { text: 'Rozšírený katalóg spoločných výletov' }, { text: 'Podpora mesačných súťaží v chudnutí s dynamicky nastaviteľnými odmenami' }],
  },
  {
    id: 'improvements',
    title: 'Vylepšenia',
    icon: 'trending-up',
    tone: 'mint',
    items: [{ text: 'Zvýšená frekvencia objatí a pusiniek' }, { text: 'Vylepšená podpora spontánnosti 😛' }, { text: 'Optimalizácia domáceho prostredia pre podporu dlhodobej prítomnosti druhého používateľa' }, { text: 'Rozšírená teplotná kompatibilita pri spoločnom spaní' }],
  },
  {
    id: 'bug-fixes',
    title: 'Opravené chyby',
    icon: 'bug',
    tone: 'mint',
    items: [{ text: 'Vyriešená neistota ohľadom vzájomných citov' }, { text: 'Odstránená potreba lúčiť sa každý večer pri viacdňových návštevách' }, { text: 'Opravená chyba, pri ktorej sme sa ešte nepoznali ❤️' }],
  },
  {
    id: 'known-issues',
    title: 'Známe problémy',
    icon: 'warning-triangle',
    tone: 'amber',
    items: [{ text: 'Nedeterministické príchody vlakov ZSSK' }, { text: 'Príliš rýchle plynutie času, keď sme spolu' }, { text: 'Chýbanie si medzi návštevami' }, { text: 'Nečakané aplikácie od frajera', code: 'WONTFIX' }],
  },
  ],
  breakingChanges: {
    id: 'breaking-changes',
    title: 'Breaking changes',
    message: 'Žiadne. Spätná kompatibilita so všetkými objatiami a pusinkami zachovaná.',
  },
  footer: ['Licencia: Doživotná ❤️', 'Automatické aktualizácie: Povolené'],
}

function ReleaseIconGraphic({ name }: { name: ReleaseIcon }) {
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }
  switch (name) {
    case 'plus-circle': return <svg {...common}><circle cx='12' cy='12' r='9'/><path d='M12 8v8M8 12h8'/></svg>
    case 'trending-up': return <svg {...common}><path d='M3 17l6-6 4 4 8-8'/><path d='M15 7h6v6'/></svg>
    case 'bug': return <svg {...common}><path d='M8 8h8v9a4 4 0 0 1-8 0zM12 4v4M7 12H4m3 4H4m13-4h3m-3 4h3M8 5l2 3m6-3-2 3'/></svg>
    case 'warning-triangle': return <svg {...common}><path d='M10.3 4.5 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.5a2 2 0 0 0-3.4 0z'/><path d='M12 9v4m0 4h.01'/></svg>
  }
}

function ReleaseSection({ section }: { section: ReleaseSectionData }) {
  return <article className={`release-card release-card-${section.tone}`} aria-labelledby={`release-${section.id}`}>
    <h2 id={`release-${section.id}`}><span className='release-section-icon'><ReleaseIconGraphic name={section.icon} /></span>{section.title}</h2>
    <ul>{section.items.map((item, index) => <li key={`${section.id}-${index}`}>{item.text}{item.code && <> (<code>{item.code}</code>)</>}</li>)}</ul>
  </article>
}

export default function ReleaseScreen({ headingRef }: ReleaseScreenProps) {
  return <section className='chapter release'>
    <p className='kicker'>{releaseNotes.sectionLabel}</p>
    <ChapterHeading headingRef={headingRef}>{releaseNotes.title}</ChapterHeading>
    <div className='release-meta'><p className='release-date'>{releaseNotes.releaseDate}</p><span className='release-status'><i aria-hidden='true'/>{releaseNotes.status}</span></div>
    <div className='release-grid'>{releaseNotes.sections.map(section => <ReleaseSection key={section.id} section={section} />)}</div>
    <article className='release-card release-card-amber breaking' aria-labelledby={`release-${releaseNotes.breakingChanges.id}`}>
      <h2 id={`release-${releaseNotes.breakingChanges.id}`}><span className='release-section-icon'><ReleaseIconGraphic name='warning-triangle' /></span>{releaseNotes.breakingChanges.title}</h2>
      <p>{releaseNotes.breakingChanges.message}</p>
    </article>
    <footer className='release-footer'>{releaseNotes.footer.map(line => <p key={line}>{line}</p>)}</footer>
  </section>
}
