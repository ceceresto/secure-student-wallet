import { StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/brand';

type ProfileCardProps = {
  name: string;
  course: string;
  year: string;
};

export default function ProfileCard({ name, course, year }: ProfileCardProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View style={styles.card}>
      <View style={styles.glow} />
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>
      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.detail}>{course}</Text>
      </View>
      <View style={styles.yearPill}>
        <Text style={styles.yearText}>Year {year}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 22,
    backgroundColor: Brand.navy,
    borderWidth: 1,
    borderColor: 'rgba(245,168,0,0.25)',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    right: -60,
    top: -70,
    backgroundColor: Brand.gold,
    opacity: 0.12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: Brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: Brand.gold, fontSize: 20, fontWeight: '800' },
  texts: { flex: 1 },
  name: { fontSize: 18, fontWeight: '800', color: Brand.white },
  detail: { fontSize: 13, color: Brand.mist, marginTop: 2 },
  yearPill: {
    backgroundColor: Brand.gold,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  yearText: { color: Brand.navyDark, fontSize: 12, fontWeight: '800' },
});