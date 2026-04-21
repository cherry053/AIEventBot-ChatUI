## Face Verification Module — Integration Guide

### Overview

This module adds two-step identity verification to the RealSwipe iOS app. When a user initiates verification:

1. They select a profile photo, which is uploaded to S3 and analysed by AWS Rekognition DetectFaces to confirm a single, well-posed face is present.
2. They take a live selfie via the front camera, which is compared against the approved profile photo using Rekognition CompareFaces.
3. If the similarity score meets the threshold (90%), the user's document in MongoDB is updated with `isVerified: true` and `verificationStatus: 'verified'`.

The module is self-contained. All AWS logic is in `src/services/verificationService.ts`. All Lambda handlers are in `lambda/`. No credentials are hardcoded anywhere.

---

### AWS Services Used

| Service | Role in this feature | IAM permissions required |
|---|---|---|
| S3 | Temporary photo storage during the verification flow. Both photos are deleted after the comparison regardless of result. | `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` on the verification bucket |
| Rekognition DetectFaces | Analyses the profile photo upload to confirm a single, forward-facing, open-eyed face. | `rekognition:DetectFaces` |
| Rekognition CompareFaces | Compares the live selfie against the approved profile photo. Returns a similarity score. | `rekognition:CompareFaces` |
| Lambda | Serverless functions that orchestrate the S3, Rekognition, and MongoDB operations. | Execution role is defined in `serverless.yml` |
| API Gateway | HTTP endpoints that the React Native app calls. Deployed automatically via Serverless Framework. | None — public endpoints, restrict in production if needed |

---

### API Endpoints

All endpoints are deployed under the base URL stored in `API_BASE_URL` in `.env`.

---

**POST /get-upload-url**

Request a short-lived S3 pre-signed PUT URL for uploading a photo.

Body:
```json
{
  "userId": "string",
  "fileType": "string"
}
```

Response:
```json
{
  "uploadUrl": "string",
  "s3Key": "string"
}
```

The `uploadUrl` is valid for 5 minutes. The client PUTs the photo binary directly to that URL — no binary data passes through API Gateway.

---

**POST /verify-face**

Run Rekognition DetectFaces on an already-uploaded S3 object.

Body:
```json
{
  "s3Key": "string",
  "userId": "string"
}
```

Response:
```json
{
  "status": "string",
  "faceCount": "number",
  "confidence": "number",
  "bestPhotoS3Key": "string"
}
```

`status` values: `success` | `no_face` | `multi_face` | `low_quality`

The S3 image is deleted if status is not `success`. If status is `success`, it is kept for the subsequent liveness comparison.

---

**POST /liveness-check**

Compare a live selfie against the approved profile photo.

Body:
```json
{
  "livePhotoS3Key": "string",
  "profilePhotoS3Key": "string",
  "userId": "string"
}
```

Response:
```json
{
  "isMatch": "boolean",
  "similarity": "number",
  "userId": "string"
}
```

Both S3 photos are deleted after the comparison regardless of result. On a successful match (`isMatch: true`), MongoDB is updated to mark the user as verified.

---

### MongoDB Schema Changes Required

The following fields must be added to the existing user document in your `users` collection. All fields should be added with the defaults shown — existing documents without these fields will still be valid and will be upserted on first verification attempt.

```js
isVerified: Boolean                // default: false
verificationStatus: String         // enum: 'unverified' | 'pending' | 'verified' | 'failed', default: 'unverified'
verificationAttempts: Number       // default: 0
verificationSimilarityScore: Number
verifiedAt: Date
installedAt: Date
```

The `userId` field used as the lookup key is the Auth0 user ID string. Ensure your existing user documents include a `userId` field matching that format, or update the Lambda handler query accordingly.

---

### Files to Copy Into Main App

Copy these files from `src/` into the equivalent locations in the main RealSwipe app:

| File | Purpose |
|---|---|
| `src/services/verificationService.ts` | All AWS API calls — presigned URL, face verify, liveness check |
| `src/hooks/useFaceDetection.ts` | State machine managing the photo upload and detection flow |
| `src/screens/VerifyNowScreen.tsx` | Step 1 — profile photo selection and Rekognition face check |
| `src/screens/LivenessCheckScreen.tsx` | Step 2 — live selfie capture and CompareFaces comparison |
| `src/screens/VerificationSuccessScreen.tsx` | Confirmation screen shown after successful verification |
| `src/screens/ProfileScreen.tsx` | Reference implementation showing verification status UI |
| `src/types/faceDetection.ts` | TypeScript types for the verification flow |
| `src/utils/faceDetectionUtils.ts` | ML Kit face detection utilities used in the upload flow |

The `src/services/verificationServiceMock.ts` file is a development aid — include it only if you want mock mode when `API_BASE_URL` is not set.

---

### Navigation Integration

The verification flow uses the following screen names. Add them to your existing React Navigation stack:

```ts
// Route names to register
'VerifyNow'             — VerifyNowScreen
'LivenessCheck'         — LivenessCheckScreen
'VerificationSuccess'   — VerificationSuccessScreen
```

Each screen receives a `navigate` prop of type `(screen: Screen) => void`. Replace this with your navigator's `navigation.navigate` call. The `LivenessCheckScreen` additionally requires `userId: string` and `profilePhotoS3Key: string` as route params.

Example navigation flow:
```
ProfileScreen  →(Verify Now)→  VerifyNowScreen  →(Start)→  LivenessCheckScreen  →(success)→  VerificationSuccessScreen  →(Continue)→  ProfileScreen
```

---

### Environment Variables Required

All environment variables are loaded from `.env` at runtime. None are hardcoded.

| Variable | Used by | Purpose |
|---|---|---|
| `API_BASE_URL` | React Native app | Base URL of the deployed API Gateway |
| `AWS_REGION` | Lambda handlers, serverless.yml | AWS region for Rekognition and S3 |
| `S3_BUCKET_NAME` | Lambda handlers, serverless.yml | S3 bucket for temporary photo storage |
| `MONGO_URI` | Lambda handlers | MongoDB connection string |

The React Native app reads variables via `react-native-config` (`import Config from 'react-native-config'`). The Lambda functions read them from `process.env`, populated by `serverless-dotenv-plugin` at deploy time.

---

### Testing the Integration

Follow these steps to confirm the integration is working end to end:

1. Open the app — the profile screen should show the user as unverified (no blue tick, amber status card visible)
2. Navigate to the profile or settings area — a "Verify Now" row should appear
3. Tap Verify Now — `VerifyNowScreen` should load and open the image picker
4. Select a clear photo of a face — the app should call `POST /get-upload-url`, upload the photo to S3, then call `POST /verify-face`. On success the status should change to "ready" and the Continue button should activate
5. Tap Continue — `LivenessCheckScreen` should load with a front camera feed and an oval guide overlay
6. Take the selfie — the app should upload it and call `POST /liveness-check`
7. On a successful match — `VerificationSuccessScreen` should appear, and checking MongoDB should show `isVerified: true` and `verificationStatus: 'verified'` on the user document
8. Tap Continue — the profile screen should now show the blue verification tick
