import type { CSSProperties, RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type DeparturesScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }
type DepartureStatus = 'planned' | 'considered' | 'confidential' | 'regular' | 'operating' | 'open'
type Departure = {
  id: string
  period: string
  destination: string
  description: string
  status: DepartureStatus
}

const departureBoard = {
  label: '07 – CESTOVNÝ PORIADOK',
  title: 'ODCHODY / DEPARTURES',
  subtitle: 'GVD 2027 – Cestovný poriadok našich spoločných zážitkov',
  departures: [
    { id: 'birthday-adventure', period: 'Marec', destination: '_ _ _ _ _ _ _ _ _ _', description: 'Narodeninové dobrodružstvo', status: 'confidential' },
    { id: 'wolsztyn', period: 'Máj', destination: 'Wolsztyn', description: 'Parné rušne', status: 'planned' },
    { id: 'prague', period: 'September', destination: 'Praha', description: 'Spoločný víkend', status: 'planned' },
    { id: 'autosalon-bratislava', period: 'September', destination: 'Autosalón v Bratislave', description: '„Aj na tvojich záľubách záleží“', status: 'planned' },
    { id: 'vintage-car-trip', period: '2027', destination: 'Výlet veteránom', description: 'Dobrodružstvo na štyroch kolesách', status: 'planned' },
    { id: 'italy-caravan', period: '2027', destination: 'Taliansko', description: 'Dobrodružstvo karavanom', status: 'considered' },
    { id: 'lego-train', period: '2027', destination: 'LEGO', description: 'Stavba spoločného vláčika', status: 'planned' },
    { id: 'popradske-pleso', period: '2027', destination: 'Popradské pleso', description: 'Turistika', status: 'planned' },
    { id: 'rysy', period: '2027', destination: 'Rysy', description: 'Turistika', status: 'planned' },
    { id: 'velky-choc', period: '2027', destination: 'Veľký Choč', description: 'Turistika', status: 'planned' },
    { id: 'kralova-hola', period: '2027', destination: 'Kráľova hoľa', description: 'Turistika', status: 'planned' },
    { id: 'kubinska-hola', period: '2027', destination: 'Kubínska hoľa', description: 'Turistika', status: 'planned' },
    { id: 'kosice-visits', period: 'Celoročne', destination: 'Košice', description: 'Spoločné viacdňové návštevy', status: 'regular' },
    { id: 'trainspotting', period: 'Celoročne', destination: 'Železnice', description: 'Spoločný trainspotting', status: 'regular' },
    { id: 'bench-blankets', period: 'Celoročne', destination: 'Lavičky', description: 'Deky', status: 'operating' },
    { id: 'new-places', period: 'Priebežne', destination: 'Neznáme destinácie', description: 'Objavovanie nových miest', status: 'open' },
  ] satisfies Departure[],
  announcements: [
    '🔒 Informácie o utajenom spoji budú zverejnené v deň odchodu.',
    'Mimoriadne spoje môžu byť vypravené na základe spontánnych nápadov. 😛',
  ],
  closingMessage: 'Cieľová stanica: Ďalšie spoločné spomienky ❤️',
}

const statusPresentation: Record<DepartureStatus, { label: string; className: string }> = {
  planned: { label: 'Plánované', className: 'status-planned' },
  considered: { label: 'Zvažované', className: 'status-considered' },
  confidential: { label: 'Utajené', className: 'status-confidential' },
  regular: { label: 'Pravidelný spoj', className: 'status-regular' },
  operating: { label: 'Sezónna prevádzka', className: 'status-operating' },
  open: { label: 'Otvorené', className: 'status-open' },
}

function DepartureRow({ departure, index }: { departure: Departure; index: number }) {
  const status = statusPresentation[departure.status]
  const animationStyle = { animationDelay: `${Math.min(index * 24, 240)}ms` } satisfies CSSProperties

  return <tr className={`departure-row ${status.className}`} style={animationStyle}>
    <td className='departure-period'>{departure.period}</td>
    <td className='departure-destination'>
      <strong className={departure.id === 'birthday-adventure' ? 'mystery-destination' : undefined}>
        {departure.destination}
      </strong>
      <span>{departure.description}</span>
    </td>
    <td className='departure-status'>{status.label}</td>
  </tr>
}

export default function DeparturesScreen({ headingRef }: DeparturesScreenProps) {
  return <section className='chapter departures'>
    <p className='kicker'>{departureBoard.label}</p>
    <ChapterHeading headingRef={headingRef}>{departureBoard.title}</ChapterHeading>
    <p className='departures-subtitle'>{departureBoard.subtitle}</p>
    <div className='board' role='region' aria-label='Cestovný poriadok spoločných zážitkov 2027'>
      <table>
        <thead><tr><th scope='col'>ODCHOD</th><th scope='col'>CIEĽOVÁ STANICA</th><th scope='col'>STAV</th></tr></thead>
        <tbody>{departureBoard.departures.map((departure, index) => <DepartureRow key={departure.id} departure={departure} index={index} />)}</tbody>
      </table>
    </div>
    <div className='rail-announcements'>{departureBoard.announcements.map(announcement => <p key={announcement}>{announcement}</p>)}</div>
    <p className='board-footer'>{departureBoard.closingMessage}</p>
  </section>
}
