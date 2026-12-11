import { Ionicons } from '@expo/vector-icons';
import { CameraView } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ProfileData, saveProfile } from '@/business/profileStorage';
import { parseStudentQr } from '@/business/qrParser';
import ProfileCard from '@/components/ProfileCard';
import { Brand } from '@/constants/brand';
import { useAppColors } from '@/hooks/use-app-colors';
import {
  CameraAccess,
  checkCameraAccess,
  openAppSettings,
  requestCameraAccess,
} from '@/services/cameraPermission';

export default function Scan() {
  const [access, setAccess] = useState<CameraAccess>('undetermined');
  const [focused, setFocused] = useState(false);
  const [scanned, setScanned] = useState<ProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const locked = useRef(false); // stops the scanner firing many times per second
  const c = useAppColors();

  // Runs every time the tab is opened: re-check permission, and turn the
  // camera off again when leaving the tab.
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      checkCameraAccess().then(setAccess);
      return () => setFocused(false);
    }, [])
  );

  async function handleAllow() {
    setAccess(await requestCameraAccess());
  }

  function handleScan({ data }: { data: string }) {
    if (locked.current) return;
    locked.current = true;
    const result = parseStudentQr(data); // business layer decides if it's valid
    if (result.ok) setScanned(result.profile);
    else setError(result.error);
  }

  async function handleSave() {
    if (!scanned) return;
    await saveProfile(scanned); // data layer
    setSaved(true);
  }

  function reset() {
    locked.current = false;
    setScanned(null);
    setError(null);
    setSaved(false);
  }

  // FALLBACK: kung permission is not granted
  if (access !== 'granted') {
    return (
      <View style={[styles.center, { backgroundColor: c.screen }]}>
        <View style={[styles.bigIcon, { backgroundColor: c.iconBg }]}>
          <Ionicons name="camera-outline" size={34} color={c.accent} />
        </View>
        <Text style={[styles.title, { color: c.text }]}>Camera access needed</Text>
        <Text style={[styles.body, { color: c.muted }]}>
          {access === 'blocked'
            ? 'Camera access was turned off. Enable it in your phone Settings to scan.'
            : 'We use the camera only to scan student QR codes.'}
        </Text>
        <Pressable
          style={[styles.button, { backgroundColor: Brand.gold }]}
          onPress={access === 'blocked' ? openAppSettings : handleAllow}>
          <Text style={[styles.buttonText, { color: Brand.navyDark }]}>
            {access === 'blocked' ? 'Open Settings' : 'Allow camera'}
          </Text>
        </Pressable>
        <Text style={[styles.hint, { color: c.muted }]}>
          No camera? You can still enter your details manually in the Profile tab.
        </Text>
      </View>
    );
  }

  // Permission granted
  return (
    <View style={[styles.container, { backgroundColor: c.screen }]}>
      {scanned ? (
        <View style={styles.result}>
          <Text style={[styles.title, { color: c.text }]}>Student found</Text>
          <ProfileCard name={scanned.name} course={scanned.course} year={scanned.year} />
          <Pressable style={[styles.button, { backgroundColor: Brand.gold }]} onPress={handleSave}>
            <Text style={[styles.buttonText, { color: Brand.navyDark }]}>Save to my profile</Text>
          </Pressable>
          {saved && (
            <View style={styles.successRow}>
              <Ionicons name="checkmark-circle" size={18} color={c.success} />
              <Text style={[styles.success, { color: c.success }]}>Saved to your profile</Text>
            </View>
          )}
          <Pressable style={[styles.button, styles.outline, { borderColor: c.border }]} onPress={reset}>
            <Text style={[styles.buttonText, { color: c.text }]}>Scan another</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.frame}>
            {focused && (
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={handleScan}
              />
            )}
          </View>
          {error ? (
            <View style={[styles.errorBox, { backgroundColor: c.card, borderColor: c.border }]}>
              <Text style={[styles.errorText, { color: c.danger }]}>{error}</Text>
              <Pressable style={[styles.button, styles.outline, { borderColor: c.border }]} onPress={reset}>
                <Text style={[styles.buttonText, { color: c.text }]}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.hintRow}>
              <Ionicons name="qr-code-outline" size={16} color={c.accent} />
              <Text style={[styles.hint, { color: c.muted }]}>Point the camera at a student QR code</Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 8, gap: 14 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 14 },
  bigIcon: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  frame: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Brand.gold,
    backgroundColor: '#000000',
  },
  camera: { flex: 1 },
  result: { gap: 14 },
  title: { fontSize: 20, fontWeight: '800' },
  body: { textAlign: 'center', fontSize: 14 },
  hint: { textAlign: 'center', fontSize: 13 },
  hintRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  button: { paddingVertical: 14, borderRadius: 14, alignSelf: 'stretch' },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5 },
  buttonText: { textAlign: 'center', fontWeight: '800', fontSize: 15 },
  successRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  success: { fontWeight: '700' },
  errorBox: { gap: 10, padding: 14, borderRadius: 18, borderWidth: 1 },
  errorText: { textAlign: 'center', fontWeight: '600' },
});