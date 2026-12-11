import { useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { handleLogout } from '@/business/auth'; // LOGOUT
import { applyMoneyAction, formatPeso, MoneyAction } from '@/business/money';
import { ErrorMessage } from '@/components/error-message';
import { LoadingIndicator } from '@/components/loading-indicator';
import { Brand } from '@/constants/brand';
import { useAppColors } from '@/hooks/use-app-colors'; // DARK MODE
import { fetchSummaryRequest, saveSummaryRequest } from '@/store/dashboardSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const QUICK_AMOUNTS = [100, 500, 1000];

export default function Dashboard() {
  // useState: values that only matter on this screen
  const [hidden, setHidden] = useState(false);
  const [now, setNow] = useState(new Date());
  const [amount, setAmount] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const colors = useAppColors(); // DARK MODE
  const dispatch = useAppDispatch();
  const { summary, loading, saveStatus, error } = useAppSelector((state) => state.dashboard);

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

  // Validate the typed amount, then Redux -> saga -> dashboardService -> Supabase
  function submit(action: MoneyAction) {
    if (!summary) return;
    const result = applyMoneyAction(summary, action, amount);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError(null);
    setAmount('');
    dispatch(saveSummaryRequest(result.summary));
  }

  if (!summary) {
    if (error) return <ErrorMessage message={error} onRetry={reload} />;
    return <LoadingIndicator fullScreen message="Loading your wallet..." />;
  }

  const dateText = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const statusText =
    saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'All changes saved ✓' : ' ';

  return (
    <ScrollView
      style={{ backgroundColor: colors.screen }} // DARK MODE
      contentContainerStyle={[styles.container, { backgroundColor: colors.screen }]} // DARK MODE
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={Brand.gold} />}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[styles.greeting, { color: colors.text }]}>Welcome back 👋</Text>
          <Text style={[styles.date, { color: colors.muted }]}>
            {dateText} · {now.toLocaleTimeString()}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.status, { color: colors.muted }]}>{statusText}</Text>

      {error && <ErrorMessage message={error} onRetry={reload} />}

      {/* Balance card */}
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={styles.heroLabel}>Wallet Balance</Text>
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setHidden(!hidden)}>
            <Text style={styles.eyeText}>{hidden ? 'Show' : 'Hide'}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.heroBalance}>{hidden ? '₱ ••••••' : formatPeso(summary.balance)}</Text>
        <View style={styles.accent} />
      </View>

      {/* Amount + actions */}
      <View style={[styles.panel, { backgroundColor: colors.card }]}>
        <Text style={[styles.panelLabel, { color: colors.muted }]}>Amount</Text>
        <TextInput
          style={[
            styles.input,
            {
              borderColor: formError ? '#dc2626' : colors.inputBorder,
              backgroundColor: colors.inputBackground,
              color: colors.inputText,
            },
          ]}
          placeholder="Enter amount (₱)"
          placeholderTextColor={colors.placeholder}
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={(v) => {
            setAmount(v);
            setFormError(null);
          }}
        />
        {formError && <Text style={styles.formError}>{formError}</Text>}

        <View style={styles.chipRow}>
          {QUICK_AMOUNTS.map((q) => (
            <TouchableOpacity
              key={q}
              style={[styles.chip, { borderColor: Brand.gold }]}
              onPress={() => {
                setAmount(String(q));
                setFormError(null);
              }}>
              <Text style={[styles.chipText, { color: colors.text }]}>₱{q}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.addBtn} onPress={() => submit('add')}>
            <Text style={styles.addText}>Add money</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.spendBtn} onPress={() => submit('spend')}>
            <Text style={styles.spendText}>Spend</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.saveBtn, { borderColor: Brand.gold }]}
            onPress={() => submit('save')}>
            <Text style={[styles.saveText, { color: colors.text }]}>To savings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Summary cards */}
      <Text style={[styles.sectionLabel, { color: colors.muted }]}>Summary</Text>
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Total spent</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {formatPeso(summary.spentToday)}
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Savings</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {formatPeso(summary.savings)}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 14, flexGrow: 1 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  headerText: { flex: 1, gap: 2 },
  greeting: { fontSize: 24, fontWeight: '700' },
  date: { fontSize: 13 },
  status: { fontSize: 12, fontWeight: '600', minHeight: 16 },
  logoutBtn: {
    borderWidth: 1.5,
    borderColor: '#dc2626',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  logoutText: { color: '#dc2626', fontWeight: '700', fontSize: 13 },

  hero: { backgroundColor: Brand.navy, borderRadius: 20, padding: 22, gap: 12, elevation: 4 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: { color: Brand.mist, fontSize: 13, fontWeight: '600', letterSpacing: 0.5 },
  eyeBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.mist,
  },
  eyeText: { color: Brand.white, fontSize: 12, fontWeight: '600' },
  heroBalance: { color: Brand.white, fontSize: 36, fontWeight: '800' },
  accent: { height: 3, width: 48, borderRadius: 2, backgroundColor: Brand.gold },

  panel: { borderRadius: 16, padding: 16, gap: 10 },
  panelLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  input: { borderWidth: 1.5, borderRadius: 10, padding: 12, fontSize: 18, fontWeight: '600' },
  formError: { color: '#dc2626', fontSize: 13, fontWeight: '600' },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { borderWidth: 1.5, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 14 },
  chipText: { fontSize: 13, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  addBtn: {
    flex: 1,
    backgroundColor: Brand.gold,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  addText: { color: Brand.navyDark, fontWeight: '700' },
  spendBtn: {
    flex: 1,
    backgroundColor: Brand.navy,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  spendText: { color: Brand.white, fontWeight: '700' },
  saveBtn: {
    flex: 1,
    borderWidth: 1.5,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveText: { fontWeight: '700' },

  sectionLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderLeftWidth: 4,
    borderLeftColor: Brand.gold,
  },
  statLabel: { fontSize: 13 },
  statValue: { fontSize: 20, fontWeight: '700' },
});