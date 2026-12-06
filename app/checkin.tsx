import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, EmptyState, Header, Icon, Num, Screen, Txt, useRow } from '../components/ui';
import { dueOn, isDoneValue, valueOf } from '../lib/logic';
import { useApp } from '../lib/store';

export default function CheckIn() {
  const app = useApp();
  const { t, colors, data, habits, day } = app;
  const row = useRow();
  const due = useMemo(() => habits.filter((h) => dueOn(h, data.logs, day, data.settings.weekStart)), [habits, data.logs, day, data.settings.weekStart]);
  const [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries(due.map((h) => [h.id, valueOf(data.logs, day, h.id)])));
  const [saved, setSaved] = useState<string | null>(null);

  const set = (id: string, v: number) => {
    setVals((p) => ({ ...p, [id]: v }));
    app.tap();
  };

  const save = () => {
    app.saveCheckIn(day, vals);
    const d = due.filter((h) => isDoneValue(h, vals[h.id] ?? 0)).length;
    setSaved(t.checkInSaved(d, due.length));
    app.tap('success');
  };

  if (saved) {
    return (
      <Screen header={<Header title={t.checkInCardTitle} />}>
        <EmptyState icon="checkmark-circle" title={t.checkInCardTitle} text={saved} />
        <Button label={t.done} onPress={() => (router.canGoBack() ? router.back() : router.replace('/today'))} />
      </Screen>
    );
  }

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<Header title={t.checkInCardTitle} />}
      footer={
        due.length ? (
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Button label={t.saveCheckIn} icon="checkmark" onPress={save} />
          </View>
        ) : null
      }
    >
      <Txt size={22} weight="bold">
        {t.checkInTitle}
      </Txt>
      <Txt size={14} color={colors.muted}>
        {t.checkInText}
      </Txt>
      {!due.length ? <EmptyState icon="moon-outline" title={t.checkInEmpty} /> : null}
      {due.map((h) => {
        const v = vals[h.id] ?? 0;
        const yes = isDoneValue(h, v);
        const no = h.kind === 'avoid' ? v === -1 : false;
        return (
          <View key={h.id} style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={{ flexDirection: row, alignItems: 'center', gap: 10 }}>
              <View style={[styles.icon, { backgroundColor: h.color + '1F' }]}>
                <Icon name={h.icon} size={20} color={h.color} noFlip />
              </View>
              <Txt size={16} weight="semi" style={{ flex: 1 }}>
                {app.nameOf(h)}
              </Txt>
            </View>
            {h.kind === 'count' ? (
              <View style={{ flexDirection: row, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <Pressable accessibilityRole="button" accessibilityLabel="-1" onPress={() => set(h.id, Math.max(0, v - 1))} style={[styles.round, { backgroundColor: colors.cardSoft }]}>
                  <Icon name="remove" size={20} />
                </Pressable>
                <Num size={20} color={yes ? h.color : colors.text}>{`${Math.max(0, v)} / ${h.target}`}</Num>
                <Pressable accessibilityRole="button" accessibilityLabel="+1" onPress={() => set(h.id, Math.max(0, v) + 1)} style={[styles.round, { backgroundColor: colors.cardSoft }]}>
                  <Icon name="add" size={20} />
                </Pressable>
              </View>
            ) : (
              <View style={{ flexDirection: row, gap: 8 }}>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ selected: yes }}
                  onPress={() => set(h.id, yes ? 0 : 1)}
                  style={[styles.choice, { flexDirection: row, borderColor: yes ? h.color : colors.border, backgroundColor: yes ? h.color : colors.card }]}
                >
                  <Icon name="checkmark" size={18} color={yes ? '#fff' : colors.muted} />
                  <Txt size={14} weight="semi" color={yes ? '#fff' : colors.text}>
                    {h.kind === 'avoid' ? t.avoided : t.didIt}
                  </Txt>
                </Pressable>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ selected: h.kind === 'avoid' ? no : !yes }}
                  onPress={() => set(h.id, h.kind === 'avoid' ? (no ? 0 : -1) : 0)}
                  style={[
                    styles.choice,
                    { flexDirection: row, borderColor: colors.border, backgroundColor: colors.card },
                    h.kind === 'avoid' && no && { borderColor: colors.danger, backgroundColor: colors.dangerTint },
                  ]}
                >
                  <Icon name="close" size={18} color={h.kind === 'avoid' && no ? colors.danger : colors.muted} />
                  <Txt size={14} weight="semi" color={h.kind === 'avoid' && no ? colors.danger : colors.text}>
                    {h.kind === 'avoid' ? t.slipped : t.notToday}
                  </Txt>
                </Pressable>
              </View>
            )}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { borderWidth: 1, borderRadius: 16, padding: 12, gap: 10 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  round: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  choice: { flex: 1, borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', gap: 6 },
  footer: { padding: 16, borderTopWidth: StyleSheet.hairlineWidth },
});
