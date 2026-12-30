import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

function daysBetween(start: string, end: string) {
  const msPerDay = 24 * 60 * 60 * 1000
  const a = new Date(`${start}T00:00:00Z`)
  const b = new Date(`${end}T00:00:00Z`)
  return (b.getTime() - a.getTime()) / msPerDay
}

describe('experience', () => {
  it('calculates exclusive date differences', () => {
	expect(daysBetween('2026-09-03', '2026-12-31')).toBe(119)
	expect(daysBetween('2026-10-24', '2026-12-31')).toBe(68)
  })

  it('uses a real intro gate and allows navigation', () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	expect(screen.getByRole('heading', { name: '2026' })).toBeInTheDocument()
	fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByRole('heading', { name: 'Kde to všetko začalo' })).toBeInTheDocument()
  })

  it('renders the ten statistics in the requested order', () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	const labels = Array.from(document.querySelectorAll('.stat h2')).map((heading) => heading.textContent)
	expect(labels).toEqual([
	  'dní od prvých Boo správ',
	  'dní ako pár',
	  'Dní bez správ',
	  'párov na svete',
	  'Aplikácie vytvorené pre teba',
	  'Kytice ružových ruží',
	  'Spoločné noci',
	  'programovacie jazyky',
	  'Capri-Sun diplomatický incident',
	  'Momentov, kedy som oľutoval, že som ti napísal',
	])
	expect(screen.getByText('Zdroj: Úplne vymyslená štatistika 😄')).toBeInTheDocument()
	expect(document.querySelector('.stat-pink strong')).toHaveTextContent('2+1')
	expect(screen.getByText('+1 kytica ružových tulipánov, ktorá sa medzi ruže infiltrovala.')).toBeInTheDocument()
	expect(screen.getByText('Od 3. septembra sme nevynechali ani jeden deň. ❤️')).toBeInTheDocument()
  })

  it('renders the complete adventures scrapbook in order with its closing message', () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByText('03 – DOBRODRUŽSTVÁ')).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'Naša mapa momentov' })).toBeInTheDocument()
	expect(Array.from(document.querySelectorAll('.memory-card h2')).map((title) => title.textContent)).toEqual([
		'Šútovský vodopád', 'Butkov', 'Čutkovská dolina', 'Bziny – autobusová zastávka', 'Žilina',
		'Ružomberská kalvária', 'Liptovský Mikuláš', 'Hrebienok', 'Považská Teplá', 'Kaviarne', 'Košice',
		'Trainspotting pri Ružínskom viadukte', 'Liptovská Teplička',
	  ])
	expect(screen.getByText('Miesto, kde sme sa prvýkrát stretli. ❤️')).toBeInTheDocument()
	expect(screen.getByText('Miesto, kde sme sa stali párom. ❤️')).toBeInTheDocument()
	expect(screen.getByText('Miesto mnohých lúčení, ale aj nášho prvého bozku. ❤️')).toBeInTheDocument()
	expect(screen.getByText('Krásny výhľad na Mondi SCP. Must see atrakcia. 😄')).toBeInTheDocument()
	expect(screen.getByText('Spoločné sledovanie vlakov pri viadukte.')).toBeInTheDocument()
	expect(screen.getByText('Zimný piknik s výhľadom na Tatry, pečivko, mliečko, vietor, túlenie sa pod dekami a jeden voľne pobehujúci zlatý retriever. 🥰')).toBeInTheDocument()
	const liptovImage = screen.getByRole('img', { name: 'Spolu pod dekou s výhľadom na Tatry a Bailey v snehu' })
	expect(liptovImage).toBeInTheDocument()
	expect(liptovImage).toHaveAttribute('src')
	expect(document.querySelector('.memory-card-final')).toBeInTheDocument()
	expect(document.querySelector('.memory-card-final')).toHaveClass('memory-card-final')
	expect(screen.getByText('✨ Posledné dobrodružstvo roka 2026')).toBeInTheDocument()
	const lastMemory = document.querySelector('.memory-card:last-child')
	const closing = screen.getByText('A to sme ešte len začali...')
	expect(lastMemory!.compareDocumentPosition(closing) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('renders the Hall of Memes exhibition in configured order with the final dispute last', () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByText('04 – HALL OF MEMES')).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'Momenty, ktoré sa ťažko vysvetľujú' })).toBeInTheDocument()
	expect(document.querySelector('.meme-intro')).toBeInTheDocument()
	const memeCards = Array.from(document.querySelectorAll<HTMLElement>('.meme-exhibit-card'))
	expect(memeCards.map((card) => card.querySelector('.meme-card-heading h2')?.textContent)).toEqual([
		'Grule vs. švábka', 'Doručiť vs. doučiť', 'Trnavská fontána', 'Capri-Sun-gate', 'Žolík', 'Snowball-gate',
		'Perhaps Cow', 'Garáda vs. Rigol', 'Džaba', '(Mis)Fortune Cookies', 'Pohutor šebe', 'Gorila 007',
		'#JusticeForMilan', 'Slovenský Shinkansen', 'MANGOES', 'Accidental C++', 'Ocko vs. pubertiačka',
		'Podozrivá pamäť', 'Ponor – vedecký výskum', 'Policajný sprievod', 'Taudi', 'HOW MUCH IS THE FISH 🗣️🐟', 'Hudákov ponor', 'I love you more',
	  ])
	  expect(memeCards).toHaveLength(24)
	expect(memeCards.map((card) => ['size-compact', 'size-standard', 'size-wide', 'size-full'].find((size) => card.classList.contains(size)))).toEqual([
	  'size-wide', 'size-standard', 'size-wide', 'size-standard', 'size-compact', 'size-standard',
	  'size-compact', 'size-wide', 'size-standard', 'size-standard', 'size-standard', 'size-standard',
	  'size-standard', 'size-wide', 'size-compact', 'size-wide', 'size-wide', 'size-wide', 'size-wide', 'size-wide', 'size-wide', 'size-wide', 'size-wide', 'size-full',
	])
	  expect(memeCards.at(-2)).toHaveClass('variant-hudak-map', 'size-wide')
	  expect(memeCards.at(-1)).toHaveClass('variant-resolution', 'size-full')
	  const trnavaImage = screen.getByRole('img', { name: 'Volebný program pre Trnavu. Presunúť fontánu do stredu námestia.' })
	  expect(trnavaImage).toBeInTheDocument()
	  expect(trnavaImage).toHaveAttribute('src')
	  expect(screen.getByText('Náhodný objav zavŕšený dobrovoľným poskytnutím adresy vrátane PSČ 💀')).toBeInTheDocument()
	  expect(screen.getByText('Hlavný dôvod mojej potenciálnej kandidatúry na primátora Trnavy. Lebo tá fontána jednoducho patrí do stredu námestia 😂')).toBeInTheDocument()
	  expect(screen.getByText('Ďalší pokus bol z bezpečnostných dôvodov zakázaný 💀')).toBeInTheDocument()
	  expect(document.querySelector('.fortune-art')).toHaveAttribute('aria-label', 'Rozlomená sušienka šťastia s papierikom s lebkou')
	  expect(document.querySelectorAll('.fortune-slip i')).toHaveLength(2)
	  expect(screen.queryByText('Trubičkový prach')).not.toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'Džaba' })).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'Pohutor šebe' })).toBeInTheDocument()
	expect(screen.getByText('PODOZRIVÁ AKTIVITA')).toBeInTheDocument()
	expect(screen.getByText('NÁHODA? NEMYSLÍM SI.')).toBeInTheDocument()
	expect(screen.getByText('Vyšetrovanie naďalej prebieha.')).toBeInTheDocument()
	expect(screen.getByText('Kamkoľvek spolu ideme, objaví sa polícia. Jeden z nás je zjavne tajný špión.')).toBeInTheDocument()
	expect(screen.getByText('Tesla')).toBeInTheDocument()
	expect(screen.getByText('Toyota')).toBeInTheDocument()
	expect(document.querySelector('.automotive-option-featured')).toHaveTextContent('Taudi')
	expect(document.querySelectorAll('.audi-rings i')).toHaveLength(4)
	expect(screen.getByText('VYRIEŠENÉ')).toBeInTheDocument()
	expect(screen.getByText('MIMORIADNA SPRÁVA')).toBeInTheDocument()
	expect(screen.getByText('1692.')).toBeInTheDocument()
	expect(screen.getByText('Vplyv dennej doby na pravdepodobnosť získania Krakena.')).toBeInTheDocument()
	expect(screen.getByText('Oficiálny soundtrack štedrej večere 2026')).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'HOW MUCH IS THE FISH 🗣️🐟' }).closest('article')).toHaveClass('variant-fish', 'size-wide')
	expect(screen.getByText('I love you more').closest('article')).toHaveClass('size-full')
	expect(memeCards.at(-2)).toHaveClass('variant-hudak-map', 'size-wide')
	expect(memeCards.at(-1)).toHaveClass('variant-resolution', 'size-full')
  })

  it('continues navigation when playback rejects', async () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockRejectedValue(new Error('blocked'))
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	await waitFor(() => expect(screen.getByRole('button', { name: 'Hudbu sa nepodarilo prehrať. Skúsiť znova?' })).toBeInTheDocument())
  })

  it('renders six relationship awards followed by the grand prize', () => {
	render(<App />)
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByText('05 – SLÁVNOSTNÉ ODOVZDÁVANIE')).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'Slávnostné odovzdávanie cien za rok 2026!' })).toBeInTheDocument()
	expect(screen.getByText('O víťazoch rozhodla dvojčlenná porota. Niektoré výsledky môžu byť mierne zaujaté. 😇')).toBeInTheDocument()
	const awards = Array.from(document.querySelectorAll('.award-grid .award'))
	expect(awards).toHaveLength(6)
	expect(awards.map(award => award.querySelector('.award-category')?.textContent)).toEqual([
	  'Budúca pani učiteľka roka', 'Vývojár roka', 'Sprievodkyňa roka', 'Šofér roka', 'Vynález roka', 'Najkrajšie prekvapenie roka',
	])
	expect(awards.map(award => award.querySelector('h2')?.textContent)).toEqual(['Terezka', 'Ja', 'Terezka', 'Ja', 'Bench Blankets™', 'Terezka'])
	expect(awards.map(award => award.querySelector('.award-description')?.textContent)).toEqual([
	  'Za výborné študijné výsledky a úspešné zvládnutie mimoriadne neposlušného žiaka. 😛',
	  'Za vývoj aplikácií pre jedinú, zato najdôležitejšiu používateľku. ❤️',
	  'Za rozšírenie mojich vedomostí o železničnej doprave.',
	  'Za pravidelnú prevádzku linky Košice – Orava.',
	  'Za romantiku nezávislú od vonkajšej teploty.',
	  'Bez akejkoľvek konkurencie. ❤️',
	])
	expect(screen.getByText('Hlavná cena večera').closest('.grand-award')).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'My dvaja' })).toBeInTheDocument()
	expect(screen.getByText('Za najlepší začiatok spoločného príbehu. ❤️')).toBeInTheDocument()
  })

  it('renders the complete 2027 relationship release notes', () => {
	render(<App />)
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	for (let i = 0; i < 6; i++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByText('06 — CHANGELOG')).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'Vzťah 2027.0' })).toBeInTheDocument()
	expect(screen.getByText('Vydanie: 1. január 2027')).toBeInTheDocument()
	expect(screen.getByText('Stable release')).toBeInTheDocument()
	const sections = Array.from(document.querySelectorAll('.release-grid .release-card'))
	expect(sections.map(section => section.querySelector('h2')?.textContent)).toEqual(['Nové funkcie', 'Vylepšenia', 'Opravené chyby', 'Známe problémy'])
	expect(sections).toHaveLength(4)
	expect(sections[0].querySelectorAll('li')).toHaveLength(3)
	expect(screen.queryByText('Kooperatívny LEGO režim')).not.toBeInTheDocument()
	expect(sections[3]).toHaveTextContent('Neočakávané aplikácie od frajera')
	expect(sections[1].querySelectorAll('li')).toHaveLength(4)
	expect(sections[2].querySelectorAll('li')).toHaveLength(3)
	expect(sections[3].querySelectorAll('li')).toHaveLength(4)
	expect(screen.getByText('WONTFIX').tagName).toBe('CODE')
	expect(document.querySelector('.breaking')).toHaveTextContent('Breaking changes')
	expect(screen.getByText('Žiadne. Spätná kompatibilita so všetkými objatiami a pusinkami zachovaná.')).toBeInTheDocument()
	expect(screen.getByText('Licencia: Doživotná ❤️')).toBeInTheDocument()
	expect(screen.getByText('Automatické aktualizácie: Povolené')).toBeInTheDocument()
  })

  it('renders the complete GVD 2027 departure board in the specified order', () => {
	render(<App />)
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	for (let i = 0; i < 7; i++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByText('07 – CESTOVNÝ PORIADOK')).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'ODCHODY / DEPARTURES' })).toBeInTheDocument()
	expect(screen.getByText('GVD 2027 – Cestovný poriadok našich spoločných zážitkov')).toBeInTheDocument()
	expect(Array.from(document.querySelectorAll('.board thead th')).map(header => header.textContent)).toEqual(['ODCHOD', 'CIEĽOVÁ STANICA', 'STAV'])
	const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>('.board tbody tr'))
	expect(rows).toHaveLength(16)
	expect(rows.map(row => [row.cells[0].textContent?.trim(), row.querySelector('.departure-destination strong')?.textContent?.trim(), row.querySelector('.departure-destination span')?.textContent?.trim(), row.cells[2].textContent?.trim()])).toEqual([
		['Marec', '_ _ _ _ _ _ _ _ _ _', 'Narodeninové dobrodružstvo', 'Utajené'],
		['Máj', 'Wolsztyn', 'Parné rušne', 'Plánované'],
		['September', 'Praha', 'Spoločný víkend', 'Plánované'],
		['September', 'Autosalón v Bratislave', 'Spoločná návšteva autosalónu', 'Plánované'],
		['2027', 'Výlet veteránom', 'Dobrodružstvo na štyroch kolesách', 'Plánované'],
	  ['2027', 'Taliansko', 'Dobrodružstvo karavanom', 'Zvažované'],
	  ['2027', 'LEGO', 'Stavba spoločného vláčika', 'Plánované'],
	  ['2027', 'Popradské pleso', 'Turistika', 'Plánované'],
	  ['2027', 'Rysy', 'Turistika', 'Plánované'],
	  ['2027', 'Veľký Choč', 'Turistika', 'Plánované'],
	  ['2027', 'Kráľova hoľa', 'Turistika', 'Plánované'],
	  ['2027', 'Kubínska hoľa', 'Turistika', 'Plánované'],
	  ['Celoročne', 'Košice', 'Spoločné viacdňové návštevy', 'Pravidelný spoj'],
	  ['Celoročne', 'Železnice', 'Spoločný trainspotting', 'Pravidelný spoj'],
	  ['Celoročne', 'Lavičky', 'Deky', 'Sezónna prevádzka'],
	  ['Priebežne', 'Neznáme destinácie', 'Objavovanie nových miest', 'Otvorené'],
	])
	expect(rows[0].querySelector('.mystery-destination')?.textContent).toBe('_ _ _ _ _ _ _ _ _ _')
	expect(rows[0].querySelector('.mystery-destination')).toHaveClass('mystery-destination')
	expect(rows[0]).toHaveClass('status-confidential')
	expect(screen.getByText('🔒 Informácie o utajenom spoji budú zverejnené v deň odchodu.')).toBeInTheDocument()
	expect(screen.getByText('Mimoriadne spoje môžu byť vypravené na základe spontánnych nápadov. 😛')).toBeInTheDocument()
	expect(screen.getByText('Cieľová stanica: Ďalšie spoločné spomienky ❤️')).toBeInTheDocument()
  })

  it('renders the complete personal letter verbatim with the declaration last', () => {
	render(<App />)
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	for (let i = 0; i < 8; i++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByText('08 – OSOBNÁ SPRÁVA')).toBeInTheDocument()
	expect(screen.getByRole('heading', { name: 'Pre jedinú Ňufinku na svete ❤️' })).toBeInTheDocument()
	expect(document.querySelector('.personal-content')).toContainElement(document.querySelector('.personal h1'))
	expect(document.querySelector('.personal-content')).toContainElement(document.querySelector('.letter'))
	expect(Array.from(document.querySelectorAll('.letter p')).map(paragraph => paragraph.textContent)).toEqual([
	  'Keď som si pri tvorbe tejto aplikácie spätne prechádzal všetky naše spoločné zážitky, až ma prekvapilo, koľko krásnych spomienok sme si za tých pár mesiacov stihli vytvoriť.',
	  'Ale vieš, čo si na tom všetkom cením najviac? Že nepotrebujeme byť na žiadnom výnimočnom mieste ani robiť nič výnimočné, aby mi bolo s Tebou krásne. Stačí mi aj sedieť s Tebou na lavičke, rozprávať sa, smiať sa na úplných hlúpostiach alebo Ťa len tak držať v objatí. ❤️',
	  'Ďakujem Ti za to, že pri Tebe môžem byť sám sebou. Za to, že sa so mnou delíš o svoje radosti, starosti, záľuby aj sny. Za to, že sa zaujímaš o tie moje. A za všetky tie malé prejavy lásky a starostlivosti, ktoré možno ani sama nevnímaš ako niečo výnimočné, ale pre mňa znamenajú veľmi veľa.',
	  'Som nesmierne rád, že som Ti v ten septembrový deň napísal. Keby som vtedy vedel, koľko radosti mi prinesieš do života, ani na sekundu by som nezaváhal.',
	  'Do nového roka si neprajem, aby bol každý náš spoločný deň dokonalý. Prajem si, aby sme sa aj naďalej vedeli spolu smiať, rozprávať sa o všetkom, čo máme na srdci, byť si navzájom oporou a tešiť sa aj z tých najobyčajnejších chvíľ.',
	  'Pretože zo všetkých tých krásnych vecí, ktoré nás v roku 2027 čakajú, sa najviac teším na to, že ich budem môcť prežívať s Tebou.',
	  'Ďakujem Ti, že si sa stala súčasťou môjho života. A že aj ja môžem byť súčasťou toho Tvojho.',
	  'Ľúbim Ťa, Ňufi ❤️',
	])
	expect(document.querySelector('.letter-final')).toBe(document.querySelector('.letter')?.lastElementChild)
	expect(screen.getByRole('button', { name: 'Ďalej →' })).toBeInTheDocument()
  })

  it('renders the supplied New Year finale and supports leaving and re-entering it', () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	for (let index = 0; index < 9; index++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))

	const finale = screen.getByRole('img', { name: /Šťastný nový rok, Ňufi\. Ľúbim Ťa\. 2027/ })
	expect(finale).toBeInTheDocument()
	expect(screen.getByLabelText('Kapitola 10 z 10')).toHaveTextContent('10 / 10')
	expect(screen.getByRole('button', { name: 'Späť na predchádzajúcu kapitolu' })).toBeInTheDocument()
	expect(document.querySelectorAll('.midnight-2027 canvas')).toHaveLength(1)

	fireEvent.click(screen.getByRole('button', { name: 'Späť na predchádzajúcu kapitolu' }))
	expect(screen.getByRole('heading', { name: 'Pre jedinú Ňufinku na svete ❤️' })).toBeInTheDocument()
	fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByRole('img', { name: /Šťastný nový rok, Ňufi\. Ľúbim Ťa\. 2027/ })).toBeInTheDocument()
	expect(document.querySelectorAll('.midnight-2027 canvas')).toHaveLength(1)
  })
})
