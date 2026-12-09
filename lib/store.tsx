import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, useColorScheme } from 'react-native';
import { regionOf, type Region } from '../data/countries';
import { challengeById, pick, templateById, type Template } from '../data/library';
import { cleanData, cleanMeta, emptyMeta, pickFolder, WEEK_MS, writeAutoFile, type BackupMeta } from './backup';
import { addDays, daysBetween, parseKey, today } from './dates';
import { detectCountry, detectLang, detectWeekStart, isRTL, STRINGS, type Strings } from './i18n';
import { cancelAllReminders, syncReminders } from './notify';
import { CATEGORY_COLOR, dark as darkPalette, light as lightPalette, type Palette } from './theme';
import type { Category, ChallengeRun, Data, Habit, Lang, Settings, Todo } from './types';

const KEY = 'kadam.data.v1';
const KEY_BAK = 'kadam.data.v1.bak';
const KEY_META = 'kadam.backup.v1';
const KNOWN_UNITS = ['times', 'glasses', 'pages', 'minutes', 'km'];

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function defaultSettings(): Settings {
  return {
    lang: detectLang(),
    theme: 'system',
    weekStart: detectWeekStart(),
    checkIn: true,
    checkInTime: '21:00',
    haptics: true,
    onboarded: false,
    country: detectCountry(),
  };
}

function emptyData(settings?: Settings): Data {
  return { habits: [], logs: {}, todos: [], challenges: [], settings: settings || defaultSettings(), checkIns: [] };
}

export function habitFromTemplate(tp: Template, order: number, day: string, challengeId?: string): Habit {
  return {
    id: newId(),
    name: '',
    templateId: tp.id,
    icon: tp.icon,
    color: CATEGORY_COLOR[tp.category],
    category: tp.category,
    kind: tp.kind,
    target: tp.target || 1,
    unit: tp.unit,
    timerMin: tp.timerMin,
    schedule: tp.schedule || { type: 'daily' },
    reminders: [],
    createdAt: day,
    order,
    challengeId,
  };
}

export type ChallengeState = 'none' | 'active' | 'done' | 'left';

export function challengeState(run: ChallengeRun | undefined, days: number, day: string): ChallengeState {
  if (!run) return 'none';
  const n = daysBetween(run.startedAt, run.finishedAt || day);
  if (n >= days) return 'done';
  if (run.finishedAt) return 'left';
  return 'active';
}

type Ctx = {
  ready: boolean;
  data: Data;
  day: string;
  t: Strings;
  lang: Lang;
  rtl: boolean;
  /** Food ideas and examples follow this region (from the chosen country). */
  region: Region;
  backup: BackupMeta;
  /** No backup file saved outside the phone for a week or more. */
  backupOverdue: boolean;
  markFileSaved: () => void;
  chooseFolder: () => Promise<'ok' | 'cancel' | 'fail'>;
  forgetFolder: () => void;
  runAutoBackup: (force?: boolean) => boolean;
  setBackupRemind: (on: boolean) => void;
  colors: Palette;
  isDark: boolean;
  nameOf: (h: Habit) => string;
  unitOf: (h: Habit) => string;
  habits: Habit[]; // active habits in the user's order
  tap: (kind?: 'light' | 'success' | 'warn') => void;
  setValue: (habitId: string, day: string, value: number) => void;
  toggle: (h: Habit, day: string) => void;
  slip: (h: Habit, day: string) => void;
  addCount: (h: Habit, day: string, delta: number) => void;
  saveHabit: (h: Habit) => void;
  deleteHabit: (id: string) => void;
  setArchived: (id: string, archived: boolean) => void;
  move: (id: string, dir: -1 | 1) => void;
  addTemplates: (ids: string[]) => void;
  addTodo: (text: string, date?: string) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  startChallenge: (id: string) => void;
  leaveChallenge: (id: string) => void;
  saveCheckIn: (day: string, values: Record<string, number>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  finishOnboarding: (opts: { templateIds: string[]; checkIn: boolean; checkInTime: string }) => void;
  replaceAll: (d: Data) => void;
  resetAll: () => Promise<void>;
};

const AppContext = createContext<Ctx | null>(null);

export function useApp(): Ctx {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp outside provider');
  return c;
}

function withLog(d: Data, habitId: string, day: string, value: number): Data {
  const row = { ...(d.logs[day] || {}) };
  if (value === 0) delete row[habitId];
  else row[habitId] = value;
  const logs = { ...d.logs };
  if (Object.keys(row).length) logs[day] = row;
  else delete logs[day];
  return { ...d, logs };
}

function sortedActive(habits: Habit[]) {
  return habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order);
}

function nextOrder(habits: Habit[]) {
  return habits.reduce((m, h) => Math.max(m, h.order), -1) + 1;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(() => emptyData());
  const [meta, setMeta] = useState<BackupMeta>(emptyMeta);
  const metaRef = useRef(meta);
  metaRef.current = meta;
  const [ready, setReady] = useState(false);
  const [day, setDay] = useState(today());
  const scheme = useColorScheme();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(data);
  latest.current = data;

  // ---------- load ----------
  useEffect(() => {
    let alive = true;
    (async () => {
      const fallback = defaultSettings();
      let loaded: Data | null = null;
      for (const key of [KEY, KEY_BAK]) {
        try {
          const raw = await AsyncStorage.getItem(key);
          if (!raw) continue;
          loaded = cleanData(JSON.parse(raw), fallback);
          if (loaded) break;
        } catch {
          // try the next copy
        }
      }
      let m = emptyMeta();
      try {
        const raw = await AsyncStorage.getItem(KEY_META);
        if (raw) m = cleanMeta(JSON.parse(raw));
      } catch {
        // start with empty bookkeeping
      }
      if (!alive) return;
      if (loaded) {
        setData(loaded);
        latest.current = loaded;
        AsyncStorage.setItem(KEY_BAK, JSON.stringify(loaded)).catch(() => {});
      }
      setMeta(m);
      metaRef.current = m;
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // ---------- save ----------
  const flush = useCallback(() => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    AsyncStorage.setItem(KEY, JSON.stringify(latest.current)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flush, 250);
  }, [data, ready, flush]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY_META, JSON.stringify(meta)).catch(() => {});
  }, [meta, ready]);

  // ---------- weekly automatic backup file ----------
  const runAutoBackup = useCallback((force = false): boolean => {
    const m = metaRef.current;
    const d = latest.current;
    if (!m.folderUri || !d.settings.onboarded || !d.habits.length) return false;
    if (!force && m.lastAutoAt && Date.now() - Date.parse(m.lastAutoAt) < WEEK_MS) return false;
    // Do not retry a broken folder on its own every time; the Backup tab asks the user to pick it again.
    if (!force && m.autoError) return false;
    const files = writeAutoFile(m.folderUri, d, m.autoFiles);
    const next: BackupMeta = files ? { ...m, autoFiles: files, lastAutoAt: new Date().toISOString(), autoError: undefined } : { ...m, autoError: true };
    metaRef.current = next;
    setMeta(next);
    return !!files;
  }, []);

  // ---------- day change and app return ----------
  const [activeTick, setActiveTick] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        setDay(today());
        // Notification permission may have been changed in phone settings meanwhile.
        setActiveTick((n) => n + 1);
      } else {
        flush();
        // Leaving the app is a good moment for the weekly file: it then holds today's changes too.
        if (s === 'background') runAutoBackup();
      }
    });
    return () => sub.remove();
  }, [flush, runAutoBackup]);

  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => runAutoBackup(), 3000);
    return () => clearTimeout(id);
  }, [ready, runAutoBackup]);

  useEffect(() => {
    const next = parseKey(addDays(day, 1));
    next.setHours(0, 0, 5, 0);
    const ms = Math.max(1000, next.getTime() - Date.now());
    const id = setTimeout(() => setDay(today()), ms);
    return () => clearTimeout(id);
  }, [day]);

  const lang = data.settings.lang;
  const t = STRINGS[lang] || STRINGS.en;
  const rtl = isRTL(lang);
  const region = regionOf(data.settings.country);
  const isDark = data.settings.theme === 'dark' || (data.settings.theme === 'system' && scheme === 'dark');
  const colors = isDark ? darkPalette : lightPalette;

  const nameOf = useCallback(
    (h: Habit) => {
      if (h.name) return h.name;
      const tp = templateById(h.templateId);
      return tp ? pick(tp.names, lang) : '—';
    },
    [lang],
  );

  const unitOf = useCallback(
    (h: Habit) => {
      if (!h.unit) return t.unit_times;
      if (KNOWN_UNITS.includes(h.unit)) return (t as any)['unit_' + h.unit] as string;
      return h.unit;
    },
    [t],
  );

  // ---------- reminders ----------
  useEffect(() => {
    if (!ready || !data.settings.onboarded) return;
    const id = setTimeout(() => {
      syncReminders(latest.current, t, nameOf, backupDueDay(latest.current, metaRef.current));
    }, 1200);
    return () => clearTimeout(id);
  }, [data.habits, data.logs, data.settings, data.checkIns, day, activeTick, ready, t, nameOf, meta.lastFileAt, meta.remind]);

  // ---------- actions ----------
  const hapticsOn = data.settings.haptics;
  const tap = useCallback(
    (kind: 'light' | 'success' | 'warn' = 'light') => {
      if (!hapticsOn) return;
      try {
        if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        else if (kind === 'warn') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        // ignore
      }
    },
    [hapticsOn],
  );

  const setValue = useCallback((habitId: string, d: string, value: number) => {
    setData((p) => withLog(p, habitId, d, value));
  }, []);

  const toggle = useCallback((h: Habit, d: string) => {
    setData((p) => {
      const v = p.logs[d]?.[h.id] ?? 0;
      if (h.kind === 'count') {
        const target = Math.max(1, h.target);
        return withLog(p, h.id, d, v >= target ? 0 : target);
      }
      return withLog(p, h.id, d, v === 1 ? 0 : 1);
    });
  }, []);

  const slip = useCallback((h: Habit, d: string) => {
    setData((p) => {
      const v = p.logs[d]?.[h.id] ?? 0;
      return withLog(p, h.id, d, v === -1 ? 0 : -1);
    });
  }, []);

  const addCount = useCallback((h: Habit, d: string, delta: number) => {
    setData((p) => {
      const v = Math.max(0, p.logs[d]?.[h.id] ?? 0);
      return withLog(p, h.id, d, Math.min(100000, Math.max(0, v + delta)));
    });
  }, []);

  const saveHabit = useCallback((h: Habit) => {
    setData((p) => {
      const i = p.habits.findIndex((x) => x.id === h.id);
      if (i >= 0) {
        const old = p.habits[i];
        const habits = [...p.habits];
        habits[i] = h;
        if (old.kind === h.kind) return { ...p, habits };
        // The type changed (for example from "count" to "do"): keep each day as done or not done.
        const logs: Data['logs'] = {};
        for (const [k, row] of Object.entries(p.logs)) {
          if (!(h.id in row)) {
            logs[k] = row;
            continue;
          }
          const r = { ...row };
          const v = r[h.id];
          const wasDone = old.kind === 'count' ? v >= Math.max(1, old.target) : v === 1;
          if (wasDone) r[h.id] = h.kind === 'count' ? Math.max(1, h.target) : 1;
          else delete r[h.id];
          if (Object.keys(r).length) logs[k] = r;
        }
        return { ...p, habits, logs };
      }
      return { ...p, habits: [...p.habits, { ...h, order: nextOrder(p.habits) }] };
    });
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setData((p) => {
      const logs: Data['logs'] = {};
      for (const [k, row] of Object.entries(p.logs)) {
        if (!(id in row)) {
          logs[k] = row;
          continue;
        }
        const r = { ...row };
        delete r[id];
        if (Object.keys(r).length) logs[k] = r;
      }
      return {
        ...p,
        habits: p.habits.filter((h) => h.id !== id),
        logs,
        challenges: p.challenges.map((c) => ({ ...c, habitIds: c.habitIds.filter((x) => x !== id) })),
      };
    });
  }, []);

  const setArchived = useCallback((id: string, archived: boolean) => {
    setData((p) => ({
      ...p,
      habits: p.habits.map((h) => (h.id === id ? { ...h, archived: archived || undefined, order: archived ? h.order : nextOrder(p.habits) } : h)),
    }));
  }, []);

  const move = useCallback((id: string, dir: -1 | 1) => {
    setData((p) => {
      const list = sortedActive(p.habits);
      const i = list.findIndex((h) => h.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return p;
      [list[i], list[j]] = [list[j], list[i]];
      const order = new Map(list.map((h, n) => [h.id, n]));
      const archivedStart = list.length;
      let extra = 0;
      return {
        ...p,
        habits: p.habits.map((h) => ({ ...h, order: order.has(h.id) ? order.get(h.id)! : archivedStart + extra++ })),
      };
    });
  }, []);

  const addTemplates = useCallback((ids: string[]) => {
    setData((p) => {
      let order = nextOrder(p.habits);
      const d = today();
      const add: Habit[] = [];
      for (const id of ids) {
        const tp = templateById(id);
        if (!tp) continue;
        if (p.habits.some((h) => h.templateId === id && !h.archived)) continue;
        add.push(habitFromTemplate(tp, order++, d));
      }
      return add.length ? { ...p, habits: [...p.habits, ...add] } : p;
    });
  }, []);

  const addTodo = useCallback((text: string, date?: string) => {
    const clean = text.trim().slice(0, 200);
    if (!clean) return;
    setData((p) => {
      let todos: Todo[] = [...p.todos, { id: newId(), text: clean, date, done: false, createdAt: today() }];
      if (todos.length > 1500) {
        // Drop the oldest finished tasks so storage stays small.
        const doneOld = todos.filter((x) => x.done).slice(0, todos.length - 1500);
        const drop = new Set(doneOld.map((x) => x.id));
        todos = todos.filter((x) => !drop.has(x.id));
      }
      return { ...p, todos };
    });
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setData((p) => ({ ...p, todos: p.todos.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) }));
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setData((p) => ({ ...p, todos: p.todos.filter((x) => x.id !== id) }));
  }, []);

  const startChallenge = useCallback((cid: string) => {
    const ch = challengeById(cid);
    if (!ch) return;
    setData((p) => {
      const d = today();
      const old = p.challenges.find((c) => c.id === cid);
      if (challengeState(old, ch.days, d) === 'active') return p;
      let order = nextOrder(p.habits);
      let habits = [...p.habits];
      const ids: string[] = [];
      for (const tid of ch.habits) {
        const tp = templateById(tid);
        if (!tp) continue;
        const existing = habits.find((h) => h.templateId === tid && !h.archived) || habits.find((h) => h.templateId === tid);
        if (existing) {
          if (existing.archived) habits = habits.map((h) => (h.id === existing.id ? { ...h, archived: undefined, order: order++ } : h));
          ids.push(existing.id);
        } else {
          const h = habitFromTemplate(tp, order++, d, cid);
          habits.push(h);
          ids.push(h.id);
        }
      }
      const run: ChallengeRun = { id: cid, startedAt: d, habitIds: ids };
      return { ...p, habits, challenges: [...p.challenges.filter((c) => c.id !== cid), run] };
    });
  }, []);

  const leaveChallenge = useCallback((cid: string) => {
    setData((p) => ({ ...p, challenges: p.challenges.map((c) => (c.id === cid ? { ...c, finishedAt: today() } : c)) }));
  }, []);

  const saveCheckIn = useCallback((d: string, values: Record<string, number>) => {
    setData((p) => {
      let next = p;
      for (const [id, v] of Object.entries(values)) next = withLog(next, id, d, v);
      const checkIns = next.checkIns.includes(d) ? next.checkIns : [...next.checkIns, d].slice(-3000);
      return { ...next, checkIns };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
  }, []);

  const finishOnboarding = useCallback((opts: { templateIds: string[]; checkIn: boolean; checkInTime: string }) => {
    setData((p) => {
      const d = today();
      let order = nextOrder(p.habits);
      const add = opts.templateIds
        .map((id) => templateById(id))
        .filter((x): x is Template => !!x)
        .filter((tp) => !p.habits.some((h) => h.templateId === tp.id))
        .map((tp) => habitFromTemplate(tp, order++, d));
      return {
        ...p,
        habits: [...p.habits, ...add],
        settings: { ...p.settings, checkIn: opts.checkIn, checkInTime: opts.checkInTime, onboarded: true },
      };
    });
  }, []);

  const replaceAll = useCallback((d: Data) => {
    setData({ ...d, settings: { ...d.settings, onboarded: true } });
  }, []);

  const resetAll = useCallback(async () => {
    await cancelAllReminders();
    const s = { ...defaultSettings(), lang: latest.current.settings.lang, theme: latest.current.settings.theme, country: latest.current.settings.country };
    const fresh = emptyData(s);
    latest.current = fresh;
    setData(fresh);
    metaRef.current = emptyMeta();
    setMeta(emptyMeta());
    try {
      await AsyncStorage.multiRemove([KEY, KEY_BAK, KEY_META]);
    } catch {
      // ignore
    }
  }, []);

  const markFileSaved = useCallback(() => {
    setMeta((m) => ({ ...m, lastFileAt: new Date().toISOString() }));
  }, []);

  const chooseFolder = useCallback(async (): Promise<'ok' | 'cancel' | 'fail'> => {
    const picked = await pickFolder();
    if (!picked) return 'cancel';
    const m: BackupMeta = { ...metaRef.current, folderUri: picked.uri, folderLabel: picked.label, autoFiles: [], autoError: undefined };
    metaRef.current = m;
    setMeta(m);
    // Write the first file right away, so the user sees it works.
    if (!latest.current.habits.length) return 'ok';
    return runAutoBackup(true) ? 'ok' : 'fail';
  }, [runAutoBackup]);

  const forgetFolder = useCallback(() => {
    setMeta((m) => ({ ...m, folderUri: undefined, folderLabel: undefined, autoFiles: [], autoError: undefined, lastAutoAt: undefined }));
  }, []);

  const setBackupRemind = useCallback((on: boolean) => {
    setMeta((m) => ({ ...m, remind: on }));
  }, []);

  const backupOverdue = useMemo(() => {
    if (!data.settings.onboarded || !data.habits.length) return false;
    const due = backupDueDay(data, meta);
    return !!due && due <= day;
  }, [data, meta, day]);

  const habits = useMemo(() => sortedActive(data.habits), [data.habits]);

  const value = useMemo<Ctx>(
    () => ({
      ready,
      data,
      day,
      t,
      lang,
      rtl,
      region,
      backup: meta,
      backupOverdue,
      markFileSaved,
      chooseFolder,
      forgetFolder,
      runAutoBackup,
      setBackupRemind,
      colors,
      isDark,
      nameOf,
      unitOf,
      habits,
      tap,
      setValue,
      toggle,
      slip,
      addCount,
      saveHabit,
      deleteHabit,
      setArchived,
      move,
      addTemplates,
      addTodo,
      toggleTodo,
      deleteTodo,
      startChallenge,
      leaveChallenge,
      saveCheckIn,
      updateSettings,
      finishOnboarding,
      replaceAll,
      resetAll,
    }),
    [ready, data, day, t, lang, rtl, region, meta, backupOverdue, markFileSaved, chooseFolder, forgetFolder, runAutoBackup, setBackupRemind, colors, isDark, nameOf, unitOf, habits, tap, setValue, toggle, slip, addCount, saveHabit, deleteHabit, setArchived, move, addTemplates, addTodo, toggleTodo, deleteTodo, startChallenge, leaveChallenge, saveCheckIn, updateSettings, finishOnboarding, replaceAll, resetAll],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * The day the "keep a copy" reminder is due: a week after the last backup file the user
 * saved, or a week after the first habit when none was saved yet. null = no reminder.
 */
export function backupDueDay(d: Data, m: BackupMeta): string | null {
  if (!m.remind || !d.settings.onboarded || !d.habits.length) return null;
  if (m.lastFileAt) {
    const last = new Date(m.lastFileAt);
    const key = `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, '0')}-${String(last.getDate()).padStart(2, '0')}`;
    return addDays(key, 7);
  }
  const first = d.habits.reduce((min, h) => (h.createdAt < min ? h.createdAt : min), d.habits[0].createdAt);
  return addDays(first, 7);
}

export function categoryName(t: Strings, c: Category) {
  return t[`cat_${c}` as const];
}
