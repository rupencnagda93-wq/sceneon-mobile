import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { MobileGoal, PactPolicy, SavingMode } from '../data/demoGoals';

interface Props {
  userName: string;
  userUpi: string;
  onCreate: (goal: MobileGoal) => void;
}

const PACT_SUMMARIES: Record<PactPolicy, string> = {
  FLEXIBLE: '100% refundable until a booking or gift purchase is locked.',
  COMMITTED: 'Non-refundable once bookings are locked unless another friend takes the spot.',
  FIXED_GIFT: 'Fixed split; if anyone drops out before purchase, remaining friends re-split.',
};

export function CreateGoalScreen({ userName, userUpi, onCreate }: Props) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MobileGoal['category']>('TRIP');
  const [targetInr, setTargetInr] = useState('18000');
  const [friends, setFriends] = useState('6');
  const [weeks, setWeeks] = useState('6');
  const [savingMode, setSavingMode] = useState<SavingMode>('TREASURER_POOL');
  const [pact, setPact] = useState<PactPolicy>('FLEXIBLE');
  const [recipientName, setRecipientName] = useState('');

  const targetNum = Math.max(500, Number(targetInr) || 500);
  const friendsNum = Math.max(2, Number(friends) || 2);
  const weeksNum = Math.max(1, Number(weeks) || 1);
  const weeklyPerPerson = Math.ceil(targetNum / friendsNum / weeksNum);
  const isSecretGift = category === 'BIRTHDAY_GIFT';

  function handleCreate() {
    if (!title.trim()) return;
    const id = `g_${Date.now()}`;
    const code = Math.random().toString(36).slice(2, 7);
    onCreate({
      id,
      title: title.trim(),
      category,
      savingMode,
      targetInr: targetNum,
      weeklyPerMemberInr: weeklyPerPerson,
      weeks: weeksNum,
      inviteCode: code,
      treasurerName: savingMode === 'TREASURER_POOL' ? userName : undefined,
      treasurerUpi: savingMode === 'TREASURER_POOL' ? userUpi : undefined,
      pact,
      pactSummary: PACT_SUMMARIES[pact],
      isSecretGift,
      recipientName: isSecretGift ? recipientName.trim() || 'Friend' : undefined,
      members: [
        { id: 'u_you', name: userName, role: savingMode === 'TREASURER_POOL' ? 'TREASURER' : 'ADMIN', paidInr: 0, pendingThisWeek: true, streak: 0 },
        { id: 'u_f1', name: 'Priya', role: 'MEMBER', paidInr: 0, pendingThisWeek: true, streak: 0 },
        { id: 'u_f2', name: 'Rahul', role: 'MEMBER', paidInr: 0, pendingThisWeek: true, streak: 0 },
      ],
      expenses: [],
      poll: isSecretGift ? [{ id: 'p_init', title: 'Amazon E-Gift Card', priceInr: targetNum, votes: 1, votedByMe: true }] : [],
    });
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.kicker}>NEW SCENEON PLAN</Text>
      <Text style={styles.heading}>Set up your squad goal</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.rowWrap}>
          {(
            [
              { k: 'TRIP', l: '✈️ Trip' },
              { k: 'TREK', l: '⛰️ Trek' },
              { k: 'WEEKLY_ACTIVITY', l: '🎬 Weekly' },
              { k: 'BIRTHDAY_GIFT', l: '🔒 Secret Gift' },
            ] as const
          ).map((c) => (
            <TouchableOpacity
              key={c.k}
              onPress={() => {
                setCategory(c.k);
                if (c.k === 'BIRTHDAY_GIFT') setPact('FIXED_GIFT');
              }}
              style={[styles.choiceBtn, category === c.k && styles.choiceActive]}
            >
              <Text style={[styles.choiceText, category === c.k && styles.choiceTextActive]}>{c.l}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Plan Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder={isSecretGift ? "e.g., Ananya's Wedding Gift" : 'e.g., Gokarna Beach Trip'}
          placeholderTextColor="#71717a"
        />

        {isSecretGift && (
          <>
            <Text style={styles.label}>Hide From (Recipient Name)</Text>
            <TextInput
              style={styles.input}
              value={recipientName}
              onChangeText={setRecipientName}
              placeholder="e.g., Ananya"
              placeholderTextColor="#71717a"
            />
          </>
        )}

        <View style={styles.threeCol}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Target (₹)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={targetInr} onChangeText={setTargetInr} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Friends</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={friends} onChangeText={setFriends} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Weeks</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={weeks} onChangeText={setWeeks} />
          </View>
        </View>

        <Text style={styles.label}>Zero-Custody Saving Mode</Text>
        <View style={styles.rowWrap}>
          {(
            [
              { k: 'TREASURER_POOL', l: 'Treasurer Pool (UPI)' },
              { k: 'INDIVIDUAL_SAVE', l: 'Individual Save' },
            ] as const
          ).map((m) => (
            <TouchableOpacity
              key={m.k}
              onPress={() => setSavingMode(m.k)}
              style={[styles.choiceBtn, savingMode === m.k && styles.choiceActive]}
            >
              <Text style={[styles.choiceText, savingMode === m.k && styles.choiceTextActive]}>{m.l}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Upfront Group Pact</Text>
        <View style={styles.rowWrap}>
          {(['FLEXIBLE', 'COMMITTED', 'FIXED_GIFT'] as PactPolicy[]).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPact(p)}
              style={[styles.choiceBtn, pact === p && styles.choiceActive]}
            >
              <Text style={[styles.choiceText, pact === p && styles.choiceTextActive]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.pactHint}>{PACT_SUMMARIES[pact]}</Text>

        <View style={styles.previewBox}>
          <Text style={styles.previewLabel}>Auto Micro-Milestone</Text>
          <Text style={styles.previewAmount}>₹{weeklyPerPerson.toLocaleString('en-IN')} / week per friend</Text>
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleCreate}>
          <Text style={styles.submitText}>Create Plan & Open Hub</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10, paddingBottom: 40 },
  kicker: { color: '#a3e635', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heading: { color: '#ffffff', fontSize: 22, fontWeight: '900', marginBottom: 4 },
  card: { backgroundColor: '#18181b', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 10 },
  label: { color: '#d4d4d8', fontSize: 12, fontWeight: '700', marginTop: 4 },
  input: { backgroundColor: '#09090b', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, color: '#ffffff', fontSize: 13 },
  threeCol: { flexDirection: 'row', gap: 8 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choiceBtn: { backgroundColor: '#09090b', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14 },
  choiceActive: { borderColor: '#a3e635', backgroundColor: 'rgba(163,230,53,0.15)' },
  choiceText: { color: '#d4d4d8', fontSize: 12, fontWeight: '600' },
  choiceTextActive: { color: '#bef264', fontWeight: '800' },
  pactHint: { color: '#a1a1aa', fontSize: 11, lineHeight: 16 },
  previewBox: { backgroundColor: '#09090b', borderWidth: 1, borderColor: 'rgba(163,230,53,0.3)', borderRadius: 16, padding: 14, marginTop: 4 },
  previewLabel: { color: '#a1a1aa', fontSize: 11 },
  previewAmount: { color: '#a3e635', fontSize: 18, fontWeight: '900', marginTop: 2 },
  submitBtn: { backgroundColor: '#a3e635', borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  submitText: { color: '#09090b', fontSize: 14, fontWeight: '900' },
});
