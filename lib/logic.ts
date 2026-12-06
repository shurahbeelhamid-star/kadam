// Habit rules: when a habit is due, when it counts as done, streaks and rates.
import { addDays, dayOfWeek, rangeKeys, today, weekStartOf } from './dates';
import type { Category, Habit, Logs } from './types';

export function valueOf(logs: Logs, day: string, id: string): number {
  return logs[day]?.[id] ?? 0;
}

export function isDoneValue(h: Habit, v: number): boolean {
  if (h.kind === 'count') return v >= Math.max(1, h.target);
  return v === 1;
}

export function isDone(h: Habit, logs: Logs, day: string): boolean {
  return isDoneValue(h, valueOf(logs, day, h.id));
}

/** The habit existed on that day. */
export function existsOn(h: Habit, day: string): boolean {
  return day >= h.createdAt;
}

/** For "every day" and "chosen days" habits: is it planned for this day? perWeek habits can be done any day. */
export function plannedOn(h: Habit, day: string): boolean {
  if (!existsOn(h, day)) return false;
  if (h.schedule.type === 'days') return h.schedule.days.includes(dayOfWeek(day));
  return true;
}

export function weekCount(h: Habit, logs: Logs, day: string, weekStart: number): number {
  const start = weekStartOf(day, weekStart);
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const k = addDays(start, i);
    if (k > day) break;
    if (existsOn(h, k) && isDone(h, logs, k)) n++;
  }
  return n;
}

/** Shown in the Today list for this day. */
export function dueOn(h: Habit, logs: Logs, day: string, weekStart: number): boolean {
  if (h.archived || !plannedOn(h, day)) return false;
  if (h.schedule.type === 'perWeek') {
    // Keep it on the list until the weekly goal is met, and on days it was done.
    return isDone(h, logs, day) || weekCount(h, logs, day, weekStart) < h.schedule.times;
  }
  return true;
}

/** Current streak: days (or weeks for perWeek habits) in a row. Today not done yet does not break it. */
export function currentStreak(h: Habit, logs: Logs, weekStart: number, now = today()): number {
  if (h.schedule.type === 'perWeek') {
    const times = h.schedule.times;
    let streak = 0;
    let wk = weekStartOf(now, weekStart);
    const thisWeekMet = weekCount(h, logs, now, weekStart) >= times;
    if (thisWeekMet) streak++;
    wk = addDays(wk, -7);
    while (addDays(wk, 6) >= h.createdAt) {
      if (weekCount(h, logs, addDays(wk, 6), weekStart) >= times) streak++;
      else break;
      wk = addDays(wk, -7);
    }
    return streak;
  }
  let streak = 0;
  let k = now;
  if (plannedOn(h, k) && !isDone(h, logs, k)) k = addDays(k, -1);
  while (k >= h.createdAt) {
    if (plannedOn(h, k)) {
      if (isDone(h, logs, k)) streak++;
      else break;
    }
    k = addDays(k, -1);
  }
  return streak;
}

export function bestStreak(h: Habit, logs: Logs, weekStart: number, now = today()): number {
  if (h.schedule.type === 'perWeek') {
    const times = h.schedule.times;
    let best = 0;
    let run = 0;
    for (let wk = weekStartOf(h.createdAt, weekStart); wk <= now; wk = addDays(wk, 7)) {
      const end = addDays(wk, 6) > now ? now : addDays(wk, 6);
      if (weekCount(h, logs, end, weekStart) >= times) {
        run++;
        best = Math.max(best, run);
      } else if (end < now) run = 0;
    }
    return best;
  }
  let best = 0;
  let run = 0;
  for (const k of rangeKeys(h.createdAt, now)) {
    if (!plannedOn(h, k)) continue;
    if (isDone(h, logs, k)) {
      run++;
      best = Math.max(best, run);
    } else if (k < now) run = 0;
  }
  return best;
}

/** Done and planned counts between two days (inclusive). */
export function tally(h: Habit, logs: Logs, from: string, to: string, weekStart: number): { done: number; planned: number } {
  const start = from < h.createdAt ? h.createdAt : from;
  if (start > to) return { done: 0, planned: 0 };
  if (h.schedule.type === 'perWeek') {
    const times = h.schedule.times;
    let done = 0;
    let planned = 0;
    for (let wk = weekStartOf(start, weekStart); wk <= to; wk = addDays(wk, 7)) {
      const days = rangeKeys(wk < start ? start : wk, addDays(wk, 6) > to ? to : addDays(wk, 6));
      const goal = Math.min(times, days.length);
      const n = days.filter((k) => isDone(h, logs, k)).length;
      done += Math.min(n, goal);
      planned += goal;
    }
    return { done, planned };
  }
  let done = 0;
  let planned = 0;
  for (const k of rangeKeys(start, to)) {
    if (!plannedOn(h, k)) continue;
    planned++;
    if (isDone(h, logs, k)) done++;
  }
  return { done, planned };
}

export function rate(t: { done: number; planned: number }): number {
  return t.planned ? Math.round((t.done / t.planned) * 100) : 0;
}

export type CategoryReport = { category: Category; done: number; planned: number };

export function categoryReport(habits: Habit[], logs: Logs, from: string, to: string, weekStart: number): CategoryReport[] {
  const map = new Map<Category, CategoryReport>();
  for (const h of habits) {
    const t = tally(h, logs, from, to, weekStart);
    if (!t.planned) continue;
    const r = map.get(h.category) || { category: h.category, done: 0, planned: 0 };
    r.done += t.done;
    r.planned += t.planned;
    map.set(h.category, r);
  }
  return [...map.values()];
}

/** Share of due habits done on a day (0..1), or null when nothing was due. */
export function dayScore(habits: Habit[], logs: Logs, day: string, weekStart: number): number | null {
  const due = habits.filter((h) => !h.archived && plannedOn(h, day) && (h.schedule.type !== 'perWeek' || isDone(h, logs, day)));
  if (!due.length) return null;
  return due.filter((h) => isDone(h, logs, day)).length / due.length;
}

export const MILESTONES = [3, 7, 14, 21, 30, 66, 100, 200, 365];

export function nextMilestone(streak: number): number {
  return MILESTONES.find((m) => m > streak) ?? streak + 100;
}
