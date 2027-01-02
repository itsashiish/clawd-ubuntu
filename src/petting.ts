/**
 * Stroked with the pointer. What counts as that is worked out here, and what he makes of it: he shuts his eyes, and a little heart
 * comes up beside him now and then, which is all there is to see of it with somebody else in his place.
 */
import { LEFT } from '../busy-clawd/hooks/pixels'
import type { Part } from '../busy-clawd/hooks/pixels'

/** Frames he goes on enjoying it after the last of it. */
export const PETTED = { lingers: 24 } as const
/** In his own pixels how far the pointer goes one way before that counts, and altogether, and how many milliseconds it may rest or be off him in between. */
const [LEAST, FAR, RESTS] = [5, 26, 600] as const

/** Follows the pointer over him. Answers whether he is being stroked: it has gone to and fro, and not only past him. */
export const stroking = (): { at: (x: number, now: number) => boolean; stop: () => void } => {
  let [last, turned, way, turns, far, heardAt] = [0, 0, 0, 0, 0, Number.NEGATIVE_INFINITY]

  return {
    at: (x, now) => {
      if (now - heardAt > RESTS) [last, turned, way, turns, far] = [x, x, 0, 0, 0]
      heardAt = now
      far += Math.abs(x - last)
      last = x
      // Measured from where it last turned round, so that a shaking hand is no stroke.
      const by = x - turned
      if (way === 0 ? Math.abs(by) >= LEAST : by * way < 0 && Math.abs(by) >= LEAST) {
        if (way !== 0) turns += 1
        way = Math.sign(by)
        turned = x
      } else if (by * way > 0) turned = x

      return turns >= 1 && far >= FAR
    },
    stop: () => void (heardAt = Number.NEGATIVE_INFINITY),
  }
}

const [PINK, FIRST, EVERY, LASTS] = ['#e8607f', 10, 46, 36] as const
const HEART = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'] as const
/** One after the other, each up from beside his head and gone. */
export const heart = (t: number, origin: number, drop: number, isStill: boolean): Part[] => {
  const u = isStill ? 12 : (t - FIRST) % EVERY
  if (!isStill && (t < FIRST || u >= LASTS)) return []
  const size = isStill || (u > 4 && u < LASTS - 6) ? 1 : 0.5
  const [x, y] = [origin + LEFT + 41 + Math.round(Math.sin(u / 7) * 1.5), 24 - Math.round((u / LASTS) * 14) + Math.max(0, drop)]

  return HEART.flatMap((row, j) => [...row.matchAll(/x+/g)].map(({ 0: run, index }): Part => [x + 3.5 + (index - 3.5) * size, y + 3 + (j - 3) * size, run.length * size, size, PINK])).filter(([, top]) => top >= 0 && top < 48)
}
