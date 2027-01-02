/**
 * What of all he can do there is to choose here, with its pictures and its ticks, and how often he does things. All of it is
 * busy-clawd's (`repertoire.ts`, `reels.ts`, `dials.ts`); this only leaves out what never happens in Chat or Duet.
 */
import type { Dials } from '../busy-clawd/types'
import { DIALS } from '../busy-clawd/hooks/dials'
import type { DialId } from '../busy-clawd/hooks/dials'
import type { Part } from '../busy-clawd/hooks/pixels'
import { HEIGHT, LEFT, paint } from '../busy-clawd/hooks/pixels'
import { SHELVES as ALL } from '../busy-clawd/hooks/reels'
import { asItCame, isTicked, tick, tickedOf, tickNone } from '../busy-clawd/hooks/repertoire'
import type { Chosen, Kind, Turn } from '../busy-clawd/hooks/repertoire'
import { dress, sew } from '../busy-clawd/hooks/wardrobe'

import { taughtNow } from './own'
import { WORD, wordAt } from './thoughts'

export { dialsFrom } from '../busy-clawd/hooks/dials'

/** The kinds in the order they are shown, each with what it is called here if that is something else. */
const HERE: Readonly<Record<string, { title?: string; when?: string }>> = {
  idle: { title: 'Idles', when: 'While he waits for you' },
  arrive: {},
  computer: {},
  silly: {},
  word: {},
  mouse: { when: 'While Claude uses the mouse and the keyboard' },
  done: {},
  trial: { title: 'What he notices', when: 'While Claude works' },
  spent: { when: 'While you are out of messages' },
}
/** Two of the original's experiments go with what Chat shows, and those are on here unless they are unticked. */
const NOTICES: Readonly<Record<string, string>> = { page: 'Your page comes up when you queue a message', mishap: 'He winces when a step fails' }
const NOTICED: Chosen = Object.fromEntries(Object.keys(NOTICES).map(id => [`trial/${id}`, true]))

/** One made by somebody has the `file` it is in, and the set that is in. */
export type Move = { id: string; name: string; which: number; file?: string; set?: string }
/** One kind: what is in it (with `isMany` so much that it is only shown when asked for), and what there is to see of each. A `reel` has the moments, how many of them go in a second, the one that says it best, and how long to rest before it begins again. */
export type Shelf = { id: string; title: string; when: string; mayBeNone: boolean; without: string; isMany?: true; moves: readonly Move[]; view: readonly [number, number, number, number]; draw: (which: number, t: number) => readonly Part[]; reel: (which: number) => { moments: readonly number[]; pace: number; still: number; rests: number } }
const PACE = 10
const ownMove = (id: string): Pick<Move, 'file' | 'set'> => {
  const its = taughtNow().own.find(one => one.id === id)

  return its === undefined ? {} : { file: its.file, set: its.set }
}
/** The thinking moves are drawn by themselves, without the thought over his head, as he has none meanwhile. Each is read as its picture comes up. */
const WORDS: Shelf = {
  id: WORD.id,
  title: WORD.title,
  when: WORD.when,
  mayBeNone: true,
  without: WORD.without ?? '',
  isMany: true,
  moves: WORD.turns.map(({ id, name }, which) => ({ id, name, which })),
  view: [0, 0, 76, HEIGHT],
  draw: (which, t) => {
    Object.assign(paint, { parts: [], origin: LEFT, drop: 0, isBlinking: false, window: undefined, into: 1, around: undefined, lean: 0, shrug: 0, raised: [0, 0], dip: 0, turned: 0 })
    dress({})
    wordAt(which)?.draw(t)
    sew()
    dress()

    return [...paint.parts]
  },
  reel: which => {
    const lasts = wordAt(which)?.lasts ?? 1
    return { pace: PACE, moments: Array.from({ length: Math.ceil(lasts) }, (_, t) => t), still: Math.round(lasts * 0.55), rests: 4 }
  },
}
/** All kinds as they are now: what somebody made themselves stands with the others, at the end. */
export const shelvesNow = (): readonly Shelf[] =>
  Object.entries(HERE).flatMap(([id, { title, when }]) => {
    if (id === WORD.id) return [WORDS]
    const shelf = ALL.find(({ kind }) => kind.id === id)
    if (shelf === undefined) return []
    const { kind, draw, view, reel } = shelf
    const moves = kind.turns.flatMap((turn, which) => (turn.isGone === true || (id === 'trial' && !(turn.id in NOTICES)) ? [] : [{ id: turn.id, name: NOTICES[id === 'trial' ? turn.id : ''] ?? turn.name, which, ...ownMove(turn.id) }]))

    return [{ id, title: title ?? kind.title, when: when ?? kind.when, mayBeNone: kind.mayBeNone === true, without: kind.without ?? '', moves, view, draw, reel: (which: number) => ({ pace: PACE, ...reel(which) }) }]
  })
const kindOf = (id: string): Kind | undefined => id === WORD.id ? WORD : ALL.find(({ kind }) => kind.id === id)?.kind
const turnOf = (kind: Kind | undefined, id: string): Turn | undefined => kind?.turns.find(turn => turn.id === id)

/** What was ticked and unticked, whatever is in the file. What somebody made themselves is in there by the name of its file. */
const KEY = /^[a-z]+\/(?:[\w*-]{1,40}|own:(?:[\p{L}\p{N} _-]{1,60}\/)?[\p{L}\p{N} _-]{1,60})$/iu
const MOST_KEPT = 600
export const movesFrom = (kept: unknown, knewWords = true): Chosen => ({
  ...NOTICED,
  ...Object.fromEntries(Object.entries(Object(kept) as object).filter((one): one is [string, boolean] => KEY.test(one[0]) && typeof one[1] === 'boolean').slice(0, MOST_KEPT)),
  // Whoever wanted nothing of that kind before there were any of these still doesn't.
  ...(!knewWords && (Object(kept) as Chosen)['silly/*'] === false && { 'word/*': false }),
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
