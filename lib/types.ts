// Everything Kadam stores lives on the phone only. Nothing is sent anywhere.

export type Lang = 'en' | 'ur' | 'hi' | 'ar' | 'es' | 'id' | 'pt' | 'fr' | 'tr' | 'bn';
export const LANGS: Lang[] = ['en', 'ur', 'hi', 'ar', 'es', 'id', 'pt', 'fr', 'tr', 'bn'];
export const RTL_LANGS: Lang[] = ['ur', 'ar'];

export type Category = 'general' | 'testo' | 'mind' | 'food';
export const CATEGORIES: Category[] = ['general', 'testo', 'mind', 'food'];

/** do: a thing to do. avoid: a thing to stay away from. count: reach a number (e.g. 8 glasses). */
export type HabitKind = 'do' | 'avoid' | 'count';

export type Schedule =
  | { type: 'daily' }
  | { type: 'days'; days: number[] } // 0 = Sunday ... 6 = Saturday
  | { type: 'perWeek'; times: number }; // any days, N times a week

export type Habit = {
  id: string;
  /** Name typed by the user. Empty when the habit comes from the library (then templateId gives the name in every language). */
  name: string;
  templateId?: string;
  icon: string;
  color: string;
  category: Category;
  kind: HabitKind;
  /** count habits: the goal per day. */
  target: number;
  /** count habits: unit key such as 'glasses' or a short custom word. */
  unit?: string;
  /** do habits: optional timer length in minutes. */
  timerMin?: number;
  schedule: Schedule;
  /** reminder times as "HH:MM", any number. */
  reminders: string[];
  note?: string;
  createdAt: string; // YYYY-MM-DD
  order: number;
  archived?: boolean;
  challengeId?: string;
};

/** logs[YYYY-MM-DD][habitId] = value. do/avoid: 1 = done (avoided), -1 = slipped (avoid only). count: the number reached. */
export type Logs = Record<string, Record<string, number>>;

export type Todo = {
  id: string;
  text: string;
  date?: string; // YYYY-MM-DD it is planned for (optional)
  done: boolean;
  createdAt: string;
};

export type ChallengeRun = {
  id: string; // challenge id
  startedAt: string; // YYYY-MM-DD
  habitIds: string[];
  finishedAt?: string;
};

export type Settings = {
  lang: Lang;
  theme: 'system' | 'light' | 'dark';
  weekStart: 0 | 1 | 6; // Sunday, Monday or Saturday
  checkIn: boolean;
  checkInTime: string; // HH:MM
  haptics: boolean;
  onboarded: boolean;
  /** Two-letter country code (ISO 3166). Food ideas and examples follow it. */
  country: string;
};

export type Data = {
  habits: Habit[];
  logs: Logs;
  todos: Todo[];
  challenges: ChallengeRun[];
  settings: Settings;
  /** Days when the user finished the evening check-in. */
  checkIns: string[];
};
