import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { HabitRow } from '../../components/HabitRow';
import { SeriousStrip } from '../../components/SeriousStrip';
import { Card, EmptyState, Icon, IconButton, ListRow, Num, Ring, Screen, SectionTitle, Sheet, Txt, textLook, useRow } from '../../components/ui';
import { addDays, parseKey, weekStartOf } from '../../lib/dates';
import { fmtDay, fmtRelative } from '../../lib/format';
import { dayScore, dueOn, isDone } from '../../lib/logic';
import { useApp } from '../../lib/store';

export default function Today() {
  const app = useApp();
  const { t, colors, data, day: today, habits, rtl } = app;
  const row = useRow();
  const [day, setDay] = useState(today);
  const [addOpen, setAddOpen] = useState(false);
  const [task, setTask] = useState('');
  const ws = data.settings.weekStart;

  // Follow the real date when midnight passes, unless the user is looking at another day.
  const [lastToday, setLastToday] = useState(today);
  if (lastToday !== today) {
    setLastToday(today);
    if (day === lastToday) setDay(today);
  }

  const due = useMemo(() => habits.filter((h) => dueOn(h, data.logs, day, ws)), [habits, data.logs, day, ws]);
  const doneN = due.filter((h) => isDone(h, data.logs, day)).length;
  const share = due.length ? doneN / due.length : 0;
  const editable = day <= today;
  const isToday = day === today;

  const weekStart = weekStartOf(day, ws);
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const tasks = data.todos.filter((x) => x.date === day || (isToday && !x.done && (!x.date || x.date < today)));

  const hour = new Date().getHours();
  const showCheckIn = isToday && data.settings.checkIn && due.length > 0 && hour >= 17;
  const checkedIn = data.checkIns.includes(today);

  const message = !due.length ? '' : doneN === due.length ? t.allDone : share >= 0.6 ? t.almostThere : doneN > 0 ? t.niceStart : t.keepGoing;

  const submitTask = () => {
    if (!task.trim()) return;
    app.addTodo(task, day);
    setTask('');
    app.tap();
  };

  return (
    <Screen>
      {/* Title and add button */}
      <View style={{ flexDirection: row, alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Txt size={26} weight="bold">
            {fmtRelative(day, t)}
          </Txt>
          {day === today || day === addDays(today, -1) || day === addDays(today, 1) ? (
            <Txt size={14} color={colors.muted}>
              {fmtDay(day, t)}
            </Txt>
          ) : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t.addHabit} onPress={() => setAddOpen(true)} style={[styles.addBtn, { backgroundColor: colors.accent }]}>
          <Icon name="add" size={26} color={colors.accentText} />
        </Pressable>
      </View>

      {/* Week strip */}
      <View style={{ flexDirection: row, alignItems: 'center', gap: 0, marginHorizontal: -8 }}>
        <IconButton name="chevron-back" label="-7" size={18} onPress={() => setDay(addDays(day, -7))} />
        <View style={{ flex: 1, flexDirection: row, justifyContent: 'space-between', gap: 2 }}>
          {week.map((k) => {
            const sel = k === day;
            const future = k > today;
            const sc = future ? null : dayScore(habits, data.logs, k, ws);
            const d = parseKey(k);
            return (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityState={{ selected: sel }}
                accessibilityLabel={fmtDay(k, t)}
                onPress={() => setDay(k)}
                style={[styles.dayCell, { backgroundColor: sel ? colors.accent : 'transparent' }]}
              >
                <Txt size={11} weight="semi" center color={sel ? colors.accentText : colors.muted} numberOfLines={1}>
                  {t.wdShort[d.getDay()]}
                </Txt>
                <Num size={16} color={sel ? colors.accentText : k === today ? colors.accent : future ? colors.muted : colors.text}>
                  {String(d.getDate())}
                </Num>
                <View style={[styles.scoreDot, { backgroundColor: sc === null ? 'transparent' : sc >= 1 ? (sel ? colors.accentText : colors.good) : sc > 0 ? '#F5A524' : sel ? colors.accentText + '55' : colors.border }]} />
              </Pressable>
            );
          })}
        </View>
        <IconButton name="chevron-forward" label="+7" size={18} disabled={addDays(weekStart, 7) > today} onPress={() => setDay(addDays(day, 7) > today ? today : addDays(day, 7))} />
      </View>

      {/* Progress */}
      {due.length ? (
        <Card style={{ flexDirection: row, alignItems: 'center', gap: 14 }}>
          <Ring size={64} stroke={7} progress={share} color={colors.accent} track={colors.cardSoft}>
            <Num size={15}>{`${Math.round(share * 100)}%`}</Num>
          </Ring>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt size={17} weight="bold">
              {t.doneOf(doneN, due.length)}
            </Txt>
            <Txt size={14} color={colors.muted}>
              {message}
            </Txt>
          </View>
        </Card>
      ) : null}

      {habits.length ? <SeriousStrip /> : null}

      {!isToday ? (
        <View style={[styles.banner, { flexDirection: row, backgroundColor: colors.cardSoft }]}>
          <Icon name={editable ? 'time-outline' : 'hourglass-outline'} size={16} color={colors.muted} />
          <Txt size={13} color={colors.muted} style={{ flex: 1 }}>
            {editable ? t.pastDayNote : t.futureDayNote}
          </Txt>
          <Pressable onPress={() => setDay(today)} hitSlop={8}>
            <Txt size={13} weight="bold" color={colors.accent}>
              {t.todayTitle}
            </Txt>
          </Pressable>
        </View>
      ) : null}

      {showCheckIn ? (
        <Card onPress={checkedIn ? undefined : () => router.push('/checkin')} label={t.checkInCardTitle} style={{ flexDirection: row, alignItems: 'center', gap: 12, backgroundColor: colors.accentTint, borderColor: colors.accentTint }}>
          <Icon name={checkedIn ? 'checkmark-circle' : 'moon-outline'} size={26} color={colors.accent} />
          <View style={{ flex: 1 }}>
            <Txt size={16} weight="bold">
              {checkedIn ? t.checkInDoneCard : t.checkInCardTitle}
            </Txt>
            {!checkedIn ? (
              <Txt size={13} color={colors.textSoft}>
                {t.checkInCardText}
              </Txt>
            ) : null}
          </View>
          {!checkedIn ? <Icon name="chevron-forward" size={18} color={colors.accent} /> : null}
        </Card>
      ) : null}

      {/* Habits */}
      {!habits.length ? (
        <EmptyState icon="footsteps-outline" title={t.noHabitsTitle} text={t.noHabitsText}>
          <View style={{ flexDirection: row, gap: 8, marginTop: 8 }}>
            <Pressable onPress={() => router.push('/habit/edit')} style={[styles.pillBtn, { backgroundColor: colors.accent }]}>
              <Txt size={14} weight="semi" color={colors.accentText}>
                {t.addHabit}
              </Txt>
            </Pressable>
            <Pressable onPress={() => router.navigate('/explore')} style={[styles.pillBtn, { backgroundColor: colors.cardSoft }]}>
              <Txt size={14} weight="semi">
                {t.startChallenge}
              </Txt>
            </Pressable>
          </View>
        </EmptyState>
      ) : !due.length ? (
        <Txt size={14} color={colors.muted} center style={{ paddingVertical: 16 }}>
          {t.nothingDue}
        </Txt>
      ) : (
        <View style={{ gap: 10 }}>
          {due.map((h) => (
            <HabitRow key={h.id} h={h} day={day} editable={editable} />
          ))}
        </View>
      )}

      {/* Tasks */}
      <SectionTitle>{t.tasks}</SectionTitle>
      <Card style={{ gap: 4, paddingVertical: 6 }}>
        {tasks.map((x) => (
          <View key={x.id} style={{ flexDirection: row, alignItems: 'center', gap: 10, paddingVertical: 6 }}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: x.done }}
              accessibilityLabel={x.text}
              onPress={() => {
                app.toggleTodo(x.id);
                app.tap(x.done ? 'light' : 'success');
              }}
              hitSlop={8}
            >
              <Icon name={x.done ? 'checkbox' : 'square-outline'} size={24} color={x.done ? colors.accent : colors.muted} />
            </Pressable>
            <Txt size={15} style={[{ flex: 1 }, x.done && { textDecorationLine: 'line-through', color: colors.muted }]}>
              {x.text}
            </Txt>
            {x.date && x.date < day && !x.done ? <Icon name="alert-circle-outline" size={16} color={colors.warn} /> : null}
            <IconButton name="trash-outline" label={t.delete} size={18} color={colors.muted} onPress={() => app.deleteTodo(x.id)} />
          </View>
        ))}
        {!tasks.length ? (
          <Txt size={14} color={colors.muted} style={{ paddingVertical: 6 }}>
            {t.noTasks}
          </Txt>
        ) : null}
        <View style={{ flexDirection: row, alignItems: 'center', gap: 8, paddingTop: 4 }}>
          <TextInput
            value={task}
            onChangeText={setTask}
            placeholder={t.taskPlaceholder}
            placeholderTextColor={colors.muted}
            maxLength={200}
            returnKeyType="done"
            onSubmitEditing={submitTask}
            accessibilityLabel={t.addTask}
            style={[
              styles.input,
              textLook(app.lang, 15, 'regular', true),
              { color: colors.text, backgroundColor: colors.cardSoft, textAlign: rtl ? 'right' : 'left', paddingTop: app.lang === 'ur' ? 4 : 8 },
            ]}
          />
          <IconButton name="add" label={t.addTask} color={colors.accent} onPress={submitTask} disabled={!task.trim()} />
        </View>
      </Card>

      {/* Add sheet */}
      <Sheet visible={addOpen} onClose={() => setAddOpen(false)} title={t.addSheetTitle}>
        <ListRow
          icon="create-outline"
          title={t.addOwn}
          sub={t.addOwnText}
          onPress={() => {
            setAddOpen(false);
            router.push('/habit/edit');
          }}
        />
        <ListRow
          icon="bulb-outline"
          title={t.addFromIdeas}
          sub={t.addFromIdeasText}
          onPress={() => {
            setAddOpen(false);
            router.navigate({ pathname: '/explore', params: { tab: 'ideas' } });
          }}
        />
        <ListRow
          icon="trophy-outline"
          title={t.addChallenge}
          sub={t.addChallengeText}
          onPress={() => {
            setAddOpen(false);
            router.navigate({ pathname: '/explore', params: { tab: 'challenges' } });
          }}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  addBtn: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  dayCell: { flex: 1, maxWidth: 46, alignItems: 'center', borderRadius: 14, paddingVertical: 6, gap: 1 },
  scoreDot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  banner: { borderRadius: 12, padding: 10, alignItems: 'center', gap: 8 },
  pillBtn: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  input: { flex: 1, borderRadius: 12, paddingHorizontal: 12, minHeight: 44 },
});
