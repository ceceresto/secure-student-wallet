import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';
import { useTheme } from '@/hooks/use-theme';

export type LoadingIndicatorProps = {
  /** Text shown under the spinner. */
  message?: string;
  /** Fills the whole screen. Use it when nothing else can be shown yet. */
  fullScreen?: boolean;
};

export function LoadingIndicator({ message = 'Loading...', fullScreen = false }: LoadingIndicatorProps) {
  const theme = useTheme();
  const colors = useAppColors();

  return (
    <View
      style={[
        styles.container,
        fullScreen && styles.fullScreen,
        fullScreen && { backgroundColor: colors.screen },
      ]}>
      <ActivityIndicator size="large" color={theme.primary} />
      {message ? <Text style={[styles.message, { color: colors.muted }]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  fullScreen: {
    flex: 1,
  },
  message: {
    fontSize: 14,
  },
});