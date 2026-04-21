/**
 * FaceDetectingScreen
 *
 * Replaces VerifyNowScreen. Automatically scans the user's existing onboarding
 * photos for a clear face via AWS Rekognition — no manual photo selection needed.
 *
 * Flow:
 *   1. Loads onboarding photos from AsyncStorage.
 *   2. Tries each photo through the Rekognition pipeline until one passes.
 *   3. Success  → onPhotoVerified(s3Key) + navigate('livenessCheck')
 *   4. No face  → onNeedsFacePhoto()     + navigate('photoUpload')
 *   5. No photos → onNeedsFacePhoto()   + navigate('photoUpload')
 */

import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {
  getPresignedUploadUrl,
  uploadPhotoToS3,
  verifyFacePhoto,
} from '../services/verificationService';
import {useOnboardingPhotos} from '../hooks/useOnboardingPhotos';
import {Screen} from '../../App';

interface Props {
  navigate: (screen: Screen) => void;
  userId: string;
  onPhotoVerified: (bestPhotoS3Key: string) => void;
  onNeedsFacePhoto: (reason?: string) => void;
}

type Stage = 'loading' | 'scanning' | 'error';

export default function FaceDetectingScreen({
  navigate,
  userId,
  onPhotoVerified,
  onNeedsFacePhoto,
}: Props) {
  const {photos: onboardingPhotos, loading: photosLoading} =
    useOnboardingPhotos();
  const [stage, setStage] = useState<Stage>('loading');
  const [scanProgress, setScanProgress] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastCheckSummary, setLastCheckSummary] = useState<string | null>(null);

  useEffect(() => {
    if (photosLoading) {
      return;
    }
    autoScanPhotos(onboardingPhotos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photosLoading]);

  async function autoScanPhotos(photos: string[]) {
    if (photos.length === 0) {
      onNeedsFacePhoto(
        'No saved photos were found. Upload a clear front-facing photo to continue.',
      );
      navigate('photoUpload');
      return;
    }

    setStage('scanning');
    setErrorMsg(null);
    setLastCheckSummary(null);
    let lastFailureReason =
      'None of the current photos passed face verification. Upload a clear, front-facing photo and try again.';
    let sawVerificationResponse = false;

    for (let i = 0; i < photos.length; i++) {
      const uri = photos[i];
      setScanProgress(`Scanning photo ${i + 1} of ${photos.length}…`);

      try {
        const {uploadUrl, s3Key} = await getPresignedUploadUrl(userId);
        await uploadPhotoToS3(uri, uploadUrl);
        const result = await verifyFacePhoto(s3Key, userId);
        sawVerificationResponse = true;
        const summary = formatVerificationSummary(
          i,
          result.status,
          result.reason,
        );
        lastFailureReason = summary;
        setLastCheckSummary(summary);
        console.log('[verification] face check result', {
          photoIndex: i,
          s3Key,
          status: result.status,
          confidence: result.confidence,
          reason: result.reason ?? null,
        });

        if (result.status === 'success' && result.bestPhotoS3Key) {
          onPhotoVerified(result.bestPhotoS3Key);
          navigate('livenessCheck');
          return;
        }
      } catch (err: any) {
        lastFailureReason = `Photo ${i + 1}: ${
          err?.message ||
          'Photo processing failed before Rekognition returned a result.'
        }`;
        setLastCheckSummary(lastFailureReason);
        console.log('[verification] face check error', {
          photoIndex: i,
          message: err?.message || 'Unknown error',
        });
      }
    }

    if (!sawVerificationResponse) {
      setStage('error');
      setErrorMsg(lastFailureReason);
      return;
    }

    // No photo with a detectable face was found
    onNeedsFacePhoto(lastFailureReason);
    navigate('photoUpload');
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Step header ─────────────────────────────── */}
      <View style={styles.stepHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate('verifyIntro')}
          activeOpacity={0.7}>
          <Feather name="chevron-left" size={24} color="#1a1a1a" />
        </TouchableOpacity>
        <View style={styles.stepInfo}>
          <Text style={styles.stepTitle}>Photo check</Text>
          <Text style={styles.stepSubtitle}>Step 1 of 2 — face detection</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      {/* ── Progress bar ────────────────────────────── */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, {width: '50%'}]} />
      </View>

      {/* ── Body ────────────────────────────────────── */}
      <View style={styles.body}>
        {stage === 'loading' || stage === 'scanning' ? (
          <>
            <View style={styles.iconBox}>
              <ActivityIndicator color="#E8315B" size="large" />
            </View>
            <Text style={styles.scanTitle}>
              {stage === 'loading'
                ? 'Loading your photos…'
                : 'Checking your photos'}
            </Text>
            {stage === 'scanning' && (
              <Text style={styles.scanSubtitle}>{scanProgress}</Text>
            )}
            {lastCheckSummary ? (
              <View style={styles.resultBox}>
                <Text style={styles.resultTitle}>Latest check result</Text>
                <Text style={styles.resultText}>{lastCheckSummary}</Text>
              </View>
            ) : null}
            <Text style={styles.privacyNote}>
              Photos are analysed securely via AWS Rekognition and deleted
              immediately after the check.
            </Text>
          </>
        ) : (
          <>
            <Feather name="alert-circle" size={48} color="#E8315B" />
            <Text style={styles.scanTitle}>Something went wrong</Text>
            <Text style={styles.scanSubtitle}>{errorMsg}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => autoScanPhotos(onboardingPhotos)}
              activeOpacity={0.85}>
              <Text style={styles.retryButtonText}>Try again</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* ── Cancel ──────────────────────────────────── */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigate('verifyIntro')}
          activeOpacity={0.7}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },

  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 8,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepInfo: {alignItems: 'center'},
  stepTitle: {fontSize: 17, fontWeight: '700', color: '#1a1a1a'},
  stepSubtitle: {fontSize: 12, color: '#999', marginTop: 2},

  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 2,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#E8315B',
    borderRadius: 2,
  },

  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 16,
  },
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#FFF0F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  scanTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  scanSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  privacyNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    paddingHorizontal: 16,
  },
  resultBox: {
    marginTop: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#F7F7F7',
    width: '100%',
  },
  resultTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#444',
    marginBottom: 4,
    textAlign: 'center',
  },
  resultText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#666',
    textAlign: 'center',
  },

  retryButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 30,
    backgroundColor: '#E8315B',
    alignItems: 'center',
    marginTop: 8,
  },
  retryButtonText: {color: '#fff', fontSize: 16, fontWeight: '700'},

  actions: {paddingBottom: 16},
  cancelButton: {
    paddingVertical: 14,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {color: '#666', fontSize: 16, fontWeight: '600'},
});

function formatVerificationSummary(
  index: number,
  status: string,
  reason?: string | null,
): string {
  switch (status) {
    case 'no_face':
      return `Photo ${index + 1}: Rekognition did not detect a face.`;
    case 'multi_face':
      return `Photo ${index + 1}: Multiple faces were detected. Use a photo with only one person.`;
    case 'low_quality':
      return `Photo ${index + 1}: ${
        reason || 'The face was detected, but the photo quality was too low.'
      }`;
    case 'success':
      return `Photo ${index + 1}: Face detected successfully.`;
    default:
      return `Photo ${index + 1}: ${
        reason || `Unexpected verification status: ${status}`
      }`;
  }
}
