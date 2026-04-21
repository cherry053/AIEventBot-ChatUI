/**
 * ProfileVerificationRow
 *
 * A tappable row for the Profile / Account screen that shows the user's
 * current verification status and lets them start the verification flow.
 *
 * Matches the visual style of the "Premium Features" and "How It Works"
 * rows shown in the RealSwipe profile design.
 *
 * Drop-in usage (inside the existing RealSwipe profile screen):
 *
 *   const { status, isVerified, trialExpired, hoursRemaining } =
 *     useVerificationStatus();
 *
 *   <ProfileVerificationRow
 *     isVerified={isVerified}
 *     trialExpired={trialExpired}
 *     hoursRemaining={hoursRemaining}
 *     onPress={() => setShowVerification(true)}
 *   />
 */

import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

interface Props {
  isVerified: boolean;
  trialExpired: boolean;
  /** Hours remaining in the 48-hour trial (0 if expired). */
  hoursRemaining: number;
  onPress: () => void;
}

export default function ProfileVerificationRow({
  isVerified,
  trialExpired,
  hoursRemaining,
  onPress,
}: Props) {
  // ─── Derived display values ─────────────────────────────────────────────

  const icon = isVerified ? '✅' : trialExpired ? '⚠️' : '🛡️';

  const title = isVerified
    ? 'Identity Verified'
    : 'Verify Your Identity';

  const subtitle = isVerified
    ? 'Your profile is verified'
    : trialExpired
    ? 'Action required — tap to verify now'
    : `Free trial: ${hoursRemaining}h remaining`;

  const subtitleStyle = [
    styles.subtitle,
    trialExpired && !isVerified && styles.subtitleUrgent,
    isVerified && styles.subtitleSuccess,
  ];

  // ─── Render ─────────────────────────────────────────────────────────────

  return (
    <TouchableOpacity
      style={[styles.row, trialExpired && !isVerified && styles.rowUrgent]}
      activeOpacity={isVerified ? 1 : 0.7}
      onPress={isVerified ? undefined : onPress}>
      {/* Left icon */}
      <View
        style={[
          styles.iconWrap,
          isVerified && styles.iconWrapSuccess,
          trialExpired && !isVerified && styles.iconWrapUrgent,
        ]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>

      {/* Text */}
      <View style={styles.textWrap}>
        <Text style={styles.title}>{title}</Text>
        <Text style={subtitleStyle}>{subtitle}</Text>
      </View>

      {/* Chevron — hidden if already verified */}
      {!isVerified && <Text style={styles.chevron}>›</Text>}
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    gap: 14,
  },
  rowUrgent: {
    borderWidth: 1.5,
    borderColor: '#FFD0DA',
    backgroundColor: '#FFF8F9',
  },

  // Icon
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F5E9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSuccess: {backgroundColor: '#E8F9EF'},
  iconWrapUrgent: {backgroundColor: '#FFE8ED'},
  icon: {fontSize: 20},

  // Text
  textWrap: {flex: 1},
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
  },
  subtitleUrgent: {
    color: '#E8315B',
    fontWeight: '600',
  },
  subtitleSuccess: {
    color: '#2E8B57',
  },

  // Chevron
  chevron: {
    fontSize: 22,
    color: '#ccc',
    marginLeft: 4,
  },
});
