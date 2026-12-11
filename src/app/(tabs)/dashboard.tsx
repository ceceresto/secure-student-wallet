import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { handleLogout } from '@/business/auth'; // LOGOUT
import { ErrorMessage } from '@/components/error-message';
import { LoadingIndicator } from '@/components/loading-indicator';
import { useAppColors } from '@/hooks/use-app-colors'; // DARK MODE
import { fetchSummaryRequest, saveSummaryRequest } from '@/store/dashboardSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function Dashboard() {
  // useState: values that only matter on this screen
  const [hidden, setHidden] = useState(false);
  const [now, setNow] = useState(new Date());
  const colors = useAppColors(); // DARK MODE
  const dispatch = useAppDispatch();
  const { summary, error } = useAppSelector((state) => state.dashboard);

  const reload = () => dispatch(fetchSummaryRequest());

  // useEffect: load the summary from Supabase when the screen opens
  useEffect(() => {
    dispatch(fetchSummaryRequest());
  }, [dispatch]);

  // useEffect: live clock updates every second
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Redux -> saga -> dashboardService -> Supabase
  function changeBalance(amount: number) {
    if (!summary) return;
    dispatch(saveSummaryRequest({ ...summary, balance: Math.max(0, summary.balance + amount) }));
  }

  if (!summary) {
    if (error) return <ErrorMessage message={error} onRetry={reload} />;
    return <LoadingIndicator fullScreen message="Loading your wallet..." />;
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.screen }} // DARK MODE
      contentContainerStyle={[styles.container, { backgroundColor: colors.screen }]} // DARK MODE
    >
      <View style={styles.headerRow}>
        <Text style={[styles.greeting, { color: colors.text }]}>Welcome back 👋</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      <Text style={[styles.clock, { color: colors.muted }]}>{now.toLocaleTimeString()}</Text>

      {error && <ErrorMessage message={error} onRetry={reload} />}

      {/* Balance widget */}
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.cardLabel, { color: colors.muted }]}>Wallet Balance</Text>
        <Text style={[styles.balance, { color: colors.text }]}>
          {hidden ? '₱ ••••••' : `₱ ${summary.balance.toFixed(2)}`}
        </Text>
        <View style={styles.row}>
          <TouchableOpacity style={styles.btn} onPress={() => changeBalance(100)}>
            <Text style={styles.btnText}>+ ₱100</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={() => changeBalance(-100)}>
            <Text style={styles.btnText}>- ₱100</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnAlt} onPress={() => setHidden(!hidden)}>
            <Text style={styles.btnText}>{hidden ? 'Show' : 'Hide'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Summary widgets */}
      <View style={styles.row}>
        <View style={[styles.smallCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.cardLabel, { color: colors.muted }]}>Spent Today</Text>
          <Text style={[styles.value, { color: colors.text }]}>₱ {summary.spentToday}</Text>
        </View>
        <View style={[styles.smallCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.cardLabel, { color: colors.muted }]}>Savings</Text>
          <Text style={[styles.value, { color: colors.text }]}>₱ {summary.savings}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logoutBtn: { backgroundColor: '#dc2626', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  logoutText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  container: { padding: 20, gap: 16, backgroundColor: '#ffffff', flexGrow: 1 },
  greeting: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  clock: { color: '#64748b', fontSize: 14 },
  card: { backgroundColor: '#f1f5f9', borderRadius: 16, padding: 20, gap: 10 },
  smallCard: { flex: 1, backgroundColor: '#f1f5f9', borderRadius: 16, padding: 16, gap: 6 },
  cardLabel: { color: '#64748b', fontSize: 13 },
  balance: { color: '#0f172a', fontSize: 32, fontWeight: '800' },
  value: { color: '#0f172a', fontSize: 20, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 10 },
  btn: { backgroundColor: '#22c55e', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 },
  btnAlt: { backgroundColor: '#3b82f6', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 },
  btnText: { color: '#fff', fontWeight: '600' },
});