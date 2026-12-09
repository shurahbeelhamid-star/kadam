import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pick, templatesFor } from '../data/library';
import { CountryButton } from '../components/CountryPicker';
import { Button, Chip, Icon, LogoMark, Toggle, Txt, useRow } from '../components/ui';
import { TimePicker } from '../components/TimePicker';
import { fmtTime } from '../lib/format';
import { LANG_NAMES } from '../lib/i18n';
import { askPermission } from '../lib/notify';
import { categoryName, useApp } from '../lib/store';
import { CATEGORY_COLOR, CATEGORY_ICON } from '../lib/theme';
import type { Category } from '../lib/types';
import { CATEGORIES, LANGS } from '../lib/types';

const SUGGESTED: Record<Category, string[]> = {
  general: ['wake_early', 'walk', 'read'],
  testo: ['sleep_8', 'sunlight', 'strength'],
  mind: ['meditate', 'gratitude'],
  food: ['water', 'no_soda'],
};

export default function Welcome() {
  const app = useApp();
  const { t, colors, lang } = app;
  const row = useRow();
  const [step, setStep] = useState(0);
  const [cats, setCats] = useState<Category[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [checkIn, setCheckIn] = useState(true);
  const [time, setTime] = useState('21:00');
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);

  const templates = useMemo(() => templatesFor(app.region).filter((tp) => cats.includes(tp.category)), [cats, app.region]);

  const goHabits = () => {
    const pre: string[] = [];
    for (const c of cats) pre.push(...SUGGESTED[c].slice(0, cats.length > 2 ? 1 : 2));
    setChosen(pre);
    setStep(2);
  };

  const finish = async () => {
    if (busy) return;
    setBusy(true);
    if (checkIn) await askPermission(t);
    app.finishOnboarding({ templateIds: chosen, checkIn, checkInTime: time });
    router.replace('/today');
  };

  const toggleIn = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.dots, { flexDirection: row }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i <= step ? colors.accent : colors.border, width: i === step ? 22 : 8 }]} />
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        {step === 0 ? (
          <>
            <View style={{ alignItems: 'center', gap: 12, marginTop: 12 }}>
              <LogoMark size={76} />
              <Txt size={30} weight="bold" center lang="en">
                Kadam
              </Txt>
              <Txt size={22} weight="bold" center>
                {t.obTitle}
              </Txt>
              <Txt size={15} color={colors.textSoft} center>
                {t.obText}
              </Txt>
            </View>
            <View style={{ gap: 8, marginTop: 8 }}>
              <View style={{ flexDirection: row, alignItems: 'center', gap: 6 }}>
                <Icon name="language-outline" size={18} color={colors.muted} />
                <Txt size={14} weight="bold" color={colors.muted}>
                  {t.language}
                </Txt>
              </View>
              <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                {LANGS.map((l) => (
                  <Pressable
                    key={l}
                    accessibilityRole="button"
                    accessibilityState={{ selected: l === lang }}
                    onPress={() => app.updateSettings({ lang: l })}
                    style={[styles.lang, { borderColor: l === lang ? colors.accent : colors.border, backgroundColor: l === lang ? colors.accentTint : colors.card }]}
                  >
                    <Txt size={15} weight="semi" lang={l} color={l === lang ? colors.accent : colors.text}>
                      {LANG_NAMES[l]}
                    </Txt>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: row, alignItems: 'center', gap: 6 }}>
                <Icon name="earth-outline" size={18} color={colors.muted} />
                <Txt size={14} weight="bold" color={colors.muted}>
                  {t.country}
                </Txt>
              </View>
              <CountryButton />
              <Txt size={13} color={colors.muted}>
                {t.countryHint}
              </Txt>
            </View>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Txt size={24} weight="bold">
              {t.obPickTitle}
            </Txt>
            <Txt size={15} color={colors.muted}>
              {t.obPickText}
            </Txt>
            {CATEGORIES.map((c) => {
              const sel = cats.includes(c);
              const col = CATEGORY_COLOR[c];
              return (
                <Pressable
                  key={c}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: sel }}
                  accessibilityLabel={categoryName(t, c)}
                  onPress={() => setCats(toggleIn(cats, c))}
                  style={[styles.catCard, { flexDirection: row, borderColor: sel ? col : colors.border, backgroundColor: sel ? col + '14' : colors.card }]}
                >
                  <View style={[styles.catIcon, { backgroundColor: col + '22' }]}>
                    <Icon name={CATEGORY_ICON[c]} size={24} color={col} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt size={17} weight="bold">
                      {categoryName(t, c)}
                    </Txt>
                    <Txt size={13} color={colors.muted}>
                      {t[`catAbout_${c}` as const]}
                    </Txt>
                  </View>
                  <View style={[styles.tick, { borderColor: sel ? col : colors.border, backgroundColor: sel ? col : 'transparent' }]}>
                    {sel ? <Icon name="checkmark" size={16} color="#fff" /> : null}
                  </View>
                </Pressable>
              );
            })}
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Txt size={24} weight="bold">
              {t.obHabitsTitle}
            </Txt>
            <Txt size={15} color={colors.muted}>
              {t.obHabitsText}
            </Txt>
            {cats.map((c) => (
              <View key={c} style={{ gap: 8 }}>
                <Txt size={14} weight="bold" color={CATEGORY_COLOR[c]}>
                  {categoryName(t, c)}
                </Txt>
                <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8 }}>
                  {templates
                    .filter((tp) => tp.category === c)
                    .map((tp) => (
                      <Chip key={tp.id} label={pick(tp.names, lang)} icon={tp.icon} color={CATEGORY_COLOR[c]} selected={chosen.includes(tp.id)} onPress={() => setChosen(toggleIn(chosen, tp.id))} />
                    ))}
                </View>
              </View>
            ))}
            {cats.includes('testo') || cats.includes('food') ? (
              <View style={[styles.note, { backgroundColor: colors.cardSoft, flexDirection: row }]}>
                <Icon name="information-circle-outline" size={18} color={colors.muted} />
                <Txt size={13} color={colors.muted} style={{ flex: 1 }}>
                  {t.healthNote}
                </Txt>
              </View>
            ) : null}
          </>
        ) : null}

        {step === 3 ? (
          <>
            <View style={{ alignItems: 'center', marginTop: 8 }}>
              <View style={[styles.catIcon, { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.accentTint }]}>
                <Icon name="moon-outline" size={34} color={colors.accent} />
              </View>
            </View>
            <Txt size={24} weight="bold" center>
              {t.obCheckTitle}
            </Txt>
            <Txt size={15} color={colors.textSoft} center>
              {t.obCheckText}
            </Txt>
            <View style={[styles.setting, { flexDirection: row, backgroundColor: colors.card, borderColor: colors.border }]}>
              <Txt size={16} weight="semi" style={{ flex: 1 }}>
                {t.checkInSetting}
              </Txt>
              <Toggle value={checkIn} onChange={setCheckIn} label={t.checkInSetting} />
            </View>
            {checkIn ? (
              <Pressable accessibilityRole="button" onPress={() => setPicker(true)} style={[styles.setting, { flexDirection: row, backgroundColor: colors.card, borderColor: colors.border }]}>
                <Txt size={16} weight="semi" style={{ flex: 1 }}>
                  {t.obCheckTime}
                </Txt>
                <Txt size={16} weight="bold" color={colors.accent}>
                  {fmtTime(time, t, app.rtl)}
                </Txt>
              </Pressable>
            ) : null}
            <TimePicker visible={picker} value={time} onClose={() => setPicker(false)} onPick={setTime} />
          </>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { flexDirection: row, borderTopColor: colors.border }]}>
        {step > 0 ? <Button label={t.back} kind="secondary" onPress={() => setStep(step - 1)} style={{ flex: 1 }} /> : null}
        {step === 0 ? <Button label={t.obStart} onPress={() => setStep(1)} style={{ flex: 2 }} /> : null}
        {step === 1 ? <Button label={cats.length ? t.next : t.obNoneSelected} disabled={!cats.length} onPress={goHabits} style={{ flex: 2 }} /> : null}
        {step === 2 ? <Button label={t.next} onPress={() => setStep(3)} style={{ flex: 2 }} /> : null}
        {step === 3 ? <Button label={t.obFinish} onPress={finish} disabled={busy} style={{ flex: 2 }} /> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  dots: { justifyContent: 'center', gap: 6, paddingTop: 14 },
  dot: { height: 8, borderRadius: 4 },
  lang: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, justifyContent: 'center' },
  catCard: { borderWidth: 1.5, borderRadius: 16, padding: 14, alignItems: 'center', gap: 12 },
  catIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  note: { borderRadius: 12, padding: 12, gap: 8, alignItems: 'flex-start' },
  setting: { borderWidth: 1, borderRadius: 14, padding: 14, alignItems: 'center', gap: 10 },
  footer: { padding: 16, gap: 10, borderTopWidth: StyleSheet.hairlineWidth },
});
