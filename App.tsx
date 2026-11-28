import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { INITIAL_GOALS, type MobileGoal } from './src/data/demoGoals';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { CreateGoalScreen } from './src/screens/CreateGoalScreen';
import { GoalDetailScreen } from './src/screens/GoalDetailScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { getSupabase } from './src/lib/supabase';
import { fetchUserGoals, persistNewGoal, subscribeToLiveUpdates } from './src/lib/goalsRepo';

type Screen = 'home' | 'create' | 'gifts' | 'profile' | 'detail';

export default function App() {
  const [signedIn, setSignedIn] = useState<boolean>(!getSupabase());
  const [userId, setUserId] = useState<string>('u_you');
  const [screen, setScreen] = useState<Screen>('home');
  const [goals, setGoals] = useState<MobileGoal[]>(INITIAL_GOALS);
  const [activeGoalId, setActiveGoalId] = useState<string | null>(null);
  const [userName, setUserName] = useState('You');
  const [userUpi, setUserUpi] = useState('you@okaxis');

  useEffect(() => {
    if (!signedIn || !getSupabase()) return;
    let active = true;
    const load = async () => {
      const liveGoals = await fetchUserGoals();
      if (active && liveGoals && liveGoals.length > 0) {
        setGoals(liveGoals);
      }
    };
    load();
    const unsubscribe = subscribeToLiveUpdates(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [signedIn]);

  if (!signedIn) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.root}>
          <StatusBar style="light" />
          <AuthScreen
            onAuthenticated={(u) => {
              setUserId(u.id);
              setUserName(u.name);
              if (u.upiId) setUserUpi(u.upiId);
              setSignedIn(true);
            }}
            onContinueOffline={() => setSignedIn(true)}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const activeGoal = goals.find((g) => g.id === activeGoalId) ?? null;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar style="light" />

        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>S</Text>
            </View>
            <View>
              <Text style={styles.brandName}>SceneOn</Text>
              <Text style={styles.brandSub}>
                {getSupabase() ? 'Live Cloud Sync · UPI' : 'Offline Demo · UPI'}
              </Text>
            </View>
          </View>
          <View style={styles.streakPill}>
            <Text style={styles.streakText}>🔥 5 wk streak</Text>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          {screen === 'home' && (
            <HomeScreen
              goals={goals}
              onSelectGoal={(id) => {
                setActiveGoalId(id);
                setScreen('detail');
              }}
              onCreateNew={() => setScreen('create')}
            />
          )}
          {screen === 'gifts' && (
            <HomeScreen
              goals={goals}
              onlySecrets
              onSelectGoal={(id) => {
                setActiveGoalId(id);
                setScreen('detail');
              }}
              onCreateNew={() => setScreen('create')}
            />
          )}
          {screen === 'create' && (
            <CreateGoalScreen
              userName={userName}
              userUpi={userUpi}
              onCreate={async (newGoal) => {
                const dbId = await persistNewGoal(userId, newGoal);
                const finalGoal = dbId ? { ...newGoal, id: dbId } : newGoal;
                setGoals((prev) => [finalGoal, ...prev]);
                setActiveGoalId(finalGoal.id);
                setScreen('detail');
              }}
            />
          )}
          {screen === 'detail' && activeGoal && (
            <GoalDetailScreen
              goal={activeGoal}
              userName={userName}
              onBack={() => setScreen('home')}
              onUpdateGoal={(updated) =>
                setGoals((prev) => prev.map((g) => (g.id === updated.id ? updated : g)))
              }
            />
          )}
          {screen === 'profile' && (
            <ProfileScreen
              name={userName}
              upiId={userUpi}
              onSave={(n, u) => {
                setUserName(n);
                setUserUpi(u);
              }}
            />
          )}
        </View>

        <View style={styles.tabBar}>
          {(
            [
              { k: 'home', l: 'Home' },
              { k: 'create', l: '+ New' },
              { k: 'gifts', l: 'Secrets' },
              { k: 'profile', l: 'Profile' },
            ] as const
          ).map((t) => {
            const active = screen === t.k || (screen === 'detail' && t.k === 'home');
            return (
              <TouchableOpacity key={t.k} style={styles.tabItem} onPress={() => setScreen(t.k)}>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t.l}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09090b' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#a3e635', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#09090b', fontWeight: '900', fontSize: 16 },
  brandName: { color: '#ffffff', fontWeight: '900', fontSize: 15 },
  brandSub: { color: '#a1a1aa', fontSize: 10, fontWeight: '600' },
  streakPill: { backgroundColor: 'rgba(251,191,36,0.14)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.35)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  streakText: { color: '#fcd34d', fontSize: 11, fontWeight: '800' },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', backgroundColor: '#09090b', paddingVertical: 12 },
  tabItem: { flex: 1, alignItems: 'center' },
  tabLabel: { color: '#a1a1aa', fontSize: 12, fontWeight: '700' },
  tabLabelActive: { color: '#a3e635', fontWeight: '900' },
});
