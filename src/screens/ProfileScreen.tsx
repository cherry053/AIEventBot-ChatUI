/**
 * ProfileScreen
 *
 * Settings / profile page.
 * - Shows real profile photo (first onboarding photo from AsyncStorage)
 *   with a fallback silhouette when no photos have been uploaded yet.
 * - Edit pencil navigates to PhotoUploadScreen in settings-return mode.
 * - Remaining layout unchanged: name + badge, quick actions, verify row, etc.
 */

import React from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Feather from "react-native-vector-icons/Feather";
import { Screen } from "../../App";
import VerificationBadge from "../components/VerificationBadge";
import VerifyNowButton from "../components/VerifyButtonNow";
import { useOnboardingPhotos } from "../hooks/useOnboardingPhotos";

interface Props {
  navigate: (screen: Screen) => void;
  isVerified: boolean;
  userName: string;
  onEditPhotos: () => void;
  verificationTestModeEnabled?: boolean;
  onStartVerificationTest?: () => void;
}

export default function ProfileScreen({
  navigate,
  isVerified,
  userName,
  onEditPhotos,
  verificationTestModeEnabled = false,
  onStartVerificationTest,
}: Props) {
  const { photos } = useOnboardingPhotos();
  const mainPhoto = photos.length > 0 ? photos[0] : null;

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
        {/* ── Photo area ───────────────────────────────── */}
        <View style={styles.photoArea}>
          {mainPhoto ? (
            <Image source={{ uri: mainPhoto }} style={styles.profilePhoto} />
          ) : (
            <View style={styles.silhouetteCircle}>
              <Feather name="user" size={64} color="#b0b0b0" />
            </View>
          )}
          {/* Edit pencil — opens photo upload in settings-return mode */}
          <TouchableOpacity
            style={styles.editButton}
            activeOpacity={0.8}
            onPress={onEditPhotos}
          >
            <Text style={styles.editIcon}>✏️</Text>
          </TouchableOpacity>
        </View>

        {/* ── Name + badge ─────────────────────────────── */}
        <View style={styles.nameRow}>
          <Text style={styles.nameText}>{userName || "You"}</Text>
          <VerificationBadge isVerified={isVerified} />
        </View>

        {/* ── Preferences + Preview buttons ────────────── */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionCard} activeOpacity={0.75}>
            <View style={styles.quickActionIconCircle}>
              <Feather name="settings" size={22} color="#E8315B" />
            </View>
            <Text style={styles.quickActionLabel}>Preferences</Text>
          </TouchableOpacity>

          <View style={styles.quickActionDivider} />

          <TouchableOpacity style={styles.quickActionCard} activeOpacity={0.75}>
            <View style={styles.quickActionIconCircle}>
              <Feather name="eye" size={22} color="#E8315B" />
            </View>
            <Text style={styles.quickActionLabel}>Preview</Text>
          </TouchableOpacity>
        </View>

        {/* ── Verify now row (unverified only) ─────────── */}
        {!isVerified && <VerifyNowButton navigate={navigate} />}

        {/* ── Test-only verification rerun ─────────────── */}
        {verificationTestModeEnabled && onStartVerificationTest ? (
          <TouchableOpacity
            style={styles.testModeCard}
            activeOpacity={0.75}
            onPress={onStartVerificationTest}
          >
            <View style={styles.testModeIconCircle}>
              <Feather name="repeat" size={20} color="#fff" />
            </View>
            <View style={styles.rowTextWrapper}>
              <Text style={styles.listCardTitle}>
                {isVerified
                  ? "Test verification again"
                  : "Test verification with new photos"}
              </Text>
              <Text style={styles.rowSubtitle}>
                Upload 4 fresh photos and take a new selfie
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#aaa" />
          </TouchableOpacity>
        ) : null}

        {/* ── Premium Features row ──────────────────────── */}
        <TouchableOpacity style={styles.listCard} activeOpacity={0.75}>
          <View style={[styles.listIconCircle, styles.premiumIconBg]}>
            <Text style={styles.gemEmoji}>💎</Text>
          </View>
          <View style={styles.rowTextWrapper}>
            <Text style={styles.listCardTitle}>Premium Features</Text>
            <Text style={styles.rowSubtitle}>
              Unlock all RealSwipe features
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color="#aaa" />
        </TouchableOpacity>

        {/* ── How It Works row ──────────────────────────── */}
        <TouchableOpacity style={styles.listCard} activeOpacity={0.75}>
          <View style={[styles.listIconCircle, styles.infoIconBg]}>
            <Feather name="info" size={18} color="#fff" />
          </View>
          <View style={styles.rowTextWrapper}>
            <Text style={styles.listCardTitle}>How It Works</Text>
            <Text style={styles.rowSubtitle}>
              Learn about Cheetah &amp; Panda modes
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color="#aaa" />
        </TouchableOpacity>
      </ScrollView>

      {/* ── Bottom tab bar ────────────────────────────── */}
      <View style={styles.tabBar}>
        <TouchableOpacity onPress={() => navigate("cheetahMode")} style={styles.tabItem}>
          <Text style={styles.tabEmojiInactive}>🐆</Text>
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
        <TouchableOpacity style={styles.tabItem}>
          <View style={styles.tabActiveCircle}>
            <Text style={styles.tabActiveEmoji}>⚙️</Text>
          </View>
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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 24 },

  photoArea: {
    width: "100%",
    height: 220,
    backgroundColor: "#EFEFEF",
    borderRadius: 14,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  profilePhoto: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  silhouetteCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#D8D8D8",
    alignItems: "center",
    justifyContent: "center",
  },
  editButton: {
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
  editIcon: { fontSize: 16 },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 16,
    gap: 10,
  },
  nameText: { fontSize: 28, fontWeight: "800", color: "#1a1a1a" },

  quickActions: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ececec",
    marginBottom: 16,
    overflow: "hidden",
  },
  quickActionCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 18,
    gap: 8,
  },
  quickActionDivider: { width: 1, backgroundColor: "#ececec" },
  quickActionIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FDEAEE",
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: { fontSize: 14, fontWeight: "700", color: "#1a1a1a" },

  listCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ececec",
    padding: 14,
    marginBottom: 12,
    gap: 12,
    backgroundColor: "#fff",
  },
  testModeCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#C7D7F5",
    padding: 14,
    marginBottom: 12,
    gap: 12,
    backgroundColor: "#F4F8FF",
  },
  listIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  testModeIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#2F6FDB",
    alignItems: "center",
    justifyContent: "center",
  },
  premiumIconBg: { backgroundColor: "#EAE8FF" },
  infoIconBg: { backgroundColor: "#6C757D", borderRadius: 10 },
  gemEmoji: { fontSize: 22 },
  rowTextWrapper: { flex: 1, gap: 2 },
  listCardTitle: { fontSize: 15, fontWeight: "700", color: "#1a1a1a" },
  rowSubtitle: { fontSize: 13, color: "#666", lineHeight: 18 },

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
