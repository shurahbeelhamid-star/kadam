import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Confirm, EmptyState, Header, Icon, IconButton, Screen, SectionTitle, Txt, useRow } from '../components/ui';
import { useApp } from '../lib/store';

export default function Manage() {
  const app = useApp();
  const { t, colors, data, habits } = app;
  const row = useRow();
  const paused = data.habits.filter((h) => h.archived);
  const [del, setDel] = useState<string | null>(null);

  return (
    <Screen header={<Header title={t.manageHabits} />}>
      <Txt size={13} color={colors.muted}>
        {t.manageText}
      </Txt>
      {!habits.length && !paused.length ? (
        <EmptyState icon="list-outline" title={t.noHabitsTitle} text={t.noHabitsText}>
          <Button label={t.addHabit} icon="add" small onPress={() => router.push('/habit/edit')} />
        </EmptyState>
      ) : null}

      {habits.length ? (
        <Card style={{ gap: 0, paddingVertical: 4 }}>
          {habits.map((h, i) => (
            <View key={h.id} style={[styles.item, { flexDirection: row, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: colors.border }]}>
              <View style={[styles.icon, { backgroundColor: h.color + '1A' }]}>
                <Icon name={h.icon} size={18} color={h.color} noFlip />
              </View>
              <Txt size={15} weight="semi" style={{ flex: 1 }} numberOfLines={2}>
                {app.nameOf(h)}
              </Txt>
              <IconButton name="arrow-up" label={t.moveUp} size={18} disabled={i === 0} onPress={() => app.move(h.id, -1)} />
              <IconButton name="arrow-down" label={t.moveDown} size={18} disabled={i === habits.length - 1} onPress={() => app.move(h.id, 1)} />
              <IconButton name="pencil" label={t.edit} size={18} onPress={() => router.push({ pathname: '/habit/edit', params: { id: h.id } })} />
            </View>
          ))}
        </Card>
      ) : null}

      {paused.length ? (
        <>
          <SectionTitle>{t.paused}</SectionTitle>
          <Card style={{ gap: 0, paddingVertical: 4 }}>
            {paused.map((h, i) => (
              <View key={h.id} style={[styles.item, { flexDirection: row, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: colors.border }]}>
                <View style={[styles.icon, { backgroundColor: colors.cardSoft }]}>
                  <Icon name={h.icon} size={18} color={colors.muted} noFlip />
                </View>
                <Txt size={15} color={colors.muted} style={{ flex: 1 }} numberOfLines={2}>
                  {app.nameOf(h)}
                </Txt>
                <IconButton name="play" label={t.resume} size={18} color={colors.accent} onPress={() => app.setArchived(h.id, false)} />
                <IconButton name="trash-outline" label={t.delete} size={18} color={colors.danger} onPress={() => setDel(h.id)} />
              </View>
            ))}
          </Card>
        </>
      ) : null}

      <Confirm
        visible={!!del}
        text={t.deleteHabitConfirm}
        okLabel={t.delete}
        danger
        onCancel={() => setDel(null)}
        onOk={() => {
          if (del) app.deleteHabit(del);
          setDel(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { alignItems: 'center', gap: 4, paddingVertical: 6 },
  icon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginEnd: 6 },
});
