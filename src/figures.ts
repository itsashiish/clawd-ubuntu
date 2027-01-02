/**
 * The wardrobe's pictures and shelves, taken over from busy-clawd's window.tsx (MIT, samyin999). It drew them as SVG in a
 * pane of the app; here each picture is a list of rectangles, for a window of its own to paint.
 */
import type { Everyone, Look } from '../busy-clawd/types'
import { CREWS } from './crews'
import { hungNow, mayBe, setOf, taughtNow, thereOf } from './own'
import { hisCharacterOf } from '../busy-clawd/hooks/characters'
import { HEIGHT, INSTEAD_AT } from '../busy-clawd/hooks/scenes'
import { BLUE, body, CLAY, eyes, GOLD, GREEN, INK, LEFT, legs, paint, pick, r, RED, stub } from '../busy-clawd/hooks/pixels'
import type { Part } from '../busy-clawd/hooks/pixels'
import { ownHat, worn } from '../busy-clawd/hooks/minis'
import { dress, NOBODY, sew, WARDROBE } from '../busy-clawd/hooks/wardrobe'

type Slot = keyof Look
/** Every single thing by slot, in the order it hangs in. */
export const RACKS: { readonly [slot in Slot]-?: { readonly [id: string]: { readonly name: string } } } = WARDROBE
const SLOTS = ['hat', 'clothes', 'accessory', 'character'] as const
/** What there is of a look. Something kept by another version may not be there any more. */
const partsOf = (look: Look): { slot: Slot; id: string; name: string }[] =>
  SLOTS.flatMap(slot => {
    const id = look[slot] ?? ''
    const thing = Object.hasOwn(RACKS[slot], id) ? RACKS[slot][id] : undefined

    return thing === undefined ? [] : [{ slot, id, name: thing.name }]
  })
export const namesOf = (look: Look): string[] => partsOf(look).map(({ name }) => name)
/** The same for two that are the same, whatever order they were put on in. */
const idOf = (look: Look): string => SLOTS.map(slot => look[slot] ?? '').join('.')
export const idOfAll = ({ him, minis }: Everyone): string => [him, ...minis].map(idOf).join('/')
const NOTHING = idOf({})

/** Who is being dressed: him, or the mini with this number, from 1. */
export const lookOf = ({ him, minis }: Everyone, who: number): Look => (who === 0 ? him : (minis[who - 1] ?? {}))
export const SEATS = [0, 1, 2, 3, 4, 5]
export const titleOf = (who: number): string => (who === 0 ? 'Clawd' : `Mini ${who}`)
export const withLook = ({ him, minis }: Everyone, who: number, look: Look): Everyone => {
  const [a, b, c, d, e] = minis.map((one, i) => (i === who - 1 ? look : one))

  return { him: who === 0 ? look : him, minis: [a ?? {}, b ?? {}, c ?? {}, d ?? {}, e ?? {}] }
}
/** A look with this in its slot instead of what was there, or without it if it is what was there. */
const withThis = (look: Look, slot: Slot, id: string): Look => {
  const { [slot]: before, ...others } = look
  // Whoever is a character wears nothing, and whoever puts something on is himself again.
  const { character: _, ...rest } = slot === 'character' ? {} : (others as Look)

  return before === id ? rest : { ...rest, [slot]: id }
}
const withoutThese = (look: Look, slots: readonly Slot[]): Look => Object.fromEntries(Object.entries(look).filter(([slot]) => !slots.includes(slot as Slot)))

// ---- Their pictures ----

/** What someone's face does: smiling or not, and how far to either side they look, in his own pixels. */
export type Face = { isGlad?: boolean; gaze?: number }
/** Standing there, with nothing left of what was drawn last. */
const FRESH = { drop: 0, isBlinking: false, window: undefined, into: 1, lean: 0, shrug: 0, raised: [0, 0], dip: 0, turned: 0, lid: undefined, fit: undefined, wider: 0, sunk: undefined, isAside: false, isLetGo: false } as const
/** Him, standing, with this on. */
const standing = (look: Look, { isGlad = false, gaze = 0 }: Face = {}): readonly Part[] => {
  Object.assign(paint, FRESH, { parts: [], origin: LEFT })
  const instead = hisCharacterOf(look)
  if (instead !== undefined) {
    instead.draw(INSTEAD_AT, HEIGHT)
    return [...paint.parts]
  }
  dress(look)
  legs(12, 44)
  stub(8, 36)
  stub(35, 36, true)
  body(12, 28)
  eyes(16 + gaze, 32, isGlad ? 'happy' : 'open', 14)
  sew()
  dress()

  return [...paint.parts]
}
/** Someone, drawn around the middle of the feet, and how far they go to either side and up. */
type Figure = { parts: readonly Part[]; wide: number; high: number }
const [FEET_X, FEET_Y] = [36, 48]
const figureOf = (parts: readonly Part[], feet = FEET_X): Figure => ({
  parts: parts.map(([x, y, w, h, color]) => [x - feet, y - FEET_Y, w, h, color] as const),
  wide: Math.max(...parts.map(([x, , w]) => Math.max(feet - x, x + w - feet))),
  high: Math.max(...parts.map(([, y]) => FEET_Y - y)),
})
const himIn = (look: Look, face?: Face): Figure => figureOf(standing(thereOf(look), face))
/** A mini, standing, at its real size. */
const miniIn = (look: Look, who: number, { isGlad = false, gaze = 0 }: Face = {}): Figure => {
    Object.assign(paint, FRESH, { parts: [], origin: 0 })
    const has = worn(thereOf(look))
    if (has?.character !== undefined) {
      has.character(0, FEET_Y)
      return figureOf(paint.parts, 7)
    }
    ;[2, 4, 9, 11].forEach(x => r(x, 45, 1, 3, CLAY))
    ;[0, 12].forEach(x => {
      r(x, 41, 2, 2, CLAY)
      has?.arm(x, 41, x > 0)
    })
    r(1, 37, 12, 9, CLAY)
    if (has === undefined) ownHat(1, 37, pick([GOLD, GREEN, BLUE, RED, '#ee8fb4'], who - 1))
    else has.body(1, 37, 46)
    has?.face(4, 39)
    ;[4, 11].forEach(x => {
      const at = x + Math.sign(gaze) * (Math.abs(gaze) > 1 ? 1 : 0)
      if (!isGlad) return r(at, 39, 1, 2, INK)
      r(at - 1, 40, 1, 1, INK)
      r(at, 39, 1, 1, INK)
      r(at + 1, 40, 1, 1, INK)
    })

    return figureOf(paint.parts, 7)
}

/** What to paint: rectangles from the top left corner, and how large the picture is, in pixels of the screen. */
export type Picture = { parts: readonly Part[]; width: number; height: number }
type View = readonly [x: number, y: number, w: number, h: number]
const pictureOf = (parts: readonly Part[], [x, y, w, h]: View, size: number): Picture => ({
  parts: parts.map(([left, top, wide, high, color]) => [(left - x) * size, (top - y) * size, wide * size, high * size, color] as const),
  width: Math.round(w * size),
  height: Math.round(h * size),
})
const HEAD: View = [-18, -31, 36, 24]
const REST: View = [-18, -21, 36, 21]
const ALL: View = [-18, -31.5, 36, 31.5]
const WIDE: View = [-22, -31.5, 44, 31.5]
/** Whoever reaches out of a view is seen from this much further away, in a picture as large. A character may be taller than anything he wears. */
const FURTHER = [1, 4 / 3, 1.5] as const
/** One of them alone. A mini is shown at twice its size, so that it fills the same place. */
export const alone = (who: number, look: Look, size: number, [x, top, w, down]: View = who === 0 ? WIDE : ALL, face?: Face): Picture => {
  const { parts, wide, high } = who === 0 ? himIn(look, face) : miniIn(look, who, face)
  const [scale, more] = who === 0 ? [1, 0] : [2, 2]
  const [y, h] = [top - more, down + more]
  const by = (FURTHER.find(far => wide * scale <= (w / 2) * far && high * scale <= -y * far) ?? 1.5) / scale

  return pictureOf(parts, [x * by, y * by, w * by, h * by], size / by)
}
/** All six: him, and his minis in front of him. */
const ROOM = 17
const PHOTO: View = [-44, -31.5, 88, 47.5]
export const photoOf = ({ him, minis }: Everyone, size: number): Picture => {
  const his = himIn(him)
  const far = his.high > -PHOTO[1] ? 1.5 : 1

  return pictureOf([...his.parts, ...minis.flatMap((look, i) => miniIn(look, i + 1).parts.map(([x, y, w, h, color]) => [x + (i - 2) * ROOM, y + 16, w, h, color] as const))], [PHOTO[0] * far, 16 - PHOTO[3] * far, PHOTO[2] * far, PHOTO[3] * far], size / far)
}

// ---- What hangs in it ----

export const TABS = [
  ['favourites', 'Favourites'],
  ['crews', 'Teams'],
  ['sets', 'Sets'],
  ['hat', 'Hats'],
  ['clothes', 'Clothes'],
  ['accessory', 'Accessories'],
  ['character', 'Characters'],
  ['own', 'Yours'],
] as const
export const PARTS = [
  ['everyone', 'Everyone'],
  ['him', 'Clawd'],
  ['minis', 'The minis'],
] as const
export type Shown = { tab: (typeof TABS)[number][0]; who: number; part: (typeof PARTS)[number][0]; set?: string; isAll?: boolean }
/** `wornBy` says who has all of it on, for a team that not everyone wears. */
export type Card = { key: string; name: string; isOn: boolean; file?: string; set?: string; wornBy?: Shown['part'] | undefined; picture: () => Picture; wear: (now: Everyone) => Everyone }
export const isDressed = ({ him, minis }: Everyone): boolean => [him, ...minis].some(one => idOf(one) !== NOTHING)

/** What a saved look is called: the crew it is, or else what he has on. */
export const nameOf = (everyone: Everyone): string =>
  Object.values(CREWS).find(crew => idOfAll(crew) === idOfAll(everyone))?.name ?? (namesOf(everyone.him).slice(0, 2).join(', ') || 'Just the minis')
/** Every different look in the crews for him or for a mini. A crew whose minis aren't all alike has its number on each. */
const setsFor = (who: number): { key: string; name: string; look: Look }[] => {
  const seen = new Set<string>()

  return Object.entries(CREWS).flatMap(([id, { name, him, minis }]) => {
    if (setOf(id) !== '') return []
    const looks = (who === 0 ? [him] : minis).filter(look => !seen.has(idOf(look)) && seen.add(idOf(look)))

    return looks.map((look, i) => ({ key: `set-${id}-${i}`, name: looks.length > 1 ? `${name} ${i + 1}` : name, look }))
  })
}

const crewCard = (key: string, name: string, crew: Everyone, now: Everyone, part: Shown['part']): Card => ({
  key,
  name,
  isOn: idOfAll(crew) === idOfAll(now),
  wornBy: idOfAll(crew) === idOfAll(now) ? 'everyone' : isDressed({ ...NOBODY, him: crew.him }) && idOf(crew.him) === idOf(now.him) ? 'him' : isDressed({ ...NOBODY, minis: crew.minis }) && crew.minis.every((look, i) => idOf(look) === idOf(now.minis[i] ?? {})) ? 'minis' : undefined,
  picture: () => photoOf(crew, 2),
  wear: before => ({ him: part === 'minis' ? before.him : crew.him, minis: part === 'him' ? before.minis : crew.minis }),
})
const CARD_SIZE = 3
export const cardsOf = (now: Everyone, favourites: readonly Everyone[], { tab, who, part, set = '', isAll = false }: Shown): Card[] => {
  // What is in a set hangs there together, and is only found elsewhere by looking for it.
  const isHere = (id: string): boolean => isAll || setOf(id) === ''
  if (tab === 'favourites') return favourites.map(one => crewCard(`saved-${idOfAll(one)}`, nameOf(one), one, now, part))
  if (tab === 'crews') return Object.entries(CREWS).filter(([id]) => isHere(id)).map(([id, crew]) => crewCard(`crew-${id}`, crew.name, crew, now, part))
  const look = lookOf(now, who)
  if (tab === 'own')
    return hungNow().own.flatMap(({ id, name, file, set: its, isTeam, slots }): Card[] => {
      if (its !== set) return []
      const crew = CREWS[id]
      if (isTeam && crew !== undefined) return [{ ...crewCard(`own-${id}`, name, crew, now, part), file, set }]
      // One that is only for his place, or only for that of a mini, is shown for whoever it can be.
      const isCharacter = slots[0] === 'character'
      const whose = !isCharacter || mayBe(id, who) ? who : who === 0 ? 1 : 0
      const costume: Look = Object.fromEntries(slots.map(slot => [slot, id]))
      const isOn = (look: Look): boolean => slots.length > 0 && slots.every(slot => look[slot] === id)

      return [{
        key: `own-${id}`,
        name: whose === who ? name : `${name} (${whose === 0 ? 'for Clawd' : 'for a mini'})`,
        file,
        set,
        isOn: isOn(lookOf(now, whose)),
        picture: () => alone(whose, costume, CARD_SIZE, ALL),
        wear: before => {
          const { character, ...others } = lookOf(before, whose)
          if (isOn(lookOf(before, whose))) return withLook(before, whose, isCharacter ? {} : withoutThese(others, slots))

          return withLook(before, whose, isCharacter ? costume : { ...others, ...costume })
        },
      }]
    }).sort((one, other) => Number('wornBy' in other) - Number('wornBy' in one))
  if (tab === 'sets')
    return setsFor(who).map(({ key, name, look: set }) => ({ key, name, isOn: idOf(set) === idOf(look), picture: () => alone(who, set, CARD_SIZE, ALL), wear: before => withLook(before, who, set) }))

  return Object.entries(RACKS[tab]).filter(([id]) => isHere(id) && (tab !== 'character' || mayBe(id, who))).map(([id, { name }]) => ({
    key: `${tab}-${id}`,
    name,
    isOn: look[tab] === id,
    picture: () => alone(who, { [tab]: id }, CARD_SIZE, tab === 'hat' ? HEAD : tab === 'character' ? ALL : REST),
    wear: before => withLook(before, who, withThis(lookOf(before, who), tab, id)),
  }))
}

/** The sets there are, each with how much of what is in it, in the order of their names. */
export type Set = { id: string; costumes: number; teams: number; characters: number; animations: number }
export const setsNow = (): Set[] => {
  const [{ own, broken }, taught] = [hungNow(), taughtNow()]
  const ids = [...new Set([...own, ...broken, ...taught.own, ...taught.broken].map(({ set }) => set))].filter(set => set !== '').sort((a, b) => a.localeCompare(b))

  return ids.map(id => {
    const its = own.filter(({ set }) => set === id)
    const characters = its.filter(({ slots }) => slots[0] === 'character').length
    const teams = its.filter(({ isTeam }) => isTeam).length

    return { id, teams, characters, costumes: its.length - teams - characters, animations: taught.own.filter(({ set }) => set === id).length }
  })
}

/** Something at random for all six: mostly a hat and clothes, and now and then something more. */
export const surprise = (): Everyone => {
  const any = (slot: Slot, chance: number): Look => {
    const ids = Object.keys(RACKS[slot]).filter(id => setOf(id) === '')
    return Math.random() < chance ? { [slot]: ids[Math.floor(Math.random() * ids.length)] } : {}
  }
  const look = (): Look => ({ ...any('hat', 0.9), ...any('clothes', 0.9), ...any('accessory', 0.45) })

  return { him: look(), minis: [look(), look(), look(), look(), look()] }
}
