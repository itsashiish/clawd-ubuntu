/**
 * What of all he can do there is to choose here, with its pictures and its ticks, and how often he does things. All of it is
 * busy-clawd's (`repertoire.ts`, `reels.ts`, `dials.ts`); this only leaves out what never happens in Chat or Duet.
 */
import type { Dials } from '../busy-clawd/types'
import { DIALS } from '../busy-clawd/hooks/dials'
import type { DialId } from '../busy-clawd/hooks/dials'
import type { Part } from '../busy-clawd/hooks/pixels'
import { SHELVES as ALL } from '../busy-clawd/hooks/reels'
import { asItCame, isTicked, tick, tickedOf, tickNone } from '../busy-clawd/hooks/repertoire'
import type { Chosen, Kind, Turn } from '../busy-clawd/hooks/repertoire'

export { dialsFrom } from '../busy-clawd/hooks/dials'

/** The kinds in the order they are shown, each with what it is called here if that is something else. */
const HERE: Readonly<Record<string, { title?: string; when?: string }>> = {
  idle: { title: 'Idles', when: 'While he waits for you' },
  arrive: {},
  computer: {},
  silly: {},
  mouse: { when: 'While Claude uses the mouse and the keyboard' },
  done: {},
  trial: { title: 'What he notices', when: 'While Claude works' },
  spent: { when: 'While you are out of messages' },
}
/** Two of the original's experiments go with what Chat shows, and those are on here unless they are unticked. */
const NOTICES: Readonly<Record<string, string>> = { page: 'Your page comes up when you queue a message', mishap: 'He winces when a step fails' }
const NOTICED: Chosen = Object.fromEntries(Object.keys(NOTICES).map(id => [`trial/${id}`, true]))

type Move = { id: string; name: string; which: number }
/** One kind: what is in it, and what there is to see of each. A `reel` has the moments, how many of them go in a second, the one that says it best, and how long to rest before it begins again. */
export type Shelf = { id: string; title: string; when: string; mayBeNone: boolean; without: string; moves: readonly Move[]; view: readonly [number, number, number, number]; draw: (which: number, t: number) => readonly Part[]; reel: (which: number) => { moments: readonly number[]; pace: number; still: number; rests: number } }
const PACE = 10
export const SHELVES: readonly Shelf[] = Object.entries(HERE).flatMap(([id, { title, when }]) => {
  const shelf = ALL.find(({ kind }) => kind.id === id)
  if (shelf === undefined) return []
  const { kind, draw, view, reel } = shelf
  const moves = kind.turns.flatMap((turn, which) => (id === 'trial' && !(turn.id in NOTICES) ? [] : [{ id: turn.id, name: NOTICES[id === 'trial' ? turn.id : ''] ?? turn.name, which }]))

  return [{ id, title: title ?? kind.title, when: when ?? kind.when, mayBeNone: kind.mayBeNone === true, without: kind.without ?? '', moves, view, draw, reel: (which: number) => ({ pace: PACE, ...reel(which) }) }]
})
const kindOf = (id: string): Kind | undefined => ALL.find(({ kind }) => kind.id === id)?.kind
const turnOf = (kind: Kind | undefined, id: string): Turn | undefined => kind?.turns.find(turn => turn.id === id)

/** What was ticked and unticked, whatever is in the file. */
export const movesFrom = (kept: unknown): Chosen => ({
  ...NOTICED,
  ...Object.fromEntries(Object.entries(Object(kept) as object).filter((one): one is [string, boolean] => /^[a-z]+\/[\w*-]{1,40}$/i.test(one[0]) && typeof one[1] === 'boolean').slice(0, 300)),
})
export const isMove = (kindId: string, id: string, chosen: Chosen): boolean => {
  const [kind, turn] = [kindOf(kindId), turnOf(kindOf(kindId), id)]

  return kind !== undefined && turn !== undefined && (kindId === 'trial' ? isTicked(kind, turn, chosen) : tickedOf(kind, chosen).includes(turn))
}
/** The same with this one the other way round, unless it is the last of a kind of which there has to be one. */
export const tickMove = (kindId: string, id: string, chosen: Chosen): Chosen => {
  const [kind, turn] = [kindOf(kindId), turnOf(kindOf(kindId), id)]
  if (kind === undefined || turn === undefined) return chosen

  return kindId === 'trial' ? { ...chosen, [`trial/${id}`]: !isTicked(kind, turn, chosen) } : tick(kind, turn, chosen)
}
/** The same with none of a kind, where there may be none, and with a kind as he comes. */
export const tickNoMoves = (kindId: string, chosen: Chosen): Chosen => {
  const kind = kindOf(kindId)
  if (kindId === 'trial') return { ...chosen, ...Object.fromEntries(Object.keys(NOTICED).map(key => [key, false])) }

  return kind === undefined ? chosen : tickNone(kind, chosen)
}
export const asTheyCame = (kindId: string, chosen: Chosen): Chosen => {
  const kind = kindOf(kindId)

  return kind === undefined ? chosen : { ...asItCame(kind, chosen), ...(kindId === 'trial' && NOTICED) }
}

/** How often he does things and how soon he falls asleep, each with its steps and how one says them. */
const HERE_TOO = ['idle', 'silly', 'sleep'] as const satisfies readonly DialId[]
export const DIALS_HERE = HERE_TOO.map(id => {
  const { title, comes, steps } = DIALS[id]

  return { id, title, comes, steps, is: (dials: Dials) => dials[id] ?? comes }
})
