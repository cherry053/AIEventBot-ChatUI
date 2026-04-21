/**
 * VerifyIntroScreen
 *
 * Intro screen shown before the verification flow begins.
 * Explains the 3-step process and gives the user a chance to start or skip.
 *
 * Flow:
 *   "Start verification →" → verifyNow
 *   "Maybe later"          → profile
 */

import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {Screen} from '../../App';

interface Props {
  navigate: (screen: Screen) => void;
}

export default function VerifyIntroScreen({navigate}: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      {/* ── Header ──────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate('profile')}
          activeOpacity={0.7}>
          <Feather name="chevron-left" size={24} color="#1a1a1a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verify your identity</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* ── Hero banner ──────────────────────────────── */}
        <View style={styles.heroBanner}>
          <View style={styles.heroIconBox}>
            <Feather name="check-circle" size={36} color="#fff" />
          </View>
          <Text style={styles.heroTitle}>Get your blue tick</Text>
          <Text style={styles.heroSubtitle}>
            Verified users can match, message and attend events.
            Takes less than 2 minutes.
          </Text>
        </View>

        {/* ── Steps ────────────────────────────────────── */}
        <View style={styles.stepsContainer}>
          <StepRow
            number={1}
            title="We scan your photos automatically"
            description="Our system checks your 4 profile photos for a clear face via AWS — no manual selection needed."
          />
          <StepRow
            number={2}
            title="Take a quick selfie"
            description="We compare your live photo to your profile to confirm it's you."
          />
          <StepRow
            number={3}
            title="Blue tick applied"
            description="Your profile is marked as verified instantly."
          />
        </View>

        {/* ── Privacy notice ───────────────────────────── */}
        <Text style={styles.privacyText}>
          Your photos are analysed securely and deleted immediately after
          verification. We never store biometric data permanently.
        </Text>
      </ScrollView>

      {/* ── CTA buttons ─────────────────────────────── */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.startButton}
          activeOpacity={0.85}
          onPress={() => navigate('faceDetecting')}>
          <Text style={styles.startButtonText}>Start verification →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.laterButton}
          activeOpacity={0.7}
          onPress={() => navigate('profile')}>
          <Text style={styles.laterButtonText}>Maybe later</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function StepRow({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <View style={stepStyles.row}>
      <View style={stepStyles.numberCircle}>
        <Text style={stepStyles.numberText}>{number}</Text>
      </View>
      <View style={stepStyles.textCol}>
        <Text style={stepStyles.title}>{title}</Text>
        <Text style={stepStyles.description}>{description}</Text>
      </View>
    </View>
  );
}

const stepStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e8e8e8',
  },
  numberCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E8315B',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  numberText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  textCol: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  description: {
    fontSize: 13,
    color: '#555',
    lineHeight: 19,
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },

  scroll: {flex: 1},
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },

  // Hero banner
  heroBanner: {
    backgroundColor: '#FDEAEE',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  heroIconBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#E8315B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    lineHeight: 20,
  },

  // Steps
  stepsContainer: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ececec',
    paddingHorizontal: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },

  // Privacy
  privacyText: {
    fontSize: 12,
    color: '#999',
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: 8,
    marginBottom: 8,
  },

  // Buttons
  actions: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 10,
  },
  startButton: {
    paddingVertical: 16,
    borderRadius: 30,
    backgroundColor: '#E8315B',
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  laterButton: {
    paddingVertical: 14,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: '#E8315B',
    alignItems: 'center',
  },
  laterButtonText: {
    color: '#E8315B',
    fontSize: 16,
    fontWeight: '600',
  },
});
