/**
 * liveness-check-handler.js
 *
 * Compares a live selfie against the verified profile photo using
 * AWS Rekognition CompareFaces. If the match is >= 90% the user is
 * marked as verified in MongoDB.
 *
 * Both S3 photos are deleted after the comparison regardless of result.
 *
 * Expected MongoDB user document shape:
 * {
 *   _id:                        ObjectId,
 *   userId:                     string,           // Auth0 user ID
 *   isVerified:                 boolean,          // default: false
 *   verificationStatus:         'unverified' | 'pending' | 'verified' | 'failed',  // default: 'unverified'
 *   verificationAttempts:       number,           // default: 0, max: 3
 *   verificationSimilarityScore: number,          // stored after successful match
 *   verifiedAt:                 Date | null,      // set when status becomes 'verified'
 *   installedAt:                Date              // set on first app open
 * }
 *
 * DO NOT COMMIT AWS CREDENTIALS — use .env file (read via serverless-dotenv-plugin)
 */

'use strict';

const AWS = require('aws-sdk');
const { MongoClient } = require('mongodb');

const rekognition = new AWS.Rekognition({ region: process.env.AWS_REGION });
const s3 = new AWS.S3({ region: process.env.AWS_REGION });

// ── MongoDB connection pooling ─────────────────────────────────────────────────
// Client is created outside the handler so it is reused across warm Lambda
// invocations (connection pooling).
let mongoClient = null;

async function getDb() {
  if (!mongoClient) {
    mongoClient = new MongoClient(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    await mongoClient.connect();
  }
  return mongoClient.db();
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
};

const SIMILARITY_THRESHOLD = 90;

module.exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: CORS_HEADERS, body: '' };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Invalid JSON body' }),
    };
  }

  const { livePhotoS3Key, profilePhotoS3Key, userId } = body;
  const bucket = process.env.S3_BUCKET_NAME;

  if (!livePhotoS3Key || !profilePhotoS3Key || !userId) {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'livePhotoS3Key, profilePhotoS3Key, and userId are required' }),
    };
  }

  // ── Rekognition CompareFaces ───────────────────────────────────────────────

  let compareResult;
  try {
    compareResult = await rekognition.compareFaces({
      SourceImage: { S3Object: { Bucket: bucket, Name: livePhotoS3Key } },
      TargetImage: { S3Object: { Bucket: bucket, Name: profilePhotoS3Key } },
      SimilarityThreshold: 70, // Rekognition only returns matches above this threshold
    }).promise();
  } catch (err) {
    console.error('Rekognition CompareFaces error:', err);

    // Best-effort cleanup before returning error
    await deletePhotos(bucket, livePhotoS3Key, profilePhotoS3Key);

    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Face comparison failed', message: err.message }),
    };
  }

  // ── Evaluate similarity ────────────────────────────────────────────────────

  const faceMatches = compareResult.FaceMatches || [];

  if (faceMatches.length === 0) {
    await deletePhotos(bucket, livePhotoS3Key, profilePhotoS3Key);
    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        isMatch: false,
        similarity: 0,
        userId,
        message: 'No face detected in selfie — please try again',
      }),
    };
  }

  const similarity = faceMatches[0].Similarity ?? 0;
  const isMatch = similarity >= SIMILARITY_THRESHOLD;

  // ── Update MongoDB ─────────────────────────────────────────────────────────

  try {
    const db = await getDb();
    const users = db.collection('users');

    if (isMatch) {
      await users.updateOne(
        { userId },
        {
          $set: {
            isVerified: true,
            verificationStatus: 'verified',
            verifiedAt: new Date(),
            verificationSimilarityScore: similarity,
          },
        },
        { upsert: true },
      );
    } else {
      await users.updateOne(
        { userId },
        {
          $set: { verificationStatus: 'failed' },
          $inc: { verificationAttempts: 1 },
        },
        { upsert: true },
      );
    }
  } catch (err) {
    // Log but don't fail the request — the comparison result is still valid
    console.error('MongoDB update error:', err);
  }

  // ── Always delete both photos after comparison ─────────────────────────────

  await deletePhotos(bucket, livePhotoS3Key, profilePhotoS3Key);

  return {
    statusCode: 200,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      isMatch,
      similarity,
      userId,
      message: isMatch
        ? 'Face match verified successfully'
        : `Similarity too low (${similarity.toFixed(1)}%) — please try again`,
    }),
  };
};

// ── Helpers ───────────────────────────────────────────────────────────────────

async function deletePhotos(bucket, ...keys) {
  await Promise.allSettled(
    keys.map(key =>
      s3.deleteObject({ Bucket: bucket, Key: key }).promise().catch(err => {
        console.warn(`S3 delete failed for ${key}:`, err.message);
      }),
    ),
  );
}
