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
	expect(daysBetween('2026-10-29', '2026-12-31')).toBe(63)
  })

  it('uses a real intro gate and allows navigation', () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to ➡️' }))
	expect(screen.getByRole('heading', { name: '2026' })).toBeInTheDocument()
	fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByRole('heading', { name: 'Kde to všetko začalo' })).toBeInTheDocument()
  })

  it('continues navigation when playback rejects', async () => {
	window.HTMLMediaElement.prototype.play = vi.fn().mockRejectedValue(new Error('blocked'))
	render(<App />)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to ➡️' }))
	await waitFor(() => expect(screen.getByRole('button', { name: 'Hudbu sa nepodarilo prehrať. Skúsiť znova?' })).toBeInTheDocument())
  })

  it('preserves award and meme reveals when moving backward', () => {
	render(<App />)
	window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
	fireEvent.click(screen.getByRole('button', { name: 'Poďme na to ➡️' }))
	for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	fireEvent.click(screen.getAllByRole('button', { name: 'Otvoriť obálku' })[0])
	fireEvent.click(screen.getByRole('button', { name: '← Späť' }))
	fireEvent.click(screen.getByRole('button', { name: 'Ďalej →' }))
	expect(screen.getByText('Capri-Sun')).toBeInTheDocument()
  })
})
