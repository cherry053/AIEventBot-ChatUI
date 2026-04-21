/**
 * SplashScreen
 *
 * Full-screen landing shown when the app first opens (before onboarding).
 * Background: place a photo asset at src/assets/splash-bg.jpg and swap
 * the dark View below for:
 *   <Image source={require('../assets/splash-bg.jpg')} style={StyleSheet.absoluteFill} />
 *
 * Tapping "Let's jump in!" begins the onboarding flow.
 */

import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Screen} from '../../App';

interface Props {
  navigate: (screen: Screen) => void;
}

export default function SplashScreen({navigate}: Props) {
  return (
    <View style={styles.root}>
      {/* ── Background ─────────────────────────────── */}
      {/* Replace this View with an <Image> asset when available */}
      <View style={styles.bgPlaceholder} />
      {/* Dark overlay */}
      <View style={styles.overlay} />

      <SafeAreaView style={styles.safeArea}>
        {/* ── Logo ──────────────────────────────────── */}
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>RealSwipe</Text>
          <Text style={styles.logoHeart}>♥</Text>
        </View>

        {/* ── CTA ───────────────────────────────────── */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity
            style={styles.ctaButton}
            activeOpacity={0.85}
            onPress={() => navigate('onboardingName')}>
            <Text style={styles.ctaText}>Let's jump in!</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#111',
  },
  bgPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1e1a20',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },

  // Logo
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginTop: 60,
    gap: 4,
  },
  logoText: {
    fontSize: 34,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  logoHeart: {
    fontSize: 14,
    color: '#E8315B',
    marginTop: 8,
  },

  // CTA
  ctaContainer: {
    paddingHorizontal: 32,
    paddingBottom: 40,
  },
  ctaButton: {
    backgroundColor: '#E8315B',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  ctaText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
