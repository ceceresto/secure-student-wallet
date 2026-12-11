import { Ionicons } from '@expo/vector-icons';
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
import { Brand, PESO } from '@/constants/brand';
import { useAppColors } from '@/hooks/use-app-colors'; // DARK MODE
import { fetchSummaryRequest, saveSummaryRequest } from '@/store/dashboardSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

type IconName = keyof typeof Ionicons.glyphMap;
const QUICK_AMOUNTS = [100, 500, 1000];
const ACTIONS: { key: MoneyAction; label: string; icon: IconName }[] = [
  { key: 'add', label: 'Add money', icon: 'add-circle-outline' },
  { key: 'spend', label: 'Spend', icon: 'arrow-up-circle-outline' },
  { key: 'save', label: 'To savings', icon: 'lock-closed-outline' },
];

export default function Dashboard() {
  // useState: values that only matter on this screen
  const [hidden, setHidden] = useState(false);
  const [now, setNow] = useState(new Date());
  const [amount, setAmount] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const c = useAppColors(); // DARK MODE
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
  const syncText =
    saveStatus === 'saving' ? 'Saving\u2026' : saveStatus === 'saved' ? 'All changes saved' : 'Synced with cloud';

  function actionStyle(key: MoneyAction) {
    if (key === 'add') return { bg: Brand.gold, fg: Brand.navyDark, border: Brand.gold };
    if (key === 'spend') return { bg: c.primary, fg: c.onPrimary, border: c.primary };
    return { bg: 'transparent', fg: c.text, border: Brand.gold };
  }

  return (
    <ScrollView
      style={{ backgroundColor: c.screen }} // DARK MODE
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={Brand.gold} />}>
      <View style={styles.topRow}>
        <View style={styles.flex}>
          <Text style={[styles.date, { color: c.text }]}>{dateText}</Text>
          <Text style={[styles.time, { color: c.muted }]}>{now.toLocaleTimeString()}</Text>
        </View>
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: c.card, borderColor: c.border }]}
          onPress={handleLogout}
          accessibilityLabel="Log out">
          <Ionicons name="log-out-outline" size={20} color={c.danger} />
        </TouchableOpacity>
      </View>

      {error && <ErrorMessage message={error} onRetry={reload} />}

      {/* Balance card */}
      <View style={styles.hero}>
        <View style={[styles.glow, styles.glowA]} />
        <View style={[styles.glow, styles.glowB]} />

        <View style={styles.heroTop}>
          <View style={styles.row6}>
            <Ionicons name="wallet-outline" size={16} color={Brand.goldSoft} />
            <Text style={styles.heroLabel}>Wallet balance</Text>
          </View>
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setHidden(!hidden)}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={18} color={Brand.white} />
          </TouchableOpacity>
        </View>

        <Text style={styles.heroBalance}>
          {hidden ? PESO + ' \u2022\u2022\u2022\u2022\u2022\u2022' : formatPeso(summary.balance)}
        </Text>

        <View style={styles.heroBottom}>
          <View style={styles.accent} />
          <View style={styles.row6}>
            <Ionicons
              name={saveStatus === 'saving' ? 'cloud-upload-outline' : 'cloud-done-outline'}
              size={14}
              color={Brand.mist}
            />
            <Text style={styles.syncText}>{syncText}</Text>
          </View>
        </View>
      </View>

      {/* Amount + actions */}
      <View style={[styles.panel, { backgroundColor: c.card, borderColor: c.border }]}>
        <Text style={[styles.label, { color: c.muted }]}>Quick action</Text>

        <View
          style={[
            styles.amountBox,
            { backgroundColor: c.inputBackground, borderColor: formError ? c.danger : c.border },
          ]}>
          <Text style={[styles.currency, { color: c.accent }]}>{PESO}</Text>
          <TextInput
            style={[styles.amountInput, { color: c.text }]}
            placeholder="0.00"
            placeholderTextColor={c.muted}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={(v) => {
              setAmount(v);
              setFormError(null);
            }}
          />
        </View>
        {formError && <Text style={[styles.formError, { color: c.danger }]}>{formError}</Text>}

        <View style={styles.chipRow}>
          {QUICK_AMOUNTS.map((q) => {
            const active = amount === String(q);
            return (
              <TouchableOpacity
                key={q}
                style={[
                  styles.chip,
                  { backgroundColor: c.cardAlt, borderColor: active ? Brand.gold : 'transparent' },
                ]}
                onPress={() => {
                  setAmount(String(q));
                  setFormError(null);
                }}>
                <Text style={[styles.chipText, { color: c.text }]}>
                  {PESO}
                  {q.toLocaleString('en-US')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.actionRow}>
          {ACTIONS.map((a) => {
            const s = actionStyle(a.key);
            return (
              <TouchableOpacity
                key={a.key}
                style={[styles.actionBtn, { backgroundColor: s.bg, borderColor: s.border }]}
                onPress={() => submit(a.key)}>
                <Ionicons name={a.icon} size={22} color={s.fg} />
                <Text style={[styles.actionText, { color: s.fg }]}>{a.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Summary cards */}
      <Text style={[styles.label, { color: c.muted }]}>Summary</Text>
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={[styles.statIcon, { backgroundColor: c.iconBg }]}>
            <Ionicons name="trending-down-outline" size={18} color={c.accent} />
          </View>
          <Text style={[styles.statLabel, { color: c.muted }]}>Total spent</Text>
          <Text style={[styles.statValue, { color: c.text }]}>{formatPeso(summary.spentToday)}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={[styles.statIcon, { backgroundColor: c.iconBg }]}>
            <Ionicons name="shield-checkmark-outline" size={18} color={c.accent} />
          </View>
          <Text style={[styles.statLabel, { color: c.muted }]}>Savings</Text>
          <Text style={[styles.statValue, { color: c.text }]}>{formatPeso(summary.savings)}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 8, gap: 16, flexGrow: 1 },
  flex: { flex: 1 },
  row6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  date: { fontSize: 15, fontWeight: '700' },
  time: { fontSize: 12, marginTop: 2 },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  hero: {
    backgroundColor: Brand.navy,
    borderRadius: 24,
    padding: 22,
    gap: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(245,168,0,0.25)',
    elevation: 6,
    shadowColor: Brand.navy,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  glow: { position: 'absolute', borderRadius: 999, backgroundColor: Brand.gold },
  glowA: { width: 220, height: 220, top: -110, right: -70, opacity: 0.12 },
  glowB: { width: 140, height: 140, bottom: -80, left: -40, opacity: 0.07 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: { color: Brand.mist, fontSize: 13, fontWeight: '600', letterSpacing: 0.4 },
  eyeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBalance: { color: Brand.white, fontSize: 38, fontWeight: '800', letterSpacing: -0.5 },
  heroBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  accent: { height: 3, width: 48, borderRadius: 2, backgroundColor: Brand.gold },
  syncText: { color: Brand.mist, fontSize: 12, fontWeight: '600' },

  panel: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 12 },
  label: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase' },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    gap: 8,
  },
  currency: { fontSize: 22, fontWeight: '800' },
  amountInput: { flex: 1, fontSize: 22, fontWeight: '700', paddingVertical: 12 },
  formError: { fontSize: 13, fontWeight: '600' },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { borderWidth: 1.5, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 14 },
  chipText: { fontSize: 13, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
  },
  actionText: { fontSize: 13, fontWeight: '700' },

  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 16, gap: 6 },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statLabel: { fontSize: 13, fontWeight: '500' },
  statValue: { fontSize: 20, fontWeight: '800' },
});