// Brand colors, matched to the USTeP portal look (navy + gold).
export const Brand = {
  navy: '#201A63',
  navyDark: '#14103F',
  gold: '#F5A800',
  goldSoft: '#FBD27A',
  mist: '#C9D3EE',
  white: '#FFFFFF',
} as const;

export const PESO = '\u20B1';

export type AppPalette = {
  screen: string;
  card: string;
  cardAlt: string;
  text: string;
  muted: string;
  border: string;
  inputBackground: string;
  accent: string; // gold, darker in light mode for readability
  tabBar: string;
  primary: string; // navy buttons
  onPrimary: string;
  danger: string;
  success: string;
  iconBg: string;
};

export const Palette: Record<'light' | 'dark', AppPalette> = {
  light: {
    screen: '#F4F5FA',
    card: '#FFFFFF',
    cardAlt: '#EEF0F8',
    text: '#14103F',
    muted: '#5B6285',
    border: '#E2E5F1',
    inputBackground: '#F4F5FA',
    accent: '#C98A00',
    tabBar: '#FFFFFF',
    primary: '#201A63',
    onPrimary: '#FFFFFF',
    danger: '#DC2626',
    success: '#16A34A',
    iconBg: 'rgba(32,26,99,0.08)',
  },
  dark: {
    screen: '#0B0A24',
    card: '#15133D',
    cardAlt: '#1C1A4D',
    text: '#F4F5FF',
    muted: '#9DA3C9',
    border: '#26235F',
    inputBackground: '#100E30',
    accent: '#F5A800',
    tabBar: '#15133D',
    primary: '#2F2896',
    onPrimary: '#FFFFFF',
    danger: '#F87171',
    success: '#4ADE80',
    iconBg: 'rgba(245,168,0,0.12)',
  },
};