/**
 * VerificationSuccessScreen
 *
 * Shown after Rekognition CompareFaces confirms a match >= 90%.
 * Displays success with blue tick, name + Verified badge, and a list
 * of capabilities the user has unlocked.
 */

import React, {useEffect, useRef} from 'react';
import {
  Animated,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {Screen} from '../../App';
import VerificationBadge from '../components/VerificationBadge';

interface Props {
  navigate: (screen: Screen) => void;
}


export default function VerificationSuccessScreen({navigate}: Props) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          {opacity: opacityAnim, transform: [{scale: scaleAnim}]},
        ]}>

        {/* ── Blue tick circle ────────────────────────── */}
        <View style={styles.tickCircleOuter}>
          <View style={styles.tickCircle}>
            <Feather name="check" size={36} color="#fff" />
          </View>
        </View>

        {/* ── Title + name + badge ─────────────────────── */}
        <Text style={styles.title}>You're verified!</Text>

        <View style={styles.nameRow}>
          <Text style={styles.nameText}>Cherry</Text>
          <VerificationBadge isVerified={true} />
        </View>

        <Text style={styles.subtitle}>
          Your identity has been confirmed.{'\n'}
          Your blue tick is now visible to other users.
        </Text>

      </Animated.View>

      {/* ── CTA ─────────────────────────────────────── */}
      <TouchableOpacity
        style={styles.continueButton}
        activeOpacity={0.85}
        onPress={() => navigate('profile')}>
        <Text style={styles.continueButtonText}>Go to my profile →</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 28,
    justifyContent: 'space-between',
    paddingBottom: 32,
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },

  // Tick circle
  tickCircleOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#1565C0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1565C0',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },

  // Title + name
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    lineHeight: 21,
  },

  // Button
  continueButton: {
    paddingVertical: 16,
    borderRadius: 30,
    backgroundColor: '#E8315B',
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
