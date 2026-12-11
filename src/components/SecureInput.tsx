import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';

type SecureInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  maxLength?: number;
  label?: string;
  error?: string | null;
  placeholder?: string;
};

export function SecureInput({
  value,
  onChangeText,
  maxLength = 6,
  label,
  error,
  placeholder = 'Enter PIN',
}: SecureInputProps) {
  const [visible, setVisible] = useState(false); // local UI state
  const c = useAppColors();

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={[styles.label, { color: c.text }]}>{label}</Text> : null}
      <View
        style={[
          styles.row,
          { backgroundColor: c.inputBackground, borderColor: error ? c.danger : c.border },
        ]}>
        <TextInput
          style={[styles.input, { color: c.text }]}
          value={value}
          onChangeText={(t) => onChangeText(t.replace(/\D/g, ''))} // digits only
          keyboardType="number-pad"
          secureTextEntry={!visible}
          maxLength={maxLength}
          placeholder={placeholder}
          placeholderTextColor={c.muted}
        />
        <Pressable onPress={() => setVisible((v) => !v)} style={styles.toggle}>
          <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={c.muted} />
        </Pressable>
      </View>
      {error ? <Text style={[styles.error, { color: c.danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%', gap: 6 },
  label: { fontSize: 14, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingLeft: 44,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 6,
  },
  toggle: { width: 44, alignItems: 'center', paddingVertical: 14 },
  error: { fontSize: 12 },
});