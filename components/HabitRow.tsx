import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { currentStreak, isDoneValue, valueOf, weekCount } from '../lib/logic';
import { useApp } from '../lib/store';
import type { Habit } from '../lib/types';
import { Icon, Num, Ring, Txt, useRow } from './ui';

/** One habit in the Today list. Every action is one tap. */
export function HabitRow({ h, day, editable }: { h: Habit; day: string; editable: boolean }) {
  const app = useApp();
  const { colors, t, data, tap } = app;
  const row = useRow();
  const v = valueOf(data.logs, day, h.id);
  const done = isDoneValue(h, v);
  const slipped = h.kind === 'avoid' && v === -1;
  const ws = data.settings.weekStart;

  let sub = '';
  if (h.schedule.type === 'perWeek') sub = t.weekProgress(weekCount(h, data.logs, day, ws), h.schedule.times);
  else {
    const s = currentStreak(h, data.logs, ws, day);
    if (s > 0) sub = t.streakDays(s);
  }
  if (h.kind === 'count') sub = `${Math.max(0, v)} / ${h.target} ${app.unitOf(h)}` + (sub ? ` · ${sub}` : '');
  if (slipped) sub = t.slippedNote;

  const toggle = () => {
    if (!editable) return;
    app.toggle(h, day);
    tap(done ? 'light' : 'success');
  };

  const openDetails = () => router.push({ pathname: '/habit/[id]', params: { id: h.id } });

  return (
    <View style={[styles.row, { flexDirection: row, backgroundColor: colors.card, borderColor: done ? h.color + '66' : colors.border }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${app.nameOf(h)}, ${t.details}`} onPress={openDetails} style={[styles.main, { flexDirection: row }]}>
        <View style={[styles.iconWrap, { backgroundColor: h.color + (app.isDark ? '33' : '1A') }]}>
          <Icon name={h.icon} size={22} color={h.color} />
        </View>
        <View style={{ flex: 1, gap: 1 }}>
          <Txt size={16} weight="semi" numberOfLines={2} color={done ? colors.muted : colors.text} style={done ? { textDecorationLine: 'line-through' } : undefined}>
            {app.nameOf(h)}
          </Txt>
          {sub ? (
            <View style={{ flexDirection: row, alignItems: 'center', gap: 4 }}>
              {!slipped && h.kind !== 'count' && h.schedule.type !== 'perWeek' ? <Icon name="flame" size={13} color="#F97316" /> : null}
              <Txt size={13} color={slipped ? colors.danger : colors.muted} numberOfLines={1}>
                {sub}
              </Txt>
            </View>
          ) : h.kind === 'avoid' ? (
            <Txt size={13} color={colors.muted}>
              {t.avoidLabel}
            </Txt>
          ) : null}
        </View>
      </Pressable>

      {h.timerMin && h.kind === 'do' && !done && editable ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.startTimer}
          onPress={() => router.push({ pathname: '/timer', params: { habit: h.id, min: String(h.timerMin) } })}
          hitSlop={4}
          style={[styles.smallBtn, { backgroundColor: colors.cardSoft }]}
        >
          <Icon name="play" size={16} color={colors.textSoft} />
        </Pressable>
      ) : null}

      {h.kind === 'count' ? (
        <View style={{ flexDirection: row, alignItems: 'center', gap: 6 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="-1"
            disabled={!editable || v <= 0}
            onPress={() => {
              app.addCount(h, day, -1);
              tap();
            }}
            hitSlop={4}
            style={[styles.smallBtn, { backgroundColor: colors.cardSoft, opacity: !editable || v <= 0 ? 0.35 : 1 }]}
          >
            <Icon name="remove" size={18} color={colors.textSoft} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="+1"
            disabled={!editable}
            onPress={() => {
              app.addCount(h, day, 1);
              tap(v + 1 === h.target ? 'success' : 'light');
            }}
            hitSlop={4}
          >
            <Ring size={46} stroke={5} progress={Math.max(0, v) / Math.max(1, h.target)} color={h.color} track={colors.cardSoft}>
              {done ? <Icon name="checkmark" size={22} color={h.color} /> : <Num size={13} color={colors.textSoft}>{`${Math.max(0, v)}`}</Num>}
            </Ring>
          </Pressable>
        </View>
      ) : h.kind === 'avoid' ? (
        <View style={{ flexDirection: row, alignItems: 'center', gap: 6 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.slipped}
            accessibilityState={{ selected: slipped }}
            disabled={!editable}
            onPress={() => {
              app.slip(h, day);
              tap('warn');
            }}
            hitSlop={4}
            style={[styles.check, { borderColor: slipped ? colors.danger : colors.border, backgroundColor: slipped ? colors.danger : 'transparent', width: 38, height: 38 }]}
          >
            <Icon name="close" size={18} color={slipped ? '#fff' : colors.muted} />
          </Pressable>
          <CheckButton done={done} color={h.color} label={t.avoided} onPress={toggle} disabled={!editable} />
        </View>
      ) : (
        <CheckButton done={done} color={h.color} label={t.done} onPress={toggle} disabled={!editable} />
      )}
    </View>
  );
}

export function CheckButton({ done, color, label, onPress, disabled }: { done: boolean; color: string; label: string; onPress: () => void; disabled?: boolean }) {
  const { colors } = useApp();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: done, disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.check, { borderColor: done ? color : colors.border, backgroundColor: done ? color : 'transparent' }, pressed && { transform: [{ scale: 0.92 }] }, disabled && { opacity: 0.5 }]}
    >
      {done ? <Icon name="checkmark" size={24} color="#fff" /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 12 },
  main: { flex: 1, alignItems: 'center', gap: 12 },
  iconWrap: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  check: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  smallBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
