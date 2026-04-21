/**
 * useVerificationStatus
 *
 * Manages the 48-hour trial window and identity verification state.
 *
 * Usage (drop into any profile/account screen):
 *
 *   const { status, hoursRemaining, isVerified, trialExpired, markVerified } =
 *     useVerificationStatus();
 *
 * Persistence:
 *   Requires @react-native-async-storage/async-storage.
 *   Install: npm install @react-native-async-storage/async-storage
 *   iOS pod: cd ios && bundle exec pod install
 */

import {useState, useEffect, useCallback} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  TRIAL_DURATION_MS,
  type VerificationState,
  type VerificationStatus,
} from '../types/verification';

const STORAGE_KEY = '@realswipe:verification';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function computeStatus(s: VerificationState): VerificationStatus {
  // Once verified, always verified.
  if (s.status === 'verified') {
    return 'verified';
  }

  if (!s.trialStartedAt) {
    return 'trial';
  }

  const elapsed = Date.now() - s.trialStartedAt;
  return elapsed >= TRIAL_DURATION_MS ? 'trial_expired' : 'trial';
}

async function saveState(state: VerificationState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useVerificationStatus() {
  const [state, setState] = useState<VerificationState>({
    status: 'trial',
    trialStartedAt: null,
    verifiedAt: null,
  });
  const [loading, setLoading] = useState(true);

  // Load persisted state on mount.
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);

        if (stored) {
          const parsed: VerificationState = JSON.parse(stored);
          // Re-evaluate status based on current time.
          const liveStatus = computeStatus(parsed);
          const updated = {...parsed, status: liveStatus};

          // Persist updated status if it changed (e.g. trial → trial_expired).
          if (liveStatus !== parsed.status) {
            await saveState(updated);
          }

          setState(updated);
        } else {
          // First launch — start the 48-hour trial clock.
          const initial: VerificationState = {
            status: 'trial',
            trialStartedAt: Date.now(),
            verifiedAt: null,
          };
          await saveState(initial);
          setState(initial);
        }
      } catch {
        // If storage fails, default to trial so the app doesn't block the user.
        setState({
          status: 'trial',
          trialStartedAt: Date.now(),
          verifiedAt: null,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /** Call this after a successful liveness check. */
  const markVerified = useCallback(async () => {
    const updated: VerificationState = {
      ...state,
      status: 'verified',
      verifiedAt: Date.now(),
    };
    setState(updated);
    await saveState(updated);
  }, [state]);

  /** Call this after a failed liveness check (allows retry). */
  const markFailed = useCallback(async () => {
    const updated: VerificationState = {...state, status: 'failed'};
    setState(updated);
    await saveState(updated);
  }, [state]);

  // How many full hours remain in the trial (0 if expired).
  const hoursRemaining = state.trialStartedAt
    ? Math.max(
        0,
        Math.ceil(
          (TRIAL_DURATION_MS - (Date.now() - state.trialStartedAt)) /
            (1000 * 60 * 60),
        ),
      )
    : 48;

  return {
    loading,
    status: state.status,
    hoursRemaining,
    isVerified: state.status === 'verified',
    trialExpired:
      state.status === 'trial_expired' || state.status === 'failed',
    markVerified,
    markFailed,
  };
}
