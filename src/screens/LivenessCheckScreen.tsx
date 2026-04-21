/**
 * LivenessCheckScreen
 *
 * Step 2 of the verification flow.
 *
 * Opens the front camera, captures a live selfie, uploads it to S3 via a
 * pre-signed URL, then calls the liveness-check Lambda which runs
 * Rekognition CompareFaces against the profile photo from step 1.
 *
 * On success  → navigate('verificationSuccess')
 * On failure  → shows error and lets the user retry or cancel back to profile
 */

import React, {useRef, useState, useCallback} from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import Config from 'react-native-config';
import Feather from 'react-native-vector-icons/Feather';
import {
  getPresignedUploadUrl,
  uploadPhotoToS3,
  runLivenessCheck,
} from '../services/verificationService';
import {Screen} from '../../App';

interface Props {
  navigate: (screen: Screen) => void;
  userId: string;
  profilePhotoS3Key: string;
}

type Stage = 'idle' | 'uploading' | 'comparing' | 'done';

export default function LivenessCheckScreen({
  navigate,
  userId,
  profilePhotoS3Key,
}: Props) {
  const {hasPermission, requestPermission} = useCameraPermission();
  const device = useCameraDevice('front');
  const cameraRef = useRef<Camera>(null);

  const [stage, setStage] = useState<Stage>('idle');
  const [permissionRequested, setPermissionRequested] = useState(false);

  const isMock = !Config.API_BASE_URL;

  // ── Permission ─────────────────────────────────────────────────────────────

  const handleRequestPermission = useCallback(async () => {
    setPermissionRequested(true);
    await requestPermission();
  }, [requestPermission]);

  // ── Capture → upload → compare ────────────────────────────────────────────

  const handleTakeSelfie = useCallback(async () => {
    if (!cameraRef.current || stage !== 'idle') {
      return;
    }

    try {
      // 1. Capture selfie
      const photo = await cameraRef.current.takePhoto({flash: 'off'});
      const uri = photo.path.startsWith('file://')
        ? photo.path
        : `file://${photo.path}`;

      // 2. Upload live photo to S3
      setStage('uploading');
      const {uploadUrl, s3Key: livePhotoS3Key} =
        await getPresignedUploadUrl(userId);
      await uploadPhotoToS3(uri, uploadUrl);

      // 3. Run Rekognition CompareFaces via Lambda
      setStage('comparing');
      const result = await runLivenessCheck(
        livePhotoS3Key,
        profilePhotoS3Key,
        userId,
      );

      setStage('done');

      if (result.isMatch) {
        navigate('verificationSuccess');
      } else {
        Alert.alert(
          'Verification Failed',
          result.message ||
            'Your selfie did not match your profile photo. Please try again.',
          [
            {text: 'Try Again', onPress: () => setStage('idle')},
            {
              text: 'Cancel',
              style: 'destructive',
              onPress: () => navigate('profile'),
            },
          ],
        );
      }
    } catch (err: any) {
      setStage('idle');
      Alert.alert(
        'Error',
        err.message || 'Something went wrong. Please try again.',
        [{text: 'OK'}],
      );
    }
  }, [stage, userId, profilePhotoS3Key, navigate]);

  // ── Render: permission required ────────────────────────────────────────────

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.centred}>
        <Text style={styles.permTitle}>Camera Access Required</Text>
        <Text style={styles.permSubtitle}>
          RealSwipe needs your camera to verify that you are a real person.
        </Text>
        {!permissionRequested ? (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleRequestPermission}>
            <Text style={styles.primaryButtonText}>Allow Camera</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.permHint}>
            Camera permission was denied. Please enable it in Settings.
          </Text>
        )}
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.centred}>
        <Text style={styles.permTitle}>Front Camera Not Found</Text>
        <Text style={styles.permSubtitle}>
          A front-facing camera is required for identity verification.
        </Text>
      </SafeAreaView>
    );
  }

  // ── Render: camera UI ──────────────────────────────────────────────────────

  const isProcessing = stage === 'uploading' || stage === 'comparing';

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={!isProcessing}
        photo
      />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        {/* ── Progress bar ────────────────────────────── */}
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>

        {/* ── Header ──────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Take a selfie</Text>
          <Text style={styles.headerSubtitle}>
            Step 2 of 2 — liveness check
            {isMock ? '\n(Mock mode — no real comparison)' : ''}
          </Text>
        </View>

        {/* ── Camera view with oval guide ──────────────── */}
        <View style={styles.cameraContainer}>
          <View style={styles.ovalGuide} />
          <Text style={styles.ovalLabel}>Position your face in the oval</Text>
        </View>

        {/* ── Quick tips ──────────────────────────────── */}
        <View style={styles.tipsBox}>
          <Text style={styles.tipsTitle}>Quick tips</Text>
          <Text style={styles.tipItem}>Look directly at the camera</Text>
          <Text style={styles.tipItem}>Make sure your face is well lit</Text>
          <Text style={styles.tipItem}>Remove sunglasses or hats</Text>
        </View>

        {/* ── Footer / capture button ───────────────────── */}
        <View style={styles.footer}>
          {isProcessing ? (
            <View style={styles.processingRow}>
              <ActivityIndicator color="#fff" size="large" />
              <Text style={styles.processingText}>
                {stage === 'uploading'
                  ? 'Uploading selfie…'
                  : 'Comparing faces…'}
              </Text>
            </View>
          ) : (
            <View style={styles.captureWrapper}>
              <TouchableOpacity
                style={styles.captureButton}
                activeOpacity={0.8}
                onPress={handleTakeSelfie}
              />
              <Text style={styles.captureLabel}>Tap to capture</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.cancelLink}
            onPress={() => navigate('profile')}
            disabled={isProcessing}>
            <Feather
              name="x"
              size={16}
              color={isProcessing ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.65)'}
            />
            <Text
              style={[
                styles.cancelLinkText,
                isProcessing && styles.cancelLinkDisabled,
              ]}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const OVAL_WIDTH = 220;
const OVAL_HEIGHT = 280;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centred: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
  },

  // Progress bar (sits at very top of overlay)
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E8315B',
  },

  // Header
  header: {
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },

  // Camera + oval
  cameraContainer: {
    alignItems: 'center',
    gap: 16,
  },
  ovalGuide: {
    width: OVAL_WIDTH,
    height: OVAL_HEIGHT,
    borderRadius: OVAL_WIDTH / 2,
    borderWidth: 2.5,
    borderColor: '#fff',
    backgroundColor: 'transparent',
  },
  ovalLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },

  // Quick tips
  tipsBox: {
    marginTop: 16,
    marginHorizontal: 24,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: 14,
    gap: 4,
    width: '85%',
  },
  tipsTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  tipItem: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    lineHeight: 20,
  },

  // Footer
  footer: {
    marginTop: 'auto',
    width: '100%',
    paddingBottom: 40,
    alignItems: 'center',
    gap: 12,
  },
  captureWrapper: {
    alignItems: 'center',
    gap: 8,
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E8315B',
  },
  captureLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '500',
  },
  processingRow: {
    alignItems: 'center',
    gap: 12,
  },
  processingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  cancelLinkText: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 15,
    fontWeight: '500',
  },
  cancelLinkDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },

  // Permission screen
  permTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 12,
  },
  permSubtitle: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  permHint: {
    fontSize: 14,
    color: '#E8315B',
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: '#E8315B',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 28,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
