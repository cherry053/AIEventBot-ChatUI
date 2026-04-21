import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

interface Props {
  isVerified: boolean;
}

export default function VerificationBadge({isVerified}: Props) {
  return (
    <View
      style={[
        styles.badge,
        isVerified ? styles.verifiedBg : styles.unverifiedBg,
      ]}>
      {isVerified && (
        <Feather name="check" size={12} color="#1565C0" />
      )}
      <Text
        style={[
          styles.text,
          isVerified ? styles.verifiedText : styles.unverifiedText,
        ]}>
        {isVerified ? 'Verified' : 'Unverified'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  unverifiedBg: {
    backgroundColor: '#E8E8E8',
  },
  verifiedBg: {
    backgroundColor: '#DBEAFE',
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
  unverifiedText: {
    color: '#666',
  },
  verifiedText: {
    color: '#1565C0',
  },
});
