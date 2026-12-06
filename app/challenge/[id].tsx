import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Card, Confirm, EmptyState, Header, Icon, Num, Screen, SectionTitle, Txt, useRow } from '../../components/ui';
import { challengeById, pick, templateById } from '../../data/library';
import { addDays, daysBetween } from '../../lib/dates';
import { isDone } from '../../lib/logic';
import { challengeState, useApp } from '../../lib/store';
import { CATEGORY_COLOR } from '../../lib/theme';

export default function ChallengeScreen() {
  const app = useApp();
  const { t, colors, data, lang, day } = app;
  const row = useRow();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ch = challengeById(id);
  const [leaving, setLeaving] = useState(false);
  const [justStarted, setJustStarted] = useState(false);

  if (!ch) {
    return (
      <Screen header={<Header title={t.challenges} />}>
        <EmptyState icon="alert-circle-outline" title={t.notFound} />
      </Screen>
    );
  }

  const run = data.challenges.find((r) => r.id === ch.id);
  const st = challengeState(run, ch.days, day);
  const col = CATEGORY_COLOR[ch.category];
  const habits = run ? run.habitIds.map((hid) => data.habits.find((h) => h.id === hid)).filter((h): h is NonNullable<typeof h> => !!h) : [];
  const elapsed = run ? Math.min(ch.days, daysBetween(run.startedAt, day) + 1) : 0;

  // A day counts as complete when every habit in the challenge was done that day.
  const dayDone = (k: string) => habits.length > 0 && habits.every((h) => isDone(h, data.logs, k));
  const fullDays = run ? Array.from({ length: elapsed }, (_, i) => addDays(run.startedAt, i)).filter(dayDone).length : 0;

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<Header title={pick(ch.title, lang)} />}
      footer={
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          {st === 'active' ? (
            <Button label={t.leaveChallenge} kind="secondary" onPress={() => setLeaving(true)} />
          ) : (
            <Button
              label={st === 'none' ? t.startThis : t.startAgain}
              icon="play"
              onPress={() => {
                app.startChallenge(ch.id);
                app.tap('success');
                setJustStarted(true);
              }}
            />
          )}
        </View>
      }
    >
      <View style={{ alignItems: 'center', gap: 10, marginTop: 6 }}>
        <View style={[styles.bigIcon, { backgroundColor: col + '1F' }]}>
          <Icon name={ch.icon} size={40} color={col} />
        </View>
        <Txt size={22} weight="bold" center>
          {pick(ch.title, lang)}
        </Txt>
        <Txt size={15} color={colors.textSoft} center>
          {pick(ch.about, lang)}
        </Txt>
        <View style={[styles.badge, { backgroundColor: col + '1A' }]}>
          <Txt size={13} weight="bold" color={col}>
            {t.days(ch.days)}
          </Txt>
        </View>
      </View>

      {justStarted && st === 'active' ? (
        <View style={[styles.banner, { flexDirection: row, backgroundColor: colors.goodTint }]}>
          <Icon name="checkmark-circle" size={20} color={colors.good} />
          <Txt size={14} color={colors.text} style={{ flex: 1 }}>
            {t.challengeStarted}
          </Txt>
          <Pressable onPress={() => router.navigate('/today')} hitSlop={8}>
            <Txt size={14} weight="bold" color={colors.accent}>
              {t.todayTitle}
            </Txt>
          </Pressable>
        </View>
      ) : null}

      {st === 'active' || st === 'done' ? (
        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: row, alignItems: 'center', justifyContent: 'space-between' }}>
            <Txt size={16} weight="bold" color={st === 'done' ? colors.good : colors.text}>
              {st === 'done' ? t.challengeDone : t.dayOf(elapsed, ch.days)}
            </Txt>
            <Num size={15} color={col}>{`${fullDays}/${ch.days}`}</Num>
          </View>
          <View style={[styles.track, { backgroundColor: colors.cardSoft }]}>
            <View style={{ width: `${Math.round((elapsed / ch.days) * 100)}%`, height: '100%', borderRadius: 4, backgroundColor: col, alignSelf: app.rtl ? 'flex-end' : 'flex-start' }} />
          </View>
          <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 5 }}>
            {Array.from({ length: ch.days }, (_, i) => {
              const k = run ? addDays(run.startedAt, i) : '';
              const past = i < elapsed;
              const full = past && dayDone(k);
              const isNow = run && k === day;
              return <View key={i} style={[styles.dayDot, { backgroundColor: full ? col : past ? col + '33' : colors.cardSoft, borderColor: isNow ? col : 'transparent' }]} />;
            })}
          </View>
          <Txt size={12} color={colors.muted}>
            {t.challengeDaysHint}
          </Txt>
        </Card>
      ) : null}

      <SectionTitle>{t.challengeHabits}</SectionTitle>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {ch.habits.map((tid, i) => {
          const tp = templateById(tid);
          if (!tp) return null;
          const c = CATEGORY_COLOR[tp.category];
          return (
            <View key={tid} style={[styles.habit, { flexDirection: row, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: colors.border }]}>
              <View style={[styles.smallIcon, { backgroundColor: c + '1A' }]}>
                <Icon name={tp.icon} size={18} color={c} noFlip />
              </View>
              <Txt size={15} weight="semi" style={{ flex: 1 }}>
                {pick(tp.names, lang)}
              </Txt>
            </View>
          );
        })}
      </Card>

      {ch.category === 'testo' || ch.category === 'food' ? (
        <View style={[styles.banner, { flexDirection: row, backgroundColor: colors.cardSoft, alignItems: 'flex-start' }]}>
          <Icon name="information-circle-outline" size={18} color={colors.muted} />
          <Txt size={13} color={colors.muted} style={{ flex: 1 }}>
            {t.healthNote}
          </Txt>
        </View>
      ) : null}

      <Confirm
        visible={leaving}
        text={t.leaveConfirm}
        okLabel={t.leaveChallenge}
        danger
        onCancel={() => setLeaving(false)}
        onOk={() => {
          setLeaving(false);
          app.leaveChallenge(ch.id);
          setJustStarted(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bigIcon: { width: 80, height: 80, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  badge: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  banner: { borderRadius: 12, padding: 12, alignItems: 'center', gap: 8 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  dayDot: { width: 18, height: 18, borderRadius: 5, borderWidth: 2 },
  habit: { alignItems: 'center', gap: 10, paddingVertical: 10 },
  smallIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 16, borderTopWidth: StyleSheet.hairlineWidth },
});
