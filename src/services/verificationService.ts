/**
 * verificationService.ts
 *
 * Real AWS implementation — calls API Gateway → Lambda → Rekognition / S3 / MongoDB.
 *
 * DO NOT COMMIT AWS CREDENTIALS — credentials come from .env via react-native-config.
 *
 * Falls back to the mock service if API_BASE_URL is not configured in .env
 * so the app still runs during local development without a deployed backend.
 */

import Config from 'react-native-config';
import * as Mock from './verificationServiceMock';

const BASE_URL = Config.API_BASE_URL;
const TIMEOUT_MS = 15_000;

// ── Internal helpers ──────────────────────────────────────────────────────────

function readLocalUriAsBlob(uri: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onerror = () => {
      reject(
        new Error(
          'Failed to read the selected photo from device storage. Please choose the photo again.',
        ),
      );
    };
    xhr.onload = () => resolve(xhr.response as Blob);
    xhr.responseType = 'blob';
    xhr.open('GET', uri, true);
    xhr.send();
  });
}

function fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), TIMEOUT_MS);
  return fetch(url, {...options, signal: controller.signal}).finally(() =>
    clearTimeout(id),
  );
}

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const json = await res.json();
    return json.error || json.message || `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Request a short-lived S3 pre-signed PUT URL for uploading a photo.
 * Returns { uploadUrl, s3Key }.
 */
export async function getPresignedUploadUrl(
  userId: string,
): Promise<{uploadUrl: string; s3Key: string}> {
  if (!BASE_URL) {
    return Mock.getPresignedUploadUrl(userId);
  }

  try {
    const res = await fetchWithTimeout(`${BASE_URL}/get-upload-url`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({userId, fileType: 'image/jpeg'}),
    });

    if (!res.ok) {
      throw new Error(await parseErrorMessage(res));
    }

    return res.json();
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out — check your connection and try again');
    }
    throw new Error(err.message || 'Failed to get upload URL');
  }
}

/**
 * Upload a photo binary directly to S3 using a pre-signed PUT URL.
 * The uri is a local file:// path returned by the image picker / camera.
 * Returns true on success, throws on failure.
 */
export async function uploadPhotoToS3(
  uri: string,
  uploadUrl: string,
): Promise<boolean> {
  if (!BASE_URL) {
    return Mock.uploadPhotoToS3(uri, uploadUrl);
  }

  try {
    // Read the selected photo from device storage as a Blob before uploading.
    const blob = await readLocalUriAsBlob(uri);

    const res = await fetchWithTimeout(uploadUrl, {
      method: 'PUT',
      headers: {'Content-Type': 'image/jpeg'},
      body: blob,
    });

    if (!res.ok) {
      const bucketRegion = res.headers.get('x-amz-bucket-region');
      const redirectLocation = res.headers.get('location');

      if (res.status === 301 && bucketRegion) {
        throw new Error(
          `S3 upload failed with status 301. Bucket is in region ${bucketRegion}, but the presigned URL was generated for a different region.`,
        );
      }

      if (res.status === 301 && redirectLocation) {
        throw new Error(
          `S3 upload failed with status 301. S3 redirected the upload to ${redirectLocation}. This usually means the bucket region does not match AWS_REGION.`,
        );
      }

      throw new Error(`S3 upload failed with status ${res.status}`);
    }

    return true;
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new Error('Upload timed out — check your connection and try again');
    }
    throw new Error(err.message || 'Failed to upload photo');
  }
}

/**
 * Run Rekognition DetectFaces on the already-uploaded S3 object.
 * Returns { status, confidence, bestPhotoS3Key, reason }.
 *
 * status values: 'success' | 'no_face' | 'multi_face' | 'low_quality'
 */
export async function verifyFacePhoto(
  s3Key: string,
  userId: string,
): Promise<{
  status: string;
  confidence: number | null;
  bestPhotoS3Key: string | null;
  reason?: string;
}> {
  if (!BASE_URL) {
    return Mock.verifyFacePhoto(s3Key, userId);
  }

  try {
    const res = await fetchWithTimeout(`${BASE_URL}/verify-face`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({s3Key, userId}),
    });

    if (!res.ok) {
      throw new Error(await parseErrorMessage(res));
    }

    return res.json();
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new Error('Face verification timed out — please try again');
    }
    throw new Error(err.message || 'Face verification failed');
  }
}

/**
 * Compare the live selfie against the verified profile photo using
 * Rekognition CompareFaces. Updates MongoDB on success.
 * Returns { isMatch, similarity, message }.
 */
export async function runLivenessCheck(
  livePhotoS3Key: string,
  profilePhotoS3Key: string,
  userId: string,
): Promise<{isMatch: boolean; similarity: number; message: string}> {
  if (!BASE_URL) {
    return Mock.runLivenessCheck(livePhotoS3Key, profilePhotoS3Key, userId);
  }

  try {
    const res = await fetchWithTimeout(`${BASE_URL}/liveness-check`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({livePhotoS3Key, profilePhotoS3Key, userId}),
    });

    if (!res.ok) {
      throw new Error(await parseErrorMessage(res));
    }

    return res.json();
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new Error('Liveness check timed out — please try again');
    }
    throw new Error(err.message || 'Liveness check failed');
  }
}
