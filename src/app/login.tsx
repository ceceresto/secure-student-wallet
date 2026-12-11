import { Ionicons } from '@expo/vector-icons';
import { isValidPin } from '@/business/auth';
import { SecureInput } from '@/components/SecureInput';
import { Brand } from '@/constants/brand';
import { useAppColors } from '@/hooks/use-app-colors';
import { usePreferences } from '@/hooks/use-preferences';
import { notify } from '@/services/notifications';
import {
  biometricLoginRequest,
  checkPinRequest,
  clearError,
  forgetPinRequest,
  loginRequest,
  setupPinRequest,
} from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

const PIN_SLOTS = 6;

function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function Login() {
  const [pin, setPin] = useState(''); // useState: local form value only
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  const { prefs } = usePreferences();
  const c = useAppColors();
  const mode = auth.hasPin ? 'login' : 'setup';

  // useEffect: ask the saga whether a PIN already exists.
  // Runs again after logout / forgot PIN because Redux is reset.
  useEffect(() => {
    if (!auth.initialized) dispatch(checkPinRequest());
  }, [auth.initialized, dispatch]);

  // useEffect: show errors that the saga put in Redux, then clear them.
  useEffect(() => {
    if (auth.error) {
      showMessage('Sign-in failed', auth.error);
      dispatch(clearError());
    }
  }, [auth.error, dispatch]);

  // useEffect: once Redux says we are signed in, go to the app.
  useEffect(() => {
    if (auth.isAuthenticated) {
      notify(prefs.notificationsEnabled, 'Signed in', 'Welcome to your Secure Student Wallet.');
      router.replace('/dashboard');
    }
  }, [auth.isAuthenticated, prefs.notificationsEnabled]);

  function handleSubmit() {
    if (!isValidPin(pin)) {
      showMessage('Invalid PIN', 'PIN must be 4 to 6 digits.');
      return;
    }
    dispatch(mode === 'setup' ? setupPinRequest(pin) : loginRequest(pin));
    setPin('');
  }

  function handleReset() {
    dispatch(forgetPinRequest());
    setPin('');
  }

  if (!auth.initialized) {
    return (
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ActivityIndicator size="large" color={c.accent} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.screen }]}>
      <View style={styles.panel}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons name="shield-checkmark" size={34} color={Brand.gold} />
          </View>
          <Text style={[styles.wordmark, { color: c.text }]}>
            Secure Student <Text style={{ color: c.accent }}>Wallet</Text>
          </Text>
          <Text style={[styles.subtitle, { color: c.muted }]}>
            {mode === 'setup' ? 'Create a 4 to 6 digit PIN to protect your wallet' : 'Welcome back. Enter your PIN'}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={styles.dots}>
            {Array.from({ length: PIN_SLOTS }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  { borderColor: i < pin.length ? Brand.gold : c.border },
                  i < pin.length && { backgroundColor: Brand.gold },
                ]}
              />
            ))}
          </View>

          <SecureInput value={pin} onChangeText={setPin} maxLength={PIN_SLOTS} />

          <Pressable
            style={[styles.button, { backgroundColor: Brand.gold }, auth.loading && styles.disabled]}
            onPress={handleSubmit}
            disabled={auth.loading}>
            <Text style={[styles.buttonText, { color: Brand.navyDark }]}>
              {mode === 'setup' ? 'Set PIN' : 'Log in'}
            </Text>
          </Pressable>

          {/* Only shows when Biometric login is ON in Preferences */}
          {mode === 'login' && prefs.biometricEnabled && (
            <Pressable
              style={[styles.button, styles.outline, { borderColor: c.border }, auth.loading && styles.disabled]}
              onPress={() => dispatch(biometricLoginRequest())}
              disabled={auth.loading}>
              <Ionicons name="finger-print" size={20} color={c.accent} />
              <Text style={[styles.buttonText, { color: c.text }]}>Use fingerprint / Face ID</Text>
            </Pressable>
          )}
        </View>

        {mode === 'login' && (
          <Pressable style={styles.linkButton} onPress={handleReset} disabled={auth.loading}>
            <Text style={[styles.linkText, { color: c.accent }]}>Forgot PIN? Create a new one</Text>
          </Pressable>
        )}

        <View style={styles.footer}>
          <Ionicons name="lock-closed-outline" size={12} color={c.muted} />
          <Text style={[styles.footerText, { color: c.muted }]}>Protected with SecureStore</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  panel: { width: '100%', maxWidth: 420, gap: 18 },
  brand: { alignItems: 'center', gap: 10 },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: Brand.navy,
    borderWidth: 1.5,
    borderColor: 'rgba(245,168,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  wordmark: { fontSize: 26, fontWeight: '800', textAlign: 'center', letterSpacing: -0.3 },
  subtitle: { fontSize: 14, textAlign: 'center' },
  card: { borderRadius: 24, borderWidth: 1, padding: 20, gap: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 4 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    width: '100%',
  },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5 },
  buttonText: { textAlign: 'center', fontWeight: '800', fontSize: 15 },
  linkButton: { padding: 6 },
  linkText: { textAlign: 'center', fontSize: 14, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 12 },
  disabled: { opacity: 0.6 },
});