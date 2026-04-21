/**
 * PhotoUploadScreen
 *
 * 2×2 photo grid shown during account onboarding, when editing photos from
 * the Profile / settings page, and when face detection fails and the user
 * needs to upload a photo that contains a clear face.
 *
 * Props:
 *   isReturningFromSettings  — true when accessed via the profile edit button.
 *   isVerificationMode       — true when routed here because no face was found
 *                              in existing photos. After saving, the app returns
 *                              to FaceDetectingScreen to re-scan.
 *   isVerificationTestMode   — true when testing a fresh full verification run.
 *                              Slots start empty and all 4 photos are required.
 */

import React, { useState, useCallback, useEffect } from "react";
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { launchImageLibrary } from "react-native-image-picker";
import { Screen } from "../../App";
import { useOnboardingPhotos } from "../hooks/useOnboardingPhotos";

const SLOT_COUNT = 4;

interface Props {
  navigate: (screen: Screen) => void;
  isReturningFromSettings?: boolean;
  isVerificationMode?: boolean;
  isVerificationTestMode?: boolean;
  verificationHintMessage?: string | null;
}

export default function PhotoUploadScreen({
  navigate,
  isReturningFromSettings = false,
  isVerificationMode = false,
  isVerificationTestMode = false,
  verificationHintMessage = null,
}: Props) {
  const {
    photos: savedPhotos,
    setPhotos: persistPhotos,
    loading,
  } = useOnboardingPhotos();

  const [slots, setSlots] = useState<(string | null)[]>(
    Array(SLOT_COUNT).fill(null)
  );

  // Pre-fill slots from AsyncStorage when editing from settings or verification retry.
  // Test mode intentionally starts blank so each rerun uses a fresh 4-photo set.
  useEffect(() => {
    if (isVerificationTestMode) {
      return;
    }

    if (!loading && savedPhotos.length > 0) {
      const filled: (string | null)[] = Array(SLOT_COUNT).fill(null);
      savedPhotos.forEach((uri, i) => {
        if (i < SLOT_COUNT) {
          filled[i] = uri;
        }
      });
      setSlots(filled);
    }
  }, [isVerificationTestMode, loading, savedPhotos]);

  const handleSlotPress = useCallback(async (index: number) => {
    const result = await launchImageLibrary({
      mediaType: "photo",
      quality: 0.9,
      selectionLimit: 1,
    });

    if (result.assets?.length && result.assets[0].uri) {
      setSlots((prev) => {
        const next = [...prev];
        next[index] = result.assets![0].uri!;
        return next;
      });
    }
  }, []);

  const photoCount = slots.filter((p) => p !== null).length;
  const hasAtLeastOne = photoCount > 0;
  const hasRequiredPhotos = isVerificationTestMode
    ? photoCount === SLOT_COUNT
    : hasAtLeastOne;

  async function handleNext() {
    await persistPhotos(slots);

    if (isVerificationMode || isVerificationTestMode) {
      // Return to face detection so Rekognition re-scans the updated photos.
      navigate("faceDetecting");
    } else {
      navigate("profile");
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator color="#E8315B" />
      </SafeAreaView>
    );
  }

  // ─── Derived copy ─────────────────────────────────────────────────────────

  const subtitle = isVerificationTestMode
    ? "Testing mode: choose 4 fresh photos, then take a new selfie in the next step."
    : isVerificationMode
    ? "Please upload at least one clear photo of your face to continue verification."
    : "Please upload at least one clear face photo.";

  const buttonLabel = isVerificationTestMode
    ? "SAVE & TEST"
    : isReturningFromSettings && !isVerificationMode
    ? "Save Photos"
    : "NEXT";

  // ─── Render ───────────────────────────────────────────────────────────────

  function renderSlot(index: number) {
    const uri = slots[index];

    return (
      <TouchableOpacity
        key={index}
        style={styles.slot}
        activeOpacity={0.75}
        onPress={() => handleSlotPress(index)}
      >
        {uri ? (
          <Image source={{ uri }} style={styles.slotImage} />
        ) : (
          <View style={styles.slotPlaceholder}>
            <Text style={styles.plusIcon}>+</Text>
            <Text style={styles.slotHint}>Add Photo</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Logo ──────────────────────────────────────── */}
      <View style={styles.logoRow}>
        <Text style={styles.logoText}>
          Real<Text style={styles.logoAccent}>Swipe</Text>
        </Text>
        <Text style={styles.logoHeart}>♥</Text>
      </View>

      {/* ── Title ─────────────────────────────────────── */}
      <Text style={styles.title}>
        Upload those iconic <Text style={styles.titleAccent}>photos</Text> 📸
      </Text>

      {/* ── 2×2 grid ──────────────────────────────────── */}
      <View style={styles.grid}>
        <View style={styles.row}>
          {renderSlot(0)}
          {renderSlot(1)}
        </View>
        <View style={styles.row}>
          {renderSlot(2)}
          {renderSlot(3)}
        </View>
      </View>

      {/* ── Hint ──────────────────────────────────────── */}
      {isVerificationMode && verificationHintMessage ? (
        <View style={styles.feedbackBox}>
          <Text style={styles.feedbackTitle}>Last photo check result</Text>
          <Text style={styles.feedbackText}>{verificationHintMessage}</Text>
        </View>
      ) : null}
      <Text style={styles.hint}>{subtitle}</Text>

      {/* ── Next / Save ───────────────────────────────── */}
      <TouchableOpacity
        style={[styles.nextBtn, !hasRequiredPhotos && styles.nextBtnDisabled]}
        disabled={!hasRequiredPhotos}
        activeOpacity={0.85}
        onPress={handleNext}
      >
        <Text style={styles.nextBtnText}>{buttonLabel}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const SLOT_SIZE = 155;
const GAP = 14;

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 24,
    alignItems: "center",
  },

  // Logo
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 28,
    gap: 3,
  },
  logoText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1a1a1a",
    fontStyle: "italic",
  },
  logoAccent: {
    color: "#1a1a1a",
  },
  logoHeart: {
    fontSize: 14,
    color: "#E8315B",
    marginTop: -8,
  },

  // Title
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1a1a1a",
    textAlign: "center",
    marginBottom: 24,
  },
  titleAccent: {
    color: "#E8315B",
  },

  // Grid
  grid: { gap: GAP, alignItems: "center" },
  row: { flexDirection: "row", gap: GAP },
  slot: {
    width: SLOT_SIZE,
    height: SLOT_SIZE,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#E8315B",
  },
  slotImage: { width: "100%", height: "100%", resizeMode: "cover" },
  slotPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  plusIcon: { fontSize: 28, color: "#bbb", lineHeight: 32 },
  slotHint: {
    fontSize: 12,
    color: "#bbb",
    textAlign: "center",
  },

  // Hint
  hint: {
    fontSize: 13,
    color: "#888",
    textAlign: "center",
    marginTop: 18,
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  feedbackBox: {
    width: "100%",
    marginTop: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: "#FFF3F5",
    borderWidth: 1,
    borderColor: "#F7CAD5",
  },
  feedbackTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#B32148",
    marginBottom: 4,
  },
  feedbackText: {
    fontSize: 13,
    lineHeight: 18,
    color: "#7A3043",
  },

  // Button
  nextBtn: {
    marginTop: "auto",
    marginBottom: 20,
    width: "70%",
    paddingVertical: 16,
    borderRadius: 30,
    backgroundColor: "#E8315B",
    alignItems: "center",
  },
  nextBtnDisabled: { backgroundColor: "#e0e0e0" },
  nextBtnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 1,
  },
});
