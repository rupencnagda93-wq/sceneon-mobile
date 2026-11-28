import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import type { MobileGoal } from '../data/demoGoals';
import { openUpiPayment, openWhatsAppNudge } from '../lib/linking';
import { uploadReceiptImage } from '../lib/supabase';

interface Props {
  goal: MobileGoal;
  userName: string;
  onBack: () => void;
  onUpdateGoal: (updated: MobileGoal) => void;
}

const fmtInr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function GoalDetailScreen({ goal, userName, onBack, onUpdateGoal }: Props) {
  const [tab, setTab] = useState<'overview' | 'ledger' | 'poll'>('overview');
  const [expTitle, setExpTitle] = useState('');
  const [expAmt, setExpAmt] = useState('');
  const [receiptUri, setReceiptUri] = useState<string | null>(null);

  const collected = goal.members.reduce((s, m) => s + m.paidInr, 0);
  const spent = goal.expenses.reduce((s, e) => s + e.amountInr, 0);
  const remaining = Math.max(0, collected - spent);
  const pct = Math.min(100, Math.round((collected / goal.targetInr) * 100));
  const me = goal.members.find((m) => m.id === 'u_you');

  async function handleCopyInvite() {
    const base = process.env.EXPO_PUBLIC_WEB_URL || 'https://sceneon.app';
    const msg = goal.isSecretGift
      ? `Shhh! You're invited to a Secret Plan on SceneOn (${fmtInr(goal.weeklyPerMemberInr)}/week): ${base}/join/${goal.inviteCode}`
      : `"${goal.title}" is on! ${fmtInr(goal.weeklyPerMemberInr)}/week on SceneOn (${goal.pact} Pact): ${base}/join/${goal.inviteCode}`;
    await Clipboard.setStringAsync(msg);
    Alert.alert('Invite Copied', 'Paste it directly into your WhatsApp group!');
  }

  async function handlePayOrSave() {
    if (goal.savingMode === 'TREASURER_POOL' && goal.treasurerUpi && goal.treasurerName) {
      const { opened, url } = await openUpiPayment({
        payeeVpa: goal.treasurerUpi,
        payeeName: goal.treasurerName,
        amountInr: goal.weeklyPerMemberInr,
        transactionNote: `${goal.title} Share`,
      });
      if (!opened) {
        await Clipboard.setStringAsync(url);
        Alert.alert('UPI Link Copied', 'No UPI app detected on this simulator—UPI link copied to clipboard.');
      }
    }

    const updatedMembers = goal.members.map((m) =>
      m.id === 'u_you'
        ? { ...m, paidInr: m.paidInr + goal.weeklyPerMemberInr, pendingThisWeek: false, streak: m.streak + 1 }
        : m
    );
    onUpdateGoal({ ...goal, members: updatedMembers });
  }

  async function handleNudge(friendName: string) {
    const upiLink =
      goal.savingMode === 'TREASURER_POOL' && goal.treasurerUpi && goal.treasurerName
        ? `upi://pay?pa=${encodeURIComponent(goal.treasurerUpi)}&pn=${encodeURIComponent(goal.treasurerName)}&am=${goal.weeklyPerMemberInr.toFixed(2)}&cu=INR`
        : undefined;

    await openWhatsAppNudge({
      friendName,
      goalTitle: goal.title,
      amountInr: goal.weeklyPerMemberInr,
      dueDate: 'Sunday',
      tone: 'PLAYFUL',
      upiLink,
      isSecretGift: goal.isSecretGift,
    });
  }

  async function handlePickReceipt() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Allow photo access to attach a mandatory bill receipt.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!res.canceled && res.assets[0]) {
      setReceiptUri(res.assets[0].uri);
    }
  }

  async function handleLogExpense() {
    const amt = Number(expAmt);
    if (!expTitle.trim() || !amt || amt <= 0) {
      Alert.alert('Missing Details', 'Enter expense title and a valid ₹ amount.');
      return;
    }
    if (!receiptUri) {
      Alert.alert('Receipt Mandatory', 'Attach a bill or UPI screenshot to keep the ledger transparent.');
      return;
    }
    const storedUrl = await uploadReceiptImage(goal.id, receiptUri);
    onUpdateGoal({
      ...goal,
      expenses: [
        { id: `e_${Date.now()}`, title: expTitle.trim(), paidBy: userName, amountInr: amt, receiptUri: storedUrl, date: 'Today' },
        ...goal.expenses,
      ],
    });
    setExpTitle('');
    setExpAmt('');
    setReceiptUri(null);
  }

  function handleVote(optionId: string) {
    onUpdateGoal({
      ...goal,
      poll: goal.poll.map((p) =>
        p.id === optionId ? { ...p, votedByMe: !p.votedByMe, votes: p.votes + (p.votedByMe ? -1 : 1) } : p
      ),
    });
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.topRow}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.inviteBtn} onPress={handleCopyInvite}>
          <Text style={styles.inviteBtnText}>Share Invite Link</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.headerCard}>
        <Text style={[styles.modeTag, goal.isSecretGift ? styles.violetText : styles.limeText]}>
          {goal.isSecretGift
            ? `🔒 SECRET GIFT · HIDDEN FROM ${goal.recipientName?.toUpperCase() || 'RECIPIENT'}`
            : goal.savingMode === 'TREASURER_POOL'
            ? `TREASURER POOL · ${goal.treasurerName}`
            : 'INDIVIDUAL SAVE MODE'}
        </Text>
        <Text style={styles.title}>{goal.title}</Text>
        <Text style={styles.mutedSmall}>
          {fmtInr(collected)} / {fmtInr(goal.targetInr)} ({pct}%)
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct}%`, backgroundColor: goal.isSecretGift ? '#a78bfa' : '#a3e635' }]} />
        </View>
        <Text style={styles.pactLine}>Upfront Pact ({goal.pact}): {goal.pactSummary}</Text>
      </View>

      <View style={styles.tabRow}>
        {(['overview', 'ledger', ...(goal.isSecretGift ? (['poll'] as const) : [])] as const).map((t) => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.tabBtn, tab === t && styles.tabBtnActive]}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'overview' ? 'Overview' : t === 'ledger' ? 'Receipt Ledger' : 'Gift Poll'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'overview' && (
        <View style={{ gap: 12 }}>
          {me?.pendingThisWeek ? (
            <TouchableOpacity style={styles.primaryBtn} onPress={handlePayOrSave}>
              <Text style={styles.primaryBtnText}>
                {goal.savingMode === 'TREASURER_POOL'
                  ? `Pay ${fmtInr(goal.weeklyPerMemberInr)} to ${goal.treasurerName} via UPI`
                  : `Mark ${fmtInr(goal.weeklyPerMemberInr)} Saved in My Bank`}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.doneBanner}>
              <Text style={styles.doneBannerText}>✓ You're all set for this week's checkpoint!</Text>
            </View>
          )}

          {goal.members.map((m) => (
            <View key={m.id} style={styles.memberRow}>
              <View>
                <Text style={styles.memberName}>
                  {m.name} {m.role === 'TREASURER' ? '· Treasurer' : ''}
                </Text>
                <Text style={styles.mutedSmall}>
                  {fmtInr(m.paidInr)} · 🔥 {m.streak} wk streak
                </Text>
              </View>
              {m.pendingThisWeek && m.id !== 'u_you' ? (
                <TouchableOpacity style={styles.waBtn} onPress={() => handleNudge(m.name)}>
                  <Text style={styles.waBtnText}>Nudge WA</Text>
                </TouchableOpacity>
              ) : (
                <Text style={m.pendingThisWeek ? styles.amberText : styles.greenText}>
                  {m.pendingThisWeek ? 'Due' : '✓ Paid'}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}

      {tab === 'ledger' && (
        <View style={{ gap: 12 }}>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.mutedSmall}>Collected</Text>
              <Text style={styles.statVal}>{fmtInr(collected)}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.mutedSmall}>Spent</Text>
              <Text style={[styles.statVal, { color: '#fcd34d' }]}>{fmtInr(spent)}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.mutedSmall}>Remaining</Text>
              <Text style={[styles.statVal, { color: '#a3e635' }]}>{fmtInr(remaining)}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionHead}>Log Receipt-Backed Expense</Text>
            <TextInput style={styles.input} value={expTitle} onChangeText={setExpTitle} placeholder="e.g., Homestay Dinner Bill" placeholderTextColor="#71717a" />
            <TextInput style={styles.input} value={expAmt} onChangeText={setExpAmt} keyboardType="numeric" placeholder="Amount in ₹" placeholderTextColor="#71717a" />
            <TouchableOpacity style={styles.attachBtn} onPress={handlePickReceipt}>
              <Text style={styles.attachBtnText}>{receiptUri ? '✓ Receipt Attached' : '📎 Pick Bill Photo (Mandatory)'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleLogExpense}>
              <Text style={styles.primaryBtnText}>Add to Transparent Ledger</Text>
            </TouchableOpacity>
          </View>

          {goal.expenses.map((e) => (
            <View key={e.id} style={styles.memberRow}>
              <View>
                <Text style={styles.memberName}>{e.title}</Text>
                <Text style={styles.mutedSmall}>
                  By {e.paidBy} · {e.date} · 📎 Receipt verified
                </Text>
              </View>
              <Text style={styles.memberName}>{fmtInr(e.amountInr)}</Text>
            </View>
          ))}
        </View>
      )}

      {tab === 'poll' && (
        <View style={{ gap: 10 }}>
          {goal.poll.map((p) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => handleVote(p.id)}
              style={[styles.memberRow, p.votedByMe && { borderColor: '#a3e635' }]}
            >
              <View>
                <Text style={styles.memberName}>{p.title}</Text>
                <Text style={styles.mutedSmall}>
                  {fmtInr(p.priceInr)} · {p.priceInr <= goal.targetInr ? 'Fits budget' : 'Over budget'}
                </Text>
              </View>
              <Text style={styles.limeText}>{p.votes} votes</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, paddingBottom: 40 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backText: { color: '#a1a1aa', fontSize: 13, fontWeight: '700' },
  inviteBtn: { backgroundColor: 'rgba(163,230,53,0.15)', borderWidth: 1, borderColor: 'rgba(163,230,53,0.4)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  inviteBtnText: { color: '#bef264', fontSize: 11, fontWeight: '800' },
  headerCard: { backgroundColor: '#18181b', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 8 },
  modeTag: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  limeText: { color: '#a3e635', fontWeight: '800' },
  violetText: { color: '#a78bfa' },
  title: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  track: { height: 10, backgroundColor: '#27272a', borderRadius: 999, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 999 },
  pactLine: { color: '#a1a1aa', fontSize: 11, lineHeight: 16, marginTop: 4 },
  tabRow: { flexDirection: 'row', backgroundColor: '#18181b', padding: 4, borderRadius: 16, gap: 4 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 12, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#a3e635' },
  tabText: { color: '#a1a1aa', fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: '#09090b', fontWeight: '900' },
  primaryBtn: { backgroundColor: '#a3e635', borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  primaryBtnText: { color: '#09090b', fontSize: 13, fontWeight: '900' },
  doneBanner: { backgroundColor: 'rgba(16,185,129,0.14)', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(52,211,153,0.35)', alignItems: 'center' },
  doneBannerText: { color: '#6ee7b7', fontSize: 12, fontWeight: '700' },
  memberRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#18181b', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  memberName: { color: '#ffffff', fontSize: 13, fontWeight: '800' },
  mutedSmall: { color: '#a1a1aa', fontSize: 11, marginTop: 2 },
  waBtn: { backgroundColor: 'rgba(16,185,129,0.2)', borderWidth: 1, borderColor: 'rgba(52,211,153,0.4)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  waBtnText: { color: '#6ee7b7', fontSize: 11, fontWeight: '800' },
  amberText: { color: '#fcd34d', fontSize: 11, fontWeight: '700' },
  greenText: { color: '#34d399', fontSize: 11, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, backgroundColor: '#18181b', borderRadius: 16, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  statVal: { color: '#ffffff', fontSize: 14, fontWeight: '900', marginTop: 2 },
  card: { backgroundColor: '#18181b', borderRadius: 20, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 10 },
  sectionHead: { color: '#ffffff', fontSize: 13, fontWeight: '800' },
  input: { backgroundColor: '#09090b', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: '#ffffff', fontSize: 13 },
  attachBtn: { borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.3)', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  attachBtnText: { color: '#d4d4d8', fontSize: 12, fontWeight: '700' },
});
