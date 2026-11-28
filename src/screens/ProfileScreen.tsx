import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { isValidUpiId } from '../../packages/core/upi';

interface Props {
  name: string;
  upiId: string;
  onSave: (name: string, upiId: string) => void;
}

export function ProfileScreen({ name, upiId, onSave }: Props) {
  const [nextName, setNextName] = useState(name);
  const [nextUpi, setNextUpi] = useState(upiId);

  function handleSave() {
    if (!isValidUpiId(nextUpi)) {
      Alert.alert('Invalid UPI ID', 'Please enter a valid UPI ID such as rahul@okaxis.');
      return;
    }
    onSave(nextName.trim() || 'You', nextUpi.trim());
    Alert.alert('Saved', 'Your profile and Treasurer UPI ID have been updated.');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.kicker}>PROFILE & UPI</Text>
      <Text style={styles.heading}>Account Settings</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Display Name</Text>
        <TextInput style={styles.input} value={nextName} onChangeText={setNextName} />

        <Text style={styles.label}>Your UPI ID (Used if you act as Treasurer)</Text>
        <TextInput
          style={styles.input}
          value={nextUpi}
          onChangeText={setNextUpi}
          autoCapitalize="none"
          placeholder="name@okaxis"
          placeholderTextColor="#71717a"
        />

        <TouchableOpacity style={styles.btn} onPress={handleSave}>
          <Text style={styles.btnText}>Save Settings</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>Zero-Custody Guarantee</Text>
        <Text style={styles.noteText}>
          SceneOn never stores bank PINs or holds pooled money. Every contribution opens your installed UPI app directly.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  kicker: { color: '#a3e635', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heading: { color: '#ffffff', fontSize: 22, fontWeight: '900' },
  card: { backgroundColor: '#18181b', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 10 },
  label: { color: '#d4d4d8', fontSize: 12, fontWeight: '700' },
  input: { backgroundColor: '#09090b', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, color: '#ffffff', fontSize: 13 },
  btn: { backgroundColor: '#a3e635', borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  btnText: { color: '#09090b', fontSize: 13, fontWeight: '900' },
  noteCard: { backgroundColor: '#18181b', borderRadius: 20, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', gap: 4 },
  noteTitle: { color: '#ffffff', fontSize: 13, fontWeight: '800' },
  noteText: { color: '#a1a1aa', fontSize: 12, lineHeight: 18 },
});
