import { StyleSheet, Text, View } from 'react-native';

import type { ScanKind } from '@/business/qrParser';
import { useAppColors } from '@/hooks/use-app-colors';


type ScanHistoryItemProps = {
  label: string;  
  kind: ScanKind; 
  time: string;    
};


export default function ScanHistoryItem({ label, kind, time }: ScanHistoryItemProps) {
  const colors = useAppColors();
  return (
    <View style={[styles.row, { backgroundColor: colors.card }]}>
      <Text style={styles.icon}>{kind === 'checkin' ? '📍' : '🪪'}</Text>
      <View style={styles.texts}>
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.time, { color: colors.muted }]}>
          {kind === 'checkin' ? 'Check-in' : 'ID import'} · {time}
        </Text>
      </View>
    </View>
  );
}



const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, marginBottom: 8 },
  icon: { fontSize: 22 },
  texts: { flex: 1 },
  label: { fontSize: 15, fontWeight: '600' },
  time: { fontSize: 12, marginTop: 2 },
});
