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
	expect(screen.getByText('Zdroj: Úplne vymyslená štatistika. 😄')).toBeInTheDocument()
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
	  'Šútovský vodopád', 'Butkov', 'Žilina', 'Čutkovská dolina', 'Bziny – autobusová zastávka',
	  'Liptovský Mikuláš', 'Hrebienok', 'Považská Teplá', 'Kaviarne', 'Košice',
	])
	expect(screen.getByText('Miesto, kde sme sa prvýkrát stretli. ❤️')).toBeInTheDocument()
	expect(screen.getByText('Miesto, kde sme sa stali párom. ❤️')).toBeInTheDocument()
	expect(screen.getByText('Miesto mnohých lúčení, ale aj nášho prvého bozku. ❤️')).toBeInTheDocument()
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
	  'Grule vs. švábka', 'Doručiť vs. doučiť', 'Capri-Sun-gate', 'Žolík', 'Snowball-gate',
	  'Perhaps Cow', 'Garáda vs. priekopa', 'Gorila 007', '#JusticeForMilan', 'Slovenský Shinkansen',
	  'Dutch', 'Accidental C++', 'Trubičkový prach', 'Oci vs. pubertiačka', 'Questionable Memory',
	  'Ponor – vedecký výskum', 'I love you more',
	])
	expect(memeCards.map((card) => ['size-compact', 'size-standard', 'size-wide', 'size-full'].find((size) => card.classList.contains(size)))).toEqual([
	  'size-wide', 'size-standard', 'size-standard', 'size-compact', 'size-standard', 'size-compact',
	  'size-wide', 'size-standard', 'size-standard', 'size-wide', 'size-compact', 'size-wide',
	  'size-standard', 'size-wide', 'size-wide', 'size-wide', 'size-full',
	])
	expect(screen.getByText('VYRIEŠENÉ')).toBeInTheDocument()
	expect(screen.getByText('MIMORIADNA SPRÁVA')).toBeInTheDocument()
	expect(screen.getByText('1692.')).toBeInTheDocument()
	expect(screen.getByText('Vplyv dennej doby na pravdepodobnosť získania Krakena.')).toBeInTheDocument()
	expect(screen.getByText('I love you more').closest('article')).toHaveClass('size-full')
  })

  it('continues navigation when playback rejects', async () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockRejectedValue(new Error('blocked'))
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	await waitFor(() => expect(screen.getByRole('button', { name: 'Hudbu sa nepodarilo prehrať. Skúsiť znova?' })).toBeInTheDocument())
  })

  it('preserves award and meme reveals when moving backward', () => {
	render(<App />)
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to!' }))
	for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	fireEvent.click(screen.getAllByRole('button', { name: 'Otvoriť obálku' })[0])
	fireEvent.click(screen.getByRole('button', { name: '← Späť' }))
	fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByText('Capri-Sun')).toBeInTheDocument()
  })
})
