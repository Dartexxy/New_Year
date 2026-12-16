import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type PersonalScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }

const personalLetter = {
  sectionLabel: '08 – LIST NA ZÁVER',
  heading: 'Pre jedinú Ňufinku na svete ❤️',
  paragraphs: [
    'Keď som si pri tvorbe tejto aplikácie spätne prechádzal všetky naše spoločné zážitky, až ma prekvapilo, koľko krásnych spomienok sme si za tých pár mesiacov stihli vytvoriť.',
    'Ale vieš, čo si na tom všetkom cením najviac? Že nepotrebujeme byť na žiadnom výnimočnom mieste ani robiť nič výnimočné, aby mi bolo s Tebou krásne. Stačí mi aj sedieť s Tebou na lavičke, rozprávať sa, smiať sa na úplných hlúpostiach alebo Ťa len tak držať v objatí. ❤️',
    'Ďakujem Ti za to, že pri Tebe môžem byť sám sebou. Za to, že sa so mnou delíš o svoje radosti, starosti, záľuby aj sny. Za to, že sa zaujímaš o tie moje. A za všetky tie malé prejavy lásky a starostlivosti, ktoré možno ani sama nevnímaš ako niečo výnimočné, ale pre mňa znamenajú veľmi veľa.',
    'Som nesmierne rád, že som Ti v ten septembrový deň napísal. Keby som vtedy vedel, koľko radosti mi prinesieš do života, ani na sekundu by som nezaváhal.',
    'Do nového roka si neprajem, aby bol každý náš spoločný deň dokonalý. Prajem si, aby sme sa aj naďalej vedeli spolu smiať, rozprávať sa o všetkom, čo máme na srdci, byť si navzájom oporou a tešiť sa aj z tých najobyčajnejších chvíľ.',
    'Pretože zo všetkých tých krásnych vecí, ktoré nás v roku 2027 čakajú, sa najviac teším na to, že ich budem môcť prežívať s Tebou.',
    'Ďakujem Ti, že si sa stala súčasťou môjho života. A že aj ja môžem byť súčasťou toho Tvojho.',
  ],
  finalDeclaration: 'Ľúbim Ťa, Ňufi ❤️',
}

export default function PersonalScreen({ headingRef }: PersonalScreenProps) {
  return <section className='chapter personal'>
    <div className='personal-content'>
      <p className='kicker'>{personalLetter.sectionLabel}</p>
      <ChapterHeading headingRef={headingRef}>{personalLetter.heading}</ChapterHeading>
      <div className='letter'>
        {personalLetter.paragraphs.map((paragraph, index) => <p key={`letter-paragraph-${index}`}>{paragraph}</p>)}
        <p className='letter-final'>{personalLetter.finalDeclaration}</p>
      </div>
    </div>
  </section>
}
