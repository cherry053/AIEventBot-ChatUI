import React from 'react';
import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

interface Props {
  handleExit: () => void;
}

export default function EventBotHeader({ handleExit}: Props) {
  return (
    <View style={styles.chatHeader}>
      <View style={styles.leftSection}>
        <Text style={styles.cheetahEmoji}>🐆</Text>
        <View>
          <Text style={styles.headerTitle}>AI Event Assistant</Text>
          <Text style={styles.headerSubtitle}>I'll help you host your event</Text>
        </View>
      </View>
      <TouchableOpacity onPress={handleExit} style={styles.exitIconCircle}>
        <Feather name="x" style={styles.exitIcon} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  chatHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 2,
    borderBottomColor: "#eee",
    gap: 48,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cheetahEmoji: {
    fontSize: 32,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  exitIconCircle: {
    width: 33,
    height: 33,
    borderRadius: 22,
    backgroundColor: '#FFE4EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitIcon: {
    fontSize: 18,
    fontWeight: "600",
    color: "#E85C74",
    strokeWidth: 4,
  },
});
