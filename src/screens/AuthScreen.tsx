import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { sendOtp, verifyOtp, type AuthSessionUser } from '../lib/auth';

interface Props {
  onAuthenticated: (user: AuthSessionUser) => void;
  onContinueOffline: () => void;
}

export function AuthScreen({ onAuthenticated, onContinueOffline }: Props) {
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [contact, setContact] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSendOtp() {
    if (!contact.trim()) {
      setStatus('Enter your email or 10-digit Indian phone number.');
      return;
    }
    setLoading(true);
    setStatus(null);
    const res = await sendOtp({ type: method, value: contact });
    setLoading(false);
    if (!res.ok) {
      setStatus(res.error || 'Could not send OTP.');
      return;
    }
    setOtpSent(true);
    setStatus('6-digit OTP sent! Check your inbox or SMS.');
  }

  async function handleVerifyOtp() {
    setLoading(true);
    setStatus(null);
    const res = await verifyOtp({ type: method, value: contact, token: otp, displayName });
    setLoading(false);
    if (res.error || !res.user) {
      setStatus(res.error || 'OTP verification failed.');
      return;
    }
    onAuthenticated(res.user);
  }

  return (
    <View style={styles.root}>
      <View style={styles.logoBox}>
        <Text style={styles.logoText}>S</Text>
      </View>
      <Text style={styles.title}>SceneOn</Text>
      <Text style={styles.sub}>Make it out of the group chat. Zero money held by us.</Text>

      <View style={styles.card}>
        <View style={styles.toggleRow}>
          <TouchableOpacity
            onPress={() => {
              setMethod('email');
              setOtpSent(false);
            }}
            style={[styles.toggleBtn, method === 'email' && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, method === 'email' && styles.toggleTextActive]}>Email OTP (Free Beta)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setMethod('phone');
              setOtpSent(false);
            }}
            style={[styles.toggleBtn, method === 'phone' && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, method === 'phone' && styles.toggleTextActive]}>+91 Phone OTP</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Your Name (e.g., Rohan)"
          placeholderTextColor="#71717a"
        />

        <TextInput
          style={styles.input}
          value={contact}
          onChangeText={setContact}
          autoCapitalize="none"
          keyboardType={method === 'email' ? 'email-address' : 'phone-pad'}
          placeholder={method === 'email' ? 'you@example.com' : '10-digit Indian mobile'}
          placeholderTextColor="#71717a"
        />

        {otpSent && (
          <TextInput
            style={styles.input}
            value={otp}
            onChangeText={setOtp}
            keyboardType="numeric"
            placeholder="Enter 6-digit OTP"
            placeholderTextColor="#71717a"
          />
        )}

        <TouchableOpacity
          style={styles.primaryBtn}
          disabled={loading}
          onPress={otpSent ? handleVerifyOtp : handleSendOtp}
        >
          <Text style={styles.primaryText}>
            {loading ? 'Please wait...' : otpSent ? 'Verify OTP & Enter' : 'Send 6-Digit OTP'}
          </Text>
        </TouchableOpacity>

        {status && <Text style={styles.statusText}>{status}</Text>}
      </View>

      <TouchableOpacity style={styles.demoBtn} onPress={onContinueOffline}>
        <Text style={styles.demoText}>Skip Login → Test in Offline Demo Mode</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09090b', justifyContent: 'center', padding: 20, gap: 14 },
  logoBox: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#a3e635', alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  logoText: { color: '#09090b', fontWeight: '900', fontSize: 26 },
  title: { color: '#ffffff', fontSize: 28, fontWeight: '900', textAlign: 'center' },
  sub: { color: '#a1a1aa', fontSize: 13, textAlign: 'center', marginBottom: 8 },
  card: { backgroundColor: '#18181b', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 12 },
  toggleRow: { flexDirection: 'row', backgroundColor: '#09090b', borderRadius: 14, padding: 4, gap: 4 },
  toggleBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  toggleActive: { backgroundColor: '#a3e635' },
  toggleText: { color: '#a1a1aa', fontSize: 11, fontWeight: '700' },
  toggleTextActive: { color: '#09090b', fontWeight: '900' },
  input: { backgroundColor: '#09090b', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: '#ffffff', fontSize: 14 },
  primaryBtn: { backgroundColor: '#a3e635', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  primaryText: { color: '#09090b', fontWeight: '900', fontSize: 14 },
  statusText: { color: '#bef264', fontSize: 12, textAlign: 'center' },
  demoBtn: { paddingVertical: 12, alignItems: 'center' },
  demoText: { color: '#a1a1aa', fontSize: 12, fontWeight: '700' },
});
