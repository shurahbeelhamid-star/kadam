import { useKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { Button, Header, Icon, Num, Screen, Txt, useRow } from '../components/ui';
import { useApp } from '../lib/store';

type Phase = { kind: 'in' | 'hold' | 'out'; sec: number };
const PATTERNS: Record<'box' | 'relax', Phase[]> = {
  box: [
    { kind: 'in', sec: 4 },
    { kind: 'hold', sec: 4 },
    { kind: 'out', sec: 4 },
    { kind: 'hold', sec: 4 },
  ],
  relax: [
    { kind: 'in', sec: 4 },
    { kind: 'hold', sec: 7 },
    { kind: 'out', sec: 8 },
  ],
};
const COLOR = '#0E8A5F';

function KeepAwake() {
  useKeepAwake();
  return null;
}

export default function Breathe() {
  const app = useApp();
  const { t, colors } = app;
  const row = useRow();
  const [pattern, setPattern] = useState<'box' | 'relax'>('box');
  const [minutes, setMinutes] = useState(3);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [phase, setPhase] = useState<Phase | null>(null);
  const [count, setCount] = useState(0);
  const scale = useRef(new Animated.Value(0.55)).current;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const endAt = useRef(0);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    scale.stopAnimation();
  };

  useEffect(() => clear, []); // eslint-disable-line react-hooks/exhaustive-deps

  const runPhase = (list: Phase[], i: number) => {
    // Stop at the end of a full breath once the time is up.
    if (i === 0 && Date.now() >= endAt.current) {
      setRunning(false);
      setFinished(true);
      setPhase(null);
      Animated.timing(scale, { toValue: 0.55, duration: 600, useNativeDriver: true }).start();
      app.tap('success');
      return;
    }
    const p = list[i];
    setPhase(p);
    setCount(p.sec);
    app.tap();
    if (p.kind !== 'hold') {
      Animated.timing(scale, { toValue: p.kind === 'in' ? 1 : 0.55, duration: p.sec * 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }).start();
    }
    for (let s = 1; s < p.sec; s++) timers.current.push(setTimeout(() => setCount(p.sec - s), s * 1000));
    timers.current.push(setTimeout(() => runPhase(list, (i + 1) % list.length), p.sec * 1000));
  };

  const start = () => {
    clear();
    setFinished(false);
    endAt.current = Date.now() + minutes * 60 * 1000;
    setRunning(true);
    scale.setValue(0.55);
    runPhase(PATTERNS[pattern], 0);
  };

  const stop = () => {
    clear();
    setRunning(false);
    setPhase(null);
    Animated.timing(scale, { toValue: 0.55, duration: 400, useNativeDriver: true }).start();
  };

  const label = !phase ? '' : phase.kind === 'in' ? t.breathIn : phase.kind === 'out' ? t.breathOut : t.hold;

  return (
    <Screen header={<Header title={t.breathing} />}>
      {running ? <KeepAwake /> : null}
      <View style={styles.stage}>
        <Animated.View style={[styles.glow, { backgroundColor: COLOR + '22', transform: [{ scale }] }]} />
        <Animated.View style={[styles.circle, { backgroundColor: COLOR + '55', transform: [{ scale }] }]} />
        <View style={styles.centerText}>
          {phase ? (
            <>
              <Txt size={24} weight="bold" center>
                {label}
              </Txt>
              <Num size={34} color={COLOR}>
                {String(count)}
              </Num>
            </>
          ) : finished ? (
            <>
              <Icon name="checkmark-circle" size={48} color={COLOR} />
              <Txt size={16} weight="semi" center>
                {t.timeUpText}
              </Txt>
            </>
          ) : (
            <Icon name="leaf-outline" size={44} color={COLOR} />
          )}
        </View>
      </View>

      {!running ? (
        <View style={{ gap: 10 }}>
          <Txt size={13} weight="bold" color={colors.muted}>
            {t.pattern}
          </Txt>
          <View style={{ flexDirection: row, gap: 10 }}>
            {(['box', 'relax'] as const).map((k) => (
              <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: pattern === k }} onPress={() => setPattern(k)} style={[styles.option, { borderColor: pattern === k ? COLOR : colors.border, backgroundColor: pattern === k ? COLOR + '14' : colors.card }]}>
                <Txt size={14} weight="semi" center color={pattern === k ? COLOR : colors.text}>
                  {k === 'box' ? t.patternBox : t.pattern478}
                </Txt>
              </Pressable>
            ))}
          </View>
          <Txt size={13} weight="bold" color={colors.muted}>
            {t.length}
          </Txt>
          <View style={{ flexDirection: row, gap: 10 }}>
            {[1, 3, 5].map((m) => (
              <Pressable key={m} accessibilityRole="button" accessibilityState={{ selected: minutes === m }} onPress={() => setMinutes(m)} style={[styles.option, { borderColor: minutes === m ? COLOR : colors.border, backgroundColor: minutes === m ? COLOR + '14' : colors.card }]}>
                <Txt size={14} weight="semi" center color={minutes === m ? COLOR : colors.text}>
                  {t.minutes(m)}
                </Txt>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <Txt size={13} color={colors.muted} center>
          {t.keepScreenOn}
        </Txt>
      )}

      {running ? <Button label={t.stopBtn} kind="secondary" icon="stop" onPress={stop} /> : <Button label={t.start} icon="play" onPress={start} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { height: 300, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: 290, height: 290, borderRadius: 145 },
  circle: { position: 'absolute', width: 230, height: 230, borderRadius: 115 },
  centerText: { alignItems: 'center', gap: 4 },
  option: { flex: 1, borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center' },
});
