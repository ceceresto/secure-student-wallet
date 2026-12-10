import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
<<<<<<< HEAD
=======

>>>>>>> 1a48f53dab6afcfbc306822f2306165e09ae7a33
import { PreferencesProvider } from '../hooks/use-preferences';
import { store } from '../store';

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PreferencesProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" options={{ gestureEnabled: false }} />
          <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
        </Stack>
      </PreferencesProvider>
    </Provider>
  );
}