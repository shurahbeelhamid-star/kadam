// Progress report as a PDF file the user can keep or share (made on the phone, offline).
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { addDays, parseKey } from './dates';
import { fmtDay, fmtShortDay } from './format';
import type { Strings } from './i18n';
import { bestStreak, categoryReport, currentStreak, rate, tally } from './logic';
import type { Category, Data, Habit, Lang } from './types';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function fontFor(lang: Lang): string {
  if (lang === 'ur') return "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
  if (lang === 'ar') return "'Noto Naskh Arabic', 'Noto Sans Arabic', sans-serif";
  if (lang === 'hi') return "'Noto Sans Devanagari', sans-serif";
  if (lang === 'bn') return "'Noto Sans Bengali', sans-serif";
  return "'Roboto', 'Noto Sans', sans-serif";
}

export function reportHtml(opts: {
  data: Data;
  habits: Habit[];
  t: Strings;
  lang: Lang;
  rtl: boolean;
  nameOf: (h: Habit) => string;
  catName: (c: Category) => string;
  days: number;
  today: string;
}): string {
  const { data, habits, t, lang, rtl, nameOf, catName, days, today } = opts;
  const ws = data.settings.weekStart;
  const from = addDays(today, -(days - 1));
  const rows = habits
    .map((h) => ({ h, r: tally(h, data.logs, from, today, ws), cur: currentStreak(h, data.logs, ws, today), best: bestStreak(h, data.logs, ws, today) }))
    .filter((x) => x.r.planned > 0)
    .sort((a, b) => rate(b.r) - rate(a.r));
  const done = rows.reduce((n, x) => n + x.r.done, 0);
  const planned = rows.reduce((n, x) => n + x.r.planned, 0);
  const checkIns = data.checkIns.filter((d) => d >= from && d <= today).length;
  const cats = categoryReport(habits, data.logs, from, today, ws);
  const year = parseKey(today).getFullYear();
  const period = `${fmtShortDay(from, t)} – ${fmtShortDay(today, t)} ${year}`;
  const streakText = (h: Habit, n: number) => (h.schedule.type === 'perWeek' ? t.weeksShort(n) : t.daysShort(n));
  const bar = (pct: number, color: string) =>
    `<div class="track"><div class="fill" style="width:${pct}%;background:${color}"></div></div>`;
  const num = (s: string | number) => `<span class="num">${esc(String(s))}</span>`;

  const habitRows = rows
    .map(
      ({ h, r, cur, best }) => `<tr>
  <td><span class="dot" style="background:${h.color}"></span>${esc(nameOf(h))}</td>
  <td>${num(`${r.done}/${r.planned}`)}</td>
  <td>${num(`${rate(r)}%`)}${bar(rate(r), h.color)}</td>
  <td>${esc(streakText(h, cur))}</td>
  <td>${esc(streakText(h, best))}</td>
</tr>`,
    )
    .join('');

  const catRows = cats
    .map((c) => `<tr><td>${esc(catName(c.category))}</td><td>${num(`${c.done}/${c.planned}`)}</td><td>${num(`${rate(c)}%`)}${bar(rate(c), '#0E8A5F')}</td></tr>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  @page { margin: 18mm 14mm; }
  body { font-family: ${fontFor(lang)}; color: #121816; font-size: 12pt; line-height: ${lang === 'ur' ? 2 : 1.5}; }
  .num { font-family: 'Roboto', 'Noto Sans', sans-serif; direction: ltr; unicode-bidi: isolate; }
  h1 { color: #0E8A5F; font-size: 22pt; margin: 0 0 2pt; font-family: 'Roboto', 'Noto Sans', sans-serif; }
  h2 { font-size: 14pt; margin: 18pt 0 6pt; color: #36413D; }
  .muted { color: #5E6A66; font-size: 10.5pt; }
  .cards { display: flex; gap: 8pt; margin-top: 12pt; }
  .card { flex: 1; border: 1px solid #E2E7E5; border-radius: 10pt; padding: 8pt 10pt; }
  .big { font-size: 20pt; font-weight: 700; color: #0E8A5F; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: ${rtl ? 'right' : 'left'}; padding: 6pt 4pt; border-bottom: 1px solid #E2E7E5; vertical-align: middle; }
  th { font-size: 10pt; color: #5E6A66; font-weight: 600; }
  .dot { display: inline-block; width: 8pt; height: 8pt; border-radius: 4pt; margin-${rtl ? 'left' : 'right'}: 6pt; }
  .track { height: 5pt; background: #F0F3F2; border-radius: 3pt; overflow: hidden; margin-top: 3pt; width: 70pt; }
  .fill { height: 100%; border-radius: 3pt; }
  .foot { margin-top: 20pt; font-size: 9.5pt; color: #5E6A66; }
</style>
</head>
<body>
  <h1>Kadam</h1>
  <div><b>${esc(t.reportTitle)}</b> · ${esc(days === 7 ? t.last7Days : t.last30)}</div>
  <div class="muted">${esc(period)} · ${esc(t.reportMade(fmtDay(today, t)))}</div>
  ${
    planned
      ? `<div class="cards">
    <div class="card"><div class="muted">${esc(t.completion)}</div><div class="big">${num(`${rate({ done, planned })}%`)}</div></div>
    <div class="card"><div class="muted">${esc(t.legendDone)}</div><div class="big">${num(`${done}/${planned}`)}</div></div>
    <div class="card"><div class="muted">${esc(t.reportCheckIns)}</div><div class="big">${num(checkIns)}</div></div>
  </div>
  ${cats.length ? `<h2>${esc(t.byCategory)}</h2><table><tr><th>${esc(t.category)}</th><th>${esc(t.legendDone)}</th><th>${esc(t.completion)}</th></tr>${catRows}</table>` : ''}
  <h2>${esc(t.byHabit)}</h2>
  <table>
    <tr><th>${esc(t.reportHabit)}</th><th>${esc(t.legendDone)}</th><th>${esc(t.completion)}</th><th>${esc(t.currentStreak)}</th><th>${esc(t.bestStreak)}</th></tr>
    ${habitRows}
  </table>`
      : `<p>${esc(t.reportEmpty)}</p>`
  }
  <div class="foot">${esc(t.reportFoot)}</div>
</body>
</html>`;
}

/** Makes the PDF and opens the share sheet (Google Drive, WhatsApp, Files...). false = it could not be made. */
export async function shareReport(html: string, day: string): Promise<boolean> {
  try {
    const { uri } = await Print.printToFileAsync({ html });
    let target = new File(uri);
    try {
      const named = new File(Paths.cache, `kadam-report-${day}.pdf`);
      if (named.exists) named.delete();
      target.copy(named);
      target = named;
    } catch {
      // keep the original file name
    }
    if (!(await Sharing.isAvailableAsync())) return false;
    await Sharing.shareAsync(target.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Kadam report' });
    return true;
  } catch {
    return false;
  }
}
