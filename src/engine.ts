/**
 * Clawd himself for this extension: the original drawing and movement of busy-clawd (MIT, samyin999), unchanged, with the
 * four files that were tied to Claude Code replaced by this one, brain.ts, stand.ts and figures.ts.
 */
import type { Doing, Everyone } from '../busy-clawd/types'
import { greet, isGreeting, press, step, typing } from '../busy-clawd/hooks/clicks'
import type { Dials } from '../busy-clawd/types'
import { begin, betweenOf, dropOf, FRAME_MS, FRAMES_PER_TICK, hear, idleOf, isMoving, isTypingAway, move, seatOf, setDials, stillOf, stillTimeOf, tick, timeOf } from '../busy-clawd/hooks/motion'
import type { Live } from '../busy-clawd/hooks/motion'
import { clicked, eyes, paint } from '../busy-clawd/hooks/pixels'
import { STILL_PAGE } from '../busy-clawd/hooks/nap'
import { deliver } from '../busy-clawd/hooks/post'
import type { Chosen } from '../busy-clawd/hooks/repertoire'
import { frame, HEIGHT, HELPER_WIDTH, JUMP, PER_COLUMN, PER_ROW, WIDTH } from '../busy-clawd/hooks/scenes'
import type { Part, Shown } from '../busy-clawd/hooks/scenes'
import { STILL_RED, stillPage } from '../busy-clawd/hooks/trying'
import { there } from './own'
import { carried, hangs, LANDED, lands } from './held'
import type { Held } from './held'
import { hisCharacterOf, characterOf } from '../busy-clawd/hooks/characters'
import { IDLE } from '../busy-clawd/hooks/idles'
import { heart, PETTED } from './petting'
import { closer, inARow } from './stand'
import type { Plan } from './stand'

export { everyoneFrom, favouritesFrom, isSameEveryone, NOBODY } from '../busy-clawd/hooks/wardrobe'
export { ARRIVALS, nextArrival } from '../busy-clawd/hooks/arrivals'
export { CREWS } from './crews'
export { fileNamed, freshNow, hang, hungNow, learn, mayBe, readOwn, setNamed, taughtNow, there } from './own'
export { stroking } from './petting'
export { readWords } from './thoughts'
export { MOST_TEXT } from '../busy-clawd/hooks/format'
export { isTwelve, nextAt, NO_PLANS, outfitNow, PLANS, said, stepped, TIMES, wearsAt } from './plans'
export { asTheyCame, DIALS_HERE, dialsFrom, isMove, movesFrom, shelvesNow, tickMove, tickNoMoves } from './moves'
export { MOST_HELPERS } from '../busy-clawd/hooks/scenes'
export { FRAME_MS, HEIGHT, HELPER_WIDTH, WIDTH }
export { Brain } from './brain'
export { isStand, planFor, STANDS } from './stand'
export { alone, cardsOf, namesOf, nameOf, photoOf, RACKS, SEATS, TABS, PARTS, lookOf, titleOf, withLook, isDressed, idOfAll, setsNow, surprise } from './figures'

/** Frames he stands there before he shows something new. */
const SHOWS_AFTER = 30
type Mini = Live['helpers'][number]
/** Where a mini is, from the left side of his drawing: on which side of him, and on its way from one place to another. */
type Seat = { isRight: boolean; at: number; from: number; to: number; walked: number }
/** Frames a mini takes to walk over to another place, as in the original, and he to hop aside: how high, and how far in one hop. */
const WALK = 21
const HOP = { lasts: 11, high: 5, far: 34 } as const
/** Frames to duck and to pop up again, and how tall a mini is with a hat on. */
const [DUCK, RISE, TALL] = [8, 13, 30]
const stroll = (p: number): number => (1 - Math.cos(p * Math.PI)) / 2

/** Frames between two waves while Claude waits for you, and how long he stands there before the first. */
const WAVES = 130
const LOOKS_UP = 24

/** What he may do and how often, as it was picked, and whether his clock counts to twelve. */
export type Manner = { chosen: Chosen; dials: Dials; isTwelve: boolean }
const AS_HE_COMES: Manner = { chosen: {}, dials: {}, isTwelve: false }
/** What he does that has him all over the place, or lying there, so that he can't hop off with it. */
const STAYS = ['done', 'compact', 'spent', 'sleep', 'nap', 'flop', 'bar', 'shielded']

/** One Clawd, on one message box. */
export class Clawd {
  live: Live
  frames = 0
  parts: Part[] = []
  drawn = ''
  plan: Plan
  seats = new Map<number, Seat>()
  /** How far he has stepped aside, and on his way there: from where, and for how many frames. */
  aside: number
  way: { from: number; to: number; t: number; lasts: number; hops: number } | undefined
  /** On his way along the message box: how many frames into how many, in how many hops, and 1 to the right or -1 to the left. */
  trip: { t: number; lasts: number; hops: number; to: number } | undefined
  /** While he is held up by the pointer, or on his way down from it. */
  held: Held | undefined
  /** How far the minis are ducked behind the message box, in frames, whether they are going down, and he with them. */
  ducked = { by: 0, isDown: false, isHimToo: false }

  /** An animation he was just given, and for how many frames he could have shown it. */
  newest: { id: string; t: number } | undefined

  /** While the pointer strokes him: for how many frames, and how many frames ago it last did. */
  petted: { t: number; ago: number } | undefined

  /** `plan` is where everyone stands, or for how many minis there is room to his left. */
  constructor(doing: Doing, everyone: Everyone, plan: Plan | number, arrives?: number, { chosen, dials, isTwelve }: Manner = AS_HE_COMES) {
    this.plan = typeof plan === 'number' ? inARow(plan) : plan
    this.aside = this.plan.aside
    this.live = begin(doing, there(everyone), arrives, undefined, chosen, Date.now(), dials)
    this.live.isTwelve = isTwelve
    this.seat(true)
    this.redraw(false)
  }

  get room(): number {
    return this.plan.room
  }

  /** Whether Claude waits for you, and frames since he has been standing there for it. */
  isAsking = false
  asked = 0

  hear(doing: Doing, everyone: Everyone, isAsking = false): void {
    this.live.wants = there(everyone)
    if (isAsking !== this.isAsking) this.asked = 0
    this.isAsking = isAsking
    hear(this.live, doing)
  }

  /** Something else was picked for him to do, or how often. */
  mind({ chosen, dials, isTwelve }: Manner): void {
    Object.assign(this.live, { chosen, isTwelve })
    setDials(this.live, dials)
  }

  /** Waves at you now and then, the way he does when he is clicked, and does nothing else meanwhile. */
  ask(): void {
    const { live } = this
    if (live.scene !== 'idle' || live.swap !== undefined || live.arriving !== undefined) return
    live.untilIdle = Math.max(live.untilIdle, 100)
    if (this.asked++ % WAVES !== LOOKS_UP) return
    this.press(this.plan.base + this.aside + 30, 34, 'left', false, () => undefined)
  }

  // ---- Where everyone stands ----

  /** Takes in a new place. He is there at once, or steps aside where one can see it. */
  settle(plan: Plan, isAtOnce: boolean): void {
    const { plan: before } = this
    this.plan = plan
    if (before.stand !== plan.stand || before.lefts.length !== plan.lefts.length || before.rights.length !== plan.rights.length) this.seats.clear()
    if (isAtOnce || before.stand !== plan.stand) {
      this.aside = plan.aside
      this.way = undefined
      this.seat(true)
    } else if ((this.way?.to ?? this.aside) !== plan.aside) {
      const hops = this.canHop ? Math.max(1, Math.round(Math.abs(plan.aside - this.aside) / HOP.far)) : 0
      this.way = { from: this.aside, to: plan.aside, t: 0, lasts: Math.max(1, hops) * HOP.lasts, hops }
    }
  }

  /** On his feet, with nothing going on that he couldn't take along. */
  get canHop(): boolean {
    const { live } = this

    return !this.isAtDesk && live.swap === undefined && live.arriving === undefined && !STAYS.includes(live.scene)
  }

  /** One frame of everyone's walking to their places. Whoever is out of sight is simply there. */
  seat(isAtOnce = false): void {
    const { live, plan, seats } = this
    const nearer = closer(this.isAtDesk, live.scene === 'sleep')
    const here = { left: 0, right: 0 }
    for (const id of seats.keys()) if (!live.helpers.some(helper => helper.id === id)) seats.delete(id)
    live.helpers.slice(0, plan.room).forEach(helper => {
      let seat = seats.get(helper.id)
      if (seat === undefined) {
        const taken = [...seats.values()]
        const rights = taken.filter(one => one.isRight).length
        const lefts = taken.length - rights
        const isRight = lefts >= plan.lefts.length || (rights < plan.rights.length && rights < lefts)
        seat = { isRight, at: Number.NaN, from: 0, to: 0, walked: WALK }
        seats.set(helper.id, seat)
      }
      const spot = (seat.isRight ? plan.rights : plan.lefts)[here[seat.isRight ? 'right' : 'left']++]
      const to = spot === undefined ? seat.to : spot - (seat.isRight ? nearer : 0)
      if (isAtOnce || helper.risen <= 1 || Number.isNaN(seat.at)) return void Object.assign(seat, { at: to, from: to, to, walked: WALK })
      // To his right, one that takes its leave does so where it is, although his computer is gone.
      if (seat.to !== to && !(seat.isRight && helper.leaving !== undefined)) Object.assign(seat, { from: seat.at, to, walked: 0 })
      if (seat.walked >= WALK) return
      seat.walked += 1
      seat.at = seat.walked === WALK ? seat.to : seat.from + (seat.to - seat.from) * stroll(seat.walked / WALK)
    })
  }

  /** Off along the message box for so many frames, in so many hops, `to` the right with 1 and to the left with -1. */
  travel(lasts: number, hops: number, to: number): void {
    this.trip = { t: 0, lasts, hops, to }
  }

  /** The minis, and he too if he is asked, go down behind the message box, or come up again. */
  duck(isDown: boolean, isHimToo: boolean): void {
    this.ducked = { by: isDown ? 0 : DUCK, isDown, isHimToo }
  }

  // ---- Stroked ----

  /** The pointer goes over him, to and fro. He shuts his eyes for as long as it does, and begins nothing else meanwhile. */
  pet(): void {
    if (this.petted === undefined) this.petted = { t: 0, ago: 0 }
    else this.petted.ago = 0
  }

  /** What he has just begun to do in thought, asked for once. */
  takeDid(): number | undefined {
    const { did } = this.live
    delete this.live.did

    return did
  }

  /** Whether somebody else is in his place. */
  get isCharacter(): boolean {
    return hisCharacterOf(this.live.outfit) !== undefined
  }

  // ---- Held by the pointer ----

  /** Picked up. Whatever he was passing the time with is over, and his minis go down until he has a place again. */
  lift(): void {
    const { live } = this
    delete live.idle
    delete this.petted
    live.untilIdle = Math.max(live.untilIdle, 100)
    this.way = undefined
    this.held = { t: 0, by: 0, speed: 0, x: 0, y: 0, isLetGo: false, isAsleep: ['sleep', 'nap', 'flop'].includes(live.scene) }
    this.duck(true, false)
  }

  /** One frame of being carried: how far he went to the right in it, and where he is from his place, all in his own pixels. */
  carry(by: number, x: number, y: number): void {
    const { held } = this
    if (held === undefined) return
    // His legs are left behind and swing back, as on a string.
    held.speed = (held.speed + (by * 0.9 - held.by) * 0.24) * 0.82
    held.by = Math.max(-5, Math.min(5, held.by + held.speed))
    Object.assign(held, { x, y })
  }

  /** Let go, he falls, and once he is `down` he lands. */
  letGo(isDown: boolean): void {
    if (this.held !== undefined) Object.assign(this.held, { isLetGo: true, ...(isDown && this.held.landed === undefined && { landed: 0 }) })
  }

  /** Off the pointer at once, without a fall, as when his window goes. */
  dropAtOnce(): void {
    delete this.held
  }

  get isHeld(): boolean {
    return this.held !== undefined
  }

  get isDucking(): boolean {
    const { by, isDown } = this.ducked

    return isDown ? by < DUCK : by > 0
  }

  /** One frame of all of that. Answers whether anything moved. */
  go(isStill: boolean): boolean {
    const { way, trip, ducked, isDucking, held, petted } = this
    if (petted !== undefined) {
      petted.t += 1
      this.live.untilIdle = Math.max(this.live.untilIdle, 20)
      if (++petted.ago > PETTED.lingers) delete this.petted
    }
    if (held !== undefined) {
      held.t += 1
      if (held.landed !== undefined && ++held.landed > LANDED) {
        // Without anything to bring he hops on from here. Otherwise he goes down, and comes up with it where he belongs.
        if (this.canHop || isStill) delete this.held
        else if ((held.ducks = (held.ducks ?? 0) + 1) >= DUCK) {
          delete this.held
          this.ducked = { by: DUCK, isDown: true, isHimToo: true }
        }
      }
    }
    // Up again takes a little longer than down.
    if (isDucking) ducked.by = Math.max(0, Math.min(DUCK, ducked.by + (ducked.isDown ? 1 : -DUCK / RISE)))
    if (trip !== undefined && ++trip.t >= trip.lasts) this.trip = undefined
    if (way !== undefined) {
      way.t += 1
      const isThere = isStill || way.t >= way.lasts
      this.aside = isThere ? way.to : Math.round((way.from + (way.to - way.from) * stroll(way.t / way.lasts)) * 2) / 2
      if (isThere) this.way = undefined
    }
    const isWalking = [...this.seats.values()].some(({ walked }) => walked < WALK)
    this.seat(isStill)

    return isDucking || petted !== undefined || held !== undefined || trip !== undefined || way !== undefined || isWalking || [...this.seats.values()].some(({ walked }) => walked < WALK)
  }

  get isOnTheMove(): boolean {
    return this.way !== undefined || [...this.seats.values()].some(({ walked }) => walked < WALK)
  }

  /** How high he is off his feet, on his way somewhere. */
  get height(): number {
    const { way, trip } = this
    const { t, lasts, hops } = trip ?? way ?? { t: 0, lasts: 1, hops: 0 }

    return Math.round(Math.abs(Math.sin((t / lasts) * hops * Math.PI)) * (trip === undefined ? HOP.high : HOP.high + 2) * 2) / 2
  }

  /**
   * How many places there are to his left for a walk, one next to the other and with nothing in between. He doesn't walk over
   * what he has stepped aside for, nor over the greeting in a new chat.
   */
  get walk(): number {
    const { lefts, shift, aside } = this.plan
    if (shift !== 0 || aside !== 0 || this.aside !== 0) return 0
    const gap = lefts.findIndex((x, i) => x !== -(i + 1) * HELPER_WIDTH)

    return gap === -1 ? lefts.length : gap
  }

  // ---- Drawing them ----

  /** From the original's own places to those in the picture. */
  get shift(): number {
    return this.plan.base + this.aside - this.plan.room * HELPER_WIDTH
  }

  /** Where someone is, as the original would say it: how many places to his left, which is less than none to his right. */
  placeOf({ id, place }: Mini): number {
    const seat = this.seats.get(id)
    if (seat === undefined) return place

    // Those to his left stay where they are when he steps aside, and those to his right have it in their place already.
    return -(seat.at - this.aside) / HELPER_WIDTH - 1
  }

  /** Where he looks for his minis: 1 to his right, -1 to his left, and 0 as in the original, which is to his left when they need him. */
  glance(): number {
    const { live, plan, trip } = this
    if (trip !== undefined) return trip.to
    if (plan.rights.length === 0) return 0
    const called = live.helpers.find(helper => helper.cut !== undefined && helper.leaving !== undefined && helper.isHidden !== true)
    if (called !== undefined) return this.seats.get(called.id)?.isRight === true ? 1 : 0
    if (live.scene !== 'team') return 0

    return plan.lefts.length === 0 || Math.floor(live.since / 70) % 2 === 1 ? 1 : 0
  }

  /** The picture, in the original's own places. */
  draw(isStill: boolean): Part[] {
    const { live, room, ducked } = this
    const shown: Shown | undefined = isStill && live.shown !== undefined ? { ...live.shown, t: live.shown.act === 'zeds' ? STILL_PAGE : stillPage(live.shown.act), ...(live.shown.red !== undefined && { red: STILL_RED }) } : live.shown
    const all = isStill ? live.helpers.map(helper => ({ ...helper, age: 60, isBlinking: false, ...(helper.leaving !== undefined && { leaving: helper.cut === undefined ? JUMP : 3 }) })) : typing(live)
    const down = (ducked.by / DUCK) ** 2
    const helpers = all.map(helper => {
      const walked = this.seats.get(helper.id)?.walked ?? WALK
      // A character goes down and comes up in its own way, whatever its laptop does.
      const its = down > 0 ? characterOf(helper.wears) : undefined
      if (its !== undefined) return { ...helper, place: this.placeOf(helper), drop: Math.max(helper.drop ?? 0, down * TALL), ...((down >= 1 || !this.seats.has(helper.id)) && { isHidden: true }), acts: { is: 'leaves' as const, t: down * its.lasts('leaves'), from: [0, 0] as const } }

      return { ...helper, ...(!this.seats.has(helper.id) && { isHidden: true }), place: this.placeOf(helper), stride: walked < WALK && !isStill ? 1 + (Math.floor(walked / 3) % 2) : 0, ...(down > 0 && { drop: Math.max(helper.drop ?? 0, down * TALL) }) }
    })
    greet(live, isStill)
    const glance = this.glance()
    if (this.held !== undefined) return this.drawHeld(this.held, helpers, isStill)
    if (glance !== 0) this.lookOver(glance)
    if (this.petted !== undefined) this.enjoy()
    const between = isStill ? stillOf(live) : betweenOf(live)
    const drop = (ducked.isHimToo && down > 0 ? Math.max(dropOf(live), down * HEIGHT) : dropOf(live)) - this.height
    const parts = frame(live.scene, isStill ? stillTimeOf(live) : timeOf(live), live.computer, shown, { helpers, room }, drop, isStill ? undefined : idleOf(live), !isStill && live.lids.shut > 0, between)
    if (glance !== 0 || this.petted !== undefined) delete clicked.him
    if (this.petted !== undefined) parts.push(...heart(this.petted.t, room * HELPER_WIDTH, drop, isStill))

    return parts
  }

  /** His eyes are shut for it, wherever he was looking. */
  enjoy(): void {
    const shut = (left: number, y: number, gap: number): boolean => {
      delete clicked.him
      eyes(left, y, 'shut', gap)
      clicked.him = shut

      return true
    }
    clicked.him = shut
  }

  /** Hanging there, or just landed. His minis are left where he was, on their way down. */
  drawHeld(held: Held, helpers: Live['helpers'], isStill: boolean): Part[] {
    const { live, room } = this
    // He himself is far down behind the message box in that one.
    const minis = this.ducked.by >= DUCK || isStill ? [] : frame('idle', 0, 0, undefined, { helpers, room }, HEIGHT * 2).filter(([, y]) => y < HEIGHT).map(([x, y, w, h, color]): Part => [x - held.x, y - held.y, w, h, color])
    delete clicked.him
    const down = ((held.ducks ?? 0) / DUCK) ** 2 * HEIGHT
    const instead = hisCharacterOf(live.outfit)
    if (instead !== undefined) return [...minis, ...carried(instead, held, room * HELPER_WIDTH, down, isStill)]
    const pose = held.landed === undefined ? hangs(held, isStill) : lands(held, down)

    return [...minis, ...pose(live.outfit, room * HELPER_WIDTH, !isStill && live.lids.shut > 0)]
  }

  /** The original only ever has minis to his left. At those to his right he looks just the same, the other way round. */
  lookOver(to: number): void {
    const { him: hello } = clicked
    const over = (left: number, y: number, gap: number): boolean => {
      if (hello?.(left, y, gap) === true) return true
      const straight = paint.head[0] + 11 - gap / 2
      const by = this.trip === undefined ? Math.max(0, straight - left) : 3 * to
      if (by === 0) return false
      delete clicked.him
      eyes(straight + by, y, 'open', gap)
      clicked.him = over

      return true
    }
    clicked.him = over
  }

  redraw(isStill: boolean): boolean {
    const parts = this.draw(isStill)
    const { shift } = this
    this.parts = shift === 0 ? parts : parts.map(([x, y, w, h, color]) => [x + shift, y, w, h, color] as const)
    const key = JSON.stringify(this.parts)
    if (key === this.drawn) return false
    this.drawn = key

    return true
  }

  /** Somebody has just given him a new animation. He does it once as soon as he has nothing else to do and is looked at. */
  showOff(id: string): void {
    this.newest = { id, t: 0 }
  }

  private showNewest(newest: { id: string; t: number }): void {
    const { live } = this
    const isCalm = live.scene === 'idle' && live.wanted === 'idle' && [live.idle, live.show, live.stop, live.swap, live.off, live.arriving, live.silly, this.held, this.trip, this.way, this.petted].every(one => one === undefined) && !this.isDucking && !this.isAsking
    newest.t = isCalm ? newest.t + 1 : 0
    if (newest.t < SHOWS_AFTER) return
    this.newest = undefined
    const which = IDLE.turns.findIndex(({ id, isGone }) => id === newest.id && isGone !== true)
    if (which !== -1 && !this.isCharacter) live.idle = { which, t: 0, free: live.helpers.length === 0 ? this.room * HELPER_WIDTH : 0 }
  }

  /** One thirtieth of a second. Answers whether there is anything new to paint. */
  step(isWatched: boolean, isStill: boolean): boolean {
    const { live, room } = this
    this.frames = (this.frames + 1) % FRAMES_PER_TICK
    if (this.isAsking && !isStill) this.ask()
    if (this.newest !== undefined && isWatched && !isStill) this.showNewest(this.newest)
    // For the clock he has while he is out of usage.
    live.now = Date.now()
    if (this.frames === 0) tick(live, isWatched && !isStill, this.walk)
    deliver(live, room, isStill)
    move(live, room, isStill)
    step(live, isStill)
    const isGoing = this.go(isStill)
    if (this.frames !== 0 && !isGoing && !isMoving(live) && !isGreeting(live) && !(isTypingAway(live) && isWatched)) return false

    return this.redraw(isStill)
  }

  /** Whether that is him and not one of his minis, by how far from the left side of the picture it is. */
  isHim(x: number): boolean {
    const at = x - this.plan.base - this.aside

    return at >= 0 && at < WIDTH && ![...this.live.helpers].some(({ id, isHidden }) => {
      const seat = this.seats.get(id)
      return isHidden !== true && seat !== undefined && x - this.plan.base >= seat.at && x - this.plan.base < seat.at + HELPER_WIDTH
    })
  }

  /** A click at this place in his picture, in his own pixels. */
  press(x: number, y: number, button: 'left' | 'right', isStill: boolean, open: () => void): void {
    const { live, room, shift } = this
    const isOn = ([left, top, w, h]: Part): boolean => x >= left && x < left + w && y >= top && y < top + h
    if (!this.parts.some(isOn)) return
    // To the original every mini is in a row to his left, so that is where it is told of the click.
    const his = room * HELPER_WIDTH
    const at = x - shift
    const from = (mini: Mini): number => his - (this.placeOf(mini) + 1) * HELPER_WIDTH
    const mini = live.helpers.find(one => one.isHidden !== true && this.seats.has(one.id) && at >= from(one) && at < from(one) + HELPER_WIDTH)
    const told = mini === undefined ? at : his - (mini.place + 0.5) * HELPER_WIDTH
    const event = { type: 'down', button, x: 0, y: 0, fine: { x: told / PER_COLUMN, y: y / PER_ROW } }
    press(live, room, event as never, () => (mini === undefined ? this.draw(isStill) : [[told - 1, y - 1, 2, 2, '']]), open)
  }

  /** Whether his computer is there, or comes up once he has ducked. */
  get isAtDesk(): boolean {
    const { live } = this

    return seatOf(live.scene, 0) !== -1 || (live.swap !== undefined && seatOf(live.wanted, 0) !== -1)
  }

  get scene(): string {
    return this.live.scene
  }
}
