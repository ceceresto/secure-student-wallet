import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppColors } from '../hooks/use-app-colors';
import { usePreferences } from '../hooks/use-preferences';
import { preferencesActions } from '../reducers/preferencesReducer';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import SettingItem from './SettingItem';
import { ErrorMessage } from './error-message';
import { LoadingIndicator } from './loading-indicator';


export default function PreferencesScreen() {
  const { prefs, setPref } = usePreferences();
  const c = useAppColors();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.preferences);

  useEffect(() => {
    dispatch(preferencesActions.fetchRequested());
  }, [dispatch]);

  const toggle = (key) => (value) => setPref(key, value);

  return (
    <ScrollView style={{ backgroundColor: c.screen }} contentContainerStyle={styles.content}>
      {loading && <LoadingIndicator message="Syncing preferences..." />}
      {error && (
        <ErrorMessage
          message={error}
          onRetry={() => dispatch(preferencesActions.fetchRequested())}
        />
      )}
      <Text style={[styles.section, { color: c.muted }]}>Security</Text>
      <View style={[styles.group, { backgroundColor: c.card, borderColor: c.border }]}>
        <SettingItem
          icon="finger-print"
          label="Biometric login"
          description="Unlock with your device's biometrics"
          value={prefs.biometricEnabled}
          onValueChange={toggle('biometricEnabled')}
          last
        />
      </View>

      <Text style={[styles.section, { color: c.muted }]}>General</Text>
      <View style={[styles.group, { backgroundColor: c.card, borderColor: c.border }]}>
        <SettingItem
          icon="notifications-outline"
          label="Notifications"
          description="Show a message after signing in"
          value={prefs.notificationsEnabled}
          onValueChange={toggle('notificationsEnabled')}
        />
        <SettingItem
          icon="moon-outline"
          label="Dark mode"
          description="Navy theme for low light"
          value={prefs.darkMode}
          onValueChange={toggle('darkMode')}
          last
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 8, gap: 10 },
  section: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 4,
    paddingTop: 10,
  },
  group: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
});