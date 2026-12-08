import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';
import { useTheme } from '@/hooks/use-theme';

export type ErrorMessageProps = {
  /** What went wrong, in plain words. */
  message: string;
  /** If given, a "Try again" button is shown and calls this when pressed. */
  onRetry?: () => void;
};

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  const theme = useTheme();
  const colors = useAppColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.message, { color: colors.text }]}>{message}</Text>
      {onRetry ? (
        <Pressable style={[styles.button, { backgroundColor: theme.primary }]} onPress={onRetry}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  message: {
    fontSize: 14,
  },
  button: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});