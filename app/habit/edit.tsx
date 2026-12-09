import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { TimePicker } from '../../components/TimePicker';
import { Button, Chip, Confirm, Header, Icon, IconButton, Notice, Num, Screen, SectionTitle, Toggle, Txt, textLook, useRow } from '../../components/ui';
import { templateById } from '../../data/library';
import { fmtTime } from '../../lib/format';
import { askPermission, openAppSettings } from '../../lib/notify';
import { categoryName, newId, useApp } from '../../lib/store';
import { CATEGORY_COLOR, CATEGORY_ICON, HABIT_COLORS, HABIT_ICONS } from '../../lib/theme';
import type { Category, Habit, HabitKind, Schedule } from '../../lib/types';
import { CATEGORIES } from '../../lib/types';

const UNITS = ['times', 'glasses', 'pages', 'minutes', 'km'];

export default function EditHabit() {
  const app = useApp();
  const { t, colors, data, rtl, lang } = app;
  const row = useRow();
  const params = useLocalSearchParams<{ id?: string }>();
  const existing = params.id ? data.habits.find((h) => h.id === params.id) : undefined;
  const template = templateById(existing?.templateId);
  const startName = existing ? app.nameOf(existing) : '';

  const [name, setName] = useState(startName);
  const [kind, setKind] = useState<HabitKind>(existing?.kind ?? 'do');
  const [target, setTarget] = useState(existing?.target ?? 8);
  const [unit, setUnit] = useState(existing?.unit ?? 'times');
  const [category, setCategory] = useState<Category>(existing?.category ?? 'general');
  const [icon, setIcon] = useState(existing?.icon ?? 'checkmark-done-outline');
  const [color, setColor] = useState(existing?.color ?? CATEGORY_COLOR.general);
  const [colorTouched, setColorTouched] = useState(!!existing);
  const [schedule, setSchedule] = useState<Schedule>(existing?.schedule ?? { type: 'daily' });
  const [timerOn, setTimerOn] = useState(!!existing?.timerMin);
  const [timerMin, setTimerMin] = useState(existing?.timerMin ?? 10);
  const [reminders, setReminders] = useState<string[]>(existing?.reminders ?? []);
  const [note, setNote] = useState(existing?.note ?? '');
  const [picker, setPicker] = useState(false);
  const [error, setError] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const days = schedule.type === 'days' ? schedule.days : [0, 1, 2, 3, 4, 5, 6];
  const weekOrder = useMemo(() => Array.from({ length: 7 }, (_, i) => (data.settings.weekStart + i) % 7), [data.settings.weekStart]);

  const inputStyle = [styles.input, textLook(lang, 16, 'regular', true), { color: colors.text, backgroundColor: colors.card, borderColor: colors.border, textAlign: rtl ? 'right' : 'left' } as const];

  const pickCategory = (c: Category) => {
    setCategory(c);
    if (!colorTouched) setColor(CATEGORY_COLOR[c]);
  };

  const addReminder = async (time: string) => {
    if (reminders.includes(time)) return;
    const ok = await askPermission(t);
    if (!ok) setBlocked(true);
    setReminders([...reminders, time].sort());
  };

  const save = () => {
    const trimmed = name.trim().slice(0, 80);
    if (!trimmed) {
      setError(t.nameNeeded);
      return;
    }
    if (schedule.type === 'days' && !schedule.days.length) {
      setError(t.pickDays);
      return;
    }
    // A library habit keeps its name in every language unless the user changed it.
    const keepTemplateName = !!template && trimmed === startName && !existing?.name;
    const h: Habit = {
      id: existing?.id ?? newId(),
      name: keepTemplateName ? '' : trimmed,
      templateId: existing?.templateId,
      icon,
      color,
      category,
      kind,
      target: kind === 'count' ? Math.max(1, Math.min(100000, target)) : 1,
      unit: kind === 'count' ? unit : undefined,
      timerMin: kind === 'do' && timerOn ? Math.max(1, Math.min(240, timerMin)) : undefined,
      schedule,
      reminders,
      note: note.trim().slice(0, 300) || undefined,
      createdAt: existing?.createdAt ?? app.day,
      order: existing?.order ?? 0,
      archived: existing?.archived,
      challengeId: existing?.challengeId,
    };
    app.saveHabit(h);
    app.tap('success');
    router.back();
  };

  const stepper = (value: number, set: (n: number) => void, min: number, max: number, step = 1, label?: string) => (
    <View style={{ flexDirection: row, alignItems: 'center', gap: 12 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`-${step}`} onPress={() => set(Math.max(min, value - step))} style={[styles.round, { backgroundColor: colors.cardSoft }]}>
        <Icon name="remove" size={20} />
      </Pressable>
      <View style={{ minWidth: 70, alignItems: 'center' }}>
        {label ? (
          <Txt size={16} weight="bold" center>
            {label}
          </Txt>
        ) : (
          <Num size={20}>{String(value)}</Num>
        )}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`+${step}`} onPress={() => set(Math.min(max, value + step))} style={[styles.round, { backgroundColor: colors.cardSoft }]}>
        <Icon name="add" size={20} />
      </Pressable>
    </View>
  );

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<Header title={existing ? t.editHabit : t.newHabit} />}
      footer={
        <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.bg }]}>
          <Button label={t.save} icon="checkmark" onPress={save} />
        </View>
      }
    >
      {/* Name */}
      <SectionTitle>{t.habitName}</SectionTitle>
      <TextInput
        value={name}
        onChangeText={(v) => {
          setName(v);
          setError('');
        }}
        placeholder={t.habitNamePlaceholder}
        placeholderTextColor={colors.muted}
        maxLength={80}
        style={inputStyle}
        accessibilityLabel={t.habitName}
      />
      {error ? (
        <Txt size={13} color={colors.danger}>
          {error}
        </Txt>
      ) : null}

      {/* Type */}
      <SectionTitle>{t.type}</SectionTitle>
      <View style={[styles.segment, { flexDirection: row, backgroundColor: colors.cardSoft }]}>
        {(['do', 'avoid', 'count'] as HabitKind[]).map((k) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: kind === k }} onPress={() => setKind(k)} style={[styles.segItem, kind === k && { backgroundColor: colors.card }]}>
            <Txt size={14} weight="semi" center color={kind === k ? colors.text : colors.muted}>
              {t[`kind_${k}` as const]}
            </Txt>
          </Pressable>
        ))}
      </View>
      <Txt size={13} color={colors.muted}>
        {t[`kindAbout_${kind}` as const]}
      </Txt>

      {kind === 'count' ? (
        <>
          <SectionTitle>{t.goal}</SectionTitle>
          {stepper(target, setTarget, 1, 100000)}
          <Txt size={13} weight="bold" color={colors.muted}>
            {t.unit}
          </Txt>
          <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8 }}>
            {UNITS.map((u) => (
              <Chip key={u} label={t[`unit_${u}` as 'unit_times']} selected={unit === u} onPress={() => setUnit(u)} />
            ))}
          </View>
        </>
      ) : null}

      {/* Repeat */}
      <SectionTitle>{t.repeat}</SectionTitle>
      <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8 }}>
        <Chip label={t.everyDay} selected={schedule.type === 'daily'} onPress={() => setSchedule({ type: 'daily' })} />
        <Chip label={t.chosenDays} selected={schedule.type === 'days'} onPress={() => setSchedule({ type: 'days', days: schedule.type === 'days' ? schedule.days : [1, 2, 3, 4, 5] })} />
        <Chip label={t.perWeek} selected={schedule.type === 'perWeek'} onPress={() => setSchedule({ type: 'perWeek', times: schedule.type === 'perWeek' ? schedule.times : 3 })} />
      </View>
      {schedule.type === 'days' ? (
        <View style={{ flexDirection: row, justifyContent: 'space-between' }}>
          {weekOrder.map((d) => {
            const on = days.includes(d);
            return (
              <Pressable
                key={d}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={t.wdLong[d]}
                onPress={() => setSchedule({ type: 'days', days: on ? days.filter((x) => x !== d) : [...days, d].sort() })}
                style={[styles.dayBtn, { backgroundColor: on ? color : colors.card, borderColor: on ? color : colors.border }]}
              >
                <Txt size={11} weight="semi" center color={on ? '#fff' : colors.textSoft} numberOfLines={1}>
                  {t.wdShort[d]}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {schedule.type === 'perWeek' ? stepper(schedule.times, (n) => setSchedule({ type: 'perWeek', times: n }), 1, 6, 1, t.timesAWeek(schedule.times)) : null}

      {/* Reminders */}
      <SectionTitle>{t.reminders}</SectionTitle>
      <View style={{ gap: 8 }}>
        {reminders.map((r) => (
          <View key={r} style={[styles.reminder, { flexDirection: row, backgroundColor: colors.card, borderColor: colors.border }]}>
            <Icon name="notifications-outline" size={18} color={colors.accent} />
            <Txt size={16} weight="semi" style={{ flex: 1 }}>
              {fmtTime(r, t, rtl)}
            </Txt>
            <IconButton name="close" label={t.delete} size={18} color={colors.muted} onPress={() => setReminders(reminders.filter((x) => x !== r))} />
          </View>
        ))}
        {reminders.length < 10 ? <Button label={t.addReminder} icon="add" kind="secondary" small onPress={() => setPicker(true)} /> : null}
      </View>

      {/* Timer */}
      {kind === 'do' ? (
        <>
          <View style={{ flexDirection: row, alignItems: 'center', marginTop: 6 }}>
            <View style={{ flex: 1 }}>
              <Txt size={15} weight="semi">
                {t.timer}
              </Txt>
              <Txt size={13} color={colors.muted}>
                {t.timerAbout}
              </Txt>
            </View>
            <Toggle value={timerOn} onChange={setTimerOn} label={t.timer} />
          </View>
          {timerOn ? stepper(timerMin, setTimerMin, 1, 240, 5, t.minutes(timerMin)) : null}
        </>
      ) : null}

      {/* Category */}
      <SectionTitle>{t.category}</SectionTitle>
      <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8 }}>
        {CATEGORIES.map((c) => (
          <Chip key={c} label={categoryName(t, c)} icon={CATEGORY_ICON[c]} color={CATEGORY_COLOR[c]} selected={category === c} onPress={() => pickCategory(c)} />
        ))}
      </View>

      {/* Icon */}
      <SectionTitle>{t.icon}</SectionTitle>
      <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8 }}>
        {HABIT_ICONS.map((ic) => (
          <Pressable key={ic} accessibilityRole="button" accessibilityLabel={ic} accessibilityState={{ selected: icon === ic }} onPress={() => setIcon(ic)} style={[styles.iconCell, { borderColor: icon === ic ? color : colors.border, backgroundColor: icon === ic ? color + '1F' : colors.card }]}>
            <Icon name={ic} size={22} color={icon === ic ? color : colors.textSoft} noFlip />
          </Pressable>
        ))}
      </View>

      {/* Colour */}
      <SectionTitle>{t.color}</SectionTitle>
      <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 10 }}>
        {HABIT_COLORS.map((c) => (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityLabel={c}
            accessibilityState={{ selected: color === c }}
            onPress={() => {
              setColor(c);
              setColorTouched(true);
            }}
            style={[styles.swatch, { backgroundColor: c, borderColor: color === c ? colors.text : 'transparent' }]}
          >
            {color === c ? <Icon name="checkmark" size={18} color="#fff" /> : null}
          </Pressable>
        ))}
      </View>

      {/* Note */}
      <SectionTitle>{t.note}</SectionTitle>
      <TextInput value={note} onChangeText={setNote} placeholder={t.notePlaceholder} placeholderTextColor={colors.muted} maxLength={300} multiline style={[inputStyle, { minHeight: 80, textAlignVertical: 'top' }]} accessibilityLabel={t.note} />

      {existing ? (
        <View style={{ gap: 10, marginTop: 10 }}>
          <Button
            label={existing.archived ? t.resume : t.pause}
            icon={existing.archived ? 'play' : 'pause'}
            kind="secondary"
            onPress={() => {
              app.setArchived(existing.id, !existing.archived);
              router.back();
            }}
          />
          {!existing.archived ? (
            <Txt size={12} color={colors.muted} center>
              {t.pauseAbout}
            </Txt>
          ) : null}
          <Button label={t.deleteHabit} icon="trash-outline" kind="danger" onPress={() => setConfirmDelete(true)} />
        </View>
      ) : null}

      <TimePicker visible={picker} value={reminders[reminders.length - 1] ?? '08:00'} onClose={() => setPicker(false)} onPick={addReminder} />
      <Notice visible={blocked} text={t.notifBlocked} onClose={() => { setBlocked(false); openAppSettings(); }} />
      <Confirm
        visible={confirmDelete}
        text={t.deleteHabitConfirm}
        okLabel={t.delete}
        danger
        onCancel={() => setConfirmDelete(false)}
        onOk={() => {
          setConfirmDelete(false);
          if (existing) app.deleteHabit(existing.id);
          router.dismissTo('/today');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, minHeight: 50 },
  segment: { borderRadius: 12, padding: 4, gap: 4 },
  segItem: { flex: 1, borderRadius: 9, paddingVertical: 8, alignItems: 'center' },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  dayBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  reminder: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4, alignItems: 'center', gap: 10 },
  iconCell: { width: 48, height: 48, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 16, borderTopWidth: StyleSheet.hairlineWidth },
});
