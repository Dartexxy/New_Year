import { describe, expect, it } from 'vitest'
import { getFinaleMoment } from './finaleTimeline'

describe('finale timeline', () => {
  it('moves from waiting to arrival and Bailey greeting in order', () => {
	const waiting = getFinaleMoment(4)
	const arrival = getFinaleMoment(12)
	const greeting = getFinaleMoment(15)

	expect(waiting.trainProgress).toBe(0)
	expect(arrival.trainProgress).toBe(1)
	expect(arrival.terezkaVisible).toBe(1)
	expect(arrival.baileyGreeting).toBe(0)
	expect(greeting.baileyGreeting).toBeGreaterThan(0.9)
	expect(greeting.baileyJump).toBeGreaterThan(0.8)
  })

  it('completes the petting, reunion, hand-holding, and wish beats', () => {
	expect(getFinaleMoment(17).petting).toBeGreaterThan(0.9)
	expect(getFinaleMoment(21).reunion).toBeGreaterThan(0.9)
	expect(getFinaleMoment(24).holdingHands).toBe(1)
	expect(getFinaleMoment(35).wish).toBe(1)
  })
})
