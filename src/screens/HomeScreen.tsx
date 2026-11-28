import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { MobileGoal } from '../data/demoGoals';

interface Props {
  goals: MobileGoal[];
  onlySecrets?: boolean;
  onSelectGoal: (id: string) => void;
  onCreateNew: () => void;
}

const fmtInr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function HomeScreen({ goals, onlySecrets = false, onSelectGoal, onCreateNew }: Props) {
  const [filter, setFilter] = useState<'ALL' | 'TRIPS' | 'WEEKLY' | 'SECRET'>('ALL');

  const totalMySaved = goals.reduce((sum, g) => {
    const me = g.members.find((m) => m.id === 'u_you');
    return sum + (me ? me.paidInr : 0);
  }, 0);

  const visible = onlySecrets
    ? goals.filter((g) => g.isSecretGift)
    : goals.filter((g) => {
        if (filter === 'ALL') return true;
        if (filter === 'TRIPS') return g.category === 'TRIP' || g.category === 'TREK';
        if (filter === 'WEEKLY') return g.category === 'WEEKLY_ACTIVITY';
        if (filter === 'SECRET') return g.isSecretGift;
        return true;
      });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {onlySecrets ? (
        <View style={styles.secretBanner}>
          <Text style={styles.secretLabel}>🔒 SECRET GIFT MODE</Text>
          <Text style={styles.bannerTitle}>Hidden Birthday & Wedding Pots</Text>
          <Text style={styles.bannerSub}>
            Invisible to the recipient. Vote on gift ideas together and redeem 1-tap brand e-gift cards when funded.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View>
                <Text style={styles.mutedSmall}>Your Active Goal Savings</Text>
                <Text style={styles.bigAmount}>{fmtInr(totalMySaved)}</Text>
              </View>
              <TouchableOpacity style={styles.limeBtn} onPress={onCreateNew}>
                <Text style={styles.limeBtnText}>+ New Plan</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
            {(
              [
                { k: 'ALL', l: 'All Plans' },
                { k: 'TRIPS', l: 'Trips & Treks' },
                { k: 'WEEKLY', l: 'Weekly' },
                { k: 'SECRET', l: '🔒 Secret Gifts' },
              ] as const
            ).map((f) => (
              <TouchableOpacity
                key={f.k}
                onPress={() => setFilter(f.k)}
                style={[styles.pill, filter === f.k && styles.pillActive]}
              >
                <Text style={[styles.pillText, filter === f.k && styles.pillTextActive]}>{f.l}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </>
      )}

      {visible.map((g) => {
        const collected = g.members.reduce((s, m) => s + m.paidInr, 0);
        const pct = Math.min(100, Math.round((collected / g.targetInr) * 100));
        const me = g.members.find((m) => m.id === 'u_you');

        return (
          <TouchableOpacity key={g.id} style={styles.card} onPress={() => onSelectGoal(g.id)}>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modeTag, g.isSecretGift ? styles.violetText : styles.limeText]}>
                  {g.isSecretGift
                    ? '🔒 SECRET GIFT'
                    : g.savingMode === 'TREASURER_POOL'
                    ? 'TREASURER POOL'
                    : 'INDIVIDUAL SAVE'}{' '}
                  · {g.pact}
                </Text>
                <Text style={styles.cardTitle}>{g.title}</Text>
              </View>
              <View style={styles.pctBadge}>
                <Text style={styles.pctText}>{pct}%</Text>
              </View>
            </View>

            <View style={styles.progressMeta}>
              <Text style={styles.mutedSmall}>
                {fmtInr(collected)} / {fmtInr(g.targetInr)}
              </Text>
              <Text style={styles.mutedSmall}>{g.members.length} friends</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${pct}%`, backgroundColor: g.isSecretGift ? '#a78bfa' : '#a3e635' },
                ]}
              />
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.mutedSmall}>Weekly: {fmtInr(g.weeklyPerMemberInr)}</Text>
              <Text style={me?.pendingThisWeek ? styles.amberText : styles.greenText}>
                {me?.pendingThisWeek ? 'Action due →' : '✓ Paid this week'}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  summaryCard: { backgroundColor: '#18181b', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: 'rgba(163,230,53,0.28)' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bigAmount: { fontSize: 28, fontWeight: '900', color: '#ffffff', marginTop: 2 },
  limeBtn: { backgroundColor: '#a3e635', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  limeBtnText: { color: '#09090b', fontWeight: '800', fontSize: 12 },
  secretBanner: { backgroundColor: 'rgba(139,92,246,0.14)', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: 'rgba(167,139,250,0.35)' },
  secretLabel: { color: '#c4b5fd', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  bannerTitle: { color: '#ffffff', fontSize: 18, fontWeight: '900', marginTop: 4 },
  bannerSub: { color: '#d4d4d8', fontSize: 12, marginTop: 6, lineHeight: 18 },
  filterRow: { flexDirection: 'row', marginVertical: 2 },
  pill: { backgroundColor: '#18181b', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, marginRight: 8 },
  pillActive: { backgroundColor: '#a3e635', borderColor: '#a3e635' },
  pillText: { color: '#d4d4d8', fontSize: 12, fontWeight: '600' },
  pillTextActive: { color: '#09090b', fontWeight: '800' },
  card: { backgroundColor: '#18181b', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  modeTag: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  limeText: { color: '#a3e635' },
  violetText: { color: '#a78bfa' },
  cardTitle: { color: '#ffffff', fontSize: 16, fontWeight: '800', marginTop: 2 },
  pctBadge: { backgroundColor: '#09090b', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  pctText: { color: '#bef264', fontSize: 11, fontWeight: '800' },
  progressMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  progressTrack: { height: 8, backgroundColor: '#27272a', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  mutedSmall: { color: '#a1a1aa', fontSize: 11 },
  amberText: { color: '#fcd34d', fontSize: 11, fontWeight: '700' },
  greenText: { color: '#34d399', fontSize: 11, fontWeight: '700' },
});
