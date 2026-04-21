/**
 * Types for the identity verification feature.
 *
 * Verification is NOT part of onboarding. It sits inside the user's
 * Profile / Account section and is triggered after the 48-hour trial.
 */

/**
 * trial         — user is within their 48-hour free trial
 * trial_expired — 48 hours have passed; verification is required
 * verified      — liveness check passed; user is confirmed real
 * failed        — liveness check failed; user can retry
 */
export type VerificationStatus =
  | 'trial'
  | 'trial_expired'
  | 'verified'
  | 'failed';

/** 48 hours in milliseconds */
export const TRIAL_DURATION_MS = 48 * 60 * 60 * 1000;

/** Persisted verification state (stored in AsyncStorage). */
export interface VerificationState {
  status: VerificationStatus;
  /** Unix timestamp (ms) when the trial started (i.e. account created). */
  trialStartedAt: number | null;
  /** Unix timestamp (ms) when liveness was successfully verified. */
  verifiedAt: number | null;
}
