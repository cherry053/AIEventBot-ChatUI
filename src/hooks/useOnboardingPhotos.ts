/**
 * useOnboardingPhotos
 *
 * Persists and retrieves the user's onboarding profile photos from AsyncStorage.
 * Used by PhotoUploadScreen (to save), ProfileScreen (to display), and
 * VerifyNowScreen (to check for a face without asking the user to re-upload).
 *
 * Storage key: @realswipe:onboarding_photos
 * Shape: string[]  — file:// URIs, nulls filtered out before saving.
 */

import {useState, useEffect, useCallback} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@realswipe:onboarding_photos';

export function useOnboardingPhotos() {
  const [photos, setPhotosState] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Load persisted photos on mount.
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed: string[] = JSON.parse(stored);
          setPhotosState(parsed);
        }
      } catch {
        // Storage read failed — start with empty array; non-blocking.
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /** Save a new array of photos (nulls filtered out) to state and AsyncStorage. */
  const setPhotos = useCallback(async (uris: (string | null)[]) => {
    const filtered = uris.filter((u): u is string => u !== null);
    setPhotosState(filtered);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // Storage write failed — in-memory state is still updated so the session works.
    }
  }, []);

  return {photos, setPhotos, loading};
}
