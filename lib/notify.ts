// Local reminders only. Nothing is sent to any server.
// Each reminder is a one-time alarm for a real date, planned for the next days.
// This lets Kadam skip a reminder when the habit is already done and follow
// "chosen days" and "times a week" habits exactly. The plan is rebuilt every time
// the app opens or data changes, and Android keeps it after a phone restart.
import { File, Paths } from 'expo-file-system';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';
import { addDays, parseKey, today } from './dates';
import { dueOn, isDone } from './logic';
import type { Strings } from './i18n';
import type { Data, Habit } from './types';

const HORIZON_DAYS = 14;
const MAX_ALARMS = 240; // Android allows about 500 alarms per app; stay well under.
const CH_REMIND = 'reminders';
const CH_TIMER = 'timer';
const TIMER_ID = 'kadam-timer';
const BACKUP_TIME = '20:00';

let handlerSet = false;

export function setupNotificationHandler() {
  if (handlerSet) return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannels(t: Strings) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CH_REMIND, {
    name: t.channelReminders,
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 150, 250],
    enableVibrate: true,
  });
  await Notifications.setNotificationChannelAsync(CH_TIMER, {
    name: t.channelTimer,
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 400, 200, 400],
    enableVibrate: true,
  });
}

export async function hasPermission(): Promise<boolean> {
  try {
    const p = await Notifications.getPermissionsAsync();
    return p.granted;
  } catch {
    return false;
  }
}

/** Asks only when needed. Returns true when notifications are allowed. */
export async function askPermission(t: Strings): Promise<boolean> {
  try {
    await ensureChannels(t);
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    if (!cur.canAskAgain) return false;
    const res = await Notifications.requestPermissionsAsync();
    return res.granted;
  } catch {
    return false;
  }
}

/** Android 12+: whether reminders can ring at the exact minute. */
export async function exactAllowed(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    const p = await Notifications.getExactAlarmPermissionsAsync();
    return p.granted;
  } catch {
    return true;
  }
}

export async function askExact(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    const p = await Notifications.requestExactAlarmPermissionsAsync();
    return p.granted;
  } catch {
    return false;
  }
}

export function openAppSettings() {
  Linking.openSettings().catch(() => {});
}

function atTime(day: string, hhmm: string): Date {
  const d = parseKey(day);
  const [h, m] = hhmm.split(':').map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}

type Plan = { id: string; date: Date; title: string; body: string; data: Record<string, unknown> };

/**
 * backupDue: the day the "keep a copy of your backup" reminder is due (or null).
 * When that day has passed without a backup, it comes again every 7 days, never daily.
 */
export function buildPlan(data: Data, t: Strings, nameOf: (h: Habit) => string, backupDue: string | null = null, now = new Date()): Plan[] {
  const out: Plan[] = [];
  const start = today();
  if (backupDue) {
    let day = backupDue;
    while (atTime(day, BACKUP_TIME).getTime() <= now.getTime() + 30000) day = addDays(day, 7);
    if (day <= addDays(start, HORIZON_DAYS)) {
      out.push({ id: `b-${day}`, date: atTime(day, BACKUP_TIME), title: t.notifBackupTitle, body: t.notifBackupBody, data: { url: '/backup' } });
    }
  }
  const habits = data.habits.filter((h) => !h.archived && h.reminders.length);
  for (let i = 0; i < HORIZON_DAYS; i++) {
    const day = addDays(start, i);
    for (const h of habits) {
      // For "times a week" habits this also drops later days once the week's goal is met.
      if (!dueOn(h, data.logs, day, data.settings.weekStart)) continue;
      if (i === 0 && isDone(h, data.logs, day)) continue;
      for (const time of h.reminders) {
        const date = atTime(day, time);
        if (date.getTime() <= now.getTime() + 30000) continue;
        out.push({
          id: `h-${h.id}-${day}-${time}`,
          date,
          title: nameOf(h),
          body: h.kind === 'avoid' ? t.notifAvoidBody : t.notifReminderBody,
          data: { url: `/habit/${h.id}` },
        });
      }
    }
    if (data.settings.checkIn && !(i === 0 && data.checkIns.includes(day))) {
      const date = atTime(day, data.settings.checkInTime);
      if (date.getTime() > now.getTime() + 30000) {
        out.push({ id: `c-${day}`, date, title: t.notifCheckInTitle, body: t.notifCheckInBody, data: { url: '/checkin' } });
      }
    }
  }
  out.sort((a, b) => a.date.getTime() - b.date.getTime());
  return out.slice(0, MAX_ALARMS);
}

let freshChecked = false;

/**
 * After Android restores Kadam on a new phone (Google account backup), the list of planned
 * reminders comes back but the phone's alarms do not. The cache folder is never backed up,
 * so a missing marker there means: forget the old list and plan every reminder again.
 */
async function clearIfRestored() {
  if (freshChecked || Platform.OS === 'web') return;
  freshChecked = true;
  try {
    const marker = new File(Paths.cache, 'kadam-alarms-ok');
    if (marker.exists) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    marker.create();
  } catch {
    // best effort
  }
}

let running: Promise<void> | null = null;
let again = false;
let pending: { data: Data; t: Strings; nameOf: (h: Habit) => string; backupDue: string | null } | null = null;

/** Rebuilds all reminders. Safe to call often: calls are merged and run one at a time. */
export function syncReminders(data: Data, t: Strings, nameOf: (h: Habit) => string, backupDue: string | null = null): Promise<void> {
  if (running) {
    again = true;
    pending = { data, t, nameOf, backupDue };
    return running;
  }
  running = (async () => {
    try {
      await doSync(data, t, nameOf, backupDue);
      while (again && pending) {
        again = false;
        const p = pending;
        pending = null;
        await doSync(p.data, p.t, p.nameOf, p.backupDue);
      }
    } finally {
      running = null;
      again = false;
      pending = null;
    }
  })();
  return running;
}

async function doSync(data: Data, t: Strings, nameOf: (h: Habit) => string, backupDue: string | null) {
  try {
    if (!(await hasPermission())) return;
    await clearIfRestored();
    await ensureChannels(t);
    const plan = buildPlan(data, t, nameOf, backupDue);
    const wanted = new Map(plan.map((p) => [p.id, p]));
    const existing = await Notifications.getAllScheduledNotificationsAsync();
    const have = new Map<string, Notifications.NotificationRequest>();
    for (const n of existing) {
      if (n.identifier === TIMER_ID) continue;
      have.set(n.identifier, n);
    }
    // Remove what is no longer wanted, or whose text changed (name or language).
    for (const [id, n] of have) {
      const w = wanted.get(id);
      if (!w || n.content.title !== w.title || n.content.body !== w.body) {
        await Notifications.cancelScheduledNotificationAsync(id);
        have.delete(id);
      }
    }
    for (const p of plan) {
      if (have.has(p.id)) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: p.id,
        content: { title: p.title, body: p.body, data: p.data, sound: 'default' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: p.date, channelId: CH_REMIND },
      });
    }
  } catch {
    // Reminders are best effort; the app keeps working without them.
  }
}

export async function cancelAllReminders() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // ignore
  }
}

/** A one-time alert when a running timer ends while the app is in the background. */
export async function scheduleTimerEnd(seconds: number, t: Strings, title: string) {
  try {
    if (!(await hasPermission())) return;
    await ensureChannels(t);
    await Notifications.cancelScheduledNotificationAsync(TIMER_ID).catch(() => {});
    if (seconds < 1) return;
    await Notifications.scheduleNotificationAsync({
      identifier: TIMER_ID,
      content: { title, body: t.timeUpText, sound: 'default' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: Date.now() + seconds * 1000, channelId: CH_TIMER },
    });
  } catch {
    // ignore
  }
}

export async function cancelTimerEnd() {
  try {
    await Notifications.cancelScheduledNotificationAsync(TIMER_ID);
  } catch {
    // ignore
  }
}
