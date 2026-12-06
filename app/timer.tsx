import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Vibration, View } from 'react-native';
import { Button, Header, Icon, Num, Ring, Screen, Txt, useRow } from '../components/ui';
import { isDone } from '../lib/logic';
import { cancelTimerEnd, scheduleTimerEnd } from '../lib/notify';
import { useApp } from '../lib/store';

type Status = 'idle' | 'running' | 'paused' | 'done';

function KeepAwake() {
  useKeepAwake();
  return null;
}

function clock(sec: number) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export default function Timer() {
  const app = useApp();
  const { t, colors, data } = app;
  const row = useRow();
  const params = useLocalSearchParams<{ mode?: string; habit?: string; min?: string }>();
  const habit = params.habit ? data.habits.find((h) => h.id === params.habit) : undefined;
  const mode = habit ? 'habit' : params.mode === 'meditate' ? 'meditate' : 'focus';
  const presets = mode === 'meditate' ? [5, 10, 15, 20] : mode === 'focus' ? [15, 25, 45, 60] : [];
  const startMin = Math.min(240, Math.max(1, Number(params.min) || (mode === 'meditate' ? 10 : 25)));

  const [minutes, setMinutes] = useState(startMin);
  const [status, setStatus] = useState<Status>('idle');
  const [left, setLeft] = useState(startMin * 60);
  const endAt = useRef(0);
  const marked = useRef(false);
  const [markedShown, setMarkedShown] = useState(false);

  const title = habit ? app.nameOf(habit) : mode === 'meditate' ? t.meditation : t.focusTimer;
  const color = habit ? habit.color : mode === 'meditate' ? '#7C4DDB' : '#2F6FED';

  const finish = () => {
    setStatus('done');
    setLeft(0);
    cancelTimerEnd();
    Vibration.vibrate([0, 400, 200, 400]);
    app.tap('success');
    if (habit && habit.kind === 'do' && !marked.current) {
      marked.current = true;
      if (!isDone(habit, data.logs, app.day)) app.setValue(habit.id, app.day, 1);
      setMarkedShown(true);
    }
  };

  // Tick while running.
  useEffect(() => {
    if (status !== 'running') return;
    const id = setInterval(() => {
      const rem = (endAt.current - Date.now()) / 1000;
      if (rem <= 0) finish();
      else setLeft(rem);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // If the app goes to the background, a notification tells the user when time is up.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (status !== 'running') return;
      if (s === 'active') cancelTimerEnd();
      else scheduleTimerEnd((endAt.current - Date.now()) / 1000, t, `${title} · ${t.timeUp}`);
    });
    return () => sub.remove();
  }, [status, t, title]);

  useEffect(() => () => void cancelTimerEnd(), []);

  const start = () => {
    endAt.current = Date.now() + left * 1000;
    setStatus('running');
    app.tap();
  };
  const pause = () => {
    setLeft((endAt.current - Date.now()) / 1000);
    setStatus('paused');
    app.tap();
  };
  const reset = () => {
    setStatus('idle');
    setLeft(minutes * 60);
    marked.current = false;
    setMarkedShown(false);
  };
  const choose = (m: number) => {
    const v = Math.min(240, Math.max(1, m));
    setMinutes(v);
    setLeft(v * 60);
  };

  const total = minutes * 60;
  const progress = status === 'done' ? 1 : 1 - left / total;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {status === 'running' ? <KeepAwake /> : null}
      <Screen header={<Header title={title} />}>
        <View style={{ alignItems: 'center', marginTop: 20, gap: 10 }}>
          <Ring size={250} stroke={12} progress={progress} color={color} track={colors.cardSoft}>
            {status === 'done' ? (
              <View style={{ alignItems: 'center', gap: 6 }}>
                <Icon name="checkmark-circle" size={56} color={color} />
                <Txt size={18} weight="bold" center>
                  {t.timeUp}
                </Txt>
              </View>
            ) : (
              <Num size={54}>{clock(left)}</Num>
            )}
          </Ring>
          {status === 'done' ? (
            <Txt size={15} color={colors.textSoft} center>
              {markedShown ? `${t.timeUpText} ${t.markedDone}.` : t.timeUpText}
            </Txt>
          ) : status === 'running' ? (
            <Txt size={13} color={colors.muted} center>
              {t.keepScreenOn}
            </Txt>
          ) : null}
        </View>

        {status === 'idle' ? (
          <View style={{ gap: 12, marginTop: 10 }}>
            {presets.length ? (
              <View style={{ flexDirection: row, justifyContent: 'center', gap: 10 }}>
                {presets.map((m) => (
                  <Pressable key={m} accessibilityRole="button" accessibilityState={{ selected: minutes === m }} onPress={() => choose(m)} style={[styles.preset, { borderColor: minutes === m ? color : colors.border, backgroundColor: minutes === m ? color + '1A' : colors.card }]}>
                    <Num size={18} color={minutes === m ? color : colors.text}>
                      {String(m)}
                    </Num>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <View style={{ flexDirection: row, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
              <Pressable accessibilityRole="button" accessibilityLabel="-5" onPress={() => choose(minutes - 5)} style={[styles.round, { backgroundColor: colors.cardSoft }]}>
                <Icon name="remove" size={22} />
              </Pressable>
              <Txt size={16} weight="semi">
                {t.minutes(minutes)}
              </Txt>
              <Pressable accessibilityRole="button" accessibilityLabel="+5" onPress={() => choose(minutes + 5)} style={[styles.round, { backgroundColor: colors.cardSoft }]}>
                <Icon name="add" size={22} />
              </Pressable>
            </View>
          </View>
        ) : null}

        <View style={{ flexDirection: row, gap: 10, marginTop: 16 }}>
          {status === 'idle' ? <Button label={t.start} icon="play" onPress={start} style={{ flex: 1 }} /> : null}
          {status === 'running' ? (
            <>
              <Button label={t.reset} kind="secondary" onPress={reset} style={{ flex: 1 }} />
              <Button label={t.pauseBtn} icon="pause" onPress={pause} style={{ flex: 2 }} />
            </>
          ) : null}
          {status === 'paused' ? (
            <>
              <Button label={t.reset} kind="secondary" onPress={reset} style={{ flex: 1 }} />
              <Button label={t.resumeBtn} icon="play" onPress={start} style={{ flex: 2 }} />
            </>
          ) : null}
          {status === 'done' ? (
            <>
              <Button label={t.reset} kind="secondary" icon="refresh" onPress={reset} style={{ flex: 1 }} />
              <Button label={t.close} onPress={() => (router.canGoBack() ? router.back() : router.replace('/today'))} style={{ flex: 1 }} />
            </>
          ) : null}
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  preset: { width: 64, height: 48, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  round: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
});
