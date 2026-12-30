import { useState } from 'react'
import type { RefObject } from 'react'
import ChapterHeading from './ChapterHeading'

type MemeVariant = 'linguistic' | 'lesson' | 'incident' | 'cards' | 'news' | 'minimal' | 'debate' | 'spy' | 'protest' | 'rail' | 'western' | 'fish' | 'code' | 'vocabulary' | 'comic' | 'history' | 'research' | 'police' | 'automotive' | 'resolution' | 'fortune' | 'hudak-map' | 'trnava-fountain'
type MemeEntry = {
  id: string
  title: string
  icon: string
  caption: string
  variant: MemeVariant
  size: 'compact' | 'standard' | 'wide' | 'full'
  image?: { src: string; alt: string }
  content?: {
    words?: string[]
    headline?: string
    values?: { value: string; label: string }[]
    options?: { make: string; icon: string }[]
    quote?: string
    lines?: string[]
    code?: string
  }
}

const memes: MemeEntry[] = [
  { id: 'grule-zemiaky-bandurky', title: 'Grule vs. švábka', icon: '🥔', caption: 'Dva regióny, jedna zelenina.', variant: 'linguistic', size: 'wide', content: { words: ['Grule', 'Švábka'] } },
  { id: 'dorucit-doucit', title: 'Doručiť vs. doučiť', icon: '📦', caption: 'Jedno písmenko dokáže zmeniť celý kontext.', variant: 'lesson', size: 'standard', content: { words: ['doručiť', 'doučiť'] } },
  { id: 'trnavska-fontana', title: 'Trnavská fontána', icon: '⛲', caption: 'Hlavný dôvod mojej potenciálnej kandidatúry na primátora Trnavy. Lebo tá fontána jednoducho patrí do stredu námestia 😂', variant: 'trnava-fountain', size: 'wide' },
  { id: 'capri-sun-gate', title: 'Capri-Sun-gate', icon: '🧃', caption: 'Diplomatická kríza úspešne zažehnaná.', variant: 'incident', size: 'standard', content: { headline: 'OFICIÁLNY ZÁZNAM O INCIDENTE' } },
  { id: 'zolík', title: 'Žolík', icon: '🃏', caption: 'Víťazstvo musí byť zaslúžené.', variant: 'cards', size: 'compact' },
  { id: 'snowball-gate', title: 'Snowball-gate', icon: '❄️', caption: 'Nečakaný útok, ktorý posunul náš vzťah vpred.', variant: 'news', size: 'standard', content: { headline: 'MIMORIADNA SPRÁVA' } },
  { id: 'perhaps-cow', title: 'Perhaps Cow', icon: '🐄', caption: 'Perhaps', variant: 'minimal', size: 'compact', image: { src: `${import.meta.env.BASE_URL}photos/perhaps-cow.jpg`, alt: 'Perhaps Cow' } },
  { id: 'garada-priekopa', title: 'Garáda vs. Rigol', icon: '🕳️', caption: 'Jazykovedný spor, ktorý rozdelil Slovensko.', variant: 'debate', size: 'wide', content: { words: ['Garáda', 'Rigol'] } },
  { id: 'dzaba', title: 'Džaba', icon: '🗣️', caption: 'Kedz še chceš ošalic, pridz do Košicoch.', variant: 'vocabulary', size: 'standard' },
  { id: 'misfortune-cookies', title: '(Mis)Fortune Cookies', icon: '🥠', caption: 'Ďalší pokus bol z bezpečnostných dôvodov zakázaný 💀', variant: 'fortune', size: 'standard' },
  { id: 'pohutor-sebe', title: 'Pohutor šebe', icon: '🗣️', caption: 'Keď má Oravská strana vzťahu iný názor.', variant: 'vocabulary', size: 'standard' },
  { id: 'gorila-007', title: 'Gorila 007', icon: '🦍', caption: 'Špeciálny rušeň', variant: 'spy', size: 'standard', image: { src: `${import.meta.env.BASE_URL}photos/gorilla-007.png`, alt: 'Gorila 007' } },
  { id: 'justice-for-milan', title: '#JusticeForMilan', icon: '🧳', caption: 'Kufor, ktorému boli odobraté doklady.', variant: 'protest', size: 'standard' },
  { id: 'slovensky-shinkansen', title: 'Slovenský Shinkansen', icon: '🚄', caption: 'Mešká 46 minút, ale o 20 minút rýchlejšie.', variant: 'rail', size: 'wide', content: { values: [{ value: '−20 min', label: 'Nový cestovný poriadok' }, { value: '+46 min', label: 'Realita' }] } },
  { id: 'dutch', title: 'MANGOES', icon: '🥭', caption: 'Have some faith, will you?', variant: 'western', size: 'compact' },
  { id: 'accidental-cpp', title: 'Accidental C++', icon: '💻', caption: 'Snaha sa cení 😊', variant: 'code', size: 'wide', content: { code: '// Nice try, babe.\nreturn uno.reverse();' } },
  { id: 'oci-pubertiačka', title: 'Ocko vs. pubertiačka', icon: '😤', caption: 'Ešči odvravac to budze!', variant: 'comic', size: 'wide', content: { words: ['„Do izby a učic še!“', '„Ňe!“'] } },
  { id: 'questionable-memory', title: 'Podozrivá pamäť', icon: '🧙', caption: 'Dôveryhodnosť zdroja: Otázna.', variant: 'history', size: 'wide', content: { headline: 'Salem Witch Hunt', values: [{ value: '1692.', label: '' }], lines: ['„Ňe, to som si pamätal samozrejme 😇“', '„Ja neklamem, ja len nehovorím pravdu“'] } },
  { id: 'ponor-research', title: 'Ponor – vedecký výskum', icon: '📊', caption: 'Dvaja autisti hľadajú optimálny čas, kedy hrať Ponor.', variant: 'research', size: 'wide', content: { headline: 'Predmet výskumu', lines: ['Vplyv dennej doby na pravdepodobnosť získania Krakena.', '2', 'Najlepšie hrať v strede dňa 👍'] } },
  { id: 'police-escort', title: 'Policajný sprievod', icon: '🚔', caption: 'Kamkoľvek spolu ideme, objaví sa polícia. Jeden z nás je zjavne tajný špión.', variant: 'police', size: 'wide', content: { headline: 'PODOZRIVÁ AKTIVITA', lines: ['NÁHODA? NEMYSLÍM SI.', 'Vyšetrovanie naďalej prebieha.'] } },
  { id: 'taudi', title: 'Taudi', icon: '🚘', caption: 'Keď sa tvoje meno začína na T, ale Audi je Audi.', variant: 'automotive', size: 'wide', content: { options: [{ make: 'Tesla', icon: '💀' }, { make: 'Toyota', icon: '🥺' }, { make: 'Taudi', icon: '❤️' }] } },
  { id: 'how-much-is-the-fish', title: 'HOW MUCH IS THE FISH 🗣️🐟', icon: '🐟', caption: 'Oficiálny soundtrack štedrej večere 2026', variant: 'fish', size: 'wide' },
  { id: 'hudakov-ponor', title: 'Hudákov ponor', icon: '📍', caption: 'Náhodný objav zavŕšený dobrovoľným poskytnutím adresy vrátane PSČ 💀', variant: 'hudak-map', size: 'wide' },
  { id: 'i-love-you-more', title: 'I love you more', icon: '❤️', caption: 'Spor, ktorý sa dodnes nepodarilo vyriešiť.', variant: 'resolution', size: 'full', content: { lines: ['Stav k 31.12.2026: Spor naďalej prebieha', 'Predpokladaný termín vyriešenia: Nikdy ❤️'] } },
]

type MemesScreenProps = { headingRef: RefObject<HTMLHeadingElement | null> }

function OptionalMemeImage({ image, className }: { image?: MemeEntry['image']; className: string }) {
  const [failed, setFailed] = useState(false)
  if (!image || failed) return null
  return <img className={className} src={image.src} alt={image.alt} loading='lazy' onError={() => setFailed(true)} />
}

function MemeArtwork({ meme }: { meme: MemeEntry }) {
  const { content } = meme
  const [codeComment, codeStatement] = (content?.code ?? '').split(String.fromCharCode(10))
  switch (meme.variant) {
	case 'linguistic': return <div className='meme-art linguistics-art'><span className='art-label'>MINI LINGVISTICKÝ VÝSKUM</span><div className='potato-words'>{content?.words?.map(word => <span key={word}>{word}</span>)}</div><span className='potato-connector' aria-hidden='true'>🥔</span></div>
	case 'lesson': return <div className='meme-art lesson-art'><span className='art-label'>LEKCIA SLOVENČINY · NEČAKANÝ KONTEXT</span><div className='word-comparison'><span>do<span className='highlight-letter'>r</span>učiť</span><b>vs.</b><span>doučiť</span></div></div>
	case 'incident': return <div className='meme-art incident-art'><div className='incident-border'><span className='art-label'>{content?.headline}</span><strong>KRÁDEŽ<br/>VYSVETLENÁ</strong><span className='incident-juice' aria-hidden='true'>🧃</span><span className='resolved-stamp'>VYRIEŠENÉ</span></div></div>
	case 'cards': return <div className='meme-art playing-cards-art'><div className='playing-card card-one'>A<span>♥</span></div><div className='playing-card card-two'>🃏<span>♠</span></div><span className='art-label'>ŽIADNE NADRŽIAVANIE</span></div>
	case 'news': return <div className='meme-art snow-news-art'><span className='snowflake snowflake-one' aria-hidden='true'>❄</span><span className='snowflake snowflake-two' aria-hidden='true'>❄</span><span className='snowflake snowflake-three' aria-hidden='true'>❄</span><strong>{content?.headline}</strong><span className='news-ticker'>SNOWBALL-GATE · ŽIVÉ SPRÁVY</span></div>
	case 'minimal': return <div className='meme-art cow-art'><span className='cow-emoji' aria-hidden='true'>🐄</span><OptionalMemeImage image={meme.image} className='meme-optional-image' /></div>
	case 'debate': return <div className='meme-art debate-art'><span>{content?.words?.[0]}</span><b>VS.</b><span>{content?.words?.[1]}</span><small>PRIAMY PRENOS · JAZYKOVEDNÝ SÚBOJ</small></div>
	case 'vocabulary': return <div className='meme-art vocabulary-art'><span className='art-label'>Slovník cudzích slov</span><strong>{meme.title}</strong><span>Výraz overený v praxi</span></div>
	case 'spy': return <div className='meme-art spy-art'><div className='spy-fallback'><span className='spy-gorilla' aria-hidden='true'>🦍</span><strong>LICENSED<br/>TO APE</strong><small>A VERY SERIOUS SPY FILM</small></div><OptionalMemeImage image={meme.image} className='meme-optional-image' /><span className='spy-number'>007</span></div>
	case 'protest': return <div className='meme-art protest-art'><span className='protest-suitcase' aria-hidden='true'>🧳</span><strong>#JusticeForMilan</strong><span>SPRAVODLIVOSŤ PRE MILANA</span></div>
	case 'rail': return <div className='meme-art rail-art'>{content?.values?.map(item => <div className='rail-value' key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div>
	case 'western': return <div className='meme-art western-art'><span className='western-icons' aria-hidden='true'>🤠</span><blockquote>I have a PLAN.</blockquote></div>
	case 'fish': return <div className='meme-art fish-art'><span className='fish-speaker' aria-hidden='true'>🗣️</span><strong>HOW MUCH IS THE FISH</strong><span className='fish-emoji' aria-hidden='true'>🐟</span></div>
	case 'code': return <div className='meme-art code-art'><div className='code-toolbar'><span>● ● ●</span><span>main.cpp</span><b>A</b></div><pre><code><span className='code-comment'>{codeComment}</span>{'\n'}<span className='code-keyword'>{codeStatement?.split(' ')[0]}</span> {codeStatement?.split(' ').slice(1).join(' ')}<i aria-hidden='true' /></code></pre></div>
	case 'comic': return <div className='meme-art comic-art'><div className='speech-bubble dad-bubble'><span aria-hidden='true'>😤</span>{content?.words?.[0]}</div><div className='speech-bubble teen-bubble'><span aria-hidden='true'>😠</span>{content?.words?.[1]}</div></div>
	case 'history': return <div className='meme-art history-art'><span className='history-heading'>{content?.headline}</span><strong className='history-year'>{content?.values?.[0]?.value}</strong>{content?.lines?.map(line => <p key={line}>{line}</p>)}<span className='unverified-stamp'>NEOVERENÉ</span></div>
	case 'research': return <div className='meme-art research-art'><span className='art-label'>VEDECKÝ VÝSKUM · PONOR</span><div className='research-graph' aria-hidden='true'><i/><i/><i/><i/><i/><span>🦑</span></div>{content?.lines?.map((line, index) => <p key={line}><strong>{index === 0 ? content.headline : index === 1 ? 'Počet výskumníkov' : 'Záver výskumu'}:</strong> {line}</p>)}</div>
	case 'police': return <div className='meme-art police-art'><strong>{content?.headline}</strong><div className='police-cars' aria-hidden='true'><span>🚓</span><i/><span>🚗</span></div><b>{content?.lines?.[0]}</b><small>{content?.lines?.[1]}</small></div>
	case 'automotive': return <div className='meme-art automotive-art'><div className='automotive-options'>{content?.options?.map(option => <div key={option.make} className={`automotive-option${option.make === 'Taudi' ? ' automotive-option-featured' : ''}`}><span>{option.make}</span><b>{option.icon}</b>{option.make === 'Taudi' && <span className='audi-rings' aria-hidden='true'><i/><i/><i/><i/></span>}</div>)}</div></div>
	case 'resolution': return <div className='meme-art resolution-art'><span className='resolution-seal' aria-hidden='true'>❤️</span>{content?.lines?.map(line => <p key={line}>{line}</p>)}</div>
	case 'fortune': return <div className='meme-art fortune-art' role='img' aria-label='Rozlomená sušienka šťastia s papierikom s lebkou'><span className='fortune-cookie fortune-cookie-left' aria-hidden='true' /><span className='fortune-cookie fortune-cookie-right' aria-hidden='true' /><span className='fortune-slip' aria-hidden='true'><b>☠</b><i /><i /></span><span className='fortune-crumb fortune-crumb-one' aria-hidden='true' /><span className='fortune-crumb fortune-crumb-two' aria-hidden='true' /></div>
	case 'hudak-map': return <div className='meme-art hudak-map-art' role='img' aria-label='Schematičná mapa s bodkou a symbolom obálky'><span className='map-road map-road-a' aria-hidden='true'/><span className='map-road map-road-b' aria-hidden='true'/><span className='map-road map-road-c' aria-hidden='true'/><span className='hudak-pin' aria-hidden='true'>📍</span><span className='hudak-label'>Hudákov ponor</span><span className='hudak-envelope' aria-hidden='true'>✉️</span></div>
	case 'trnava-fountain': return <div className='meme-art trnava-square-art' role='img' aria-label='Námestie s fontánou umiestnenou zreteľne mimo stredu'><span className='square-building square-building-a' aria-hidden='true'/><span className='square-building square-building-b' aria-hidden='true'/><span className='square-building square-building-c' aria-hidden='true'/><span className='offcentre-fountain' aria-hidden='true'><i/><b/><em/></span><span className='wrong-position' aria-hidden='true'>tu je fontána</span></div>
  }
}

function MemeCard({ meme, index }: { meme: MemeEntry; index: number }) {
  return <article className={`meme-exhibit-card variant-${meme.variant} size-${meme.size}`} style={{ animationDelay: `${Math.min(index * 45, 600)}ms` }}><header className='meme-card-heading'><span aria-hidden='true'>{meme.icon}</span><h2>{meme.title}</h2></header><MemeArtwork meme={meme} /><p className='meme-caption'>{meme.caption}</p></article>
}

export default function MemesScreen({ headingRef }: MemesScreenProps) {
  return <section className='chapter memes meme-exhibition'><p className='kicker'>04 – HALL OF MEMES</p><ChapterHeading headingRef={headingRef}>Momenty, ktoré sa ťažko vysvetľujú</ChapterHeading><p className='meme-intro'>Niektoré veci dávajú zmysel iba nám dvom. A tak je to správne 😄</p><div className='meme-wall'>{memes.map((meme, index) => <MemeCard key={meme.id} meme={meme} index={index} />)}</div></section>
}
