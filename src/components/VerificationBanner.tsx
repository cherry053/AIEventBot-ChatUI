/**
 * VerificationBanner
 *
 * Shows a dismissible banner at the top of any screen when the user's
 * 48-hour trial has expired and they have not yet verified.
 *
 * Drop-in usage (e.g. inside the Profile screen, above the content):
 *
 *   const { trialExpired } = useVerificationStatus();
 *
 *   {trialExpired && (
 *     <VerificationBanner onVerifyPress={() => setShowVerification(true)} />
 *   )}
 */

import React, {useState} from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface Props {
  /** Called when the user taps "Verify Now" */
  onVerifyPress: () => void;
}

export default function VerificationBanner({onVerifyPress}: Props) {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <View style={styles.left}>
        <Text style={styles.icon}>⚠️</Text>
        <View style={styles.textWrap}>
          <Text style={styles.title}>Verify Your Identity</Text>
          <Text style={styles.subtitle}>
            Your free trial has ended. Verify now to keep using RealSwipe.
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.verifyBtn}
          activeOpacity={0.85}
          onPress={onVerifyPress}>
          <Text style={styles.verifyBtnText}>Verify Now</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dismissBtn}
          onPress={() => setVisible(false)}>
          <Text style={styles.dismissBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FFF5F7',
    borderBottomWidth: 1,
    borderBottomColor: '#FFD0DA',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  icon: {fontSize: 20},
  textWrap: {flex: 1},
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: '#C0002A',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#C0002A',
    lineHeight: 16,
    opacity: 0.85,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verifyBtn: {
    backgroundColor: '#E8315B',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  verifyBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  dismissBtn: {padding: 4},
  dismissBtnText: {fontSize: 14, color: '#999'},
});
