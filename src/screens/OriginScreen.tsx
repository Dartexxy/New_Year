import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type OriginScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }

export default function OriginScreen({ headingRef }: OriginScreenProps) {
  return <section className='chapter origin'><p className='kicker'>01 — ZAČIATOK</p><ChapterHeading headingRef={headingRef}>Kde to všetko začalo</ChapterHeading><div className='timeline'><article><span>3. september 2026</span><h2>Prvé Boo správy</h2><p>Najskôr obyčajný deň. Potom začiatok príbehu. Vieš, že som ti skoro nenapísal, lebo som už prestával veriť, že to môže niekedy vyjsť? 😊 Ale som rád, že som nakoniec dal sám sebe ešte jednu šancu, a napísal ti ❤️</p></article><article><span>24. október 2026</span><h2>Stali sme sa pár</h2><p>Nesmelo som ti položil otázku počas prechádzky Čutkovskou dolinou 😊</p></article></div></section>
}
