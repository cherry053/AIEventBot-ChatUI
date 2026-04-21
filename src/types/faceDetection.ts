/**
 * Shared TypeScript types for face detection & liveness verification.
 */

/**
 * The upload flow phases:
 *  idle       — waiting for the user to pick the first photo
 *  detecting  — ML Kit is analysing the first photo for faces
 *  liveness   — LivenessCheckScreen is open; waiting for selfie result
 *  complete   — liveness passed; slots 1-3 are unlocked
 */
export type UploadPhase = 'idle' | 'detecting' | 'liveness' | 'complete';

/** One photo slot in the 2×2 grid. */
export interface PhotoSlot {
  uri: string | null;
}

/** Result returned by the face-detection utility. */
export interface FaceDetectionResult {
  /** How many faces ML Kit found in the image. */
  faceCount: number;
}

/** Result returned by the liveness-check utility. */
export interface LivenessResult {
  passed: boolean;
  /** Reason for failure (for logging / UI). */
  reason?: 'no_face' | 'multiple_faces' | 'eyes_closed';
}
