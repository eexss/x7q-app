import { Platform } from 'react-native';
// Colors live in one object that switches in place between light and dark,
// so every screen picks up the new palette on its next render.
const LIGHT = {
  blue: '#0098EF',        // interface sky blue chosen by the owner
  blue2: '#7CC8F5',
  blueDeep: '#0146E0',    // the logo's exact blue
  blueSoft: '#E0F2FD',
  onBlue: '#EEF6FF',      // secondary text on blue
  ground: '#F5F4F0',      // near-white, a touch darker than white with a faint warm tint
  card: '#FFFFFF',
  chip: '#F9F8F5',        // neutral fill for unselected options
  ink: '#0B1633',
  mut: '#5F6779',
  line: '#EFEDE7',
  ok: '#14804F',
  okSoft: '#E2F3EA',
  yellow: '#D9A400',      // meter colors between green and red
  orange: '#E8710A',
  warn: '#9A5B00',
  warnSoft: '#FDF1DC',
  bad: '#C0281C',
  badSoft: '#FDE7E4',
  white: '#FFFFFF',
  beige: '#ECE9E2',
  tabBar: '#FFFFFF',
  shadow: '#3B3320',
  homeCard: '#FFFFFF',    // top summary cards: plain white on the off-white background
  heroBox: 'rgba(11,22,51,0.03)',      // small panels inside those cards
  onHero: '#0B1633',      // text on those cards
  onHero2: '#45617F',
  heroTrack: 'rgba(11,22,51,0.10)',
  fill: '#0098EF',        // filled buttons and selected options
  okFill: '#14804F',      // filled green behind white text
  segTrack: 'rgba(11,22,51,0.05)', // pill switch: track and selected pill
  icon: '#0146E0',        // one color for icons: the logo blue
  iconBg: 'transparent',   // icons sit directly on their card, with no box behind them
  segPill: '#FFFFFF',
};

// Dark mode, following common dark-mode practice: a very dark tone (not pure black) at the bottom,
// lighter surfaces for higher elements, softer and less saturated colors, and no heavy shadows.
const DARK = {
  ...LIGHT,
  blue: '#5AB6F2',        // lighter, softer blue for text and icons on dark
  blue2: '#8CCBF5',
  fill: '#1D7EC2',        // calmer blue for filled buttons, keeps white text readable
  blueSoft: '#17314A',
  onBlue: '#D8ECFB',
  ground: '#0F1320',      // the darkest layer
  card: '#191F2D',        // one step up
  chip: '#242B3C',        // things inside cards, one more step up
  ink: '#ECEFF6',
  mut: '#9EA6B8',
  line: '#2A3144',
  ok: '#5CC497',
  okSoft: '#173328',
  yellow: '#E8C55A',
  orange: '#F0995A',
  warn: '#E9B86C',
  warnSoft: '#362C18',
  bad: '#F08A80',
  badSoft: '#3A201F',
  beige: '#E3DFD3',
  tabBar: '#1E2536',
  shadow: '#000000',
  homeCard: '#191F2D',    // same as cards, like "nothing due today"
  onHero: '#FFFFFF',
  onHero2: '#B8C3D6',
  heroBox: 'rgba(255,255,255,0.07)',
  heroTrack: 'rgba(255,255,255,0.18)',
  okFill: '#1F7F55',
  segTrack: '#191F2D',
  icon: '#1D7EC2',        // icons at night use the same blue as the buttons
  iconBg: 'transparent',
  segPill: '#2C3446',
};

export const C = { ...LIGHT };
let mode = 'light';
export const themeMode = () => mode;
export const isDark = () => mode === 'dark';
export function applyTheme(m) {
  const next = m === 'dark' ? 'dark' : 'light';
  if (next === mode) return;
  mode = next;
  Object.assign(C, next === 'dark' ? DARK : LIGHT);
  shadow.shadowColor = C.shadow;
  shadow.shadowOpacity = next === 'dark' ? 0 : 0.05; // in the dark, depth comes from lighter surfaces
  shadow.elevation = next === 'dark' ? 0 : 2;
}

// Type: the phone's own system font. On iPhone that is Apple's SF Arabic and SF Pro, already on the device
// (Apple's license allows using it as the system font, not bundling it). The web preview asks for the same font.
// iPhone app: no font name at all means the system font, which iOS draws in SF Arabic for Arabic and SF Pro for Latin.
// Web preview: ask for SF Arabic by name first, because Chrome-based browsers otherwise fall back to Geeza Pro for Arabic.
const SYSTEM = Platform.OS === 'web' ? '"SF Arabic", "SF Pro AR Text", -apple-system, system-ui, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Tahoma, sans-serif' : undefined;
export const F = { r: SYSTEM, m: SYSTEM, s: SYSTEM, b: SYSTEM };
// Lighter weights than before: semibold reads as medium, bold as semibold.
export const W = { r: '400', m: '500', s: '500', b: '600' };

export const R = { card: 22, btn: 16 };

export const shadow = {
  shadowColor: '#3B3320',
  shadowOpacity: 0.05,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

// A colored box behind an icon: its pastel in light mode, a dark tint of the icon's own color in dark mode.
const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : null);
export function tint(bg, fg) {
  if (mode !== 'dark') return bg;
  const h = hex(fg);
  return h ? h + '2E' : C.chip;
}
// The icon's color: unchanged in light mode, lifted toward white in dark mode so it reads softly.
export function soft(fg) {
  const h = hex(fg);
  if (mode !== 'dark' || !h) return fg;
  const mix = (i) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.6 + 255 * 0.4).toString(16).padStart(2, '0');
  return '#' + mix(1) + mix(3) + mix(5);
}

// Meter and ring colors by stage (see limitTone and payTone).
export function toneColor(t) {
  return { green: C.ok, yellow: C.yellow, orange: C.orange, red: C.bad, blue: C.fill }[t] || C.fill;
}
