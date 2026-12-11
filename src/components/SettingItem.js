import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Brand } from '../constants/brand';
import { useAppColors } from '../hooks/use-app-colors';

export default function SettingItem({ label, description, value, onValueChange, icon, last = false }) {
  const c = useAppColors();

  return (
    <View style={[styles.row, { borderBottomColor: c.border }, last && styles.last]}>
      {icon ? (
        <View style={[styles.icon, { backgroundColor: c.iconBg }]}>
          <Ionicons name={icon} size={18} color={c.accent} />
        </View>
      ) : null}
      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: c.text }]}>{label}</Text>
        {!!description && <Text style={[styles.desc, { color: c.muted }]}>{description}</Text>}
      </View>
      <Switch
        value={!!value}
        onValueChange={onValueChange}
        trackColor={{ false: c.border, true: Brand.gold }}
        thumbColor={Brand.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  last: { borderBottomWidth: 0 },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  textWrap: { flex: 1, paddingRight: 8 },
  label: { fontSize: 15, fontWeight: '700' },
  desc: { fontSize: 12, marginTop: 2 },
});