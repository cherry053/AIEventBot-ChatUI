import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Screen} from '../../App';
import Feather from 'react-native-vector-icons/Feather';

interface Props {
  navigate: (screen: Screen) => void;
}

export default function VerifyNowButton({navigate}: Props) {
  return (
    <TouchableOpacity
      style={styles.verifyNowCard}
      activeOpacity={0.85}
      onPress={() => navigate('verifyIntro')}>
      <View style={styles.verifyIconCircle}>
        <Text style={styles.verifyEmoji}>✅</Text>
      </View>
      <View style={styles.textWrapper}>
        <Text style={styles.verifyNowText}>Verify now!</Text>
        <Text style={styles.subtitleText}>Confirm your identity</Text>
      </View>
      <Feather name="chevron-right" size={18} color="#aaa" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  verifyNowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E8315B',
    padding: 14,
    marginBottom: 12,
    gap: 12,
    backgroundColor: '#fff',
  },
  verifyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FDEAEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyEmoji: {
    fontSize: 22,
  },
  textWrapper: {
    flex: 1,
    gap: 2,
  },
  verifyNowText: {
    color: '#E8315B',
    fontSize: 16,
    fontWeight: '800',
  },
  subtitleText: {
    color: '#666',
    fontSize: 13,
  },
});
