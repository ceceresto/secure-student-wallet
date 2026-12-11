import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';

export type ErrorMessageProps = {
  /** What went wrong, in plain words. */
  message: string;
  /** If given, a "Try again" button is shown and calls this when pressed. */
  onRetry?: () => void;
};

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  const c = useAppColors();

  return (
    <View style={[styles.container, { backgroundColor: c.card, borderColor: c.border, borderLeftColor: c.danger }]}>
      <Text style={[styles.message, { color: c.text }]}>{message}</Text>
      {onRetry ? (
        <Pressable style={[styles.button, { backgroundColor: c.primary }]} onPress={onRetry}>
          <Text style={[styles.buttonText, { color: c.onPrimary }]}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12, padding: 16, borderRadius: 16, borderWidth: 1, borderLeftWidth: 4 },
  message: { fontSize: 14 },
  button: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10 },
  buttonText: { fontWeight: '700' },
});