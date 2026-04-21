/**
 * verificationServiceMock.ts
 *
 * Mock implementation of the verification service.
 * Used automatically when API_BASE_URL is not set in .env.
 *
 * To force mock mode: set USE_MOCK = true below.
 * To force real mode: make sure API_BASE_URL is set in .env.
 */

import Config from 'react-native-config';

// Falls back to mock automatically if the .env key is missing
export const USE_MOCK = !Config.API_BASE_URL;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function getPresignedUploadUrl(
  userId: string,
): Promise<{uploadUrl: string; s3Key: string}> {
  await delay(800);
  return {
    uploadUrl: 'https://mock-s3-bucket.s3.amazonaws.com/mock-upload-url',
    s3Key: `temp/${userId}/${Date.now()}.jpg`,
  };
}

export async function uploadPhotoToS3(
  uri: string,
  uploadUrl: string,
): Promise<boolean> {
  await delay(1200);
  console.log('[MOCK] Would upload', uri, 'to', uploadUrl);
  return true;
}

export async function verifyFacePhoto(
  s3Key: string,
  _userId: string,
): Promise<{
  status: string;
  confidence: number;
  bestPhotoS3Key: string;
  reason?: string;
}> {
  await delay(1500);
  return {
    status: 'success',
    confidence: 99.5,
    bestPhotoS3Key: s3Key,
  };
}

export async function runLivenessCheck(
  _livePhotoS3Key: string,
  _profilePhotoS3Key: string,
  _userId: string,
): Promise<{isMatch: boolean; similarity: number; message: string}> {
  await delay(2000);
  return {
    isMatch: true,
    similarity: 95.3,
    message: 'Face match verified successfully',
  };
}
