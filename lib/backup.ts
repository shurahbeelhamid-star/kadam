// Backup to a file the user keeps, and a strict check when a file is restored:
// only clean, expected data is accepted, so a wrong or damaged file cannot break the app.
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { countryByIso2 } from '../data/countries';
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
    country: typeof s.country === 'string' && countryByIso2(s.country) ? s.country.toUpperCase() : fallbackSettings.country,
  };

  const checkIns = (Array.isArray(raw.checkIns) ? raw.checkIns : []).filter(isValidKey).slice(-3000);
  return { habits, logs, todos, challenges, settings, checkIns };
}

function backupText(data: Data): string {
  return JSON.stringify({ app: 'kadam', version: 1, exportedAt: new Date().toISOString(), data });
}

export async function exportBackup(data: Data): Promise<boolean> {
  try {
    const file = new File(Paths.cache, `kadam-backup-${today()}.json`);
    if (file.exists) file.delete();
    file.create();
    file.write(backupText(data));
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

// ---------- Weekly automatic backup file ----------
// The user picks a folder on the phone once (Android's own folder picker). Kadam then
// writes a backup file there every week by itself and keeps the newest few files.
// Nothing goes over the internet: the app has no internet permission at all.

/** Backup bookkeeping. Kept apart from the habit data, because a picked folder only works on this phone. */
export type BackupMeta = {
  /** Last time the user saved a backup file with the Save button (ISO time). */
  lastFileAt?: string;
  /** Last weekly automatic file (ISO time). */
  lastAutoAt?: string;
  folderUri?: string;
  folderLabel?: string;
  /** Automatic files Kadam wrote, newest last, so old ones can be removed. */
  autoFiles: { day: string; uri: string }[];
  /** The last automatic write failed (folder deleted, or permission gone after a phone change). */
  autoError?: boolean;
  /** Weekly reminder to keep a copy outside the phone. */
  remind: boolean;
};

export const KEEP_AUTO_FILES = 4;
export const WEEK_MS = 7 * 86400000;

export function emptyMeta(): BackupMeta {
  return { autoFiles: [], remind: true };
}

export function cleanMeta(raw: any): BackupMeta {
  const m = emptyMeta();
  if (!raw || typeof raw !== 'object') return m;
  const iso = (v: unknown) => (typeof v === 'string' && !isNaN(Date.parse(v)) ? v : undefined);
  m.lastFileAt = iso(raw.lastFileAt);
  m.lastAutoAt = iso(raw.lastAutoAt);
  if (typeof raw.folderUri === 'string' && /^content:\/\//.test(raw.folderUri) && raw.folderUri.length < 2000) {
    m.folderUri = raw.folderUri;
    m.folderLabel = str(raw.folderLabel, 200) || undefined;
  }
  m.autoFiles = (Array.isArray(raw.autoFiles) ? raw.autoFiles : [])
    .filter((f: any) => f && isValidKey(f.day) && typeof f.uri === 'string' && f.uri.length < 2000)
    .slice(-20)
    .map((f: any) => ({ day: f.day, uri: f.uri }));
  m.autoError = raw.autoError === true || undefined;
  m.remind = raw.remind !== false;
  return m;
}

/** A short readable name for a picked folder, e.g. "Documents/Kadam". */
export function folderLabelOf(uri: string): string {
  try {
    const decoded = decodeURIComponent(uri);
    const tree = decoded.split('/tree/')[1] || decoded;
    const path = tree.split('/document/')[0];
    const afterColon = path.includes(':') ? path.slice(path.indexOf(':') + 1) : path;
    return afterColon.replace(/\/+$/, '') || path || 'Folder';
  } catch {
    return 'Folder';
  }
}

export function autoSupported(): boolean {
  return Platform.OS === 'android';
}

/** Opens Android's folder picker. null = cancelled or not possible. */
export async function pickFolder(): Promise<{ uri: string; label: string } | null> {
  if (!autoSupported()) return null;
  try {
    const dir = await Directory.pickDirectoryAsync();
    if (!dir?.uri) return null;
    return { uri: dir.uri, label: folderLabelOf(dir.uri) };
  } catch {
    return null;
  }
}

/** Writes this week's automatic backup file and removes old ones. Returns the new list of files, or null on failure. */
export function writeAutoFile(folderUri: string, data: Data, prev: BackupMeta['autoFiles']): BackupMeta['autoFiles'] | null {
  try {
    const day = today();
    const dir = new Directory(folderUri);
    let files = [...prev];
    // One file per day at most: replace today's file if it exists.
    for (const f of files.filter((x) => x.day === day)) {
      try {
        new File(f.uri).delete();
      } catch {
        // already gone
      }
    }
    files = files.filter((x) => x.day !== day);
    const file = dir.createFile(`kadam-auto-${day}.json`, 'application/json');
    file.write(backupText(data));
    files.push({ day, uri: file.uri });
    while (files.length > KEEP_AUTO_FILES) {
      const old = files.shift()!;
      try {
        new File(old.uri).delete();
      } catch {
        // the user may have moved or deleted it already
      }
    }
    return files;
  } catch {
    return null;
  }
}
