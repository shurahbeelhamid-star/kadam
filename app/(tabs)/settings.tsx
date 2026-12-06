import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Linking, Pressable, Share, StyleSheet, View } from 'react-native';
import { TimePicker } from '../../components/TimePicker';
import { Card, Chip, Confirm, Divider, Icon, ListRow, LogoMark, Notice, Screen, SectionTitle, Sheet, Toggle, Txt, useRow } from '../../components/ui';
import { exportBackup, pickBackup } from '../../lib/backup';
import { fmtTime } from '../../lib/format';
import { LANG_NAMES } from '../../lib/i18n';
import { askExact, askPermission, exactAllowed, hasPermission, openAppSettings } from '../../lib/notify';
import { useApp } from '../../lib/store';
import { APP_VERSION, CONTACT_EMAIL, PLAY_URL } from '../../lib/theme';
import type { Data } from '../../lib/types';
import { LANGS } from '../../lib/types';

export default function Settings() {
  const app = useApp();
  const { t, colors, data, lang, rtl } = app;
  const row = useRow();
  const s = data.settings;
  const [langOpen, setLangOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [restore, setRestore] = useState<Data | null>(null);
  const [wipe, setWipe] = useState(false);
  const [notifOk, setNotifOk] = useState(true);
  const [exactOk, setExactOk] = useState(true);

  const needsReminders = s.checkIn || data.habits.some((h) => !h.archived && h.reminders.length);

  const refresh = useCallback(() => {
    hasPermission().then(setNotifOk);
    exactAllowed().then(setExactOk);
  }, []);
  useFocusEffect(refresh);

  const doExport = async () => {
    const ok = await exportBackup(data);
    if (!ok) setNotice(t.backupFailed);
  };

  const doPick = async () => {
    const res = await pickBackup(s);
    if (res === null) return;
    if (res === 'bad') setNotice(t.restoreBad);
    else setRestore(res);
  };

  const setCheckIn = async (v: boolean) => {
    app.updateSettings({ checkIn: v });
    if (v) {
      const ok = await askPermission(t);
      setNotifOk(ok);
      if (!ok) setNotice(t.notifBlocked);
    }
  };

  return (
    <Screen>
      <Txt size={26} weight="bold">
        {t.settingsTitle}
      </Txt>

      {needsReminders && !notifOk ? (
        <Card onPress={openAppSettings} label={t.openSettings} style={{ flexDirection: row, alignItems: 'center', gap: 10, backgroundColor: colors.dangerTint, borderColor: colors.dangerTint }}>
          <Icon name="notifications-off-outline" size={22} color={colors.danger} />
          <Txt size={14} color={colors.text} style={{ flex: 1 }}>
            {t.notifBlocked}
          </Txt>
        </Card>
      ) : null}

      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <ListRow icon="language-outline" title={t.language} onPress={() => setLangOpen(true)} right={<Txt size={14} color={colors.muted} lang={lang}>{LANG_NAMES[lang]}</Txt>} />
        <Divider />
        <View style={{ paddingVertical: 10, gap: 8 }}>
          <View style={{ flexDirection: row, alignItems: 'center', gap: 12 }}>
            <View style={[styles.rowIcon, { backgroundColor: colors.cardSoft }]}>
              <Icon name="color-palette-outline" size={19} color={colors.textSoft} />
            </View>
            <Txt size={15} weight="semi">
              {t.theme}
            </Txt>
          </View>
          <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8 }}>
            {(['system', 'light', 'dark'] as const).map((k) => (
              <Chip key={k} label={k === 'system' ? t.themeSystem : k === 'light' ? t.themeLight : t.themeDark} selected={s.theme === k} onPress={() => app.updateSettings({ theme: k })} />
            ))}
          </View>
        </View>
        <Divider />
        <View style={{ paddingVertical: 10, gap: 8 }}>
          <View style={{ flexDirection: row, alignItems: 'center', gap: 12 }}>
            <View style={[styles.rowIcon, { backgroundColor: colors.cardSoft }]}>
              <Icon name="calendar-outline" size={19} color={colors.textSoft} />
            </View>
            <Txt size={15} weight="semi">
              {t.weekStartsOn}
            </Txt>
          </View>
          <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8 }}>
            {([6, 0, 1] as const).map((d) => (
              <Chip key={d} label={t.wdLong[d]} selected={s.weekStart === d} onPress={() => app.updateSettings({ weekStart: d })} />
            ))}
          </View>
        </View>
      </Card>

      <SectionTitle>{t.reminders}</SectionTitle>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <ListRow icon="moon-outline" title={t.checkInSetting} right={<Toggle value={s.checkIn} onChange={setCheckIn} label={t.checkInSetting} />} />
        {s.checkIn ? (
          <>
            <Divider />
            <ListRow icon="time-outline" title={t.obCheckTime} onPress={() => setTimeOpen(true)} right={<Txt size={15} weight="semi" color={colors.accent}>{fmtTime(s.checkInTime, t, rtl)}</Txt>} />
          </>
        ) : null}
        {needsReminders && notifOk && !exactOk ? (
          <>
            <Divider />
            <ListRow
              icon="alarm-outline"
              title={t.exactTitle}
              sub={t.exactText}
              onPress={async () => {
                const ok = await askExact();
                setExactOk(ok);
              }}
            />
          </>
        ) : null}
        <Divider />
        <ListRow icon="phone-portrait-outline" title={t.haptics} right={<Toggle value={s.haptics} onChange={(v) => app.updateSettings({ haptics: v })} label={t.haptics} />} />
      </Card>

      <SectionTitle>{t.manageHabits}</SectionTitle>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <ListRow icon="reorder-three-outline" title={t.manageHabits} sub={t.manageText} onPress={() => router.push('/manage')} />
      </Card>

      <SectionTitle>{t.backup}</SectionTitle>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <Txt size={13} color={colors.muted} style={{ paddingVertical: 8 }}>
          {t.backupText}
        </Txt>
        <Divider />
        <ListRow icon="share-outline" title={t.saveBackup} onPress={doExport} />
        <Divider />
        <ListRow icon="download-outline" title={t.restoreBackup} onPress={doPick} />
      </Card>

      <SectionTitle>{t.about}</SectionTitle>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <View style={{ flexDirection: row, alignItems: 'flex-start', gap: 10, paddingVertical: 10 }}>
          <Icon name="shield-checkmark-outline" size={20} color={colors.accent} />
          <Txt size={13} color={colors.textSoft} style={{ flex: 1 }}>
            {t.privacyShort}
          </Txt>
        </View>
        <Divider />
        <ListRow icon="lock-closed-outline" title={t.privacy} onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })} />
        <Divider />
        <ListRow icon="document-text-outline" title={t.terms} onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })} />
        <Divider />
        <ListRow icon="medkit-outline" title={t.healthNoteTitle} onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'health' } })} />
        <Divider />
        <ListRow icon="star-outline" title={t.rateApp} onPress={() => Linking.openURL('market://details?id=net.datapips.kadam').catch(() => Linking.openURL(PLAY_URL).catch(() => {}))} />
        <Divider />
        <ListRow icon="share-social-outline" title={t.shareApp} onPress={() => Share.share({ message: `${t.shareText} ${PLAY_URL}` }).catch(() => {})} />
        <Divider />
        <ListRow icon="mail-outline" title={t.contact} sub={CONTACT_EMAIL} onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=Kadam`).catch(() => {})} />
      </Card>

      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <ListRow icon="trash-outline" title={t.deleteAll} danger onPress={() => setWipe(true)} chevron={false} />
      </Card>

      <View style={{ alignItems: 'center', gap: 6, marginTop: 8 }}>
        <LogoMark size={40} />
        <Txt size={13} color={colors.muted} center>
          {`Kadam · ${t.version(APP_VERSION)}`}
        </Txt>
        <Txt size={12} color={colors.muted} center>
          {t.madeBy}
        </Txt>
      </View>

      <Sheet visible={langOpen} onClose={() => setLangOpen(false)} title={t.language}>
        {LANGS.map((l) => (
          <Pressable
            key={l}
            accessibilityRole="radio"
            accessibilityState={{ selected: l === lang }}
            onPress={() => {
              app.updateSettings({ lang: l });
              setLangOpen(false);
            }}
            style={[styles.langRow, { flexDirection: row, borderColor: l === lang ? colors.accent : colors.border, backgroundColor: l === lang ? colors.accentTint : colors.card }]}
          >
            <Txt size={16} weight="semi" lang={l} style={{ flex: 1 }}>
              {LANG_NAMES[l]}
            </Txt>
            {l === lang ? <Icon name="checkmark-circle" size={22} color={colors.accent} /> : null}
          </Pressable>
        ))}
      </Sheet>

      <TimePicker visible={timeOpen} value={s.checkInTime} onClose={() => setTimeOpen(false)} onPick={(v) => app.updateSettings({ checkInTime: v })} />
      <Notice visible={!!notice} text={notice} onClose={() => setNotice('')} />
      <Confirm
        visible={!!restore}
        text={t.restoreConfirm}
        okLabel={t.restoreBackup}
        onCancel={() => setRestore(null)}
        onOk={() => {
          if (restore) app.replaceAll(restore);
          setRestore(null);
          setNotice(t.restoreDone);
        }}
      />
      <Confirm
        visible={wipe}
        text={t.deleteAllConfirm}
        okLabel={t.delete}
        danger
        onCancel={() => setWipe(false)}
        onOk={async () => {
          setWipe(false);
          await app.resetAll();
          router.replace('/welcome');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  langRow: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', gap: 10 },
});
