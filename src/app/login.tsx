import { isValidPin } from '@/business/auth';
import { SecureInput } from '@/components/SecureInput';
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
      showMessage('Invalid PIN', 'PIN must be 4–6 digits.');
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
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {mode === 'setup' ? 'Create your PIN' : 'Enter your PIN'}
      </Text>
      <SecureInput value={pin} onChangeText={setPin} maxLength={6} />
      <Pressable
        style={[styles.button, auth.loading && styles.disabled]}
        onPress={handleSubmit}
        disabled={auth.loading}>
        <Text style={styles.buttonText}>{mode === 'setup' ? 'Set PIN' : 'Login'}</Text>
      </Pressable>

      {/* Only shows when Biometric login is ON in Preferences */}
      {mode === 'login' && prefs.biometricEnabled && (
        <Pressable
          style={[styles.bioButton, auth.loading && styles.disabled]}
          onPress={() => dispatch(biometricLoginRequest())}
          disabled={auth.loading}>
          <Text style={styles.bioText}>Use fingerprint / Face ID</Text>
        </Pressable>
      )}

      {mode === 'login' && (
        <Pressable style={styles.linkButton} onPress={handleReset} disabled={auth.loading}>
          <Text style={styles.linkText}>Forgot PIN? Create a new one</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  title: { fontSize: 20, fontWeight: '600' },
  button: { backgroundColor: '#2563eb', padding: 14, borderRadius: 8, width: '100%' },
  buttonText: { color: 'white', textAlign: 'center', fontWeight: '600' },
  bioButton: { padding: 14, borderRadius: 8, width: '100%', borderWidth: 1, borderColor: '#2563eb' },
  bioText: { color: '#2563eb', textAlign: 'center', fontWeight: '600' },
  linkButton: { padding: 8 },
  linkText: { color: '#2563eb', textAlign: 'center', fontSize: 13 },
  disabled: { opacity: 0.6 },
});