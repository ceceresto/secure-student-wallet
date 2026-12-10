import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { usePreferences } from '../hooks/use-preferences';
import { preferencesActions } from '../reducers/preferencesReducer';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import SettingItem from './SettingItem';
import { ErrorMessage } from './error-message';
import { LoadingIndicator } from './loading-indicator';

export default function PreferencesScreen() {
  const { prefs, setPref } = usePreferences();
  const dark = prefs.darkMode;
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.preferences);

  useEffect(() => {
    dispatch(preferencesActions.fetchRequested());
  }, [dispatch]);

  const toggle = (key) => (value) => setPref(key, value);

  return (
    <ScrollView style={[styles.container, dark && styles.containerDark]}>
      {loading && <LoadingIndicator message="Syncing preferences..." />}
        {error && (
          <ErrorMessage
            message={error}
            onRetry={() => dispatch(preferencesActions.fetchRequested())}
          />
        )}

      <Text style={[styles.section, dark && styles.sectionDark]}>Security</Text>
      <SettingItem
        label="Biometric login"
        description="Unlock with your device's biometrics"
        value={prefs.biometricEnabled}
        onValueChange={toggle('biometricEnabled')}
        dark={dark}
      />

      <Text style={[styles.section, dark && styles.sectionDark]}>General</Text>
      <SettingItem
        label="Notifications"
        value={prefs.notificationsEnabled}
        onValueChange={toggle('notificationsEnabled')}
        dark={dark}
      />
      <SettingItem
        label="Dark mode"
        value={prefs.darkMode}
        onValueChange={toggle('darkMode')}
        dark={dark}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  containerDark: { backgroundColor: '#111827' },
  section: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 6,
  },
  sectionDark: { color: '#9ca3af' },
});