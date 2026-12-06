import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Icon, Screen, Txt, useRow } from '../../components/ui';
import { useApp } from '../../lib/store';

export default function Focus() {
  const { t, colors } = useApp();
  const row = useRow();
  const tools = [
    { icon: 'timer-outline', color: '#2F6FED', title: t.focusTimer, text: t.focusTimerText, go: () => router.push({ pathname: '/timer', params: { mode: 'focus' } }) },
    { icon: 'leaf-outline', color: '#0E8A5F', title: t.breathing, text: t.breathingText, go: () => router.push('/breathe') },
    { icon: 'flower-outline', color: '#7C4DDB', title: t.meditation, text: t.meditationText, go: () => router.push({ pathname: '/timer', params: { mode: 'meditate' } }) },
  ];
  return (
    <Screen>
      <Txt size={26} weight="bold">
        {t.focusTitle}
      </Txt>
      {tools.map((x) => (
        <Card key={x.title} onPress={x.go} label={x.title} style={{ flexDirection: row, alignItems: 'center', gap: 14, paddingVertical: 18 }}>
          <View style={[styles.icon, { backgroundColor: x.color + '1F' }]}>
            <Icon name={x.icon} size={28} color={x.color} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt size={17} weight="bold">
              {x.title}
            </Txt>
            <Txt size={14} color={colors.muted}>
              {x.text}
            </Txt>
          </View>
          <Icon name="chevron-forward" size={18} color={colors.muted} />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
