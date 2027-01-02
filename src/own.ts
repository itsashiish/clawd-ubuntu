/**
 * What people made themselves, or got from somebody: costumes, teams, characters and animations, alone or in a set that belongs
 * together. The files are read as busy-clawd reads its own (`format.ts`, `json.ts`), so that one made for the original fits here and
 * the other way round, and nothing in them is ever run. `settings.js` finds the files.
 */
import type { Everyone, Look, Slot } from '../busy-clawd/types'
import type { Character } from '../busy-clawd/hooks/characters'
import { characterFrom, characterOf, CHARACTERS, hisCharacterOf } from '../busy-clawd/hooks/characters'
import { actFrom, costumeFrom, hintsForAct, isOwn, isTeam, ownId, packOf, wearableFrom } from '../busy-clawd/hooks/format'
import type { Act, Costume, Team } from '../busy-clawd/hooks/format'
import { plain } from '../busy-clawd/hooks/json'
import { teach } from '../busy-clawd/hooks/puppet'
import { hangUp, hintsFor } from '../busy-clawd/hooks/tailor'
import { gather } from '../busy-clawd/hooks/teams'
import { WARDROBE } from '../busy-clawd/hooks/wardrobe'
import cat from './characters/cat.json'
import plant from './characters/plant.json'
import robot from './characters/robot.json'
// So that a team of somebody's own can name one of ours, and stands behind them.
import './crews'

// ---- The characters he comes with ----

/** They are written as anybody would write one, and read when somebody first is one, since that takes a moment. The original comes with none. */
for (const [id, name, text] of [['robot', 'Robot', robot], ['cat', 'Cat', cat], ['plant', 'Pot plant', plant]] as unknown as [string, string, string][]) {
  let read: Character | undefined
  const its = (): Character => {
    if (read === undefined) {
      const found = costumeFrom(text)
      read = 'is' in found && found.is.character !== undefined ? characterFrom(name, found.is.colors, found.is.character) : { name }
    }

    return read
  }
  CHARACTERS[id] = {
    name,
    get mini() {
      return its().mini
    },
    get his() {
      return its().his
    },
  } as Character
}
/** Whether a character can take the place of whoever this is: his, or that of a mini. */
export const mayBe = (character: string, who: number): boolean => (who === 0 ? hisCharacterOf : characterOf)({ character }) !== undefined

// ---- Somebody's own ----

const SLOTS = ['hat', 'clothes', 'accessory', 'character'] as const
/** One file: its name, the set it is in, which is the folder it is in, and what is in it, or `null` if it can't be read or is too long. */
export type File = { name: string; set?: string; text: string | null }
/** One that hangs there: a team, or a costume with something in one, two or all three of its slots, or a character. `says` is what is odd about it. */
export type Own = { file: string; set: string; id: string; name: string; isTeam: boolean; slots: Slot[] | ['character']; says: string[] }
type Broken = { file: string; set: string; says: string }[]
export type Hung = { own: Own[]; broken: Broken }
/** The same for what he does: while he waits, or once an answer is finished. */
export type Taught = { own: { file: string; set: string; id: string; name: string; when: Act['when']; says: string[] }[]; broken: Broken }

/** Reads all of them, and says of each that can't be used what is wrong with it. */
const readAll = <T,>(files: readonly File[], from: (text: string) => { is: T } | { wrong: string }): { all: { file: string; set: string; id: string; is: T }[]; broken: Broken } => {
  const [all, broken]: [{ file: string; set: string; id: string; is: T }[], Broken] = [[], []]
  const ids = new Set<string>()
  for (const { name: file, set = '', text } of files) {
    const id = ownId(file, set)
    const no = (says: string): void => void broken.push({ file: plain(file, 90), set, says })
    const found = text === null ? { wrong: 'it can’t be read, or it is too long' } : from(text)
    if (!isOwn(id)) no('its name may only have letters, digits, spaces, - and _ in it')
    else if (ids.has(id)) no('there is another one with the same name')
    else if ('wrong' in found) no(found.wrong)
    else {
      ids.add(id)
      all.push({ file, set, id, is: found.is })
    }
  }

  return { all, broken }
}

/** Hangs up what is in these files instead of whatever hung there of somebody's own before. */
export const hang = (files: readonly File[]): Hung => {
  const { all, broken } = readAll<Costume | Team>(files, text => wearableFrom(text))
  hangUp(Object.fromEntries(all.flatMap(({ id, is }) => (isTeam(is) ? [] : [[id, is]]))))
  // Only now is it known what there is for a team.
  const { missing } = gather(Object.fromEntries(all.flatMap(({ id, is }) => (isTeam(is) ? [[id, is]] : []))))
  const own = all.map(({ file, set, id, is }): Own => ({
    file,
    set,
    id,
    name: is.name,
    isTeam: isTeam(is),
    slots: isTeam(is) ? [] : (SLOTS.filter(slot => is[slot] !== undefined) as Own['slots']),
    says: isTeam(is) ? missing.filter(one => one.id === id).map(({ says }) => says) : hintsFor(is),
  }))

  return (hung = { own, broken })
}
let hung: Hung = { own: [], broken: [] }
/** What hangs there now of somebody's own. */
export const hungNow = (): Hung => hung

/** Has him do these instead of whatever of somebody's own he did before. He may be in the middle of one, which then keeps its place. */
export const learn = (files: readonly File[]): Taught => {
  const { all, broken } = readAll(files, text => actFrom(text))
  teach(Object.fromEntries(all.map(({ id, is }) => [id, is])), true)

  const before = taught?.own.map(({ id }) => id)
  taught = { own: all.map(({ file, set, id, is }) => ({ file, set, id, name: is.name, when: is.when, says: hintsForAct(is) })), broken }
  fresh = before === undefined ? [] : taught.own.filter(({ id, when }) => when === 'waiting' && !before.includes(id)).map(({ id }) => id)

  return taught
}
let taught: Taught | undefined
let fresh: string[] = []
export const taughtNow = (): Taught => taught ?? { own: [], broken: [] }
/** One that was not there the last time, asked for once, so that he can show it. */
export const freshNow = (): string | undefined => {
  const [first] = fresh
  fresh = []

  return first
}

/** Which set something is from, or nothing if it is none or not somebody's own. */
export const setOf = (id: string): string => packOf(id) ?? ''

// ---- Adding some ----

/** An animation says what moves when, which nothing else does. */
const isAct = (text: string): boolean => /"(steps|when)"\s*:/.test(text) && !/"(hat|clothes|accessory|character|team)"\s*:/.test(text)
const slugOf = (name: string): string => name.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40)
export type Ready = { kind: 'costume' | 'animation'; file: string; text: string; name: string }
/** One that isn't a file yet, such as what Claude wrote and somebody copied: what it is, what to call its file, or what is wrong with it. */
export const readOwn = (text: string): Ready | { wrong: string } => {
  // There may be a few words around it, or the marks of a piece of code.
  const [from, to] = [text.indexOf('{'), text.lastIndexOf('}')]
  if (from === -1 || to < from) return { wrong: 'there is no costume or animation in it' }
  const own = text.slice(from, to + 1)
  const kind = isAct(own) ? 'animation' : 'costume'
  const found = kind === 'animation' ? actFrom(own) : wearableFrom(own)
  if ('wrong' in found) return found
  const name = plain(found.is.name, 60)

  return { kind, file: `${slugOf(name) || kind}.json`, text: own, name }
}
/** What a set may be called, as a folder: the same letters, digits, spaces, - and _ as a file, and never so long. */
export const setNamed = (name: string): string =>
  name
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} _-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40)
    .trim()
/** As a file may be called, from whatever it was called. */
export const fileNamed = (basename: string, other: string): string => (/^[\p{L}\p{N} _-]{1,60}\.json$/iu.test(basename) ? basename.normalize('NFC').toLowerCase() : other)

// ---- Wearing it ----

const isThere = (slot: Slot | 'character', id: string | undefined): boolean => id === undefined || Object.hasOwn(WARDROBE[slot], id)
export const thereOf = (look: Look): Look => (SLOTS.every(slot => isThere(slot, look[slot])) ? look : Object.fromEntries(Object.entries(look).filter(([slot, id]) => isThere(slot as Slot, id))))
/** What of it hangs there. Something whose file is away stays picked, but there is nothing of it to draw. */
export const there = (everyone: Everyone): Everyone => {
  const [him, a, b, c, d, e] = [everyone.him, ...everyone.minis].map(thereOf)

  return { him: him ?? {}, minis: [a ?? {}, b ?? {}, c ?? {}, d ?? {}, e ?? {}] }
}
