import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { COUNTRIES, countryByIso2, countryName, flag } from '../data/countries';
import { detectCountry } from '../lib/i18n';
import { useApp } from '../lib/store';
import { Icon, Sheet, Txt, textLook, useRow } from './ui';

/** The chosen country's name in the app language, with its flag. */
export function useCountryLabel(): { flag: string; name: string } {
  const { data, lang } = useApp();
  const c = countryByIso2(data.settings.country);
  return { flag: c ? flag(c.iso2) : '', name: c ? countryName(c, lang) : data.settings.country };
}

/** Bottom sheet with a search box and every country, named in the app language. */
export function CountrySheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const app = useApp();
  const { t, lang, colors, rtl, data } = app;
  const row = useRow();
  const [q, setQ] = useState('');
  const current = data.settings.country;

  const items = useMemo(() => {
    const name = (iso2: string) => {
      const c = countryByIso2(iso2);
      return c ? countryName(c, lang) : iso2;
    };
    const query = q.trim().toLowerCase();
    let list = COUNTRIES.filter((c) => c.iso2 !== 'AQ' && c.iso2 !== 'UM');
    if (query) {
      list = list.filter((c) => countryName(c, lang).toLowerCase().includes(query) || c.names[0].toLowerCase().includes(query) || c.iso2.toLowerCase() === query);
    }
    let sorted = [...list].sort((a, b) => {
      try {
        return name(a.iso2).localeCompare(name(b.iso2), lang);
      } catch {
        return name(a.iso2) < name(b.iso2) ? -1 : 1;
      }
    });
    if (!query) {
      // The chosen country and the phone's country come first.
      const top = [...new Set([current, detectCountry()])].filter((x) => countryByIso2(x));
      sorted = [...top.map((x) => countryByIso2(x)!), ...sorted.filter((c) => !top.includes(c.iso2))];
    }
    return sorted;
  }, [q, lang, current]);

  const close = () => {
    setQ('');
    onClose();
  };

  return (
    <Sheet visible={visible} onClose={close} title={t.country}>
      <View style={[styles.search, { flexDirection: row, backgroundColor: colors.cardSoft }]}>
        <Icon name="search" size={18} color={colors.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={t.searchCountry}
          placeholderTextColor={colors.muted}
          accessibilityLabel={t.searchCountry}
          autoCorrect={false}
          style={[{ flex: 1, minHeight: 42, color: colors.text, textAlign: rtl ? 'right' : 'left' }, textLook(lang, 15, 'regular', true), lang === 'ur' ? { paddingTop: 4 } : null]}
        />
      </View>
      {items.map((c) => {
        const sel = c.iso2 === current;
        return (
          <Pressable
            key={c.iso2}
            accessibilityRole="radio"
            accessibilityState={{ selected: sel }}
            accessibilityLabel={countryName(c, lang)}
            onPress={() => {
              app.updateSettings({ country: c.iso2 });
              app.tap();
              close();
            }}
            style={[styles.item, { flexDirection: row, borderColor: sel ? colors.accent : colors.border, backgroundColor: sel ? colors.accentTint : colors.card }]}
          >
            <Txt size={20} lang="en">
              {flag(c.iso2)}
            </Txt>
            <Txt size={15} weight="semi" style={{ flex: 1 }}>
              {countryName(c, lang)}
            </Txt>
            {sel ? <Icon name="checkmark-circle" size={22} color={colors.accent} /> : null}
          </Pressable>
        );
      })}
    </Sheet>
  );
}

/** A tappable row that shows the chosen country and opens the picker. */
export function CountryButton({ compact }: { compact?: boolean }) {
  const { t, colors } = useApp();
  const row = useRow();
  const [open, setOpen] = useState(false);
  const label = useCountryLabel();
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.country}: ${label.name}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          compact ? styles.compact : styles.button,
          { flexDirection: row, borderColor: colors.border, backgroundColor: colors.card },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Txt size={compact ? 16 : 20} lang="en">
          {label.flag}
        </Txt>
        <Txt size={compact ? 14 : 16} weight="semi" style={{ flex: 1 }} numberOfLines={1}>
          {label.name}
        </Txt>
        <Txt size={compact ? 13 : 14} weight="semi" color={colors.accent}>
          {t.change}
        </Txt>
      </Pressable>
      <CountrySheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  search: { borderRadius: 12, paddingHorizontal: 12, alignItems: 'center', gap: 8 },
  item: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', gap: 10 },
  button: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', gap: 10 },
  compact: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', gap: 8 },
});
