import type { Category } from './types';

export type Palette = {
  bg: string;
  card: string;
  cardSoft: string;
  border: string;
  text: string;
  textSoft: string;
  muted: string;
  accent: string;
  accentText: string;
  accentTint: string;
  good: string;
  goodTint: string;
  danger: string;
  dangerTint: string;
  warn: string;
  overlay: string;
};

export const light: Palette = {
  bg: '#F4F6F5',
  card: '#FFFFFF',
  cardSoft: '#F0F3F2',
  border: '#E2E7E5',
  text: '#121816',
  textSoft: '#36413D',
  muted: '#5E6A66',
  accent: '#0E8A5F',
  accentText: '#FFFFFF',
  accentTint: '#E3F4EC',
  good: '#0E8A5F',
  goodTint: '#E3F4EC',
  danger: '#B42318',
  dangerTint: '#FDECEA',
  warn: '#B45309',
  overlay: 'rgba(0,0,0,0.4)',
};

export const dark: Palette = {
  bg: '#0E1312',
  card: '#171D1B',
  cardSoft: '#1E2624',
  border: '#2A3431',
  text: '#EDF2F0',
  textSoft: '#C9D3CF',
  muted: '#93A19C',
  accent: '#2FBF86',
  accentText: '#06140E',
  accentTint: '#173A2C',
  good: '#2FBF86',
  goodTint: '#173A2C',
  danger: '#F97066',
  dangerTint: '#3A1D1B',
  warn: '#F5A524',
  overlay: 'rgba(0,0,0,0.6)',
};

export const CATEGORY_COLOR: Record<Category, string> = {
  general: '#2F6FED',
  testo: '#E0701A',
  mind: '#7C4DDB',
  food: '#1F9D55',
};

export const CATEGORY_ICON: Record<Category, string> = {
  general: 'sparkles-outline',
  testo: 'barbell-outline',
  mind: 'flower-outline',
  food: 'nutrition-outline',
};

/** Colours a user can pick for a habit. */
export const HABIT_COLORS = ['#2F6FED', '#0E8A5F', '#E0701A', '#7C4DDB', '#D63A6B', '#0F9BB5', '#C08A00', '#5B6472'];

/** Icons a user can pick for a habit. */
export const HABIT_ICONS = [
  'checkmark-done-outline', 'sunny-outline', 'moon-outline', 'water-outline', 'walk-outline', 'bicycle-outline',
  'barbell-outline', 'book-outline', 'flower-outline', 'leaf-outline', 'heart-outline', 'nutrition-outline',
  'restaurant-outline', 'cafe-outline', 'bed-outline', 'bulb-outline', 'create-outline', 'call-outline',
  'wallet-outline', 'ban-outline', 'phone-portrait-outline', 'time-outline', 'musical-note-outline', 'happy-outline',
  'fitness-outline', 'body-outline', 'trophy-outline', 'star-outline', 'home-outline', 'egg-outline',
];

export const fonts = {
  urdu: 'Gulzar_400Regular',
  en: 'Inter_400Regular',
  enSemi: 'Inter_600SemiBold',
  enBold: 'Inter_700Bold',
};

export const CONTACT_EMAIL = 'datapips.app@gmail.com';
export const WEBSITE = 'datapips.net';
export const PRIVACY_URL = 'https://datapips.net/kadam-privacy/';
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=net.datapips.kadam';
export const APP_VERSION = '1.1.0';
