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
};

// Dark mode is a deep warm brown drawn from the logo's beige, not a cold navy.
const DARK = {
  ...LIGHT,
  blue: '#0098EF',
  blue2: '#7CC8F5',
  blueSoft: '#1E3340',
  ground: '#1B1915',      // the beige, darkened
  card: '#27241E',
  chip: '#332F28',
  ink: '#F2EDE3',         // beige-white text
  mut: '#AFA796',
  line: '#3A352C',
  ok: '#4CC08A',
  okSoft: '#1E3328',
  warn: '#F0B24E',
  warnSoft: '#3A2E17',
  bad: '#FF7466',
  badSoft: '#3E211D',
  beige: '#E3DFD3',
  tabBar: '#2C2922',
  shadow: '#000000',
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
