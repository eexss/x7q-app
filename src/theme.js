// Colors live in one object that switches in place between light and dark,
// so every screen picks up the new palette on its next render.
const LIGHT = {
  blue: '#0098EF',        // interface sky blue chosen by the owner
  blue2: '#7CC8F5',
  blueDeep: '#0146E0',    // the logo's exact blue
  blueSoft: '#E0F2FD',
  onBlue: '#EEF6FF',      // secondary text on blue
  ground: '#E3DFD3',      // the logo's beige background (unchanged)
  card: '#FFFFFF',
  chip: '#F2F0EA',        // neutral fill for unselected options
  ink: '#0B1633',
  mut: '#5F6779',
  line: '#ECE8DF',
  ok: '#14804F',
  okSoft: '#E2F3EA',
  warn: '#9A5B00',
  warnSoft: '#FDF1DC',
  bad: '#C0281C',
  badSoft: '#FDE7E4',
  white: '#FFFFFF',
  beige: '#E3DFD3',
  tabBar: '#FFFFFF',
  shadow: '#3B3320',
  homeCard: '#0098EF',    // next payment and scan cards on Home
};

const DARK = {
  ...LIGHT,
  blue: '#0098EF',
  blue2: '#7CC8F5',
  blueSoft: '#0F3350',
  ground: '#0F1320',
  card: '#1A2030',
  chip: '#252C3E',
  ink: '#ECEFF6',
  mut: '#9CA4B7',
  line: '#2A3144',
  ok: '#3DBE85',
  okSoft: '#16352A',
  warn: '#F0B24E',
  warnSoft: '#3A2D14',
  bad: '#FF6E61',
  badSoft: '#3E1C1C',
  beige: '#E3DFD3',
  tabBar: '#1E2536',
  shadow: '#000000',
  homeCard: '#123A5E',    // deep blue that stands apart from the dark ground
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
  shadow.shadowOpacity = next === 'dark' ? 0.25 : 0.05;
}

export const F = {
  r: 'IBMPlexSansArabic_400Regular',
  m: 'IBMPlexSansArabic_500Medium',
  s: 'IBMPlexSansArabic_600SemiBold',
  b: 'IBMPlexSansArabic_700Bold',
};

export const R = { card: 22, btn: 16 };

export const shadow = {
  shadowColor: '#3B3320',
  shadowOpacity: 0.05,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};
