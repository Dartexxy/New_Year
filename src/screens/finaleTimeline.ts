export const FINALE_DURATION_SECONDS = 35

export type FinaleMoment = {
  sceneFade: number
  trainProgress: number
  trainDeparture: number
  doorOpen: number
  terezkaVisible: number
  baileyGreeting: number
  baileyJump: number
  petting: number
  reunion: number
  holdingHands: number
  wish: number
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (value: number) => {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

export function getFinaleMoment(seconds: number): FinaleMoment {
  return {
	sceneFade: smooth(seconds / 1.8),
	trainProgress: smooth((seconds - 5) / 5),
	trainDeparture: smooth((seconds - 18) / 5),
	doorOpen: smooth((seconds - 10.25) / 0.45) * (1 - smooth((seconds - 17.45) / 0.45)),
	terezkaVisible: smooth((seconds - 10.55) / 0.7),
	baileyGreeting: smooth((seconds - 12) / 2.2),
	baileyJump: smooth((seconds - 14.45) / 0.6) * (1 - smooth((seconds - 15.75) / 0.55)),
	petting: smooth((seconds - 15.8) / 1.1) * (1 - smooth((seconds - 18.05) / 0.9)),
	reunion: smooth((seconds - 18) / 2.2) * (1 - smooth((seconds - 23.2) / 0.8)),
	holdingHands: smooth((seconds - 22) / 1.6),
	wish: smooth((seconds - 28.8) / 2.8),
  }
}

export function easeInOut(value: number): number {
  return smooth(value)
}
