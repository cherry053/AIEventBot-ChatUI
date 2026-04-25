/**
 * RealSwipe — App entry point
 *
 * Simple state-machine navigator (no navigation library needed for the demo).
 *
 * ── Onboarding flow (first launch) ──────────────────────────────────────────
 *   splash → onboardingName → onboardingBirthday → onboardingGender
 *          → photoUpload → profile
 *
 * ── Returning user ───────────────────────────────────────────────────────────
 *   Startup AsyncStorage check: if user_name exists → skip straight to profile.
 *
 * ── Verification flow (from settings) ───────────────────────────────────────
 *   profile → verifyIntro → faceDetecting
 *     ├── face found     → livenessCheck → verificationSuccess → profile ✓
 *     └── no face found  → photoUpload (verification mode)
 *                                └── after save → faceDetecting (retry)
 *
 * ── Settings photo edit ──────────────────────────────────────────────────────
 *   profile → photoUpload (settings mode) → profile
 *
 * ── Verification test mode ───────────────────────────────────────────────────
 *   profile → photoUpload (test mode, blank 4-photo set)
 *           → faceDetecting → livenessCheck → verificationSuccess → profile
 */

import React, { useEffect, useState } from "react";
import { StatusBar } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ENABLE_VERIFICATION_TEST_MODE as TEST_MODE, DEMO_USER_ID } from "@env";

import SplashScreen from "./src/screens/SplashScreen";
import OnboardingNameScreen from "./src/screens/OnboardingNameScreen";
import OnboardingBirthdayScreen from "./src/screens/OnboardingBirthdayScreen";
import OnboardingGenderScreen from "./src/screens/OnboardingGenderScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import VerifyIntroScreen from "./src/screens/VerifyIntroScreen";
import FaceDetectingScreen from "./src/screens/FaceDetectingScreen";
import LivenessCheckScreen from "./src/screens/LivenessCheckScreen";
import VerificationSuccessScreen from "./src/screens/VerificationSuccessScreen";
import PhotoUploadScreen from "./src/screens/PhotoUploadScreen";
import EventBotScreen from './src/screens/EventBotScreen';
import CheetahModeScreen from './src/screens/CheetahModeScreen';

const STORAGE_KEY_NAME = "@realswipe:user_name";
const STORAGE_KEY_BIRTHDAY = "@realswipe:user_birthday";
const STORAGE_KEY_GENDER = "@realswipe:user_gender";
const ENABLE_VERIFICATION_TEST_MODE = TEST_MODE === "true";

// Exported so screens can type the navigate prop without a circular import.
export type Screen =
  | "splash"
  | "onboardingName"
  | "onboardingBirthday"
  | "onboardingGender"
  | "profile"
  | "photoUpload"
  | "verifyIntro"
  | "faceDetecting"
  | "livenessCheck"
  | "verificationSuccess"
  | "eventBot"
  | "cheetahMode";

export default function App(): React.JSX.Element {
  // null = still reading AsyncStorage; we render nothing until resolved.
  const [currentScreen, setCurrentScreen] = useState<Screen | null>(null);
  const [isVerified, setIsVerified] = useState(false);

  // Onboarding data
  const [userName, setUserName] = useState("");
  const [userBirthday, setUserBirthday] = useState<Date | null>(null);
  const [userGender, setUserGender] = useState("");

  // Verification pipeline state
  const [bestPhotoS3Key, setBestPhotoS3Key] = useState("");
  const [verificationPhotoFeedback, setVerificationPhotoFeedback] = useState<
    string | null
  >(null);

  // Tracks why photoUpload was opened so the screen shows the right UI/behaviour.
  // 'onboarding' = first-time setup, 'settings' = editing from profile,
  // 'verification' = no face found, must add a face photo before retrying,
  // 'verificationTest' = test-only fresh 4-photo verification rerun.
  const [photoUploadSource, setPhotoUploadSource] = useState<
    "onboarding" | "settings" | "verification" | "verificationTest"
  >("onboarding");

  // In production this comes from Auth0 / your auth layer.
  const userId = DEMO_USER_ID ?? "demo-user";

  // ── Startup: decide whether to onboard or go straight to profile ───────────

  useEffect(() => {
    (async () => {
      try {
        const [storedName, storedBirthday, storedGender] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_NAME),
          AsyncStorage.getItem(STORAGE_KEY_BIRTHDAY),
          AsyncStorage.getItem(STORAGE_KEY_GENDER),
        ]);

        if (storedName) {
          setUserName(storedName);
          if (storedBirthday) {
            setUserBirthday(new Date(storedBirthday));
          }
          if (storedGender) {
            setUserGender(storedGender);
          }
          setCurrentScreen("profile");
        } else {
          setCurrentScreen("splash");
        }
      } catch {
        setCurrentScreen("splash");
      }
    })();
  }, []);

  // ── Navigation ─────────────────────────────────────────────────────────────

  function navigate(screen: Screen) {
    if (screen === "profile" && currentScreen === "verificationSuccess") {
      setIsVerified(true);
    }
    setCurrentScreen(screen);
  }

  /** Called by ProfileScreen's edit-photo button — opens photoUpload in settings mode. */
  function handleEditPhotos() {
    setPhotoUploadSource("settings");
    setVerificationPhotoFeedback(null);
    setCurrentScreen("photoUpload");
  }

  /** Testing-only: rerun full verification with a fresh 4-photo set and selfie. */
  function handleStartVerificationTest() {
    setPhotoUploadSource("verificationTest");
    setBestPhotoS3Key("");
    setVerificationPhotoFeedback(null);
    setCurrentScreen("photoUpload");
  }

  // ── Onboarding callbacks ────────────────────────────────────────────────────

  async function handleNameSet(name: string) {
    setUserName(name);
    await AsyncStorage.setItem(STORAGE_KEY_NAME, name).catch(() => {});
    setCurrentScreen("onboardingBirthday");
  }

  async function handleBirthdaySet(birthday: Date) {
    setUserBirthday(birthday);
    await AsyncStorage.setItem(
      STORAGE_KEY_BIRTHDAY,
      birthday.toISOString()
    ).catch(() => {});
    setCurrentScreen("onboardingGender");
  }

  async function handleGenderSet(gender: string) {
    setUserGender(gender);
    await AsyncStorage.setItem(STORAGE_KEY_GENDER, gender).catch(() => {});
    setPhotoUploadSource("onboarding");
    setVerificationPhotoFeedback(null);
    setCurrentScreen("photoUpload");
  }

  // ── Verification callbacks ──────────────────────────────────────────────────

  function handlePhotoVerified(s3Key: string) {
    setBestPhotoS3Key(s3Key);
    setVerificationPhotoFeedback(null);
  }

  function handleNeedsFacePhoto(reason?: string) {
    setPhotoUploadSource("verification");
    setVerificationPhotoFeedback(reason ?? null);
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  if (currentScreen === null) {
    // Waiting for AsyncStorage check — render nothing to avoid flicker.
    return <></>;
  }

  return (
    <>
      <StatusBar
        barStyle={currentScreen === "splash" ? "light-content" : "dark-content"}
        backgroundColor={currentScreen === "splash" ? "#111" : "#fff"}
      />

      {currentScreen === "splash" && <SplashScreen navigate={navigate} />}

      {currentScreen === "onboardingName" && (
        <OnboardingNameScreen navigate={navigate} onNext={handleNameSet} />
      )}

      {currentScreen === "onboardingBirthday" && (
        <OnboardingBirthdayScreen
          navigate={navigate}
          onNext={handleBirthdaySet}
        />
      )}

      {currentScreen === "onboardingGender" && (
        <OnboardingGenderScreen navigate={navigate} onNext={handleGenderSet} />
      )}

      {currentScreen === "profile" && (
        <ProfileScreen
          navigate={navigate}
          isVerified={isVerified}
          userName={userName}
          onEditPhotos={handleEditPhotos}
          verificationTestModeEnabled={ENABLE_VERIFICATION_TEST_MODE}
          onStartVerificationTest={handleStartVerificationTest}
        />
      )}

      {currentScreen === "photoUpload" && (
        <PhotoUploadScreen
          navigate={navigate}
          isReturningFromSettings={photoUploadSource === "settings"}
          isVerificationMode={photoUploadSource === "verification"}
          isVerificationTestMode={photoUploadSource === "verificationTest"}
          verificationHintMessage={verificationPhotoFeedback}
        />
      )}

      {currentScreen === "verifyIntro" && (
        <VerifyIntroScreen navigate={navigate} />
      )}

      {currentScreen === "faceDetecting" && (
        <FaceDetectingScreen
          navigate={navigate}
          userId={userId}
          onPhotoVerified={handlePhotoVerified}
          onNeedsFacePhoto={handleNeedsFacePhoto}
        />
      )}

      {currentScreen === "livenessCheck" && (
        <LivenessCheckScreen
          navigate={navigate}
          userId={userId}
          profilePhotoS3Key={bestPhotoS3Key}
        />
      )}

      {currentScreen === "verificationSuccess" && (
        <VerificationSuccessScreen navigate={navigate} />
      )}

      {currentScreen === "cheetahMode" && (
        <CheetahModeScreen navigate={navigate} />
      )}

      {currentScreen === "eventBot" && (
        <EventBotScreen navigate={navigate} />
      )}
    </>
  );
}
