/**
 * VerificationScreen
 *
 * Triggered from the Profile section AFTER the 48-hour trial ends.
 *
 * Flow:
 *  1. Display the user's existing profile photos.
 *  2. On "Start Verification", scan each photo with ML Kit.
 *  3. If a photo with exactly 1 face is found → open LivenessCheckScreen.
 *  4. If no photo contains a face → prompt the user to upload one.
 *  5. Liveness passes → call onVerified() (hook marks user as verified).
 *
 * Drop-in usage (from Profile screen):
 *
 *   <Modal visible={showVerification} animationType="slide" presentationStyle="fullScreen">
 *     <VerificationScreen
 *       photoUris={user.photoUris}
 *       onVerified={markVerified}
 *       onClose={() => setShowVerification(false)}
 *     />
 *   </Modal>
 */

import React, {useState, useCallback} from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {detectFacesInImage} from '../utils/faceDetectionUtils';
import LivenessCheckScreen from './LivenessCheckScreen';

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  /** URIs of photos already on the user's profile. */
  photoUris: string[];
  /** Called after liveness check passes — update verification state here. */
  onVerified: () => void;
  /** Called when the user closes without completing verification. */
  onClose: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

type Phase = 'idle' | 'scanning' | 'liveness';

export default function VerificationScreen({
  photoUris,
  onVerified,
  onClose,
}: Props) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [photos, setPhotos] = useState<string[]>(photoUris);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // ─── Scan photos for a face, then open liveness ──────────────────────────

  const handleStartVerification = useCallback(async () => {
    if (photos.length === 0) {
      setErrorMessage(
        'You have no photos on your profile. Please add a photo showing your face.',
      );
      return;
    }

    setErrorMessage(null);
    setPhase('scanning');

    try {
      let faceFound = false;

      for (const uri of photos) {
        const result = await detectFacesInImage(uri);
        if (result.faceCount === 1) {
          faceFound = true;
          break;
        }
      }

      if (!faceFound) {
        setPhase('idle');
        setErrorMessage(
          'None of your profile photos clearly show your face alone. ' +
            'Please add a photo where only your face is visible.',
        );
        return;
      }

      // At least one photo has exactly one face — proceed to liveness.
      setPhase('liveness');
    } catch {
      setPhase('idle');
      setErrorMessage('Something went wrong. Please try again.');
    }
  }, [photos]);

  // ─── Let user add a face photo if none found ─────────────────────────────

  const handleAddFacePhoto = useCallback(async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.9,
      selectionLimit: 1,
    });

    if (result.assets?.length && result.assets[0].uri) {
      setPhotos(prev => [...prev, result.assets![0].uri!]);
      setErrorMessage(null);
    }
  }, []);

  // ─── Liveness callbacks ───────────────────────────────────────────────────

  const handleLivenessPassed = useCallback(() => {
    setPhase('idle');
    onVerified();
  }, [onVerified]);

  const handleLivenessFailed = useCallback(() => {
    setPhase('idle');
    setErrorMessage(
      'Liveness check failed. Please try again — make sure you are in a well-lit area with your eyes open.',
    );
  }, []);

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verify Identity</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Shield icon */}
        <View style={styles.iconWrap}>
          <Text style={styles.shieldIcon}>🛡️</Text>
        </View>

        <Text style={styles.heading}>Identity Verification</Text>
        <Text style={styles.body}>
          To keep RealSwipe safe for everyone, we verify that you are a real
          person. We will scan your profile photos for a clear face, then ask
          you to take a quick selfie.
        </Text>

        {/* User's current photos */}
        {photos.length > 0 && (
          <View style={styles.photosSection}>
            <Text style={styles.sectionLabel}>Your Profile Photos</Text>
            <View style={styles.photoGrid}>
              {photos.map((uri, i) => (
                <Image key={i} source={{uri}} style={styles.photo} />
              ))}
            </View>
          </View>
        )}

        {/* Error / prompt */}
        {errorMessage && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{errorMessage}</Text>
            {errorMessage.includes('face') && (
              <TouchableOpacity
                style={styles.addPhotoBtn}
                onPress={handleAddFacePhoto}>
                <Text style={styles.addPhotoBtnText}>
                  + Add a Photo of Your Face
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Steps */}
        <View style={styles.stepsCard}>
          {[
            'We scan your photos for a clear solo face',
            'You take a quick selfie with eyes open',
            'Verified badge added to your profile',
          ].map((text, i) => (
            <View key={i} style={styles.step}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Footer CTA */}
      <View style={styles.footer}>
        {phase === 'scanning' ? (
          <View style={styles.scanningRow}>
            <ActivityIndicator color="#E8315B" />
            <Text style={styles.scanningText}>Scanning your photos…</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.startBtn}
            activeOpacity={0.85}
            onPress={handleStartVerification}>
            <Text style={styles.startBtnText}>Start Verification</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Liveness modal */}
      <Modal
        visible={phase === 'liveness'}
        animationType="slide"
        presentationStyle="fullScreen">
        <LivenessCheckScreen
          onSuccess={handleLivenessPassed}
          onFail={handleLivenessFailed}
        />
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  closeBtn: {padding: 4},
  closeBtnText: {fontSize: 18, color: '#555'},
  headerTitle: {fontSize: 17, fontWeight: '700', color: '#1a1a1a'},
  headerSpacer: {width: 26},

  // Scroll content
  scroll: {paddingHorizontal: 24, paddingTop: 32, paddingBottom: 32},

  // Icon
  iconWrap: {alignItems: 'center', marginBottom: 16},
  shieldIcon: {fontSize: 52},

  // Text
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 12,
  },
  body: {
    fontSize: 14,
    color: '#666',
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 28,
  },

  // Photos
  photosSection: {marginBottom: 24},
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  photoGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  photo: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: '#f2f2f2',
  },

  // Error banner
  errorBanner: {
    backgroundColor: '#FFF5F7',
    borderWidth: 1,
    borderColor: '#FFD0DA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  errorText: {color: '#C0002A', fontSize: 13, lineHeight: 19},
  addPhotoBtn: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#E8315B',
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  addPhotoBtnText: {color: '#fff', fontSize: 13, fontWeight: '700'},

  // Steps card
  stepsCard: {
    backgroundColor: '#fafafa',
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  step: {flexDirection: 'row', alignItems: 'center', gap: 14},
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E8315B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {color: '#fff', fontSize: 13, fontWeight: '800'},
  stepText: {flex: 1, fontSize: 14, color: '#444', lineHeight: 20},

  // Footer
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  startBtn: {
    backgroundColor: '#E8315B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  startBtnText: {color: '#fff', fontSize: 17, fontWeight: '700'},
  scanningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  scanningText: {color: '#E8315B', fontSize: 15, fontWeight: '600'},
});
