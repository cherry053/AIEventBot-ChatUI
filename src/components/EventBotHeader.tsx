import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, useWindowDimensions } from 'react-native';

interface Props {
  handleExit: () => void;
}

export default function EventBotHeader({ handleExit }: Props) {
  const { width } = useWindowDimensions();
  const scale = (size: number) => Math.round((width / 390) * size);

  return (
    <View style={styles.chatHeader}>
      <View style={styles.leftSection}>
        <View style={[styles.iconCircle, { width: scale(44), height: scale(44), borderRadius: scale(22) }]}>
          <Text style={{ fontSize: scale(24) }}>🐆</Text>
        </View>
        <View>
          <Text style={[styles.headerTitle, { fontSize: scale(16) }]}>AI Event Assistant</Text>
          <Text style={[styles.headerSubtitle, { fontSize: scale(12) }]}>I'll help you host your event</Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={handleExit}
        style={[styles.exitButton, { width: scale(33), height: scale(33), borderRadius: scale(17) }]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={[styles.exitIcon, { fontSize: scale(16) }]}>✕</Text>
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
    backgroundColor: '#fff',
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
  headerTitle: {
    fontWeight: '600',
    color: '#111',
  },
  headerSubtitle: {
    color: '#666',
  },
  exitButton: {
    backgroundColor: '#FFE4EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitIcon: {
    color: '#E85C74',
    fontWeight: '700',
    lineHeight: undefined,
  },
});
