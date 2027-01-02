/**
 * What he does in a long think. busy-clawd has a move for each of Claude Code's working words, such as “Baking”, 132 of them, drawn by
 * Clintyroo. Chat and Duet don't show those words, so here he picks one himself: now and then one that goes with what the chat is
 * about, and otherwise any, between the silly things he could always do.
 */
import type { Act, Dials } from '../busy-clawd/types'
import { sillyChance } from '../busy-clawd/hooks/dials'
import { player } from '../busy-clawd/hooks/puppet'
import { isTicked } from '../busy-clawd/hooks/repertoire'
import type { Chosen, Kind, Turn } from '../busy-clawd/hooks/repertoire'
import { SILLIES, SILLY } from '../busy-clawd/hooks/thoughts'
import { WORDBOOK, wordsFrom } from '../busy-clawd/hooks/wordbook'
import type { Reader } from '../busy-clawd/hooks/wordbook'
import { sillyAt } from '../busy-clawd/hooks/words'

/** In `words.ts` these begin at this number, in the order they are in there. */
const FROM = 1000
const plainly = (word: string): string => word.normalize('NFD').replace(/[^\p{L}]/gu, '').toLowerCase()
export const WORD: Kind = { id: 'word', title: 'Thinking moves', when: 'In a long think, and rather those that go with what the chat is about', mayBeNone: true, without: 'He keeps to what he does when lost in thought.', turns: WORDBOOK.map(({ word, name }): Turn => ({ id: plainly(word), name })) }

/** Each file is read once, when it is first needed, and one that can't be read is not tried again. */
export const readWords = (how: Reader): void => {
  const known = new Map<string, string | null>()
  wordsFrom(name => {
    if (!known.has(name)) known.set(name, how(name))

    return known.get(name) ?? null
  })
}
/** One of them as it is to be drawn, for the page where they are ticked. */
export const wordAt = (which: number): { lasts: number; draw: (t: number) => void } | undefined => {
  const one = sillyAt(FROM + which)

  return one?.plays === undefined ? undefined : { lasts: one.lasts, draw: one.plays }
}
// It is what has the original play them, and it says so as it loads.
export { player }

/** Which of them go with a subject, by the names in `rules.json`. The others have nothing that fits any better than the rest. */
const SUITS: Readonly<Record<string, readonly string[]>> = {
  kitchen: ['baking', 'blanching', 'caramelizing', 'cooking', 'flambeing', 'frosting', 'garnishing', 'julienning', 'onioning', 'sauteing', 'seasoning', 'tempering', 'zesting', 'concocting'],
  garden: ['cultivating', 'germinating', 'photosynthesizing', 'pollinating', 'propagating', 'sprouting', 'unfurling', 'contemplating'],
  farm: ['herding', 'hatching', 'galloping', 'cultivating', 'waddling'],
  ducks: ['waddling', 'hatching', 'nesting'],
  bees: ['pollinating', 'photosynthesizing'],
  lab: ['concocting', 'crystallizing', 'ionizing', 'nucleating', 'osmosing', 'quantumizing', 'sublimating', 'transmuting'],
  space: ['hyperspacing', 'levitating', 'warping', 'beaming'],
  wizards: ['enchanting', 'envisioning', 'levitating', 'transfiguring', 'transmuting', 'manifesting', 'transmogrifying'],
  builders: ['architecting', 'forging', 'tinkering', 'actualizing', 'combobulating'],
  coding: ['computing', 'gitifying', 'processing', 'deciphering', 'bootstrapping', 'generating'],
  music: ['beboppin', 'composing', 'grooving', 'harmonizing', 'synthesizing', 'improvising', 'jitterbugging', 'vibing'],
  travel: ['gallivanting', 'wandering', 'schlepping', 'meandering', 'moseying', 'spelunking', 'zigzagging', 'flowing'],
  exams: ['perusing', 'philosophizing', 'cogitating', 'cerebrating', 'osmosing', 'calculating', 'ideating'],
  gym: ['cerebrating', 'scampering', 'sockhopping', 'pouncing', 'swooping'],
  sheriff: ['moseying', 'galloping', 'herding'],
  film: ['actioning', 'envisioning'],
  business: ['gesticulating', 'determining', 'deliberating', 'processing', 'considering', 'scurrying'],
  gentlemen: ['newspapering', 'puttering', 'deliberating'],
  football: ['pouncing', 'zigzagging', 'scampering'],
  cricket: ['pouncing', 'determining', 'puttering'],
  sleepover: ['roosting', 'vibing', 'imagining'],
  diwali: ['beaming', 'manifesting', 'boogieing', 'embellishing'],
  halloween: ['enchanting', 'burrowing', 'transfiguring', 'spelunking'],
  workshop: ['embellishing', 'tinkering', 'manifesting'],
  newYear: ['boogieing', 'shimmying', 'embellishing', 'jitterbugging'],
}
export const suiting = (topic: string | null): readonly string[] => (topic === null ? [] : (SUITS[topic] ?? []))

/** How often he takes one that goes with the subject, if there is any, and when he may be silly how often one of these all the same. */
const [FITTING, ANY] = [0.65, 0.25] as const
/** He does so many others before the same one comes again, or half of those there are. */
const REMEMBERS = 24
/** What he did lately, the last one at the end. */
const lately: number[] = []
const one = (of: readonly number[], random: () => number): number | undefined => {
  const last = lately.slice(-Math.min(REMEMBERS, Math.floor(of.length / 2)) || lately.length)
  const fresh = of.filter(which => !last.includes(which))

  return (fresh.length > 0 ? fresh : of)[Math.floor(random() * (fresh.length || of.length))]
}
/**
 * What he does next as he thinks, as the number that the original knows it by, or nothing if none is ticked. `isSilly` is when the
 * old ones may come as well: those are as rare as was picked, and the thinking moves are there in every think that is long enough.
 */
export const nextThought = (act: Act, chosen: Chosen, topic: string | null = null, isSilly = true, random: () => number = Math.random): number | undefined => {
  const old = isSilly ? SILLIES.flatMap((silly, i) => ((act === 'think' || silly.isAtDesk !== true) && isTicked(SILLY, silly, chosen) ? [i] : [])) : []
  const words = WORD.turns.flatMap((turn, i) => (isTicked(WORD, turn, chosen) ? [FROM + i] : []))
  const its = suiting(topic)
  const fits = words.filter(which => its.includes(WORD.turns[which - FROM]?.id ?? ''))
  const from = fits.length > 0 && random() < FITTING ? fits : old.length === 0 || (words.length > 0 && random() < ANY) ? words : old
  const which = from.length === 0 ? undefined : one(from, random)
  if (which !== undefined) lately.push(which)
  if (lately.length > REMEMBERS) lately.splice(0, lately.length - REMEMBERS)

  return which
}
/** The same for a think that he has just begun. */
export const maybeThought = (dials: Dials, act: Act, chosen: Chosen, topic: string | null = null, random: () => number = Math.random): number | undefined =>
  sillyChance(dials) === 0 ? undefined : nextThought(act, chosen, topic, random() < sillyChance(dials), random)
