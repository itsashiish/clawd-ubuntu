/**
 * Costumes that people made themselves. The files are read as busy-clawd reads its own (`format.ts`, `json.ts`), so that one
 * made for the original fits here and the other way round, and nothing in them is ever run. `settings.js` finds the files.
 */
import type { Everyone, Look } from '../busy-clawd/types'
import { isOwn, isTeam, ownId, wearableFrom } from '../busy-clawd/hooks/format'
import type { Costume, Team } from '../busy-clawd/hooks/format'
import { plain } from '../busy-clawd/hooks/json'
import { hangUp, hintsFor } from '../busy-clawd/hooks/tailor'
import { gather } from '../busy-clawd/hooks/teams'
import { WARDROBE } from '../busy-clawd/hooks/wardrobe'
// So that a team of somebody's own can name one of ours, and stands behind them.
import './crews'

const SLOTS = ['hat', 'clothes', 'accessory'] as const
/** One file: its name, and what is in it, or `null` if it can't be read or is too long. */
export type File = { name: string; text: string | null }
/** One that hangs there: a team, or a costume with something in one, two or all three of its slots. `says` is what is odd about it. */
export type Own = { file: string; id: string; name: string; isTeam: boolean; slots: (keyof Look)[]; says: string[] }
export type Hung = { own: Own[]; broken: { file: string; says: string }[] }

/** Hangs up what is in these files instead of whatever hung there of somebody's own before. */
export const hang = (files: readonly File[]): Hung => {
  const [costumes, teams, broken, own]: [Record<string, Costume>, Record<string, Team>, Hung['broken'], Own[]] = [{}, {}, [], []]
  for (const { name: file, text } of files) {
    const id = ownId(file)
    const no = (says: string): void => void broken.push({ file: plain(file, 90), says })
    const found = text === null ? { wrong: 'it can’t be read, or it is too long' } : wearableFrom(text)
    if (!isOwn(id)) no('its name may only have letters, digits, spaces, - and _ in it')
    else if (id in costumes || id in teams) no('there is another one with the same name')
    else if ('wrong' in found) no(found.wrong)
    else if (isTeam(found.is)) teams[id] = found.is
    else costumes[id] = found.is
    const one = costumes[id] ?? teams[id]
    if ('is' in found && one === found.is) own.push({ file, id, name: found.is.name, isTeam: isTeam(found.is), slots: isTeam(found.is) ? [] : SLOTS.filter(slot => (found.is as Costume)[slot] !== undefined), says: isTeam(found.is) ? [] : hintsFor(found.is) })
  }
  hangUp(costumes)
  // Only now is it known what there is for a team.
  for (const { id, says } of gather(teams).missing) own.find(one => one.id === id)?.says.push(says)

  return (hung = { own, broken })
}
let hung: Hung = { own: [], broken: [] }
/** What hangs there now of somebody's own. */
export const hungNow = (): Hung => hung

/** One that isn't a file yet, such as what Claude wrote and somebody copied: what to call its file, or what is wrong with it. */
export const readOwn = (text: string): { file: string; text: string; name: string } | { wrong: string } => {
  // There may be a few words around it, or the marks of a piece of code.
  const [from, to] = [text.indexOf('{'), text.lastIndexOf('}')]
  if (from === -1 || to < from) return { wrong: 'there is no costume in it' }
  const own = text.slice(from, to + 1)
  const found = wearableFrom(own)
  if ('wrong' in found) return found
  const name = plain(found.is.name, 60)

  return { file: `${name.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'costume'}.json`, text: own, name }
}

export const thereOf = (look: Look): Look =>
  SLOTS.every(slot => look[slot] === undefined || Object.hasOwn(WARDROBE[slot], look[slot])) ? look : Object.fromEntries(Object.entries(look).filter(([slot, id]) => Object.hasOwn(WARDROBE[slot as keyof Look], id)))
/** What of it hangs there. Something whose file is away stays picked, but there is nothing of it to draw. */
export const there = (everyone: Everyone): Everyone => {
  const [him, a, b, c, d, e] = [everyone.him, ...everyone.minis].map(thereOf)

  return { him: him ?? {}, minis: [a ?? {}, b ?? {}, c ?? {}, d ?? {}, e ?? {}] }
}
