/**
 * What Clawd makes of what the watcher sees in Chat: which scene, which minis, which outfit. It takes the place of
 * busy-clawd's register.tsx, which followed a Claude Code session, and keeps its habits where Chat has the same moment.
 */
import type { Act, Cut, Doing, Everyone, OwnWork } from '../busy-clawd/types'
import { CREWS } from './crews'
import { COMPUTERS, isScreenAct, MOST_HELPERS } from '../busy-clawd/hooks/scenes'
import { isSameEveryone, NOBODY } from '../busy-clawd/hooks/wardrobe'

type Kind = 'compact' | 'tasks' | 'research' | 'read' | 'web' | 'code' | 'command' | 'reply' | 'think' | 'wait'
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
  /** What it is about, by the name of a team, or `none` where a costume would be wrong. */
  topic: string | null
}
export type Wishes = { outfit: Everyone; topics: boolean; topicsOver?: boolean; minis: boolean; company: boolean }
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
/** Late in the evening, and after this long without an answer, he waits in his pyjamas. */
const READY_FOR_BED = 120_000
const PYJAMAS: Everyone = { ...NOBODY, him: { clothes: 'pyjamas' } }
const isWork = (kind: Kind): boolean => kind !== 'think' && kind !== 'reply' && kind !== 'wait' && kind !== 'compact'

export class Brain {
  private act: Act = 'idle'
  private task: OwnWork | null = null
  private computer = Math.floor(Math.random() * COMPUTERS)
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
  private lastAll = 0
  private topic: string | null = null
  private topicUntil = 0
  private news: News = { turn: false, n: 0, act: null, wrote: false, steps: [], all: 0, trouble: null, topic: null }

  hear(news: News): void {
    this.news = news
  }

  /** Works out what he does now. Called a few times a second, since some of it only takes time to pass. */
  now(at: number, isOnline: boolean, wishes: Wishes, isLate = false): { doing: Doing; everyone: Everyone; isAsking: boolean } {
    const { news } = this
    if (news.turn && (!this.isInTurn || news.n !== this.turn)) this.start(at)
    else if (!news.turn && this.isInTurn) this.end(at, isOnline)
    if (isOnline) delete this.offlineSince
    else this.offlineSince ??= at

    if (this.isInTurn) {
      const isStuck = news.trouble === 'offline' || (this.offlineSince !== undefined && at - this.offlineSince > HICCUP)
      this.act = isStuck ? 'stuck' : this.actFor(news)
      if (isScreenAct(this.act)) {
        this.isAtDesk = true
        if (this.act !== 'team' && this.act !== 'stuck') this.task = this.act
      }
      if (news.topic !== null) this.topic = news.topic
      this.topicUntil = at + DRESSED_FOR
    } else if (news.trouble === 'limit') this.act = 'spent'
    else if (this.act === 'spent') this.act = 'idle'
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

  private start(at: number): void {
    const isSameJob = this.isAtDesk && this.wasCutShort && at - this.endedAt < CUTS_IN
    if (!isSameJob) {
      this.isAtDesk = false
      this.computer = (this.computer + 1 + Math.floor(Math.random() * (COMPUTERS - 1))) % COMPUTERS
    }
    this.isInTurn = true
    this.turn = this.news.n
    this.next = this.shown = this.past = 0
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
