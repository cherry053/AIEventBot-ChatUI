/**
 * Face detection & liveness utilities using Google ML Kit.
 *
 * detectFacesInImage  — used on a photo picked from the gallery (slot 0).
 * performLivenessCheck — used on the selfie captured by LivenessCheckScreen.
 */

import FaceDetector from '@react-native-ml-kit/face-detection';
import type {FaceDetectionResult, LivenessResult} from '../types/faceDetection';

/**
 * Minimum probability threshold for both eyes to be considered "open".
 * ML Kit returns values 0.0 – 1.0.
 */
const EYE_OPEN_THRESHOLD = 0.5;

/**
 * Run ML Kit face detection on a photo URI.
 * Returns the number of faces found — no liveness signal is checked here;
 * that happens in the separate liveness step.
 *
 * @param imageUri  file:// URI of the selected image.
 */
export async function detectFacesInImage(
  imageUri: string,
): Promise<FaceDetectionResult> {
  const faces = await FaceDetector.detect(imageUri, {
    performanceMode: 'accurate',
    // We don't need eye-probability for the gallery photo,
    // just face presence.
    classificationMode: 'none',
    landmarkMode: 'none',
    contourMode: 'none',
  });

  return {faceCount: faces.length};
}

/**
 * Run ML Kit face detection + eye-open check on a live selfie URI.
 * Returns whether the user passes the liveness check.
 *
 * @param selfieUri  file:// URI of the photo taken by the front camera.
 */
export async function performLivenessCheck(
  selfieUri: string,
): Promise<LivenessResult> {
  const faces = await FaceDetector.detect(selfieUri, {
    performanceMode: 'accurate',
    // We need eye-open probability for the liveness signal.
    classificationMode: 'all',
    landmarkMode: 'none',
    contourMode: 'none',
  });

  if (faces.length === 0) {
    return {passed: false, reason: 'no_face'};
  }

  if (faces.length > 1) {
    return {passed: false, reason: 'multiple_faces'};
  }

  const face = faces[0];
  const leftOpen = face.leftEyeOpenProbability ?? 0;
  const rightOpen = face.rightEyeOpenProbability ?? 0;

  if (leftOpen < EYE_OPEN_THRESHOLD || rightOpen < EYE_OPEN_THRESHOLD) {
    return {passed: false, reason: 'eyes_closed'};
  }

  return {passed: true};
}
