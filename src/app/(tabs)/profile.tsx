import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'; // VALIDATION (added Alert, Platform)
import { ProfileData, deleteProfile, getProfile, saveProfile } from '../../business/profileStorage';
import { validateProfile } from '../../business/validation'; // VALIDATION
import ProfileCard from '../../components/ProfileCard';
import { Brand } from '../../constants/brand';
import { useAppColors } from '../../hooks/use-app-colors'; // DARK MODE

// VALIDATION: Alert.alert does nothing on web, so use window.alert there
function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}   

export default function Profile() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('');
  const colors = useAppColors(); // DARK MODE

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const data = await getProfile();
    if (data) {
      setProfile(data);
      setName(data.name);
      setCourse(data.course);
      setYear(data.year);
    }
  }

  async function handleSave() {
    // VALIDATION: stricter profile rules from the business layer
    const result = validateProfile({ name, course, year });
    if (!result.valid) {
      showMessage('Check your info', Object.values(result.errors).join('\n'));
      return;
    }

    const data = { name: name.trim(), course: course.trim(), year: year.trim() }; // VALIDATION (trimmed)
    await saveProfile(data);
    setProfile(data);
  }

  async function handleDelete() {
    // DELETE CHECK: nothing saved, so there is nothing to delete
    if (!profile) {
      showMessage('Nothing to delete', 'There is no saved profile to delete.');
      return;
    }

    await deleteProfile();
    setProfile(null);
    setName('');
    setCourse('');
    setYear('');
  }

  const inputStyle = [
    styles.input,
    { borderColor: colors.inputBorder, backgroundColor: colors.inputBackground, color: colors.inputText },
  ]; // DARK MODE

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      {profile ? (
        <ProfileCard name={profile.name} course={profile.course} year={profile.year} />
      ) : (
        <View style={[styles.empty, { borderColor: colors.border }]}>
          <Ionicons name="person-add-outline" size={22} color={colors.accent} />
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            No profile yet. Fill in your details below or use Scan.
          </Text>
        </View>
      )}

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.section, { color: colors.muted }]}>Student details</Text>

        <Text style={[styles.label, { color: colors.label }]}>Name</Text>
        <TextInput
          style={inputStyle} // DARK MODE
          placeholder="Enter your name"
          placeholderTextColor={colors.placeholder} // DARK MODE
          value={name}
          onChangeText={setName}
        />

        <Text style={[styles.label, { color: colors.label }]}>Course</Text>
        <TextInput
          style={inputStyle} // DARK MODE
          placeholder="Enter your course"
          placeholderTextColor={colors.placeholder} // DARK MODE
          value={course}
          onChangeText={setCourse}
        />

        <Text style={[styles.label, { color: colors.label }]}>Year</Text>
        <TextInput
          style={inputStyle} // DARK MODE
          placeholder="Enter your year level"
          placeholderTextColor={colors.placeholder} // DARK MODE
          value={year}
          onChangeText={setYear}
        />

        <View style={styles.buttons}>
          <Pressable style={[styles.button, { backgroundColor: Brand.gold }]} onPress={handleSave}>
            <Ionicons name="save-outline" size={18} color={Brand.navyDark} />
            <Text style={[styles.buttonText, { color: Brand.navyDark }]}>Save</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.outline, { borderColor: colors.danger }]} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={[styles.buttonText, { color: colors.danger }]}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 8, gap: 16 },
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
});