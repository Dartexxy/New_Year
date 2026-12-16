import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'
import FireworksCanvas from './FireworksCanvas'

type FinaleScreenProps = {
  headingRef: RefObject<HTMLHeadingElement | null>
  onReplay: () => void
}

const finaleContent = {
  sectionLabel: '09 – NOVÝ ROK',
  heading: 'Šťastný nový rok, Ňufi ❤️',
  year: '2027',
  subtitle: 'Náš príbeh pokračuje.',
  replayLabel: 'Prehrať odznova',
}

export default function FinaleScreen({ headingRef, onReplay }: FinaleScreenProps) {
  return (
    <section className='chapter finale'>
      <FireworksCanvas />
      <div className='finale-content'>
        <p className='kicker'>{finaleContent.sectionLabel}</p>
        <ChapterHeading headingRef={headingRef}>{finaleContent.heading}</ChapterHeading>
        <p className='final-year'>{finaleContent.year}</p>
        <p className='finale-subtitle'>{finaleContent.subtitle}</p>
        <button className='secondary-button finale-replay' type='button' onClick={onReplay}>
          {finaleContent.replayLabel}
        </button>
      </div>
    </section>
  )
}
