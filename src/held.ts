/**
 * Held up by the pointer, falling, and landing. There is no such thing in the original, so the poses are new. He is drawn by its
 * own hand, with whatever he has on.
 */
import type { Look } from '../busy-clawd/types'
import { him } from '../busy-clawd/hooks/idles'
import { INSTEAD_AT } from '../busy-clawd/hooks/scenes'
import type { Actor } from '../busy-clawd/hooks/characters'
import type { HisMoment } from '../busy-clawd/hooks/format'
import { clicked, HEIGHT, LEFT, paint, WIDTH, within } from '../busy-clawd/hooks/pixels'
import type { Part } from '../busy-clawd/hooks/pixels'
import { dress, sew } from '../busy-clawd/hooks/wardrobe'

/** For how many frames, how far his legs swing to the right and how fast, where he is from his place, how many frames ago he landed, and for how many he has been going down behind the message box. */
export type Held = { t: number; by: number; speed: number; x: number; y: number; isLetGo: boolean; isAsleep: boolean; landed?: number; ducks?: number }
/** Frames it takes him to get up from it. */
export const LANDED = 11
/** How far up he is drawn, so that there is room for his legs under him. */
const [UP, LEGS] = [5, 3] as const

type Pose = NonNullable<Parameters<typeof him>[0]>
type Drawn = (look: Look, origin: number, isBlinking: boolean) => Part[]
const drawn = (pose: Pose, up: number): Drawn => (look, origin, isBlinking) => {
  Object.assign(paint, { parts: [], origin: origin + LEFT, drop: -up, isBlinking, into: 1, lean: 0, shrug: 0, raised: [0, 0], dip: 0, turned: 0 })
  delete clicked.him
  dress(look)
  him(pose)
  sew()
  dress()
  paint.drop = 0

  return paint.parts
}
/** By the scruff: his legs dangle and swing, and his arms are up. At first he is startled, and then he has a look about. */
export const hangs = ({ t, by, speed, isLetGo, isAsleep }: Held, isStill: boolean): Drawn => {
  const swing = isStill ? 0 : by
  // Hanging still for a while he kicks a little.
  const kicks = isStill || isAsleep || Math.abs(speed) > 0.4 ? 0 : Math.sin(t / 4)
  const leg = (i: number): number => -LEGS + Math.max(-2, Math.min(2, (i < 2 ? 1 : -1) * (kicks * 1.4 + swing * 0.35)))
  const arms = isAsleep ? 0 : isLetGo ? 9 : 5 + (isStill ? 0 : Math.round(Math.sin(t / 5)))
  const isStartled = t < 14 || isLetGo

  return drawn(
    {
      look: isAsleep ? 'shut' : !isStartled && t > 90 && Math.abs(speed) < 0.4 ? 'happy' : 'open',
      ex: isAsleep ? 0 : Math.max(-3, Math.min(3, Math.round(isStartled ? 0 : speed * 2 || Math.sin(t / 22) * 2.4))),
      ey: isLetGo ? 1 : 0,
      left: arms,
      right: arms,
      feet: [leg(0), leg(1), leg(2), leg(3)],
      slid: [-swing, -swing, -swing, -swing],
      ...(isStartled && !isAsleep && { mouth: [3, 38] as const }),
    },
    UP,
  )
}
/** Down on the message box: he gives a good deal, comes up a touch too far, and is glad about it. */
export const lands = ({ landed = 0, isAsleep }: Held, down: number): Drawn => {
  const p = Math.min(1, landed / LANDED)
  const squash = landed <= 3 ? 7 : Math.round(7 * Math.cos((p - 0.27) * 5.4) * (1 - p) ** 1.2)

  return drawn({ look: isAsleep || landed < 4 ? 'shut' : 'happy', squash, left: -Math.round(squash / 3), right: -Math.round(squash / 3), slid: squash > 3 ? [-1, -1, 1, 1] : [0, 0, 0, 0] }, -down)
}
/** Somebody else in his place has only its own pictures, so it swings as it is, and hops once as it lands. */
export const carried = (who: Actor<HisMoment>, { t, by, landed }: Held, origin: number, down: number, isStill: boolean): Part[] => {
  Object.assign(paint, { parts: [], origin: origin + LEFT, drop: down, isBlinking: false, into: 1, lean: 0, shrug: 0, raised: [0, 0], dip: 0, turned: 0, window: undefined })
  const up = landed !== undefined ? Math.round(4 * Math.abs(Math.sin((landed / LANDED) * Math.PI)) * (1 - landed / LANDED)) : UP
  const acting = who.has('clicked') && landed === undefined && t < who.lasts('clicked') * 3 ? { is: 'clicked' as const, t: t / 3, from: [0, 0] as const } : undefined
  within(-LEFT, 0, WIDTH - LEFT, HEIGHT, () => who.draw(INSTEAD_AT + (isStill || landed !== undefined ? 0 : Math.round(-by)), HEIGHT - up, acting))
  paint.drop = 0

  return paint.parts
}
