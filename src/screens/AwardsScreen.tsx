import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type AwardsScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }
type Award = {
  id: string
  icon: string
  category: string
  winner: string
  description: string
  caption?: string
}

const awards: Award[] = [
  { id: 'future-teacher-of-the-year', icon: '🎓', category: 'Budúca pani učiteľka roka', winner: 'Terezka', description: 'Za výborné študijné výsledky 😊' },
  { id: 'developer-of-the-year', icon: '💻', category: 'Vývojár roka', winner: 'Ja', description: 'Za vývoj aplikácií pre jedinú, zato najdôležitejšiu používateľku. ❤️' },
  { id: 'train-guide-of-the-year', icon: '🚆', category: 'Sprievodkyňa roka', winner: 'Terezka', description: 'Za rozšírenie mojich vedomostí o železničnej doprave.' },
  { id: 'driver-of-the-year', icon: '🚗', category: 'Šofér roka', winner: 'Ja', description: 'Za pravidelnú prevádzku linky Košice – Orava.' },
  { id: 'invention-of-the-year', icon: '🧣', category: 'Vynález roka', winner: 'Deky', description: 'Za romantiku nezávislú od vonkajšej teploty.' },
  { id: 'loveliest-surprise-of-the-year', icon: '🌹', category: 'Najkrajšie prekvapenie roka', winner: 'Terezka', description: 'Bez akejkoľvek konkurencie. ❤️' },
]

const grandPrize: Award = {
  id: 'grand-prize',
  icon: '🏆',
  category: 'Hlavná cena večera',
  winner: 'My dvaja',
  description: 'Za najlepší začiatok spoločného príbehu. ❤️',
}

function AwardCard({ award, animationDelay }: { award: Award; animationDelay?: string }) {
  return <article className='award' style={animationDelay ? { animationDelay } : undefined} aria-labelledby={`award-${award.id}`}>
    <span className='award-icon' aria-hidden='true'>{award.icon}</span>
    <p className='award-category' id={`award-${award.id}`}>{award.category}</p>
    <h2>{award.winner}</h2>
    <p className='award-description'>{award.description}</p>
    {award.caption && <p className='award-caption'>{award.caption}</p>}
  </article>
}

export default function AwardsScreen({ headingRef }: AwardsScreenProps) {
  const grandPrizeRef = useRef<HTMLDivElement>(null)
  const [grandPrizeVisible, setGrandPrizeVisible] = useState(false)

  useEffect(() => {
    const element = grandPrizeRef.current
    if (!element || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setGrandPrizeVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.15 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return <section className='chapter awards'>
    <p className='kicker'>05 – SLÁVNOSTNÉ ODOVZDÁVANIE</p>
    <ChapterHeading headingRef={headingRef}>Slávnostné odovzdávanie cien za rok 2026!</ChapterHeading>
    <p className='awards-intro'>O víťazoch rozhodla dvojčlenná porota. Niektoré výsledky môžu byť mierne zaujaté. 😇</p>
    <div className='award-grid'>{awards.map((award, index) => <AwardCard key={award.id} award={award} animationDelay={`${90 + index * 55}ms`} />)}</div>
    <div ref={grandPrizeRef} className={`grand-award${grandPrizeVisible ? ' is-visible' : ''}`}><AwardCard award={grandPrize} /></div>
  </section>
}
