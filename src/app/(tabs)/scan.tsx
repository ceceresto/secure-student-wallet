import { Ionicons } from '@expo/vector-icons';
import { CameraView } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { parseScan, type ScanOk } from '@/business/qrParser';
import { ErrorMessage } from '@/components/error-message';
import { LoadingIndicator } from '@/components/loading-indicator';
import ProfileCard from '@/components/ProfileCard';
import ScanHistoryItem from '@/components/ScanHistoryItem';
import { Brand } from '@/constants/brand';
import { useAppColors } from '@/hooks/use-app-colors';
import { nativeActions } from '@/reducers/nativeReducer';
import {
  checkCameraAccess,
  openAppSettings,
  requestCameraAccess,
  type CameraAccess,
} from '@/services/cameraPermission';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function Scan() {
  const dispatch = useAppDispatch();
  const c = useAppColors();

  // REDUX state (comes from Supabase through saga + reducer)
  const { history, loading, saving, error, lastSaved } = useAppSelector((s) => s.native);

  // LOCAL state (useState): things only this screen cares about
  const [view, setView] = useState<'scan' | 'history'>('scan'); // which sub-tab is open
  const [access, setAccess] = useState<CameraAccess>('undetermined'); // camera permission
  const [focused, setFocused] = useState(false); // is this tab visible?
  const [scanned, setScanned] = useState<ScanOk | null>(null); // last valid QR
  const [parseError, setParseError] = useState<string | null>(null); // last invalid QR
  const locked = useRef(false); // the camera fires many times per second: only accept the first

  // SIDE EFFECT (useEffect): when the screen first appears, load saved history
  useEffect(() => {
    dispatch(nativeActions.fetchHistoryRequested());
  }, [dispatch]);

  // Camera on only while this tab is visible; re-check permission each time (user may return from Settings)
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

    const result = parseScan(data); // business layer decides if the QR is valid
    if (!result.ok) {
      setParseError(result.error);
      return;
    }
    setScanned(result);

    // A check-in is saved right away; a profile import waits for the user to confirm
    if (result.kind === 'checkin') {
      dispatch(nativeActions.saveScanRequested({ kind: 'checkin', label: result.label, code: result.code }));
    }
  }

  function handleSaveProfile() {
    if (scanned?.kind !== 'profile_import') return;
    // The saga saves the profile to Supabase (+ the cache), then logs the import
    dispatch(
      nativeActions.saveScanRequested({
        kind: 'profile_import',
        label: scanned.profile.name,
        profile: scanned.profile,
      })
    );
  }

  function reset() {
    locked.current = false;
    setScanned(null);
    setParseError(null);
    dispatch(nativeActions.resetResult());
  }

  function confirmClear() {
    Alert.alert('Clear history', 'Delete all your saved scans?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => dispatch(nativeActions.clearHistoryRequested()) },
    ]);
  }

  // ---------- SCAN sub-tab ----------
  function renderScan() {
    // FALLBACK: permission not granted (check, request, handle denied/blocked)
    if (access !== 'granted') {
      return (
        <View style={styles.center}>
          <View style={[styles.bigIcon, { backgroundColor: c.iconBg }]}>
            <Ionicons name="camera-outline" size={34} color={c.accent} />
          </View>
          <Text style={[styles.title, { color: c.text }]}>Camera access needed</Text>
          <Text style={[styles.body, { color: c.muted }]}>
            {access === 'blocked'
              ? 'Camera access was turned off. Enable it in your phone Settings to scan.'
              : 'We use the camera only to scan campus QR codes.'}
          </Text>
          <Pressable
            style={[styles.button, { backgroundColor: Brand.gold }]}
            onPress={access === 'blocked' ? openAppSettings : handleAllow}>
            <Text style={[styles.buttonText, { color: Brand.navyDark }]}>
              {access === 'blocked' ? 'Open Settings' : 'Allow camera'}
            </Text>
          </Pressable>
          <Text style={[styles.hint, { color: c.muted }]}>
            No camera? You can still view your history in the History tab.
          </Text>
        </View>
      );
    }

    // RESULT of a valid scan
    if (scanned) {
      return (
        <View style={styles.result}>
          {scanned.kind === 'checkin' ? (
            <>
              <Text style={[styles.title, { color: c.text }]}>{scanned.label}</Text>
              <Text style={{ color: c.muted }}>Code: {scanned.code}</Text>
            </>
          ) : (
            <ProfileCard name={scanned.profile.name} course={scanned.profile.course} year={scanned.profile.year} />
          )}

          {saving && <LoadingIndicator message="Saving to Supabase..." />}
          {lastSaved && (
            <View style={styles.successRow}>
              <Ionicons name="checkmark-circle" size={18} color={c.success} />
              <Text style={[styles.success, { color: c.success }]}>
                {lastSaved.kind === 'checkin' ? 'Checked in' : 'Profile imported'}
              </Text>
            </View>
          )}
          {error && <ErrorMessage message={error} />}

          {scanned.kind === 'profile_import' && !lastSaved && (
            <Pressable
              style={[styles.button, { backgroundColor: Brand.gold }]}
              onPress={handleSaveProfile}
              disabled={saving}>
              <Text style={[styles.buttonText, { color: Brand.navyDark }]}>Save to my profile</Text>
            </Pressable>
          )}
          <Pressable style={[styles.button, styles.outline, { borderColor: c.border }]} onPress={reset}>
            <Text style={[styles.buttonText, { color: c.text }]}>Scan another</Text>
          </Pressable>
        </View>
      );
    }

    // CAMERA
    return (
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
        {parseError ? (
          <ErrorMessage message={parseError} onRetry={reset} />
        ) : (
          <View style={styles.hintRow}>
            <Ionicons name="qr-code-outline" size={16} color={c.accent} />
            <Text style={[styles.hint, { color: c.muted }]}>Point the camera at a campus QR code</Text>
          </View>
        )}
      </>
    );
  }

  // ---------- HISTORY sub-tab ----------
  function renderHistory() {
    return (
      <View style={styles.historyBox}>
        {loading && <LoadingIndicator message="Loading your history..." />}
        {error && (
          <ErrorMessage message={error} onRetry={() => dispatch(nativeActions.fetchHistoryRequested())} />
        )}
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ScanHistoryItem label={item.label} kind={item.kind} time={new Date(item.scannedAt).toLocaleString()} />
          )}
          ListEmptyComponent={!loading ? <Text style={{ color: c.muted }}>No scans yet.</Text> : null}
        />
        {history.length > 0 && (
          <Pressable
            style={[styles.button, { backgroundColor: c.danger }]}
            onPress={confirmClear}
            disabled={saving}>
            <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>Clear history</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.screen }]}>
      <View style={styles.segment}>
        {(['scan', 'history'] as const).map((key) => {
          const active = view === key;
          return (
            <Pressable
              key={key}
              style={[
                styles.segBtn,
                { borderColor: c.border },
                active && { backgroundColor: Brand.gold, borderColor: Brand.gold },
              ]}
              onPress={() => setView(key)}>
              <Text style={[styles.segText, { color: active ? Brand.navyDark : c.text }]}>
                {key === 'scan' ? 'Scan' : `History (${history.length})`}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {view === 'scan' ? renderScan() : renderHistory()}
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
  historyBox: { flex: 1, gap: 10 },
  title: { fontSize: 20, fontWeight: '800' },
  body: { textAlign: 'center', fontSize: 14 },
  hint: { textAlign: 'center', fontSize: 13 },
  hintRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  button: { paddingVertical: 14, borderRadius: 14, alignSelf: 'stretch' },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5 },
  buttonText: { textAlign: 'center', fontWeight: '800', fontSize: 15 },
  successRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  success: { fontWeight: '700' },
  segment: { flexDirection: 'row', gap: 8 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5 },
  segText: { textAlign: 'center', fontWeight: '800' },
});








/* !! SKIP THIS PART OF THE CODE CUZ ITS OLDDDDD !! TAPOS WALA PA NAKO TAGRESOLVE SA MAIN CONFLICTS AS OF WRITING 
      SO ICHANGE KO NALANG PARA DI NA SYA MAGTOUCH SA LAIN NA PARTS HUHU 

import { Ionicons } from '@expo/vector-icons';
import { CameraView } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { saveProfile } from '@/business/profileStorage'; // TEMP (N10): remove when feature/profile-redux is merged
import { parseScan, type ScanOk } from '@/business/qrParser';
import { ErrorMessage } from '@/components/error-message'; // Member 2's shared component
import { LoadingIndicator } from '@/components/loading-indicator'; // Member 2's shared component
import ProfileCard from '@/components/ProfileCard';
import ScanHistoryItem from '@/components/ScanHistoryItem';
import { useAppColors } from '@/hooks/use-app-colors';
import { nativeActions } from '@/reducers/nativeReducer';
import { checkCameraAccess, openAppSettings, requestCameraAccess, type CameraAccess } from '@/services/cameraPermission';
import { useAppDispatch, useAppSelector } from '@/store/hooks';


export default function Scan() {
  const dispatch = useAppDispatch();
  const colors = useAppColors();

  // REDUX state (comes from Supabase through saga + reducer)
  const { history, loading, saving, error, lastSaved } = useAppSelector((s) => s.native);

  // LOCAL state (useState)
  const [view, setView] = useState<'scan' | 'history'>('scan');       // which sub-tab is open
  const [access, setAccess] = useState<CameraAccess>('undetermined'); // camera permission
  const [focused, setFocused] = useState(false);                      // is this tab visible?
  const [scanned, setScanned] = useState<ScanOk | null>(null);        // last valid QR
  const [parseError, setParseError] = useState<string | null>(null);  // last invalid QR
  const locked = useRef(false);                                       // the camera fires many times per second: only accept the first


  // SIDE EFFECT (useEffect): when the screen first appears, load saved history
  useEffect(() => {
    dispatch(nativeActions.fetchHistoryRequested());
  }, [dispatch]);



  // Camera on only while this tab is visible; re-check permission each time (user may return from Settings)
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

    const result = parseScan(data); // business layer decides if the QR is valid
    if (!result.ok) {
      setParseError(result.error);
      return;
    }
    setScanned(result);

    // A check-in is saved right away; a profile import waits for the user to confirm
    if (result.kind === 'checkin') {
      dispatch(nativeActions.saveScanRequested({ kind: 'checkin', label: result.label, code: result.code }));
    }
  }

  async function handleSaveProfile() {
    if (scanned?.kind !== 'profile_import') return;
    await saveProfile(scanned.profile); // TEMP (N10): replace with dispatch(profileActions.saveRequested(scanned.profile))
    dispatch(nativeActions.saveScanRequested({ kind: 'profile_import', label: scanned.profile.name }));
  }

  function reset() {
    locked.current = false;
    setScanned(null);
    setParseError(null);
    dispatch(nativeActions.resetResult());
  }

  function confirmClear() {
    Alert.alert('Clear history', 'Delete all your saved scans?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => dispatch(nativeActions.clearHistoryRequested()) },
    ]);
  }

  
  // SCAN sub-tab //
  function renderScan() {
    // FALLBACK: permission not granted (check, request, handle denied/blocked)
    if (access !== 'granted') {
      return (
        <View style={styles.center}>
          <Text style={[styles.title, { color: colors.text }]}>Camera access needed</Text>
          <Text style={[styles.body, { color: colors.muted }]}>
            {access === 'blocked'
              ? 'Camera access was turned off. Enable it in your phone Settings to scan.'
              : 'We use the camera only to scan campus QR codes.'}
          </Text>
          {access === 'blocked' ? (
            <Pressable style={styles.button} onPress={openAppSettings}>
              <Text style={styles.buttonText}>Open Settings</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.button} onPress={handleAllow}>
              <Text style={styles.buttonText}>Allow camera</Text>
            </Pressable>
          )}
          <Text style={[styles.hint, { color: colors.muted }]}>
            No camera? You can still view your history in the History tab and edit your profile manually.
          </Text>
        </View>
      );
    }


    // RESULT of a valid scan
    if (scanned) {
      return (
        <View style={styles.result}>
          {scanned.kind === 'checkin' ? (
            <>
              <Text style={[styles.title, { color: colors.text }]}>{scanned.label}</Text>
              <Text style={{ color: colors.muted }}>Code: {scanned.code}</Text>
            </>
          ) : (
            <ProfileCard name={scanned.profile.name} course={scanned.profile.course} year={scanned.profile.year} />
          )}

          {saving && <LoadingIndicator message="Saving to Supabase..." />}
          {lastSaved && (
            <Text style={styles.success}>
              {lastSaved.kind === 'checkin' ? 'Checked in ✅' : 'Profile imported ✅'}
            </Text>
          )}
          {error && <ErrorMessage message={error} />}

          {scanned.kind === 'profile_import' && !lastSaved && (
            <Pressable style={styles.button} onPress={handleSaveProfile} disabled={saving}>
              <Text style={styles.buttonText}>Save to my profile</Text>
            </Pressable>
          )}
          <Pressable style={styles.buttonAlt} onPress={reset}>
            <Text style={styles.buttonAltText}>Scan another</Text>
          </Pressable>
        </View>
      );
    }


    // CAMERA
    return (
      <>
        {focused && (
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={handleScan}
          />
        )}
        {parseError ? (
          <ErrorMessage message={parseError} onRetry={reset} />
        ) : (
          <Text style={[styles.hint, { color: colors.muted }]}>Point the camera at a campus QR code</Text>
        )}
      </>
    );
  }


  // HISTORY sub-tab //
  function renderHistory() {
    return (
      <View style={styles.historyBox}>
        {loading && <LoadingIndicator message="Loading your history..." />}
        {error && (
          <ErrorMessage message={error} onRetry={() => dispatch(nativeActions.fetchHistoryRequested())} />
        )}
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ScanHistoryItem label={item.label} kind={item.kind} time={new Date(item.scannedAt).toLocaleString()} />
          )}
          ListEmptyComponent={!loading ? <Text style={{ color: colors.muted }}>No scans yet.</Text> : null}
        />
        {history.length > 0 && (
          <Pressable style={styles.danger} onPress={confirmClear} disabled={saving}>
            <Text style={styles.buttonText}>Clear history</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.screen }]}>
      <View style={styles.segment}>
        <Pressable style={[styles.segBtn, view === 'scan' && styles.segActive]} onPress={() => setView('scan')}>
          <Text style={[styles.segText, view === 'scan' && styles.segTextActive]}>Scan</Text>
        </Pressable>
        <Pressable style={[styles.segBtn, view === 'history' && styles.segActive]} onPress={() => setView('history')}>
          <Text style={[styles.segText, view === 'history' && styles.segTextActive]}>History ({history.length})</Text>
        </Pressable>
      </View>
      {view === 'scan' ? renderScan() : renderHistory()}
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
  historyBox: { flex: 1, gap: 8 },
  title: { fontSize: 20, fontWeight: '700' },
  body: { textAlign: 'center' },
  hint: { textAlign: 'center', fontSize: 13 },
  button: { backgroundColor: '#2563eb', padding: 14, borderRadius: 8, alignSelf: 'stretch' },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  buttonAlt: { padding: 14, borderRadius: 8, borderWidth: 1, borderColor: '#2563eb', alignSelf: 'stretch' },
  buttonAltText: { color: '#2563eb', textAlign: 'center', fontWeight: '600' },
  danger: { backgroundColor: '#dc2626', padding: 14, borderRadius: 8 },
  success: { color: '#16a34a', textAlign: 'center', fontWeight: '600' },
  segment: { flexDirection: 'row', gap: 8 },
  segBtn: { flex: 1, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#2563eb' },
  segActive: { backgroundColor: '#2563eb' },
  segText: { textAlign: 'center', color: '#2563eb', fontWeight: '600' },
  segTextActive: { color: '#fff' },
});


*/