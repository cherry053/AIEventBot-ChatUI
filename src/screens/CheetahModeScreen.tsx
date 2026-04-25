/**
 * CheetahModeScreen
 *
 * - Cheetah mode with map of hotspots and events
 * - Used to navigate to event bot screen
 */

import React from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Feather from "react-native-vector-icons/Feather";
import { Screen } from "../../App";

interface Props {
  navigate: (screen: Screen) => void;
}

export default function CheetahModeScreen({ navigate }: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      {/* ── Logo ─────────────────────────────────────── */}
      <View style={styles.logoRow}>
        <Text style={styles.logoBlack}>Real</Text>
        <Text style={styles.logoRed}>Swipe</Text>
        <Text style={styles.logoHeart}>♥</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Temporary Add event button ──────────────────────── */}
        <TouchableOpacity onPress={() => navigate("eventBot")} style={styles.addButton}>
          <Feather name="plus" size={18} color="#aaa" />
        </TouchableOpacity>

      </ScrollView>

      {/* ── Bottom tab bar ────────────────────────────── */}
      <View style={styles.tabBar}>
        <TouchableOpacity onPress={() => navigate("cheetahMode")} style={styles.tabItem}>
          <View style={styles.tabActiveCircle}>
            <Text style={styles.tabEmojiInactive}>🐆</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <View>
            <Text style={styles.tabEmojiInactive}>🌸</Text>
            <View style={styles.tabBadge} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <Feather name="message-circle" size={26} color="#bbb" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigate("profile")} style={styles.tabItem}>
          <Text style={styles.tabActiveEmoji}>⚙️</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },

  logoRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 4,
  },
  logoBlack: { fontSize: 22, fontWeight: "800", color: "#1a1a1a" },
  logoRed: { fontSize: 22, fontWeight: "800", color: "#E8315B" },
  logoHeart: { fontSize: 20, color: "#E8315B", marginLeft: 1 },

  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 32
  },

  addButton: {
    position: "absolute",
    bottom: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#ececec",
    paddingVertical: 8,
    paddingBottom: 4,
    backgroundColor: "#fff",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
  },
  tabEmojiInactive: { fontSize: 26, opacity: 0.35 },
  tabActiveCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5EDD6",
    alignItems: "center",
    justifyContent: "center",
  },
  tabActiveEmoji: { fontSize: 22 },
  tabBadge: {
    position: "absolute",
    top: -2,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E8315B",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
});
