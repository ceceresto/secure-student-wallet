import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';

export type LoadingIndicatorProps = {
  /** Text shown under the spinner. */
  message?: string;
  /** Fills the whole screen. Use it when nothing else can be shown yet. */
  fullScreen?: boolean;
};

export function LoadingIndicator({ message = 'Loading...', fullScreen = false }: LoadingIndicatorProps) {
  const c = useAppColors();

  return (
    <View style={[styles.container, fullScreen && styles.fullScreen, fullScreen && { backgroundColor: c.screen }]}>
      <ActivityIndicator size="large" color={c.accent} />
      {message ? <Text style={[styles.message, { color: c.muted }]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  fullScreen: { flex: 1 },
  message: { fontSize: 14 },
});