/**
 * get-presigned-url-handler.js
 *
 * Returns a short-lived S3 pre-signed PUT URL so the React Native app can
 * upload photos directly to S3 without routing binary data through API Gateway.
 *
 * DO NOT COMMIT AWS CREDENTIALS — use .env file (read via serverless-dotenv-plugin)
 */

'use strict';

const AWS = require('aws-sdk');

const s3 = new AWS.S3({ region: process.env.AWS_REGION });

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
};

module.exports.handler = async (event) => {
  // Handle pre-flight CORS request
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

  const { userId, fileType = 'image/jpeg' } = body;

  if (!userId) {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'userId is required' }),
    };
  }

  const bucket = process.env.S3_BUCKET_NAME;
  const s3Key = `temp/${userId}/${Date.now()}.jpg`;

  const params = {
    Bucket: bucket,
    Key: s3Key,
    Expires: 300,           // URL valid for 5 minutes
    ContentType: fileType,
  };

  try {
    const uploadUrl = await s3.getSignedUrlPromise('putObject', params);
    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({ uploadUrl, s3Key }),
    };
  } catch (err) {
    console.error('S3 getSignedUrl error:', err);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Failed to generate upload URL', message: err.message }),
    };
  }
};
