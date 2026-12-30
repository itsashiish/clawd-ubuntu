/**
 * Costumes by the clock. When something is on, what counts when several are, and how one says it are all busy-clawd's
 * (`schedule.ts`). Here is only what goes around it: what he wears just now, and the clock as it is read on this computer.
 */
import type { Everyone, Timetable } from '../busy-clawd/types'
import { clockOf, DAYS, daysIn, fromText, HOURS, laterTo, MONTHS, MOST_ENTRIES, NO_PLANS, skipOf, timetableFrom, untilText, wearsAt, WEEK, WEEKDAYS, whenText } from '../busy-clawd/hooks/schedule'

export { nextAt, NO_PLANS, stepped, wearsAt } from '../busy-clawd/hooks/schedule'

let last: { plan: Timetable; minute: number; is: Everyone | undefined } | undefined
/** What they wear by the clock, if anything is on, or else what was picked. It is only worked out anew once a minute, as nothing begins in between. */
export const outfitNow = (plan: Timetable, picked: Everyone, now: number): Everyone => {
  if (plan.entries.length === 0) return picked
  const minute = Math.floor(now / 60_000)
  if (last?.plan !== plan || last.minute !== minute) last = { plan, minute, is: wearsAt(plan, now).everyone }

  return last.is ?? picked
}

/** Whether this computer's clock counts to twelve, which whoever has the settings says. */
export const isTwelve = { is: false }
/** The same words with their times as that clock has them. */
export const said = (text: string): string =>
  !isTwelve.is ? text : text.replace(/\b(\d\d):(\d\d)\b/g, (_, hours: string, minutes: string) => `${Number(hours) % 12 || 12}:${minutes} ${Number(hours) < 12 ? 'AM' : 'PM'}`)

export const PLANS = { clockOf, DAYS, daysIn, HOURS, laterTo, MONTHS, MOST_ENTRIES, NO_PLANS, skipOf, timetableFrom, WEEK, WEEKDAYS }
export const TIMES = { when: (...of: Parameters<typeof whenText>): string => said(whenText(...of)), until: (...of: Parameters<typeof untilText>): string => said(untilText(...of)), from: (...of: Parameters<typeof fromText>): string => said(fromText(...of)) }
