import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Art } from './stage'
import NewYearFinale from './NewYearFinale'

const mocks = vi.hoisted(() => ({
  loadArt: vi.fn(),
  createScene: vi.fn(),
  enterFinale: vi.fn(),
}))

vi.mock('./stage', () => ({ loadArt: mocks.loadArt }))
vi.mock('./scene', () => ({ createScene: mocks.createScene }))
vi.mock('./audio', () => ({ enterFinale: mocks.enterFinale }))

describe('NewYearFinale loading', () => {
  beforeEach(() => {
	vi.restoreAllMocks()
	mocks.loadArt.mockReset()
	mocks.createScene.mockReset()
	mocks.enterFinale.mockReset()
	vi.useRealTimers()
	vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as CanvasRenderingContext2D)
	vi.spyOn(HTMLCanvasElement.prototype, 'clientWidth', 'get').mockReturnValue(400)
	vi.spyOn(HTMLCanvasElement.prototype, 'clientHeight', 'get').mockReturnValue(700)
	mocks.createScene.mockReturnValue(vi.fn())
	mocks.enterFinale.mockReturnValue(vi.fn())
  })

  it('keeps the user informed during slow loading and starts audio only after painting time zero', async () => {
	vi.useFakeTimers()
	let resolveArt!: (art: Art) => void
	mocks.loadArt.mockReturnValue(new Promise<Art>(resolve => { resolveArt = resolve }))
	const soundtrack = document.createElement('audio')
	render(<NewYearFinale soundtrack={soundtrack} />)

	expect(screen.queryByText('Ešte jedna zastávka...')).not.toBeInTheDocument()
	act(() => vi.advanceTimersByTime(180))
	expect(screen.getByText('Ešte jedna zastávka...')).toBeInTheDocument()
	expect(screen.getByText('Chvíľočku strpenia, prosím. ❤️')).toBeInTheDocument()
	expect(mocks.enterFinale).not.toHaveBeenCalled()

	act(() => vi.advanceTimersByTime(9820))
	expect(screen.getByText('Ešte chvíľočku, už tam skoro sme. ❤️')).toBeInTheDocument()
	expect(mocks.enterFinale).not.toHaveBeenCalled()

	await act(async () => {
	  resolveArt([new Image(), new Image(), new Image()] as Art)
	  await Promise.resolve()
	  await Promise.resolve()
	})
	expect(mocks.enterFinale).toHaveBeenCalledTimes(1)
	expect(mocks.createScene.mock.results[0]?.value).toHaveBeenNthCalledWith(1, 0)
  })

  it('offers an in-place retry after initialization failure', async () => {
	mocks.loadArt.mockRejectedValueOnce(new Error('temporary image failure'))
	  .mockResolvedValueOnce([new Image(), new Image(), new Image()] as Art)
	render(<NewYearFinale />)

	expect(await screen.findByText('Niečo sa cestou pokazilo. Skúsime to ešte raz? ❤️')).toBeInTheDocument()
	fireEvent.click(screen.getByRole('button', { name: 'Skúsiť znova' }))
	await waitFor(() => expect(mocks.loadArt).toHaveBeenCalledTimes(2))
	await waitFor(() => expect(mocks.createScene).toHaveBeenCalledTimes(1))
	expect(screen.queryByRole('button', { name: 'Skúsiť znova' })).not.toBeInTheDocument()
  })
})
