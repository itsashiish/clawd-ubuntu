/**
 * Clawd himself for this extension: the original drawing and movement of busy-clawd (MIT, samyin999), unchanged, with the
 * four files that were tied to Claude Code replaced by this one, brain.ts and figures.ts.
 */
import type { Doing, Everyone } from '../busy-clawd/types'
import { greet, isGreeting, press, step, typing } from '../busy-clawd/hooks/clicks'
import { begin, betweenOf, dropOf, FRAME_MS, FRAMES_PER_TICK, hear, idleOf, isMoving, move, seatOf, stillOf, tick, timeOf } from '../busy-clawd/hooks/motion'
import type { Live } from '../busy-clawd/hooks/motion'
import { deliver } from '../busy-clawd/hooks/post'
import { frame, HEIGHT, HELPER_WIDTH, JUMP, PER_COLUMN, PER_ROW, WIDTH } from '../busy-clawd/hooks/scenes'
import type { Part } from '../busy-clawd/hooks/scenes'

export { everyoneFrom, favouritesFrom, isSameEveryone, NOBODY } from '../busy-clawd/hooks/wardrobe'
export { ARRIVALS, nextArrival } from '../busy-clawd/hooks/arrivals'
export { CREWS } from './crews'
export { MOST_HELPERS } from '../busy-clawd/hooks/scenes'
export { FRAME_MS, HEIGHT, HELPER_WIDTH, WIDTH }
export { Brain } from './brain'
export { alone, cardsOf, namesOf, nameOf, photoOf, RACKS, SEATS, TABS, PARTS, lookOf, titleOf, withLook, isDressed, idOfAll, surprise } from './figures'

const draw = (live: Live, room: number, isStill: boolean): Part[] => {
  const shown = isStill && live.shown !== undefined ? { act: live.shown.act, t: 18 } : live.shown
  const helpers = isStill ? live.helpers.map(helper => ({ ...helper, age: 60, isBlinking: false, ...(helper.leaving !== undefined && { leaving: helper.cut === undefined ? JUMP : 3 }) })) : typing(live)
  greet(live, isStill)
  const between = isStill ? stillOf(live) : betweenOf(live)

  return frame(live.scene, isStill ? 18 : timeOf(live), live.computer, shown, { helpers, room }, dropOf(live), isStill ? undefined : idleOf(live), !isStill && live.lids.shut > 0, between)
}

/** Frames between two waves while Claude waits for you, and how long he stands there before the first. */
const WAVES = 130
const LOOKS_UP = 24

/** One Clawd, on one message box. */
export class Clawd {
  live: Live
  frames = 0
  parts: Part[] = []
  drawn = ''

  constructor(doing: Doing, everyone: Everyone, public room: number, arrives?: number) {
    this.live = begin(doing, everyone, arrives)
    this.redraw(false)
  }

  /** Whether Claude waits for you, and frames since he has been standing there for it. */
  isAsking = false
  asked = 0

  hear(doing: Doing, everyone: Everyone, isAsking = false): void {
    this.live.wants = everyone
    if (isAsking !== this.isAsking) this.asked = 0
    this.isAsking = isAsking
    hear(this.live, doing)
  }

  /** Waves at you now and then, the way he does when he is clicked, and does nothing else meanwhile. */
  ask(): void {
    const { live } = this
    if (live.scene !== 'idle' || live.swap !== undefined || live.arriving !== undefined) return
    live.untilIdle = Math.max(live.untilIdle, 100)
    if (this.asked++ % WAVES !== LOOKS_UP) return
    const [x, y] = [this.room * HELPER_WIDTH + 30, 34]
    this.press(x, y, 'left', false, () => undefined)
  }

  redraw(isStill: boolean): boolean {
    this.parts = draw(this.live, this.room, isStill)
    const key = JSON.stringify(this.parts)
    if (key === this.drawn) return false
    this.drawn = key

    return true
  }

  /** One thirtieth of a second. Answers whether there is anything new to paint. */
  step(isWatched: boolean, isStill: boolean): boolean {
    const { live, room } = this
    this.frames = (this.frames + 1) % FRAMES_PER_TICK
    if (this.isAsking && !isStill) this.ask()
    if (this.frames === 0) tick(live, isWatched && !isStill)
    deliver(live, room, isStill)
    move(live, room, isStill)
    step(live, isStill)
    if (this.frames !== 0 && !isMoving(live) && !isGreeting(live)) return false

    return this.redraw(isStill)
  }

  /** A click at this place in his drawing, in his own pixels. */
  press(x: number, y: number, button: 'left' | 'right', isStill: boolean, open: () => void): void {
    const event = { type: 'down', button, x: 0, y: 0, fine: { x: x / PER_COLUMN, y: y / PER_ROW } }
    press(this.live, this.room, event as never, () => draw(this.live, this.room, isStill), open)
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
