import { Palette } from '@/constants/brand';
import { usePreferences } from './use-preferences';

// One color hook for the whole app. Follows the Dark mode switch.
export function useAppColors() {
  const { prefs } = usePreferences();
  const dark = !!prefs.darkMode;
  const p = Palette[dark ? 'dark' : 'light'];

  return {
    ...p,
    dark,
    // older names kept so every existing screen still works
    background: p.screen,
    title: p.text,
    label: p.text,
    inputBorder: p.border,
    inputText: p.text,
    placeholder: p.muted,
  };
}