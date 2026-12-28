/**
 * Where he stands on the message box, at its left end, in its centre or at its right end, and where his minis stand around
 * him. All of it is worked out here, in his own pixels from the left side of his drawing, and nothing is drawn.
 */
import { HELPER_WIDTH, MOST_HELPERS, WIDTH } from '../busy-clawd/hooks/scenes'

export type Stand = 'left' | 'centre' | 'right'
export const STANDS: readonly Stand[] = ['left', 'centre', 'right']
/** From one arm to the other, when he just stands there, and the middle of him. */
const ARMS = [20, 52] as const
const MIDDLE = 36
/** Where those to his right begin: when he just stands there, is asleep, or has his computer. */
const NEXT = { stands: 64, sleeps: 88, sits: WIDTH + 6 } as const
/** Where the first of him is, whatever he does. */
const FROM = 17

/** At Normal size, whatever size he is: from him to the end of the message box, and what he keeps free there at least. */
const GAP = 52
const EDGE = 4
/** What is kept free at the ends of the message box, and around what is in his way, in his own pixels. */
const FREE = 10
const BESIDE = 3
/** How far he steps aside in the centre, at most. */
const FURTHEST = 72
/** Words lower than this over the message box are in his way, in his own pixels: he is 20 high, and has hats. */
const TALL = 27
/** How many of the five stand to his left and to his right in the centre, if there is room. */
const LEFTMOST = 3

/** Something on the page that he should keep off, from its left to its right side, in the screen's pixels from the left end of the message box. */
export type Spot = readonly [from: number, to: number]
/** The words that greet one in a new chat, in the middle, and how far over the message box they are. */
export type Greeting = readonly [from: number, to: number, over: number]
/** Everything there is to know about the message box, in the screen's pixels: `unit` is one of his own, `normal` one of his at Normal size. */
export type Place = { stand: Stand; width: number; unit: number; normal: number; isAtDesk: boolean; spots?: readonly Spot[]; greeting?: Greeting | null }
/**
 * `left` is where the picture begins, in the screen's pixels from the left end of the message box, and the rest is in his
 * own: how wide it is, where he is in it, how far he has stepped aside, how far he stands from his place for a greeting, and where each mini is, to his left and to his right.
 */
export type Plan = { stand: Stand; left: number; wide: number; base: number; aside: number; shift: number; lefts: readonly number[]; rights: readonly number[]; room: number }

/** For whoever only says how many minis there is room for: all of them to his left, as in the original. */
export const inARow = (room: number): Plan => ({ stand: 'right', left: 0, wide: WIDTH + room * HELPER_WIDTH, base: room * HELPER_WIDTH, aside: 0, shift: 0, lefts: Array.from({ length: room }, (_, i) => -(i + 1) * HELPER_WIDTH), rights: [], room })

const clash = (from: number, to: number, spots: readonly Spot[]): Spot | undefined => spots.find(([a, b]) => a < to && b > from)
/** Places for minis, one after the other away from him, past whatever is in the way. */
const places = (from: number, way: 1 | -1, end: number, most: number, spots: readonly Spot[]): number[] => {
  const found: number[] = []
  let at = from
  while (found.length < most) {
    const x = way === 1 ? at : at - HELPER_WIDTH
    if (way === 1 ? x + HELPER_WIDTH > end : x < end) break
    const spot = clash(x, x + HELPER_WIDTH, spots)
    if (spot === undefined) found.push(x)
    at = spot === undefined ? at + way * HELPER_WIDTH : way === 1 ? spot[1] : spot[0]
  }

  return found
}

export const planFor = ({ stand, width, unit, normal, isAtDesk, spots = [], greeting = null }: Place): Plan => {
  const [gap, edge] = [(GAP * normal) / unit, (EDGE * normal) / unit]
  const wide = width / unit
  // Where he would be with nothing in his way. His computer has to fit on the box as well, and only while it is there he moves over for it.
  const last = wide - WIDTH - (isAtDesk ? edge : -(WIDTH - ARMS[1]) + edge)
  const [mine, sits] = { left: [gap - ARMS[0], wide - WIDTH - edge], centre: [wide / 2 - MIDDLE, wide - WIDTH - edge], right: [wide - gap - ARMS[1], wide - WIDTH - Math.max(gap - (WIDTH - ARMS[1]), edge)] }[stand] as [number, number]
  const own = stand === 'right' ? (isAtDesk ? sits : mine) : Math.max(-ARMS[0] + edge, Math.min(mine, last))
  // Beside the words in a new chat, on the side he is on, and as far as the message box goes. The minis fit under them.
  let at = own
  if (stand !== 'right' && greeting && greeting[2] < TALL * unit && greeting[0] / unit - BESIDE < own + ARMS[1] && greeting[1] / unit + BESIDE > own + ARMS[0]) at = stand === 'left' ? Math.max(-ARMS[0] + edge, greeting[0] / unit - BESIDE - ARMS[1]) : Math.min(wide - edge - (isAtDesk ? WIDTH : ARMS[1]), greeting[1] / unit + BESIDE - ARMS[0])
  const near = spots.map(([a, b]): Spot => [a / unit - at - BESIDE, b / unit - at + BESIDE])

  // At the right end he stays, as ever. Elsewhere something may be right there, and he goes on to where there is nothing.
  let aside = 0
  if (stand !== 'right') {
    for (let spot = clash(FROM, WIDTH, near); spot !== undefined; spot = clash(FROM + aside, WIDTH + aside, near)) aside = Math.ceil(spot[1] - FROM)
    // Not off the box, and never so far that he would be somewhere else altogether.
    if (at !== own || at + aside + WIDTH + edge > wide || (stand === 'left' ? at + aside + MIDDLE > wide / 2 : aside > FURTHEST)) aside = 0
  }
  // Counted from the right end with his computer at its furthest, so that nobody comes or goes when he sits down.
  const [toLeft, toRight] = [(stand === 'right' ? sits - FREE : at - FREE) * -1, wide - at - FREE]
  const lefts = stand === 'left' ? [] : places(0, -1, toLeft, MOST_HELPERS, near)
  const rights = stand === 'right' ? [] : places(aside + NEXT.sits, 1, toRight, MOST_HELPERS, near)
  if (stand === 'centre') {
    // On both sides of him, and as many as there is room for.
    rights.length = Math.min(rights.length, Math.max(MOST_HELPERS - LEFTMOST, MOST_HELPERS - lefts.length))
    lefts.length = Math.min(lefts.length, MOST_HELPERS - rights.length)
  }
  const base = Math.max(0, -Math.min(0, ...lefts))

  return { stand, left: (at - base) * unit, wide: base + Math.max(aside + WIDTH, ...rights.map(x => x + HELPER_WIDTH)), base, aside, shift: at - own, lefts, rights, room: lefts.length + rights.length }
}
/** How much closer those to his right come while he has no computer there. */
export const closer = (isAtDesk: boolean, isAsleep: boolean): number => NEXT.sits - (isAtDesk ? NEXT.sits : isAsleep ? NEXT.sleeps : NEXT.stands)
export const isStand = (stand: unknown): stand is Stand => STANDS.includes(stand as Stand)
