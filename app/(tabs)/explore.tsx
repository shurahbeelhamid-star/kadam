import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Card, Chip, Icon, Screen, SectionTitle, Txt, useRow } from '../../components/ui';
import { CountrySheet, useCountryLabel } from '../../components/CountryPicker';
import { CHALLENGES, exampleFor, pick, templatesFor } from '../../data/library';
import { daysBetween } from '../../lib/dates';
import { categoryName, challengeState, useApp } from '../../lib/store';
import { CATEGORY_COLOR, CATEGORY_ICON } from '../../lib/theme';
import type { Category } from '../../lib/types';
import { CATEGORIES } from '../../lib/types';

export default function Explore() {
  const app = useApp();
  const { t, colors, lang, data, day, region } = app;
  const row = useRow();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'challenges' | 'ideas'>(params.tab === 'ideas' ? 'ideas' : 'challenges');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [countryOpen, setCountryOpen] = useState(false);
  const country = useCountryLabel();

  useEffect(() => {
    if (params.tab === 'ideas' || params.tab === 'challenges') setTab(params.tab);
  }, [params.tab]);

  const added = new Set(data.habits.filter((h) => !h.archived && h.templateId).map((h) => h.templateId!));
  const ideas = templatesFor(region).filter((tp) => cat === 'all' || tp.category === cat);
  const challenges = CHALLENGES.filter((c) => cat === 'all' || c.category === cat);

  return (
    <Screen>
      <Txt size={26} weight="bold">
        {t.tabExplore}
      </Txt>

      <View style={[styles.segment, { flexDirection: row, backgroundColor: colors.cardSoft }]}>
        {(['challenges', 'ideas'] as const).map((k) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => setTab(k)} style={[styles.segItem, tab === k && { backgroundColor: colors.card }]}>
            <Txt size={14} weight="semi" center color={tab === k ? colors.text : colors.muted}>
              {k === 'challenges' ? t.challenges : t.habitIdeas}
            </Txt>
          </Pressable>
        ))}
      </View>

      <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 8 }}>
        <Chip label={t.all} selected={cat === 'all'} onPress={() => setCat('all')} />
        {CATEGORIES.map((c) => (
          <Chip key={c} label={categoryName(t, c)} icon={CATEGORY_ICON[c]} color={CATEGORY_COLOR[c]} selected={cat === c} onPress={() => setCat(c)} />
        ))}
      </View>

      {tab === 'ideas' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t.country}: ${country.name}`}
          onPress={() => setCountryOpen(true)}
          style={[styles.note, { flexDirection: row, alignItems: 'center', backgroundColor: colors.accentTint }]}
        >
          <Txt size={16} lang="en">
            {country.flag}
          </Txt>
          <Txt size={13} weight="semi" color={colors.textSoft} style={{ flex: 1 }}>
            {t.suitedTo(country.name)}
          </Txt>
          <Txt size={13} weight="bold" color={colors.accent}>
            {t.change}
          </Txt>
        </Pressable>
      ) : null}

      {tab === 'challenges'
        ? challenges.map((c) => {
            const run = data.challenges.find((r) => r.id === c.id);
            const st = challengeState(run, c.days, day);
            const col = CATEGORY_COLOR[c.category];
            const dayN = run ? Math.min(c.days, daysBetween(run.startedAt, day) + 1) : 0;
            return (
              <Card key={c.id} onPress={() => router.push({ pathname: '/challenge/[id]', params: { id: c.id } })} label={pick(c.title, lang)} style={{ flexDirection: row, alignItems: 'center', gap: 12 }}>
                <View style={[styles.bigIcon, { backgroundColor: col + '1F' }]}>
                  <Icon name={c.icon} size={26} color={col} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt size={16} weight="bold">
                    {pick(c.title, lang)}
                  </Txt>
                  <Txt size={13} color={colors.muted} numberOfLines={2}>
                    {pick(c.about, lang)}
                  </Txt>
                  {st === 'active' ? (
                    <Txt size={13} weight="semi" color={col}>
                      {t.dayOf(dayN, c.days)}
                    </Txt>
                  ) : st === 'done' ? (
                    <Txt size={13} weight="semi" color={colors.good}>
                      {t.completed}
                    </Txt>
                  ) : null}
                </View>
                <Icon name="chevron-forward" size={18} color={colors.muted} />
              </Card>
            );
          })
        : CATEGORIES.filter((c) => cat === 'all' || cat === c).map((c) => (
            <View key={c} style={{ gap: 8 }}>
              <SectionTitle>{categoryName(t, c)}</SectionTitle>
              <Card style={{ gap: 0, paddingVertical: 4 }}>
                {ideas
                  .filter((tp) => tp.category === c)
                  .map((tp, i) => {
                    const has = added.has(tp.id);
                    return (
                      <View key={tp.id} style={[styles.idea, { flexDirection: row, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: colors.border }]}>
                        <View style={[styles.smallIcon, { backgroundColor: CATEGORY_COLOR[c] + '1A' }]}>
                          <Icon name={tp.icon} size={19} color={CATEGORY_COLOR[c]} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Txt size={15} weight="semi">
                            {pick(tp.names, lang)}
                          </Txt>
                          <Txt size={12} color={colors.muted}>
                            {tp.kind === 'avoid' ? t.kind_avoid : tp.kind === 'count' ? `${tp.target} ${t[`unit_${tp.unit}` as 'unit_glasses'] || ''}` : tp.schedule?.type === 'perWeek' ? t.timesAWeek(tp.schedule.times) : t.everyDay}
                          </Txt>
                          {exampleFor(tp.id, region, lang) ? (
                            <Txt size={12} color={colors.textSoft}>
                              {`${t.forExample} ${exampleFor(tp.id, region, lang)}`}
                            </Txt>
                          ) : null}
                        </View>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={has ? t.alreadyAdded : t.add}
                          disabled={has}
                          onPress={() => {
                            app.addTemplates([tp.id]);
                            app.tap('success');
                          }}
                          style={[styles.addSmall, { backgroundColor: has ? colors.goodTint : colors.accent, flexDirection: row }]}
                        >
                          <Icon name={has ? 'checkmark' : 'add'} size={16} color={has ? colors.good : colors.accentText} />
                          <Txt size={13} weight="semi" color={has ? colors.good : colors.accentText}>
                            {has ? t.alreadyAdded : t.add}
                          </Txt>
                        </Pressable>
                      </View>
                    );
                  })}
              </Card>
            </View>
          ))}

      {cat === 'testo' || cat === 'food' ? (
        <Pressable onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'health' } })} style={[styles.note, { flexDirection: row, backgroundColor: colors.cardSoft }]}>
          <Icon name="information-circle-outline" size={18} color={colors.muted} />
          <Txt size={13} color={colors.muted} style={{ flex: 1 }}>
            {t.healthNote}
          </Txt>
        </Pressable>
      ) : null}
      <CountrySheet visible={countryOpen} onClose={() => setCountryOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  segment: { borderRadius: 12, padding: 4, gap: 4 },
  segItem: { flex: 1, borderRadius: 9, paddingVertical: 8, alignItems: 'center' },
  bigIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  smallIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  idea: { alignItems: 'center', gap: 10, paddingVertical: 10 },
  addSmall: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', gap: 4 },
  note: { borderRadius: 12, padding: 12, gap: 8, alignItems: 'flex-start' },
});
