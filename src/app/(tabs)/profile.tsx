import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { validateProfile } from '@/business/validation'; // VALIDATION
import ProfileCard from '@/components/ProfileCard';
import { Brand } from '@/constants/brand';
import { useAppColors } from '@/hooks/use-app-colors'; // DARK MODE
import {
  deleteProfileRequest,
  fetchProfileRequest,
  saveProfileRequest,
} from '@/reducers/profileReducer';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

// Alert.alert does nothing on web, so use window.alert there
function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function Profile() {
  // useState: only the form fields live here; the saved profile lives in Redux
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('');
  const colors = useAppColors(); // DARK MODE
  const dispatch = useAppDispatch();
  const { profile, loading, error } = useAppSelector((state) => state.profile);

  // useEffect: load the profile from Supabase when the screen opens
  useEffect(() => {
    dispatch(fetchProfileRequest());
  }, [dispatch]);

  // useEffect: whenever Redux has a new saved profile, fill the form with it
  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setCourse(profile.course);
      setYear(profile.year);
    } else {
      setName('');
      setCourse('');
      setYear('');
    }
  }, [profile]);

  function handleSave() {
    const result = validateProfile({ name, course, year });
    if (!result.valid) {
      showMessage('Check your info', Object.values(result.errors).join('\n'));
      return;
    }
    // Redux -> profileSaga -> profileService -> Supabase
    dispatch(saveProfileRequest({ name: name.trim(), course: course.trim(), year: year.trim() }));
  }

  function handleDelete() {
    if (!profile) {
      showMessage('Nothing to delete', 'There is no saved profile to delete.');
      return;
    }
    dispatch(deleteProfileRequest());
  }

  const inputStyle = [
    styles.input,
    { borderColor: colors.inputBorder, backgroundColor: colors.inputBackground, color: colors.inputText },
  ];

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      {profile ? (
        <ProfileCard name={profile.name} course={profile.course} year={profile.year} />
      ) : (
        <View style={[styles.empty, { borderColor: colors.border }]}>
          <Ionicons name="person-add-outline" size={22} color={colors.accent} />
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            No profile yet. Fill in your details below.
          </Text>
        </View>
      )}

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.section, { color: colors.muted }]}>Student details</Text>

        <Text style={[styles.label, { color: colors.label }]}>Name</Text>
        <TextInput
          style={inputStyle}
          placeholder="Enter your name"
          placeholderTextColor={colors.placeholder}
          value={name}
          onChangeText={setName}
        />

        <Text style={[styles.label, { color: colors.label }]}>Course</Text>
        <TextInput
          style={inputStyle}
          placeholder="Enter your course"
          placeholderTextColor={colors.placeholder}
          value={course}
          onChangeText={setCourse}
        />

        <Text style={[styles.label, { color: colors.label }]}>Year</Text>
        <TextInput
          style={inputStyle}
          placeholder="Enter your year level"
          placeholderTextColor={colors.placeholder}
          value={year}
          onChangeText={setYear}
        />

        {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
        <Text style={[styles.status, { color: colors.muted }]}>{loading ? 'Syncing…' : ' '}</Text>

        <View style={styles.buttons}>
          <Pressable
            style={[styles.button, { backgroundColor: Brand.gold }, loading && styles.disabled]}
            onPress={handleSave}
            disabled={loading}>
            <Ionicons name="save-outline" size={18} color={Brand.navyDark} />
            <Text style={[styles.buttonText, { color: Brand.navyDark }]}>Save</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.outline, { borderColor: colors.danger }, loading && styles.disabled]}
            onPress={handleDelete}
            disabled={loading}>
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={[styles.buttonText, { color: colors.danger }]}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 8, paddingBottom: 110, gap: 16 },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  emptyText: { flex: 1, fontSize: 13 },
  card: { borderRadius: 20, borderWidth: 1, padding: 16 },
  section: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  input: { borderWidth: 1.5, borderRadius: 12, padding: 12, fontSize: 15, marginBottom: 14 },
  error: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  status: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 4 },
  button: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 14,
  },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5 },
  buttonText: { fontWeight: '800', fontSize: 15 },
  disabled: { opacity: 0.6 },
});