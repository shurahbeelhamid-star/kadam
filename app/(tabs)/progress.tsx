import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Card, EmptyState, Icon, Num, Screen, SectionTitle, Txt, useRow } from '../../components/ui';
import { addDays, parseKey, rangeKeys, weekStartOf } from '../../lib/dates';
import { fmtShortDay, monthTitle } from '../../lib/format';
import { categoryReport, currentStreak, dayScore, rate, tally } from '../../lib/logic';
import { categoryName, useApp } from '../../lib/store';
import { CATEGORY_COLOR, CATEGORY_ICON } from '../../lib/theme';

export default function Progress() {
  const app = useApp();
  const { t, colors, data, habits, day, rtl } = app;
  const row = useRow();
  const [mode, setMode] = useState<'week' | 'month'>('week');
  const ws = data.settings.weekStart;

  const range = useMemo(() => {
    if (mode === 'week') {
      const from = weekStartOf(day, ws);
      return { from, to: addDays(from, 6), prevFrom: addDays(from, -7), prevTo: addDays(from, -1) };
    }
    const d = parseKey(day);
    const from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const to = `${from.slice(0, 8)}${String(last).padStart(2, '0')}`;
    const prevTo = addDays(from, -1);
    return { from, to, prevFrom: `${prevTo.slice(0, 8)}01`, prevTo };
  }, [mode, day, ws]);

  const sum = (from: string, to: string) => {
    let done = 0;
    let planned = 0;
    for (const h of habits) {
      const end = to > day ? day : to;
      const r = tally(h, data.logs, from, end, ws);
      done += r.done;
      planned += r.planned;
    }
    return { done, planned };
  };
  const nowT = sum(range.from, range.to);
  const prevT = sum(range.prevFrom, range.prevTo);
  const nowRate = rate(nowT);
  const diff = prevT.planned ? nowRate - rate(prevT) : null;

  const days = rangeKeys(range.from, range.to);
  const cats = categoryReport(
    habits,
    data.logs,
    range.from,
    range.to > day ? day : range.to,
    ws,
  );
  const perHabit = habits
    .map((h) => ({ h, r: tally(h, data.logs, range.from, range.to > day ? day : range.to, ws), s: currentStreak(h, data.logs, ws, day) }))
    .filter((x) => x.r.planned > 0)
    .sort((a, b) => rate(b.r) - rate(a.r));

  const title = mode === 'week' ? `${fmtShortDay(range.from, t)} – ${fmtShortDay(range.to, t)}` : monthTitle(parseKey(range.from).getFullYear(), parseKey(range.from).getMonth(), t);
  const fill = { alignSelf: rtl ? ('flex-end' as const) : ('flex-start' as const) };

  return (
    <Screen>
      <Txt size={26} weight="bold">
        {t.progressTitle}
      </Txt>
      <View style={[styles.segment, { flexDirection: row, backgroundColor: colors.cardSoft }]}>
        {(['week', 'month'] as const).map((k) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: mode === k }} onPress={() => setMode(k)} style={[styles.segItem, mode === k && { backgroundColor: colors.card }]}>
            <Txt size={14} weight="semi" center color={mode === k ? colors.text : colors.muted}>
              {k === 'week' ? t.thisWeek : t.thisMonth}
            </Txt>
          </Pressable>
        ))}
      </View>

      {!habits.length || nowT.planned === 0 ? (
        <EmptyState icon="stats-chart-outline" title={t.progressTitle} text={t.noData} />
      ) : (
        <>
          <Card>
            <Txt size={13} color={colors.muted}>
              {title}
            </Txt>
            <View style={{ flexDirection: row, alignItems: 'flex-end', gap: 10 }}>
              <Num size={40} color={colors.accent}>{`${nowRate}%`}</Num>
              <View style={{ paddingBottom: 6, flex: 1 }}>
                <Txt size={14} weight="semi">
                  {t.completion}
                </Txt>
                {diff !== null ? (
                  <Txt size={13} color={diff >= 0 ? colors.good : colors.danger}>
                    {t.vsLast(diff, mode === 'week')}
                  </Txt>
                ) : null}
              </View>
              <Txt size={13} color={colors.muted}>
                {t.daysDone(nowT.done, nowT.planned)}
              </Txt>
            </View>
            {/* Daily bars */}
            <View style={[styles.chart, { flexDirection: row }]}>
              {days.map((k) => {
                const future = k > day;
                const sc = future ? null : dayScore(habits, data.logs, k, ws);
                const h = sc === null ? 0 : Math.max(0.04, sc);
                return (
                  <View key={k} style={styles.barBox}>
                    <View style={[styles.barTrack, { backgroundColor: colors.cardSoft }]}>
                      <View style={{ height: `${Math.round(h * 100)}%`, backgroundColor: sc !== null && sc >= 1 ? colors.good : colors.accent, opacity: sc === null ? 0 : 1, borderRadius: 4 }} />
                    </View>
                    {mode === 'week' ? (
                      <Txt size={10} color={k === day ? colors.accent : colors.muted} center numberOfLines={1}>
                        {t.wdShort[parseKey(k).getDay()]}
                      </Txt>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </Card>

          {cats.length ? (
            <>
              <SectionTitle>{t.byCategory}</SectionTitle>
              <Card style={{ gap: 12 }}>
                {cats.map((c) => {
                  const r = rate(c);
                  return (
                    <View key={c.category} style={{ gap: 6 }}>
                      <View style={{ flexDirection: row, alignItems: 'center', gap: 8 }}>
                        <Icon name={CATEGORY_ICON[c.category]} size={16} color={CATEGORY_COLOR[c.category]} />
                        <Txt size={14} weight="semi" style={{ flex: 1 }}>
                          {categoryName(t, c.category)}
                        </Txt>
                        <Num size={14}>{`${r}%`}</Num>
                      </View>
                      <View style={[styles.track, { backgroundColor: colors.cardSoft }]}>
                        <View style={[{ width: `${r}%`, height: '100%', borderRadius: 4, backgroundColor: CATEGORY_COLOR[c.category] }, fill]} />
                      </View>
                    </View>
                  );
                })}
              </Card>
            </>
          ) : null}

          <SectionTitle>{t.byHabit}</SectionTitle>
          <Card style={{ gap: 0, paddingVertical: 4 }}>
            {perHabit.map(({ h, r, s }, i) => (
              <Pressable
                key={h.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/habit/[id]', params: { id: h.id } })}
                style={[styles.habit, { flexDirection: row, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: colors.border }]}
              >
                <View style={[styles.smallIcon, { backgroundColor: h.color + '1A' }]}>
                  <Icon name={h.icon} size={18} color={h.color} noFlip />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Txt size={14} weight="semi" numberOfLines={1}>
                    {app.nameOf(h)}
                  </Txt>
                  <View style={[styles.track, { backgroundColor: colors.cardSoft, height: 6 }]}>
                    <View style={[{ width: `${rate(r)}%`, height: '100%', borderRadius: 3, backgroundColor: h.color }, fill]} />
                  </View>
                </View>
                <View style={{ alignItems: 'center', minWidth: 52 }}>
                  <Num size={14}>{`${rate(r)}%`}</Num>
                  {s > 0 && h.schedule.type !== 'perWeek' ? (
                    <View style={{ flexDirection: row, alignItems: 'center', gap: 2 }}>
                      <Icon name="flame" size={11} color="#F97316" />
                      <Num size={11} color={colors.muted}>
                        {String(s)}
                      </Num>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  segment: { borderRadius: 12, padding: 4, gap: 4 },
  segItem: { flex: 1, borderRadius: 9, paddingVertical: 8, alignItems: 'center' },
  chart: { height: 130, alignItems: 'flex-end', gap: 3, marginTop: 6 },
  barBox: { flex: 1, height: '100%', gap: 4, justifyContent: 'flex-end' },
  barTrack: { flex: 1, borderRadius: 4, justifyContent: 'flex-end', overflow: 'hidden' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  habit: { alignItems: 'center', gap: 10, paddingVertical: 10 },
  smallIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
