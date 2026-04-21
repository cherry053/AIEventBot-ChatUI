/**
 * face-verify-handler.js
 *
 * Runs AWS Rekognition DetectFaces on an image already uploaded to S3.
 * Returns a status indicating the quality/validity of the detected face.
 *
 * Possible statuses:
 *   no_face     – Rekognition found 0 faces
 *   multi_face  – Rekognition found 2+ faces
 *   low_quality – Face found but pose/eyes/size failed quality gates
 *   success     – Single, well-posed, open-eyed face detected
 *
 * On success the image is kept in S3 for the subsequent liveness comparison.
 * On any non-success result the image is deleted immediately.
 *
 * DO NOT COMMIT AWS CREDENTIALS — use .env file (read via serverless-dotenv-plugin)
 */

'use strict';

const AWS = require('aws-sdk');

const rekognition = new AWS.Rekognition({ region: process.env.AWS_REGION });
const s3 = new AWS.S3({ region: process.env.AWS_REGION });

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
};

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

  const { s3Key, userId } = body;
  const bucket = process.env.S3_BUCKET_NAME;

  if (!s3Key || !userId) {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 's3Key and userId are required' }),
    };
  }

  let faceDetails;
  try {
    const rekognitionResult = await rekognition.detectFaces({
      Image: { S3Object: { Bucket: bucket, Name: s3Key } },
      Attributes: ['ALL'],
    }).promise();

    faceDetails = rekognitionResult.FaceDetails || [];
  } catch (err) {
    console.error('Rekognition DetectFaces error:', err);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Face detection failed', message: err.message }),
    };
  }

  // ── Evaluate the result ────────────────────────────────────────────────────

  let status;
  let reason;
  const faceCount = faceDetails.length;

  if (faceCount === 0) {
    status = 'no_face';
  } else if (faceCount >= 2) {
    status = 'multi_face';
  } else {
    // Exactly one face — run quality checks
    const face = faceDetails[0];
    const { Pose, EyesOpen, BoundingBox } = face;

    if (Math.abs(Pose.Yaw) > 45 || Math.abs(Pose.Pitch) > 40) {
      status = 'low_quality';
      reason = 'Please face the camera directly';
    } else if (EyesOpen && EyesOpen.Value === false) {
      status = 'low_quality';
      reason = 'Please keep your eyes open';
    } else if (BoundingBox.Width < 0.2) {
      status = 'low_quality';
      reason = 'Please move closer to the camera';
    } else {
      status = 'success';
    }
  }

  // ── Cleanup — delete image unless it passed (kept for liveness comparison) ──

  if (status !== 'success') {
    try {
      await s3.deleteObject({ Bucket: bucket, Key: s3Key }).promise();
    } catch (err) {
      // Non-fatal — log and continue
      console.warn('S3 delete failed after non-success result:', err.message);
    }
  }

  const firstFace = faceDetails[0];
  return {
    statusCode: 200,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      status,
      faceCount,
      confidence: firstFace ? firstFace.Confidence : null,
      bestPhotoS3Key: status === 'success' ? s3Key : null,
      reason: reason || null,
    }),
  };
};
