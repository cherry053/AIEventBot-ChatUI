/**
 * useFaceDetection — state machine hook for the photo-upload + liveness flow.
 *
 * Phase transitions:
 *   idle  →  detecting  (user picks slot-0 photo)
 *   detecting  →  liveness  (ML Kit: exactly 1 face found)
 *   detecting  →  idle      (ML Kit: 0 or >1 faces → error shown, slot cleared)
 *   liveness  →  complete   (selfie passes eye-open check)
 *   liveness  →  idle       (selfie fails → slot 0 cleared, user must retry)
 */

import {useState, useCallback} from 'react';
import {Alert} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {detectFacesInImage} from '../utils/faceDetectionUtils';
import type {PhotoSlot, UploadPhase} from '../types/faceDetection';

const SLOT_COUNT = 4;
const emptySlots = (): PhotoSlot[] =>
  Array.from({length: SLOT_COUNT}, () => ({uri: null}));

export function useFaceDetection() {
  const [phase, setPhase] = useState<UploadPhase>('idle');
  const [photos, setPhotos] = useState<PhotoSlot[]>(emptySlots());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /** Replace one slot's URI, leaving all others intact. */
  const setSlotUri = useCallback((index: number, uri: string | null) => {
    setPhotos(prev => {
      const next = [...prev];
      next[index] = {uri};
      return next;
    });
  }, []);

  /**
   * Called when the user taps a photo slot.
   *
   * - Slot 0: opens image picker → ML Kit face detection → liveness phase
   * - Slots 1-3 (only if liveness complete): opens image picker, saves directly
   */
  const handleSlotPress = useCallback(
    async (index: number) => {
      // Slots 1-3 are locked until liveness passes.
      if (index > 0 && phase !== 'complete') {
        Alert.alert(
          'Verify your identity first',
          'Please upload and verify your profile photo before adding more photos.',
        );
        return;
      }

      setErrorMessage(null);

      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.9,
        selectionLimit: 1,
      });

      if (result.didCancel || !result.assets?.length) {
        return;
      }

      const uri = result.assets[0].uri;
      if (!uri) {
        return;
      }

      // --- Slot 0: run face detection ---
      if (index === 0) {
        setPhase('detecting');

        try {
          const detection = await detectFacesInImage(uri);

          if (detection.faceCount === 0) {
            setPhase('idle');
            setErrorMessage(
              'No face detected. Please upload a clear photo showing your face.',
            );
            return;
          }

          if (detection.faceCount > 1) {
            setPhase('idle');
            setErrorMessage(
              'Multiple faces detected. Please upload a photo with only you in it.',
            );
            return;
          }

          // Exactly 1 face — save slot and move to liveness phase.
          setSlotUri(0, uri);
          setPhase('liveness');
        } catch {
          setPhase('idle');
          setErrorMessage(
            'Face detection failed. Please try a different photo.',
          );
        }

        return;
      }

      // --- Slots 1-3: no face requirement ---
      setSlotUri(index, uri);
    },
    [phase, setSlotUri],
  );

  /**
   * Called by LivenessCheckScreen when the selfie check succeeds.
   */
  const onLivenessPassed = useCallback(() => {
    setPhase('complete');
  }, []);

  /**
   * Called by LivenessCheckScreen when the selfie check fails.
   * Clears slot 0 so the user must start over.
   */
  const onLivenessFailed = useCallback(() => {
    setSlotUri(0, null);
    setPhase('idle');
    setErrorMessage(
      'Liveness check failed. Please re-upload your profile photo and try again.',
    );
  }, [setSlotUri]);

  /** True once slot 0 is verified and liveness is passed. */
  const canProceed = phase === 'complete' && photos[0].uri !== null;

  return {
    phase,
    photos,
    errorMessage,
    canProceed,
    handleSlotPress,
    onLivenessPassed,
    onLivenessFailed,
  };
}
