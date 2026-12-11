import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/constants/brand';
import { useAppColors } from '@/hooks/use-app-colors';

export type UserHeaderProps = {
  /** Name shown in the greeting. */
  name: string;
  /** Optional label on the right, e.g. the current screen title. */
  subtitle?: string;
  /** Adds padding for the status bar / notch. Use it when the header sits at the very top. */
  withSafeArea?: boolean;
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function UserHeader({ name, subtitle, withSafeArea = false }: UserHeaderProps) {
  const c = useAppColors();
  const insets = useSafeAreaInsets();
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: c.screen, paddingTop: 16 + (withSafeArea ? insets.top : 0) },
      ]}>
      <View style={styles.ring}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
      </View>

      <View style={styles.texts}>
        <Text style={[styles.greeting, { color: c.muted }]}>{greeting()},</Text>
        <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>
          {name}
        </Text>
      </View>

      {subtitle ? (
        <View style={[styles.pill, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={styles.dot} />
          <Text style={[styles.pillText, { color: c.text }]}>{subtitle}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  ring: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: Brand.gold,
    padding: 2,
  },
  avatar: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: Brand.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: Brand.gold, fontSize: 20, fontWeight: '800' },
  texts: { flex: 1 },
  greeting: { fontSize: 13, fontWeight: '500' },
  name: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Brand.gold },
  pillText: { fontSize: 12, fontWeight: '700' },
});