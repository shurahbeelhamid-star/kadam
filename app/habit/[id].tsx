import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useCountryLabel } from '../../components/CountryPicker';
import { Card, EmptyState, Header, Icon, IconButton, Num, Screen, Txt, useRow } from '../../components/ui';
import { exampleFor } from '../../data/library';
import { addDays, keyOf, today } from '../../lib/dates';
import { fmtShortDay, fmtTime, monthTitle } from '../../lib/format';
import { bestStreak, currentStreak, isDoneValue, nextMilestone, plannedOn, rate, tally, valueOf } from '../../lib/logic';
import { categoryName, useApp } from '../../lib/store';
import type { Habit } from '../../lib/types';

function scheduleText(h: Habit, t: ReturnType<typeof useApp>['t']) {
  if (h.schedule.type === 'daily') return t.everyDay;
  if (h.schedule.type === 'perWeek') return t.timesAWeek(h.schedule.times);
  return h.schedule.days.map((d) => t.wdShort[d]).join(t.listSep);
}

export default function HabitDetails() {
  const app = useApp();
  const { t, colors, data, rtl } = app;
  const row = useRow();
  const { id } = useLocalSearchParams<{ id: string }>();
  const h = data.habits.find((x) => x.id === id);
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const country = useCountryLabel();

  if (!h) {
    return (
      <Screen header={<Header title={t.details} />}>
        <EmptyState icon="alert-circle-outline" title={t.notFound} />
      </Screen>
    );
  }

  const ws = data.settings.weekStart;
  const day = today();
  const cur = currentStreak(h, data.logs, ws, day);
  const best = bestStreak(h, data.logs, ws, day);
  const last30 = rate(tally(h, data.logs, addDays(day, -29), day, ws));
  let total = 0;
  for (const rowLog of Object.values(data.logs)) {
    const v = rowLog[h.id];
    if (v !== undefined && isDoneValue(h, v)) total++;
  }
  const weekly = h.schedule.type === 'perWeek';

  // Month grid, weeks starting on the user's chosen day.
  const first = new Date(ym.y, ym.m, 1, 12);
  const daysIn = new Date(ym.y, ym.m + 1, 0).getDate();
  const lead = (first.getDay() - ws + 7) % 7;
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysIn }, (_, i) => keyOf(new Date(ym.y, ym.m, i + 1, 12)))];
  while (cells.length % 7) cells.push(null);
  const head = Array.from({ length: 7 }, (_, i) => (ws + i) % 7);
  const canNext = new Date(ym.y, ym.m + 1, 1) <= now;
  const canPrev = keyOf(new Date(ym.y, ym.m, 0, 12)) >= h.createdAt;

  const cycle = (k: string) => {
    const v = valueOf(data.logs, k, h.id);
    let next: number;
    if (h.kind === 'avoid') next = v === 0 ? 1 : v === 1 ? -1 : 0;
    else if (h.kind === 'count') next = isDoneValue(h, v) ? 0 : h.target;
    else next = v === 1 ? 0 : 1;
    app.setValue(h.id, k, next);
    app.tap();
  };

  const stat = (label: string, value: string, icon: string, tint: string) => (
    <View style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Icon name={icon} size={18} color={tint} />
      <Num size={22}>{value}</Num>
      <Txt size={12} color={colors.muted} center>
        {label}
      </Txt>
    </View>
  );

  return (
    <Screen header={<Header title={app.nameOf(h)} right={<IconButton name="pencil" label={t.edit} onPress={() => router.push({ pathname: '/habit/edit', params: { id: h.id } })} />} />}>
      <Card style={{ flexDirection: row, alignItems: 'center', gap: 12 }}>
        <View style={[styles.bigIcon, { backgroundColor: h.color + '22' }]}>
          <Icon name={h.icon} size={28} color={h.color} noFlip />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={18} weight="bold">
            {app.nameOf(h)}
          </Txt>
          <Txt size={13} color={colors.muted}>
            {[categoryName(t, h.category), h.kind === 'avoid' ? t.kind_avoid : h.kind === 'count' ? `${h.target} ${app.unitOf(h)}` : null, scheduleText(h, t)].filter(Boolean).join(' · ')}
          </Txt>
          {h.reminders.length ? (
            <View style={{ flexDirection: row, alignItems: 'center', gap: 4 }}>
              <Icon name="notifications-outline" size={13} color={colors.muted} />
              <Txt size={13} color={colors.muted}>
                {h.reminders.map((r) => fmtTime(r, t, rtl)).join(t.listSep)}
              </Txt>
            </View>
          ) : null}
          {h.archived ? (
            <Txt size={13} weight="semi" color={colors.warn}>
              {t.paused}
            </Txt>
          ) : null}
        </View>
      </Card>

      {h.note ? (
        <View style={[styles.note, { backgroundColor: h.color + '12', borderColor: h.color + '40' }]}>
          <Txt size={14} color={colors.textSoft}>
            {h.note}
          </Txt>
        </View>
      ) : null}

      {exampleFor(h.templateId, app.region, app.lang) ? (
        <View style={[styles.note, { backgroundColor: colors.cardSoft, borderColor: colors.border, gap: 4 }]}>
          <View style={{ flexDirection: row, alignItems: 'center', gap: 6 }}>
            <Txt size={15} lang="en">
              {country.flag}
            </Txt>
            <Txt size={13} weight="bold" color={colors.textSoft}>
              {t.ideasFor(country.name)}
            </Txt>
          </View>
          <Txt size={14} color={colors.text}>
            {exampleFor(h.templateId, app.region, app.lang)}
          </Txt>
        </View>
      ) : null}

      <View style={{ flexDirection: row, gap: 8 }}>
        {stat(t.currentStreak, weekly ? t.weeksShort(cur) : t.daysShort(cur), 'flame', '#F97316')}
        {stat(t.bestStreak, weekly ? t.weeksShort(best) : t.daysShort(best), 'trophy-outline', '#C08A00')}
      </View>
      <View style={{ flexDirection: row, gap: 8 }}>
        {stat(t.last30, `${last30}%`, 'stats-chart-outline', h.color)}
        {stat(t.totalDone, String(total), 'checkmark-done-outline', colors.good)}
      </View>
      {!weekly ? (
        <View style={[styles.banner, { flexDirection: row, backgroundColor: colors.cardSoft }]}>
          <Icon name="ribbon-outline" size={18} color={colors.accent} />
          <Txt size={14} color={colors.textSoft} style={{ flex: 1 }}>
            {t.nextMilestone(nextMilestone(cur))}
          </Txt>
        </View>
      ) : null}

      {/* Calendar */}
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: row, alignItems: 'center' }}>
          <IconButton name="chevron-back" label="-1" size={18} disabled={!canPrev} onPress={() => setYm(ym.m === 0 ? { y: ym.y - 1, m: 11 } : { y: ym.y, m: ym.m - 1 })} />
          <View style={{ flex: 1 }}>
            <Txt size={16} weight="bold" center>
              {monthTitle(ym.y, ym.m, t)}
            </Txt>
          </View>
          <IconButton name="chevron-forward" label="+1" size={18} disabled={!canNext} onPress={() => setYm(ym.m === 11 ? { y: ym.y + 1, m: 0 } : { y: ym.y, m: ym.m + 1 })} />
        </View>
        <View style={{ flexDirection: row }}>
          {head.map((d) => (
            <View key={d} style={styles.cellBox}>
              <Txt size={10} weight="semi" color={colors.muted} center numberOfLines={1}>
                {t.wdShort[d]}
              </Txt>
            </View>
          ))}
        </View>
        {Array.from({ length: cells.length / 7 }, (_, w) => (
          <View key={w} style={{ flexDirection: row }}>
            {cells.slice(w * 7, w * 7 + 7).map((k, i) => {
              if (!k) return <View key={i} style={styles.cellBox} />;
              const future = k > day;
              const before = k < h.createdAt;
              const v = valueOf(data.logs, k, h.id);
              const done = isDoneValue(h, v);
              const slip = h.kind === 'avoid' && v === -1;
              const planned = plannedOn(h, k);
              const missed = !future && !before && planned && !done && !slip && k < day && !weekly;
              const bg = done ? h.color : slip ? colors.danger : missed ? colors.cardSoft : 'transparent';
              const fg = done || slip ? '#fff' : future || before ? colors.border : k === day ? h.color : colors.text;
              return (
                <View key={k} style={styles.cellBox}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${fmtShortDay(k, t)}: ${done ? t.legendDone : slip ? t.legendSlip : missed ? t.legendMissed : ''}`}
                    disabled={future || before}
                    onPress={() => cycle(k)}
                    style={[styles.cell, { backgroundColor: bg, borderColor: k === day ? h.color : 'transparent' }]}
                  >
                    <Num size={13} color={fg}>
                      {String(Number(k.slice(8)))}
                    </Num>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
        <View style={{ flexDirection: row, gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
          {[
            { c: h.color, l: t.legendDone },
            ...(h.kind === 'avoid' ? [{ c: colors.danger, l: t.legendSlip }] : []),
            ...(!weekly ? [{ c: colors.cardSoft, l: t.legendMissed }] : []),
          ].map((x) => (
            <View key={x.l} style={{ flexDirection: row, alignItems: 'center', gap: 5 }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: x.c, borderWidth: 1, borderColor: colors.border }} />
              <Txt size={12} color={colors.muted}>
                {x.l}
              </Txt>
            </View>
          ))}
        </View>
        <Txt size={12} color={colors.muted} center>
          {t.calendarHint}
        </Txt>
      </Card>

      <Txt size={12} color={colors.muted} center>
        {t.createdOn(fmtShortDay(h.createdAt, t))}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bigIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  note: { borderWidth: 1, borderRadius: 12, padding: 12 },
  stat: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 12, alignItems: 'center', gap: 2 },
  banner: { borderRadius: 12, padding: 10, alignItems: 'center', gap: 8 },
  cellBox: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  cell: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
});
