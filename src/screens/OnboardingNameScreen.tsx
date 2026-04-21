/**
 * OnboardingNameScreen
 *
 * Step 1 of onboarding — collects the user's first name.
 * Calls onNext(name) so App.tsx can persist the value and advance the flow.
 */

import React, {useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {Screen} from '../../App';

interface Props {
  navigate: (screen: Screen) => void;
  onNext: (name: string) => void;
}

export default function OnboardingNameScreen({onNext}: Props) {
  const [name, setName] = useState('');

  function handleNext() {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    onNext(trimmed);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* ── Logo ────────────────────────────────────── */}
        <View style={styles.logoRow}>
          <Text style={styles.logoText}>RealSwipe</Text>
          <Text style={styles.logoHeart}>♥</Text>
        </View>

        {/* ── Body ────────────────────────────────────── */}
        <View style={styles.body}>
          <Text style={styles.title}>
            Let's start with your{' '}
            <Text style={styles.titleAccent}>name</Text>
            {' '}🤷‍♀️
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Your first name"
            placeholderTextColor="#bbb"
            value={name}
            onChangeText={setName}
            autoFocus
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleNext}
          />

          <TouchableOpacity
            style={[styles.nextBtn, !name.trim() && styles.nextBtnDisabled]}
            disabled={!name.trim()}
            activeOpacity={0.85}
            onPress={handleNext}>
            <Text style={styles.nextBtnText}>NEXT</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  safeArea: {flex: 1, backgroundColor: '#fff'},

  logoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingTop: 16,
    gap: 3,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    fontStyle: 'italic',
  },
  logoHeart: {fontSize: 12, color: '#E8315B', marginTop: 6},

  body: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 48,
    gap: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 8,
  },
  titleAccent: {color: '#E8315B'},

  input: {
    borderWidth: 1.5,
    borderColor: '#E8315B',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 14,
    fontSize: 17,
    color: '#1a1a1a',
  },

  nextBtn: {
    paddingVertical: 16,
    borderRadius: 30,
    backgroundColor: '#E8315B',
    alignItems: 'center',
  },
  nextBtnDisabled: {backgroundColor: '#e0e0e0'},
  nextBtnText: {color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: 1},
});
