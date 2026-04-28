import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, useWindowDimensions } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

interface Props {
  handleExit: () => void;
}

export default function EventBotHeader({ handleExit }: Props) {
  const { width } = useWindowDimensions();
  const scale = (size: number) => Math.round((width / 390) * size);

  return (
    <View style={styles.chatHeader}>
      <View style={styles.leftSection}>
        {/* Cheetah icon in a branded circle */}
        <View style={[styles.iconCircle, { width: scale(44), height: scale(44), borderRadius: scale(22) }]}>
          <Text style={[styles.cheetahEmoji, { fontSize: scale(24) }]}>🐆</Text>
        </View>
        <View>
          <Text style={[styles.headerTitle, { fontSize: scale(16) }]}>AI Event Assistant</Text>
          <Text style={[styles.headerSubtitle, { fontSize: scale(12) }]}>I'll help you host your event</Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={handleExit}
        style={[styles.exitIconCircle, { width: scale(33), height: scale(33), borderRadius: scale(22) }]}
      >
        <Feather name="x" style={[styles.exitIcon, { fontSize: scale(18) }]} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#eee',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    backgroundColor: '#F5EDD6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cheetahEmoji: {
    lineHeight: undefined,
  },
  headerTitle: {
    fontWeight: '600',
    color: '#111',
  },
  headerSubtitle: {
    color: '#666',
  },
  exitIconCircle: {
    backgroundColor: '#FFE4EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitIcon: {
    fontWeight: '600',
    color: '#E85C74',
  },
});
