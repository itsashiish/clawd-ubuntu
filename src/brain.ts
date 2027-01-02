/**
 * What Clawd makes of what the watcher sees in Chat: which scene, which minis, which outfit. It takes the place of
 * busy-clawd's register.tsx, which followed a Claude Code session, and keeps its habits where Chat has the same moment.
 */
import type { Act, Cut, Dials, Doing, Everyone, OwnWork, Spent } from '../busy-clawd/types'
import { sillyChance } from '../busy-clawd/hooks/dials'
import { MOUSE } from '../busy-clawd/hooks/mouse'
import { pick, pickPlace } from '../busy-clawd/hooks/repertoire'
import type { Chosen } from '../busy-clawd/hooks/repertoire'
import { COMPUTER, isScreenAct, MOST_HELPERS } from '../busy-clawd/hooks/scenes'
import { SPENT } from '../busy-clawd/hooks/spent'
import { CREWS } from './crews'
import { maybeThought, nextThought } from './thoughts'
import { isSameEveryone, NOBODY } from '../busy-clawd/hooks/wardrobe'

type Kind = 'compact' | 'tasks' | 'research' | 'read' | 'web' | 'code' | 'command' | 'mouse' | 'reply' | 'think' | 'wait'
/** One line from the watcher: only kinds, numbers and yes or no. */
export type News = {
  turn: boolean
  n: number
  act: Kind | null
  wrote: boolean
  steps: { kind: Kind; on: boolean }[]
  all: number
  /** How many of the steps Claude is at went wrong. */
  fails?: number
  /** How many steps came before the line Claude is at. */
  past?: number
  /** The answer is followed by its status line alone, as in Duet. */
  status?: boolean
  trouble: 'limit' | 'offline' | 'error' | 'stopped' | null
  /** When there are messages again, if the app says so: minutes since midnight, and the day of the week from Sunday as 0. */
  until?: readonly [minutes: number, day: number | null] | null
  /** How many of your messages are waiting while Claude works. */
  queued?: number
  /** What it is about, by the name of a team, or `none` where a costume would be wrong. */
  topic: string | null
}
/** `did` is what he has just begun to do in thought, by its number. */
export type Wishes = { did?: number | undefined; outfit: Everyone; topics: boolean; topicsOver?: boolean; minis: boolean; company: boolean; moves?: Chosen; dials?: Dials; isTwelve?: boolean; isRoom?: boolean }
type Mini = { id: number; step: number; since: number; until?: number }

/** Milliseconds. A mini stays at least this long, so that a quick step is still seen, and they leave one after the other. */
const LEAST = 3800
/** How many come along while Claude works on several tasks. */
const TASK_HELPERS = 3
const APART = 450
/** Being offline for a moment is no trouble yet. */
const HICCUP = 1500
/** A new answer this soon after an interruption is the same job, so he stays at his desk. */
const CUTS_IN = 2500
/** How long an outfit for a topic is kept on after the answer. */
const DRESSED_FOR = 90_000
/** With a time that has only just gone by, it is that one and not the same tomorrow. */
const JUST_GONE = 10 * 60_000
const A_DAY = 86_400_000
/** The next moment at which a clock on the wall says that. */
export const momentOf = ([minutes, day]: readonly [number, number | null], now: number): number => {
  const at = new Date(now)
  at.setHours(0, minutes, 0, 0)
  if (day !== null) at.setDate(at.getDate() + ((day - at.getDay() + 7) % 7))
  if (at.getTime() < now - JUST_GONE) at.setDate(at.getDate() + (day === null ? 1 : 7))

  return at.getTime()
}
/** Late in the evening, and after this long without an answer, he waits in his pyjamas. */
const READY_FOR_BED = 120_000
const PYJAMAS: Everyone = { ...NOBODY, him: { clothes: 'pyjamas' } }
const isWork = (kind: Kind): boolean => kind !== 'think' && kind !== 'reply' && kind !== 'wait' && kind !== 'compact'

export class Brain {
  private act: Act = 'idle'
  private task: OwnWork | null = null
  private computer = -1
  private born = 0
  private isAtDesk = false
  private turn = 0
  private isInTurn = false
  private endedAt = Number.NEGATIVE_INFINITY
  /** Whether the conversation was tidied up in this answer, for how he looks once it is done. */
  private hasTidied = false
  /** When he was first asked what to do. */
  private since?: number
  private wasCutShort = false
  private offlineSince?: number
  private minis: Mini[] = []
  /** The first step that has no mini yet. */
  private next = 0
  /** How many steps that went wrong have been shown, and what they are counted from. */
  private shown = 0
  private past = 0
  private cut: { id: number; how: Cut }[] = []
  /** Which way he uses the mouse, what silly thing he does in this think, and what he does while there are no messages left. */
  private mouse: number | undefined
  private silly: number | undefined
  /** What the chat was about as he last picked one. */
  private thinksOf: string | null = null
  private spent: Spent | undefined
  private lastSpent?: string
  private isRested = false
  /** How often you wrote while he was at work, and how often a step went wrong, and how many were waiting when he last looked. */
  private written = 0
  private mishaps = 0
  private queued = 0
  private failed = 0
  private failedPast = 0
  private lastAll = 0
  private topic: string | null = null
  private topicUntil = 0
  private news: News = { turn: false, n: 0, act: null, wrote: false, steps: [], all: 0, trouble: null, topic: null }

  hear(news: News): void {
    this.news = news
  }

  /** Works out what he does now. Called a few times a second, since some of it only takes time to pass. */
  now(at: number, isOnline: boolean, wishes: Wishes, isLate = false, clock = Date.now()): { doing: Doing; everyone: Everyone; isAsking: boolean } {
    const { news } = this
    const { moves = {}, dials = {} } = wishes
    if (this.computer === -1) this.sitDown(moves)
    const before = this.act
    if (news.turn && (!this.isInTurn || news.n !== this.turn)) this.start(at, moves)
    else if (!news.turn && this.isInTurn) this.end(at, isOnline)
    if (isOnline) delete this.offlineSince
    else this.offlineSince ??= at

    if (this.isInTurn) {
      const isStuck = news.trouble === 'offline' || (this.offlineSince !== undefined && at - this.offlineSince > HICCUP)
      this.act = isStuck ? 'stuck' : this.actFor(news)
      if (isScreenAct(this.act)) {
        this.isAtDesk = true
        if (this.act !== 'team' && this.act !== 'stuck') this.task = this.act
        if (this.act === 'mouse' && before !== 'mouse') this.mouse = pickPlace(MOUSE, moves, MOUSE.turns[this.mouse ?? -1]?.id)
      }
      if (news.topic !== null) this.topic = news.topic
      // For each think anew, and only if he gets round to it.
      if (this.act === 'think' || this.act === 'ponder') {
        // In a serious chat nobody juggles, as nobody dresses up.
        const subject = wishes.topics ? this.topic : null
        if (subject === 'none') delete this.silly
        else if (before !== this.act) this.silly = maybeThought(dials, this.act, moves, subject)
        // Once he has begun with it, he has something else for the next time in this think, and when it turns out what the chat is about as well.
        else if (this.silly !== undefined && (this.silly === wishes.did || subject !== this.thinksOf)) this.silly = nextThought(this.act, moves, subject, Math.random() < sillyChance(dials))
        this.thinksOf = subject
      } else delete this.silly
      this.topicUntil = at + DRESSED_FOR
    } else if (news.trouble === 'limit' && !this.isOver(clock)) this.act = 'spent'
    else if (this.act === 'spent') this.act = 'idle'
    if (news.trouble !== 'limit') this.isRested = false
    this.rest(clock, this.isAtDesk && (isScreenAct(before) || before === 'think' || before === 'pause' || before === 'lost'), wishes)
    this.notice()
    this.count(at, wishes)

    // What was picked for him stays on, unless he may change out of it for a while.
    const isPicked = wishes.topicsOver !== true && !isSameEveryone(wishes.outfit, NOBODY)
    const isSleepy = isLate && wishes.topics && !this.isInTurn && this.act === 'idle' && at - Math.max(this.endedAt, this.since ??= at) > READY_FOR_BED
    const isBare = isSameEveryone(wishes.outfit, NOBODY)
    const crew = !isPicked && wishes.topics && this.topic !== null && at < this.topicUntil ? CREWS[this.topic] : undefined

    return {
      doing: {
        act: this.act,
        task: this.task,
        computer: this.computer,
        helpers: this.minis.filter(({ until }) => until === undefined || at < until).map(({ id }) => id),
        born: this.born,
        ...(this.cut.length > 0 && { cut: this.cut }),
        ...(this.hasTidied && { isCompacted: this.news.trouble === null }),
        ...(this.mouse !== undefined && { mouse: this.mouse }),
        ...(this.silly !== undefined && { silly: this.silly }),
        ...(this.spent !== undefined && { spent: this.spent }),
        written: this.written,
        mishaps: this.mishaps,
      },
      everyone: crew === undefined ? (isSleepy && isBare ? PYJAMAS : wishes.outfit) : { him: crew.him, minis: crew.minis },
      // Claude can't go on until you have answered, so he comes out to you.
      isAsking: this.isInTurn && this.act === 'idle' && news.act === 'wait',
    }
  }

  /** Another conversation has come up in the window. */
  startOver(): void {
    if (!this.isInTurn && this.act !== 'spent') this.act = 'idle'
    this.topicUntil = 0
  }

  private actFor({ act, steps, all }: News): Act {
    if (act === 'wait') return 'idle'
    if (act === 'compact') this.hasTidied = true
    // While a whole team is out, he watches how each of them is doing, unless he has begun to write.
    if (act === 'research' || act === 'tasks') return 'team'
    if (act === null || act === 'think') return steps.some(({ kind, on }) => kind === 'research' && on) ? 'team' : this.isAtDesk || all > 0 && steps.some(({ kind }) => isWork(kind)) ? 'think' : 'ponder'

    return act
  }

  /** One of the computers, and another one than the last. */
  private sitDown(moves: Chosen): void {
    this.computer = pickPlace(COMPUTER, moves, COMPUTER.turns[this.computer]?.id) ?? 0
  }

  /** Whether the time has come at which there are messages again. What the app said about it may still be there to read. */
  private isOver(clock: number): boolean {
    if (this.spent?.until !== undefined && clock >= this.spent.until) this.isRested = true

    return this.isRested
  }

  /** Out of messages he does one thing until there are some again, and has a clock if it is known when. */
  private rest(clock: number, isAtDesk: boolean, { moves = {}, isTwelve = false, isRoom = true }: Wishes): void {
    if (this.act !== 'spent') return void delete this.spent
    if (this.spent === undefined) {
      const how = pick(SPENT, moves, this.lastSpent, ({ id }) => id !== 'bar' || isRoom)?.id ?? 'nightcap'
      this.lastSpent = how
      this.spent = { how, isAtDesk, from: clock, ...(isTwelve && { isTwelve: true }) }
    }
    const { until } = this.news
    const { until: known, ...others } = this.spent
    const next = until ? momentOf(until, clock) : undefined
    // The app may leave the time out for a moment as it draws that anew.
    if (next !== undefined && next !== known) this.spent = { ...others, until: next }
  }

  /** Counts what you wrote while he was at work, and what went wrong. */
  private notice(): void {
    const { queued = 0, fails = 0, past = 0 } = this.news
    if (queued > this.queued && this.isInTurn) this.written += 1
    this.queued = queued
    if (past !== this.failedPast) [this.failedPast, this.failed] = [past, 0]
    if (fails > this.failed && this.isInTurn) this.mishaps += 1
    this.failed = Math.max(this.failed, fails)
  }

  private start(at: number, moves: Chosen): void {
    const isSameJob = this.isAtDesk && this.wasCutShort && at - this.endedAt < CUTS_IN
    if (!isSameJob) {
      this.isAtDesk = false
      this.sitDown(moves)
      delete this.mouse
    }
    this.isInTurn = true
    this.turn = this.news.n
    this.next = this.shown = this.past = this.failed = this.failedPast = 0
    this.topic = null
    this.hasTidied = false
    this.minis.forEach(mini => (mini.until ??= at))
  }

  private end(at: number, isOnline: boolean): void {
    const { trouble, status } = this.news
    // Duet's status line goes away whether or not something was written.
    const wrote = this.news.wrote || (status === true && this.lastAll > 0)
    const hasFailed = trouble === 'error' || trouble === 'offline' || (!isOnline && this.act === 'stuck')
    this.wasCutShort = hasFailed || trouble === 'stopped' || !wrote
    this.act = trouble === 'limit' ? 'spent' : hasFailed ? (this.isAtDesk ? 'lost' : 'idle') : this.wasCutShort ? (this.isAtDesk ? 'pause' : 'idle') : 'done'
    this.isInTurn = false
    this.endedAt = at
    const how: Cut | undefined = hasFailed ? 'failed' : this.wasCutShort ? 'stopped' : undefined
    this.minis.filter(({ until }) => until === undefined || until > at).forEach((mini, i) => {
      mini.until = at + (how === undefined ? i * 120 : 0)
      if (how !== undefined) this.cut.push({ id: mini.id, how })
    })
    this.cut = this.cut.slice(-24)
  }

  private join(step: number, at: number): void {
    this.minis.push({ id: this.born++, step, since: at })
  }

  /** Who is there to help: one for each step once there is more than one, and a full team while Claude does research. */
  private count(at: number, { minis: isWanted, company }: Wishes): void {
    this.minis = this.minis.filter(({ until }) => until === undefined || at < until + 4000)
    const here = (): Mini[] => this.minis.filter(({ until }) => until === undefined)
    if (!isWanted) return here().forEach(mini => (mini.until = at))
    if (!this.isInTurn) {
      const isIdle = this.act === 'idle' || this.act === 'done'
      if (company && isIdle && at - this.endedAt > 5000) while (here().length < MOST_HELPERS) this.join(-1, at)
      else if (!company || !isIdle) here().filter(({ step }) => step === -1).forEach(mini => (mini.until = at))

      return
    }
    const { steps, all, act, fails = 0, past = 0 } = this.news
    this.lastAll = all
    const first = all - steps.length
    const work = steps.map((step, i) => ({ ...step, at: first + i })).filter(({ kind }) => isWork(kind))
    const isTasks = act === 'tasks'
    const isResearch = isTasks || work.some(({ kind, on }) => kind === 'research' && on) || act === 'research'
    const isWriting = act === 'reply' || act === 'code'
    // Those who only kept him company get to work.
    here().filter(({ step }) => step === -1).forEach((mini, i) => { mini.step = isResearch ? -2 : (work[i]?.at ?? -3) })

    if (isResearch) {
      while (here().length < (isTasks ? TASK_HELPERS : MOST_HELPERS)) this.join(-2, at)
      // Each new step Chat shows means that someone's part is done, and the next one takes over.
      const fresh = work.filter(step => step.at >= this.next && step.kind !== 'research').length
      this.next = Math.max(this.next, all)
      here().filter(({ since }) => at - since > LEAST).slice(0, Math.min(fresh, 2)).forEach((mini, i) => (mini.until = at + i * APART))
    } else if (work.length > 1) {
      const waiting = work.filter(step => step.at >= this.next)
      for (const step of waiting) {
        if (isWriting) break
        if (here().length >= MOST_HELPERS) {
          // There is no room, so the one who has been there longest makes some.
          const oldest = here().find(({ since }) => at - since >= LEAST)
          if (oldest !== undefined) oldest.until = at
          break
        }
        this.join(step.at, at)
        this.next = step.at + 1
      }
    }
    // A step that went wrong takes one of them with it.
    if (past !== this.past) [this.past, this.shown] = [past, 0]
    if (fails > this.shown) {
      here().slice(0, fails - this.shown).forEach((mini, i) => {
        mini.until = at + i * APART
        this.cut.push({ id: mini.id, how: 'failed' })
      })
      this.cut = this.cut.slice(-24)
      this.shown = fails
    }
    if (isWriting && !isResearch) this.next = Math.max(this.next, all)
    let leaving = 0
    for (const mini of here()) {
      if (isResearch && mini.step === -2) continue
      const step = work.find(one => one.at === mini.step)
      const isOver = isWriting || step === undefined || !step.on
      if (isOver && at - mini.since >= LEAST) mini.until = at + APART * leaving++
    }
  }
}
