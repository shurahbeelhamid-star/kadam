// Backup to a file the user keeps, and a strict check when a file is restored:
// only clean, expected data is accepted, so a wrong or damaged file cannot break the app.
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { isValidKey, isValidTime, today } from './dates';
import type { Category, ChallengeRun, Data, Habit, HabitKind, Lang, Logs, Schedule, Settings, Todo } from './types';
import { CATEGORIES, LANGS } from './types';

const KINDS: HabitKind[] = ['do', 'avoid', 'count'];
const MAX_BYTES = 5 * 1024 * 1024;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const num = (v: unknown, min: number, max: number, dflt: number) =>
  typeof v === 'number' && isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : dflt;

function cleanSchedule(v: any): Schedule {
  if (v?.type === 'days' && Array.isArray(v.days)) {
    const days = [...new Set(v.days.filter((d: unknown) => typeof d === 'number' && d >= 0 && d <= 6))] as number[];
    if (days.length) return { type: 'days', days: days.sort() };
  }
  if (v?.type === 'perWeek') return { type: 'perWeek', times: num(v.times, 1, 6, 3) };
  return { type: 'daily' };
}

export function cleanHabit(v: any, i: number): Habit | null {
  if (!v || typeof v !== 'object') return null;
  const id = str(v.id, 40);
  if (!id) return null;
  const kind = KINDS.includes(v.kind) ? (v.kind as HabitKind) : 'do';
  const category = CATEGORIES.includes(v.category) ? (v.category as Category) : 'general';
  const name = str(v.name, 80).trim();
  const templateId = str(v.templateId, 40) || undefined;
  if (!name && !templateId) return null;
  return {
    id,
    name,
    templateId,
    icon: str(v.icon, 40) || 'checkmark-done-outline',
    color: /^#[0-9A-Fa-f]{6}$/.test(v.color) ? v.color : '#0E8A5F',
    category,
    kind,
    target: num(v.target, 1, 100000, 1),
    unit: str(v.unit, 20) || undefined,
    timerMin: v.timerMin ? num(v.timerMin, 1, 240, 10) : undefined,
    schedule: cleanSchedule(v.schedule),
    reminders: Array.isArray(v.reminders) ? [...new Set(v.reminders.filter(isValidTime))].slice(0, 10) as string[] : [],
    note: str(v.note, 300) || undefined,
    createdAt: isValidKey(v.createdAt) ? v.createdAt : today(),
    order: num(v.order, 0, 100000, i),
    archived: v.archived === true || undefined,
    challengeId: str(v.challengeId, 40) || undefined,
  };
}

export function cleanData(raw: any, fallbackSettings: Settings, fromFile = false): Data | null {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.habits)) return null;
  const habits = raw.habits.slice(0, 500).map(cleanHabit).filter(Boolean) as Habit[];
  const ids = new Set(habits.map((h) => h.id));

  const logs: Logs = {};
  if (raw.logs && typeof raw.logs === 'object') {
    for (const [day, row] of Object.entries(raw.logs)) {
      if (!isValidKey(day) || !row || typeof row !== 'object') continue;
      const clean: Record<string, number> = {};
      for (const [hid, v] of Object.entries(row as Record<string, unknown>)) {
        if (ids.has(hid) && typeof v === 'number' && isFinite(v) && v !== 0) clean[hid] = Math.max(-1, Math.min(100000, Math.round(v)));
      }
      if (Object.keys(clean).length) logs[day] = clean;
    }
  }

  const todos: Todo[] = (Array.isArray(raw.todos) ? raw.todos : [])
    .slice(0, 2000)
    .map((t: any) => ({
      id: str(t?.id, 40),
      text: str(t?.text, 200).trim(),
      date: isValidKey(t?.date) ? t.date : undefined,
      done: t?.done === true,
      createdAt: isValidKey(t?.createdAt) ? t.createdAt : today(),
    }))
    .filter((t: Todo) => t.id && t.text);

  const challenges: ChallengeRun[] = (Array.isArray(raw.challenges) ? raw.challenges : [])
    .slice(0, 100)
    .map((c: any) => ({
      id: str(c?.id, 40),
      startedAt: isValidKey(c?.startedAt) ? c.startedAt : today(),
      habitIds: Array.isArray(c?.habitIds) ? c.habitIds.filter((x: unknown) => typeof x === 'string' && ids.has(x)) : [],
      finishedAt: isValidKey(c?.finishedAt) ? c.finishedAt : undefined,
    }))
    .filter((c: ChallengeRun) => c.id);

  const s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const settings: Settings = {
    lang: LANGS.includes(s.lang) ? (s.lang as Lang) : fallbackSettings.lang,
    theme: ['system', 'light', 'dark'].includes(s.theme) ? s.theme : fallbackSettings.theme,
    weekStart: [0, 1, 6].includes(s.weekStart) ? s.weekStart : fallbackSettings.weekStart,
    checkIn: typeof s.checkIn === 'boolean' ? s.checkIn : fallbackSettings.checkIn,
    checkInTime: isValidTime(s.checkInTime) ? s.checkInTime : fallbackSettings.checkInTime,
    haptics: typeof s.haptics === 'boolean' ? s.haptics : fallbackSettings.haptics,
    onboarded: fromFile || s.onboarded === true,
  };

  const checkIns = (Array.isArray(raw.checkIns) ? raw.checkIns : []).filter(isValidKey).slice(-3000);
  return { habits, logs, todos, challenges, settings, checkIns };
}

export async function exportBackup(data: Data): Promise<boolean> {
  try {
    const file = new File(Paths.cache, `kadam-backup-${today()}.json`);
    if (file.exists) file.delete();
    file.create();
    file.write(JSON.stringify({ app: 'kadam', version: 1, exportedAt: new Date().toISOString(), data }));
    if (!(await Sharing.isAvailableAsync())) return false;
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Kadam backup' });
    return true;
  } catch {
    return false;
  }
}

/** null = the user cancelled; 'bad' = not a valid Kadam backup. */
export async function pickBackup(fallback: Settings): Promise<Data | null | 'bad'> {
  const res = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true, multiple: false });
  if (res.canceled || !res.assets?.length) return null;
  try {
    const asset = res.assets[0];
    if (asset.size && asset.size > MAX_BYTES) return 'bad';
    const text = await new File(asset.uri).text();
    if (text.length > MAX_BYTES) return 'bad';
    const parsed = JSON.parse(text);
    if (parsed?.app !== 'kadam' || !parsed.data) return 'bad';
    return cleanData(parsed.data, fallback, true) || 'bad';
  } catch {
    return 'bad';
  }
}
