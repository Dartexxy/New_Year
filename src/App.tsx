import { useEffect, useRef, useState } from 'react'
import './App.css'
import './MemeExhibition.css'
import './MemeResponsive.css'

type Adventure = {
 id: string
 icon: string
 title: string
 description: string
 photo?: { src: string; alt: string; objectPosition?: string }
 emphasis?: 'milestone'
}

const adventures: Adventure[] = [
 { id: 'sutovsky-waterfall', icon: '🏞️', title: 'Šútovský vodopád', description: 'Miesto, kde sme sa prvýkrát stretli. ❤️', emphasis: 'milestone' },
 { id: 'butkov', icon: '🤝', title: 'Butkov', description: 'Prvýkrát sme sa chytili za ruky.' },
 { id: 'cutkovska-valley', icon: '❤️', title: 'Čutkovská dolina', description: 'Miesto, kde sme sa stali párom. ❤️', emphasis: 'milestone' },
 { id: 'bziny-bus-stop', icon: '🚏', title: 'Bziny – autobusová zastávka', description: 'Miesto mnohých lúčení, ale aj nášho prvého bozku. ❤️', emphasis: 'milestone' },
 { id: 'zilina', icon: '🚆', title: 'Žilina', description: 'Prvé spoločné sledovanie vlakov a premiéra diek na lavičke.' },
 { id: 'liptovsky-mikulas', icon: '🏛️', title: 'Liptovský Mikuláš', description: 'Návšteva múzea a spoločné chvíle na vyhliadke.' },
 { id: 'hrebienok', icon: '❄️', title: 'Hrebienok', description: 'Ľadový dóm a prechádzka k Rainerovej chate.' },
 { id: 'povazska-tepla', icon: '🚂', title: 'Považská Teplá', description: 'Prekvapenie v podobe šiestich vlakov, medzi ktorými nechýbala ani Laminátka.' },
 { id: 'cafes', icon: '☕', title: 'Kaviarne', description: 'Partie kariet a hodiny príjemných rozhovorov.' },
 { id: 'kosice', icon: '🎡', title: 'Košice', description: 'Vianočné trhy a Košické oko.' },
]
type MemeVariant = 'linguistic' | 'lesson' | 'incident' | 'cards' | 'news' | 'minimal' | 'debate' | 'spy' | 'protest' | 'rail' | 'western' | 'code' | 'cereal' | 'comic' | 'history' | 'research' | 'resolution'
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
  quote?: string
  lines?: string[]
  code?: string
 }
}

const memes: MemeEntry[] = [
 { id: 'grule-zemiaky-bandurky', title: 'Grule vs. švábka', icon: '🥔', caption: 'Dva regióny, jedna zelenina.', variant: 'linguistic', size: 'wide', content: { words: ['Grule', 'Švábka'] } },
 { id: 'dorucit-doucit', title: 'Doručiť vs. doučiť', icon: '📦', caption: 'Jedno písmenko dokáže zmeniť celý kontext.', variant: 'lesson', size: 'standard', content: { words: ['doručiť', 'doučiť'] } },
 { id: 'capri-sun-gate', title: 'Capri-Sun-gate', icon: '🧃', caption: 'Diplomatická kríza úspešne zažehnaná.', variant: 'incident', size: 'standard', content: { headline: 'OFICIÁLNY ZÁZNAM O INCIDENTE' } },
 { id: 'zolík', title: 'Žolík', icon: '🃏', caption: 'Víťazstvo musí byť zaslúžené.', variant: 'cards', size: 'compact' },
 { id: 'snowball-gate', title: 'Snowball-gate', icon: '❄️', caption: 'Nečakaný útok, ktorý posunul náš vzťah vpred.', variant: 'news', size: 'standard', content: { headline: 'MIMORIADNA SPRÁVA' } },
 { id: 'perhaps-cow', title: 'Perhaps Cow', icon: '🐄', caption: 'Perhaps', variant: 'minimal', size: 'compact', image: { src: `${import.meta.env.BASE_URL}photos/perhaps-cow.jpg`, alt: 'Perhaps Cow' } },
 { id: 'garada-priekopa', title: 'Garáda vs. Rigol', icon: '🕳️', caption: 'Jazykovedný spor, ktorý rozdelil Slovensko.', variant: 'debate', size: 'wide', content: { words: ['Garáda', 'Rigol'] } },
 { id: 'gorila-007', title: 'Gorila 007', icon: '🦍', caption: 'Špeciálny rušeň', variant: 'spy', size: 'standard', image: { src: `${import.meta.env.BASE_URL}photos/gorilla-007.png`, alt: 'Gorila 007' } },
 { id: 'justice-for-milan', title: '#JusticeForMilan', icon: '🧳', caption: 'Kufor, ktorému boli odobraté doklady.', variant: 'protest', size: 'standard' },
 { id: 'slovensky-shinkansen', title: 'Slovenský Shinkansen', icon: '🚄', caption: 'Mešká 46 minút, ale o 20 minút rýchlejšie.', variant: 'rail', size: 'wide', content: { values: [{ value: '−20 min', label: 'Nový cestovný poriadok' }, { value: '+46 min', label: 'Realita' }] } },
 { id: 'dutch', title: 'MANGOES', icon: '🥭', caption: 'Have some faith, will you?', variant: 'western', size: 'compact' },
 { id: 'accidental-cpp', title: 'Accidental C++', icon: '💻', caption: 'Snaha sa cení 😊', variant: 'code', size: 'wide', content: { code: '// Nice try, babe.\nreturn uno.reverse();' } },
 { id: 'trubickovy-prach', title: 'Trubičkový prach', icon: '🥣', caption: 'Podávame s mliekom a lyžičkou.', variant: 'cereal', size: 'standard' },
 { id: 'oci-pubertiačka', title: 'Ocko vs. pubertiačka', icon: '😤', caption: 'Ešči odvravac to budze!', variant: 'comic', size: 'wide', content: { words: ['„Do izby a učic še!“', '„Ňe!“'] } },
 { id: 'questionable-memory', title: 'Podozrivá pamäť', icon: '🧙', caption: 'Dôveryhodnosť zdroja: Otázna.', variant: 'history', size: 'wide', content: { headline: 'Salem Witch Hunt', values: [{ value: '1692.', label: '' }], lines: ['„Ňe, to som si pamätal samozrejme 😇“', '„Ja neklamem, ja len nehovorím pravdu“'] } },
 { id: 'ponor-research', title: 'Ponor – vedecký výskum', icon: '📊', caption: 'Dvaja autisti hľadajú optimálny čas, kedy hrať Ponor.', variant: 'research', size: 'wide', content: { headline: 'Predmet výskumu', lines: ['Vplyv dennej doby na pravdepodobnosť získania Krakena.', '2', 'Najlepšie hrať v strede dňa 👍'] } },
 { id: 'i-love-you-more', title: 'I love you more', icon: '❤️', caption: 'Spor, ktorý sa dodnes nepodarilo vyriešiť.', variant: 'resolution', size: 'full', content: { lines: ['Stav k 31.12.2026: Spor naďalej prebieha', 'Predpokladaný termín vyriešenia: Nikdy ❤️'] } },
]
const awards=[['Nápoj roka','Capri-Sun','Za mimoriadny príspevok k diplomatickým vzťahom.','🥤'],['Slovo roka','garáda','Jazykovedná komisia stále zasadá.','🗣️'],['Filmový agent roka','Gorila 007','Licensed to Ape.','🦍'],['Programátorský objav roka','C++','Za výnimočné použitie UNO reverse.','💻'],['Dopravný zážitok roka','Slovenský Shinkansen','Rýchlosť je relatívny pojem.','🚄'],['Najlepšia herečka v hlavnej úlohe','Terezka','Konkurencia nemala šancu. ❤️','🎭']]

function ChapterHeading({headingRef,children}:{headingRef:React.RefObject<HTMLHeadingElement|null>;children:React.ReactNode}){return <h1 ref={headingRef} tabIndex={-1}>{children}</h1>}

function MemoryCard({ memory, index }: { memory: Adventure; index: number }) {
 return <article className={`memory-card${memory.emphasis ? ' memory-card-milestone' : ''}`} style={{ animationDelay: `${Math.min(index * 70, 700)}ms` }}>
  <span className="memory-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
  {memory.photo ? <img className="memory-photo" src={memory.photo.src} alt={memory.photo.alt} style={{ objectPosition: memory.photo.objectPosition }} loading="lazy" /> : <div className="memory-icon" aria-hidden="true">{memory.icon}</div>}
  <h2>{memory.title}</h2>
  <p>{memory.description}</p>
 </article>
}

function OptionalMemeImage({ image, className }: { image?: MemeEntry['image']; className: string }) {
 const [failed, setFailed] = useState(false)
 if (!image || failed) return null
 return <img className={className} src={image.src} alt={image.alt} loading="lazy" onError={() => setFailed(true)} />
}

function MemeArtwork({ meme }: { meme: MemeEntry }) {
 const { content } = meme
 const [codeComment, codeStatement] = (content?.code ?? '').split(String.fromCharCode(10))
 switch (meme.variant) {
  case 'linguistic': return <div className="meme-art linguistics-art"><span className="art-label">MINI LINGVISTICKÝ VÝSKUM</span><div className="potato-words">{content?.words?.map((word) => <span key={word}>{word}</span>)}</div><span className="potato-connector" aria-hidden="true">🥔</span></div>
  case 'lesson': return <div className="meme-art lesson-art"><span className="art-label">LEKCIA SLOVENČINY · NEČAKANÝ KONTEXT</span><div className="word-comparison"><span>do<span className="highlight-letter">r</span>učiť</span><b>vs.</b><span>doučiť</span></div></div>
  case 'incident': return <div className="meme-art incident-art"><div className="incident-border"><span className="art-label">{content?.headline}</span><strong>KRÁDEŽ<br/>VYSVETLENÁ</strong><span className="incident-juice" aria-hidden="true">🧃</span><span className="resolved-stamp">VYRIEŠENÉ</span></div></div>
  case 'cards': return <div className="meme-art playing-cards-art"><div className="playing-card card-one">A<span>♥</span></div><div className="playing-card card-two">🃏<span>♠</span></div><span className="art-label">ŽIADNE NADRŽIAVANIE</span></div>
  case 'news': return <div className="meme-art snow-news-art"><span className="snowflake snowflake-one" aria-hidden="true">❄</span><span className="snowflake snowflake-two" aria-hidden="true">❄</span><span className="snowflake snowflake-three" aria-hidden="true">❄</span><strong>{content?.headline}</strong><span className="news-ticker">SNOWBALL-GATE · ŽIVÉ SPRÁVY</span></div>
  case 'minimal': return <div className="meme-art cow-art"><span className="cow-emoji" aria-hidden="true">🐄</span><OptionalMemeImage image={meme.image} className="meme-optional-image" /></div>
  case 'debate': return <div className="meme-art debate-art"><span>{content?.words?.[0]}</span><b>VS.</b><span>{content?.words?.[1]}</span><small>PRIAMY PRENOS · JAZYKOVEDNÝ SÚBOJ</small></div>
  case 'spy': return <div className="meme-art spy-art"><div className="spy-fallback"><span className="spy-number">007</span><span className="spy-gorilla" aria-hidden="true">🦍</span><strong>LICENSED<br/>TO APE</strong><small>A VERY SERIOUS SPY FILM</small></div><OptionalMemeImage image={meme.image} className="meme-optional-image" /></div>
  case 'protest': return <div className="meme-art protest-art"><span className="protest-suitcase" aria-hidden="true">🧳</span><strong>#JusticeForMilan</strong><span>SPRAVODLIVOSŤ PRE MILANA</span></div>
  case 'rail': return <div className="meme-art rail-art">{content?.values?.map((item) => <div className="rail-value" key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div>
  case 'western': return <div className="meme-art western-art"><span className="western-icons" aria-hidden="true">🤠</span><blockquote>I have a PLAN.</blockquote></div>
  case 'code': return <div className="meme-art code-art"><div className="code-toolbar"><span>● ● ●</span><span>main.cpp</span><b>A</b></div><pre><code><span className="code-comment">{codeComment}</span>{'\n'}<span className="code-keyword">{codeStatement?.split(' ')[0]}</span> {codeStatement?.split(' ').slice(1).join(' ')}<i aria-hidden="true" /></code></pre></div>
  case 'cereal': return <div className="meme-art cereal-art"><span className="cereal-burst">NOVINKA!</span><span className="cereal-bowl" aria-hidden="true">🥣</span><strong>TRUBIČKOVÝ<br/>PRACH</strong><span>RAŇAJKY ŠAMPIÓNOV</span></div>
  case 'comic': return <div className="meme-art comic-art"><div className="speech-bubble dad-bubble"><span aria-hidden="true">😤</span>{content?.words?.[0]}</div><div className="speech-bubble teen-bubble"><span aria-hidden="true">😠</span>{content?.words?.[1]}</div></div>
  case 'history': return <div className="meme-art history-art"><span className="history-heading">{content?.headline}</span><strong className="history-year">{content?.values?.[0]?.value}</strong>{content?.lines?.map((line) => <p key={line}>{line}</p>)}<span className="unverified-stamp">NEOVERENÉ</span></div>
  case 'research': return <div className="meme-art research-art"><span className="art-label">VEDECKÝ VÝSKUM · PONOR</span><div className="research-graph" aria-hidden="true"><i/><i/><i/><i/><i/><span>🦑</span></div>{content?.lines?.map((line,index) => <p key={line}><strong>{index === 0 ? content.headline : index === 1 ? 'Počet výskumníkov' : 'Záver výskumu'}:</strong> {line}</p>)}</div>
  case 'resolution': return <div className="meme-art resolution-art"><span className="resolution-seal" aria-hidden="true">❤️</span>{content?.lines?.map((line) => <p key={line}>{line}</p>)}</div>
 }
}

function MemeCard({ meme, index }: { meme: MemeEntry; index: number }) {
 return <article className={`meme-exhibit-card variant-${meme.variant} size-${meme.size}`} style={{ animationDelay: `${Math.min(index * 45, 600)}ms` }}>
  <header className="meme-card-heading"><span aria-hidden="true">{meme.icon}</span><h2>{meme.title}</h2></header>
  <MemeArtwork meme={meme} />
  <p className="meme-caption">{meme.caption}</p>
 </article>
}

export default function App(){
 const [phase,setPhase]=useState<'intro'|'active'>('intro')
 const [screen,setScreen]=useState(0)
 const [awardReveal,setAwardReveal]=useState<boolean[]>(()=>awards.map(()=>false))
 const [audioState,setAudioState]=useState<'idle'|'loading'|'playing'|'paused'|'error'>('idle')
 const audio=useRef<HTMLAudioElement>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{if(audio.current) audio.current.volume=0.5},[]) 
 useEffect(()=>{if(phase==='active'){window.scrollTo({top:0});heading.current?.focus({preventScroll:true})}},[screen,phase])
 async function start(){setPhase('active');setAudioState('loading');try{await audio.current?.play();setAudioState('playing')}catch{setAudioState('error')}}
 async function toggle(){const el=audio.current;if(!el)return;if(!el.paused){el.pause();setAudioState('paused')}else{setAudioState('loading');try{await el.play();setAudioState('playing')}catch{setAudioState('error')}}}
 async function replay(){const el=audio.current;setAwardReveal(awards.map(()=>false));setScreen(0);setPhase('active');if(el){el.currentTime=0;try{await el.play();setAudioState('playing')}catch{setAudioState('error')}}}
 useEffect(()=>{function key(e:KeyboardEvent){if(phase!=='active'||(e.target as HTMLElement)?.closest('button,a,input'))return;if(e.key==='ArrowRight')setScreen(s=>Math.min(s+1,9));if(e.key==='ArrowLeft')setScreen(s=>Math.max(s-1,0))}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[phase])
 const next=()=>setScreen(s=>Math.min(s+1,9));const back=()=>setScreen(s=>Math.max(s-1,0))
 const screenView=()=>{switch(screen){
 case 0:return <section className='chapter welcome'><div className='orb orb-a'/><div className='orb orb-b'/><p className='kicker'>WRAPPED</p><ChapterHeading headingRef={heading}>2026</ChapterHeading><h2>Náš rok 2026</h2><p className='lead'>Rok, ktorý začal úplne obyčajne. A potom sa stalo niečo veľmi neobyčajné.</p></section>
 case 1:return <section className='chapter origin'><p className='kicker'>01 — ZAČIATOK</p><ChapterHeading headingRef={heading}>Kde to všetko začalo</ChapterHeading><div className='timeline'><article><span>3. september 2026</span><h2>Prvé Boo správy</h2><p>Najskôr obyčajný deň. Potom začiatok príbehu. Vieš, že som ti skoro nenapísal, lebo som už prestával veriť, že to môže niekedy vyjsť? 😊 Ale som rád, že som nakoniec dal sám sebe ešte jednu šancu, a napísal ti ❤️</p></article><article><span>24. október 2026</span><h2>Stali sme sa pár</h2><p>Nesmelo som ti položil otázku počas prechádzky Čutkovskou dolinou 😊</p></article></div></section>
 case 2:return <section className='chapter numbers'><p className='kicker'>02 — ČÍSLA</p><ChapterHeading headingRef={heading}>Rok podľa čísiel</ChapterHeading><div className='stat-grid'><article className='stat stat-date stat-wide'><strong>119</strong><h2>dní od prvých Boo správ</h2><p>Rozdiel dní do 31. decembra 2026.</p></article><article className='stat stat-date stat-wide'><strong>68</strong><h2>dní ako pár</h2><p>Rozdiel dní od 24. októbra 2026.</p></article><article className='stat stat-mint'><strong>0</strong><h2>Dní bez správ</h2><p>Od 3. septembra sme nevynechali ani jeden deň. ❤️</p></article><article className='stat stat-top'><strong className='top-value'><span>TOP</span><span className='top-percent'>0,001 %</span></strong><h2>párov na svete</h2><p>V množstve rozhovorov o vlakoch.</p><small>Zdroj: Úplne vymyslená štatistika 😄</small></article><article className='stat stat-lavender'><strong>4</strong><h2>Aplikácie vytvorené pre teba</h2><p>Vrátane tej, ktorú máš práve otvorenú. ❤️</p></article><article className='stat stat-pink'><strong>3</strong><h2>Kytice ružových ruží</h2><p>Len tak, pre radosť. 🌹</p></article><article className='stat stat-peach'><strong>3</strong><h2>Spoločné noci</h2><p>A ani jedno ráno, kedy by som chcel, aby si už išla domov. ❤️</p></article><article className='stat stat-cyan'><strong>2</strong><h2>programovacie jazyky</h2><p>C# a omylom C++.</p></article><article className='stat stat-coral'><strong>1</strong><h2>Capri-Sun diplomatický incident</h2></article><article className='stat stat-ending'><strong>0</strong><h2>Momentov, kedy som oľutoval, že som ti napísal</h2><p>Najlepšie rozhodnutie roka 2026. ❤️</p></article></div></section>
 case 3:return <section className='chapter adventures'><p className='kicker'>03 – DOBRODRUŽSTVÁ</p><ChapterHeading headingRef={heading}>Naša mapa momentov</ChapterHeading><div className='memory-grid'>{adventures.map((memory,index)=><MemoryCard key={memory.id} memory={memory} index={index} />)}</div><aside className='memory-future' style={{ animationDelay: `${Math.min(adventures.length * 70, 770)}ms` }}><p className='memory-future-title'>A to sme ešte len začali...</p><p>V roku 2027 nás čaká ešte veľa miest, na ktorých si vytvoríme ďalšie spoločné spomienky. ❤️</p></aside></section>
 case 4:return <section className='chapter memes meme-exhibition'><p className='kicker'>04 – HALL OF MEMES</p><ChapterHeading headingRef={heading}>Momenty, ktoré sa ťažko vysvetľujú</ChapterHeading><p className='meme-intro'>Niektoré veci dávajú zmysel iba nám dvom. A tak je to správne 😄</p><div className='meme-wall'>{memes.map((meme,index)=><MemeCard key={meme.id} meme={meme} index={index} />)}</div></section>
 case 5:return <section className='chapter awards'><p className='kicker'>05 — SLÁVNOSTNÉ ODOVZDÁVANIE</p><ChapterHeading headingRef={heading}>Slávnostné odovzdávanie cien za rok 2026!</ChapterHeading><div className='award-grid'>{awards.map((item,i)=><article key={item[0]} className={'award '+(awardReveal[i]?'revealed':'')}><span className='award-icon'>{awardReveal[i]?item[3]:'✉️'}</span><p>{item[0]}</p>{awardReveal[i]?<><h2>{item[1]}</h2><div className='caption'>{item[2]}</div></>:<button type='button' onClick={()=>setAwardReveal(v=>v.map((x,j)=>j===i?true:x))}>Otvoriť obálku</button>}</article>)}</div></section>
 case 6:return <section className='chapter release'><p className='kicker'>06 — CHANGELOG</p><ChapterHeading headingRef={heading}>Vzťah 2027.0</ChapterHeading><p className='release-date'>Vydanie: 1. január 2027</p><div className='release-grid'><article><h2>Nové funkcie</h2><ul><li>Rozšírená podpora spánkových nocí</li><li>Kooperatívna LEGO hra</li><li>Vylepšené distribúcie trubičiek</li><li>Dobrodružstvá fotografovania železnice</li></ul></article><article><h2>Známe problémy</h2><ul><li>UNO diplomatické napätie</li><li>Nedeterministické ZSSK príchody</li><li>Nečakané aplikácie od priateľa</li><li>Chýbanie si medzi návštevami</li></ul></article></div><article className='breaking'><h2>Breaking changes</h2><p>Žiadne. Spätná kompatibilita so všetkými objatiami a pusinkami zachovaná.</p></article></section>
 case 7:const rows=[['R 2027','Spoločné zážitky','00:00','Načas'],['Ex 143','Objatia a pusinky','00:01','Načas'],['Os 007','Železničné dobrodružstvá','2027','Plánovaný']];return <section className='chapter departures'><p className='kicker'>07 — ČASOVÝ PORIADOK</p><ChapterHeading headingRef={heading}>ODCHODY / DEPARTURES</ChapterHeading><div className='board'>{rows.map(r=><article key={r[0]}><span>{r[0]}</span><strong>{r[1]}</strong><time>{r[2]}</time><em>{r[3]}</em></article>)}</div><p className='board-footer'>Nový GVD obsahuje dostatočné časové rezervy. 😉</p></section>
 case 8:return <section className='chapter personal'><p className='kicker'>08 — OSOBNÁ SPRÁVA</p><ChapterHeading headingRef={heading}>Pre Terezku</ChapterHeading><div className='letter'><p>Som veľmi rád, že si sa v roku 2026 stala súčasťou môjho života. ❤️</p><p>Za pár mesiacov sme spolu stihli zažiť toľko krásnych aj vtipných momentov. A veľmi sa teším na všetky tie, ktoré nás ešte len čakajú.</p><p>Ľúbim ťa, Terezka moja. ❤️</p></div></section>
 default:return <section className='chapter finale'><div className='stars'/><p className='kicker'>09 — NOVÝ ROK</p><ChapterHeading headingRef={heading}>Šťastný nový rok, Terezka moja. ❤️</ChapterHeading><div className='final-year'>2027</div><button className='secondary-button' type='button' onClick={replay}>Prehrať odznova</button></section>
 }}
 return (<>
 <audio ref={audio} src={`${import.meta.env.BASE_URL}audio/soundtrack.mp3`} preload='metadata' loop onPlaying={()=>setAudioState('playing')} onPause={()=>setAudioState(s=>s==='loading'?s:'paused')} onError={()=>setAudioState('error')} onWaiting={()=>setAudioState('loading')} onCanPlay={()=>setAudioState(s=>s==='playing'?s:'paused')}/>
 {phase==='intro'?<main className='gate'><div className='gate-card'><div className='headphone'>🎧</div><h1>Predtým, než začneme...</h1><p>Pre čo najlepší zážitok si nasaď slúchadlá a zapni zvuk 😊 Pripravená? 😊</p><button className='primary-button' type='button' onClick={start}>Poďme na to!</button></div></main>:<main className={'experience screen-'+screen}><div className='topbar'><div className='progress-label' aria-label={'Kapitola '+(screen+1)+' z 10'}>{screen+1} / 10</div><div className='progress-track'><span style={{width:`${((screen+1)/10)*100}%`}}/></div>
<button className='sound-button' type='button' onClick={toggle} aria-label={audioState==='playing'?'Pozastaviť hudbu':'Prehrať hudbu'}>{audioState==='playing'?'Ⅱ':'▶'}</button></div>{audioState==='error'&&<button className='audio-error' type='button' onClick={toggle}>Hudbu sa nepodarilo prehrať. Skúsiť znova?</button>}<div className={`screen-frame${screen === 4 ? ' meme-screen-frame' : ''}`} key={screen}>{screenView()}</div>{screen<9&&<nav className='navigation' aria-label='Navigácia kapitoly'><button type='button' onClick={back} disabled={screen===0}>← Späť</button><button className='primary-button' type='button' onClick={next}>Ďalej →</button></nav>}</main>}
 </>)
}