# RealSwipe — Face Verification Demo Setup

Everything you need to run the Tuesday demo end-to-end.

---

## 1. Prerequisites

```bash
node -v        # must be >= 18
npm -v
aws configure --profile <your-profile-name>
```

Install the Serverless Framework globally (one-time):

```bash
npm install -g serverless
```

---

## 2. Fill in `.env`

Copy the example and fill in every value:

```bash
cp .env.example .env
```

Open `.env` and set:

| Variable                        | What it is                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| `API_BASE_URL`                  | Leave blank for now — fill in after deploy (step 4)                                |
| `AWS_REGION`                    | e.g. `ap-southeast-2`                                                              |
| `AWS_PROFILE`                   | Optional local AWS CLI profile name, e.g. `realswipe-dev`                          |
| `S3_BUCKET_NAME`                | The bucket Dhanesh provided                                                        |
| `MONGO_URI`                     | MongoDB Atlas connection string                                                    |
| `DEMO_USER_ID`                  | Any string, e.g. `demo-user-001`                                                   |
| `ENABLE_VERIFICATION_TEST_MODE` | Optional; set to `true` to rerun verification with 4 fresh photos and a new selfie |

> **Never commit `.env`** — it is already in `.gitignore`.

---

## 3. Install Lambda dependencies

```bash
cd lambda
npm init -y
npm install aws-sdk mongodb
cd ..
```

No additional dotenv plugin is required. This repo uses Serverless `useDotenv: true`.

---

## 4. Deploy the Lambdas

```bash
export AWS_PROFILE=<your-profile-name>
serverless deploy
```

Or run a one-off deploy without exporting:

```bash
serverless deploy --aws-profile <your-profile-name>
```

The output will look like:

```
endpoints:
  POST - https://abc123.execute-api.ap-southeast-2.amazonaws.com/dev/get-upload-url
  POST - https://abc123.execute-api.ap-southeast-2.amazonaws.com/dev/verify-face
  POST - https://abc123.execute-api.ap-southeast-2.amazonaws.com/dev/liveness-check
```

Copy the **base URL** (everything before `/get-upload-url`) and paste it into `.env`:

```
API_BASE_URL=https://abc123.execute-api.ap-southeast-2.amazonaws.com/dev
```

---

## 5. Verify the deploy with curl

Replace `$BASE_URL` with your actual API Gateway base URL.

**Get presigned URL:**

```bash
curl -s -X POST "$BASE_URL/get-upload-url" \
  -H "Content-Type: application/json" \
  -d '{"userId":"demo-user-001","fileType":"image/jpeg"}' | jq .
# Expected: { "uploadUrl": "https://...", "s3Key": "temp/demo-user-001/..." }
```

**Verify a face (use an s3Key from the previous upload):**

```bash
curl -s -X POST "$BASE_URL/verify-face" \
  -H "Content-Type: application/json" \
  -d '{"s3Key":"temp/demo-user-001/1234567890.jpg","userId":"demo-user-001"}' | jq .
# Expected: { "status": "success", "faceCount": 1, "confidence": 99.x, ... }
```

**Run liveness check:**

```bash
curl -s -X POST "$BASE_URL/liveness-check" \
  -H "Content-Type: application/json" \
  -d '{"livePhotoS3Key":"temp/...","profilePhotoS3Key":"temp/...","userId":"demo-user-001"}' | jq .
# Expected: { "isMatch": true, "similarity": 9x.x, ... }
```

---

## 6. iOS setup

Install `react-native-config` pods:

```bash
cd ios
pod install
cd ..
```

`react-native-config` reads `.env` on iOS automatically after `pod install` — no `Info.plist` changes needed for env vars.

Add camera permission to `ios/RN0772/Info.plist` (inside the root `<dict>`):

```xml
<key>NSCameraUsageDescription</key>
<string>RealSwipe needs your camera to verify your identity.</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>RealSwipe needs access to your photos to set your profile picture.</string>
```

---

## 7. Android setup

The generated Android project is included in `android/`. Camera/photo permissions are already declared in `android/app/src/main/AndroidManifest.xml`, and `react-native-config` is already wired in `android/app/build.gradle`.

On Windows, install Node.js LTS and Android Studio, then verify PowerShell can run:

```powershell
node -v
npm -v
npx -v
```

Open the `android/` folder in Android Studio, let Gradle sync, then run an emulator or plugged-in Android device.

If Gradle reports `SDK location not found`, install the Android SDK in Android Studio or create `android/local.properties` pointing to the local SDK path. Do not commit `local.properties`.

---

## 8. Install React Native dependencies

```bash
npm install react-native-config
```

If not already installed:

```bash
npm install react-native-vision-camera react-native-image-picker
```

---

## 9. Run the app

```bash
# Start Metro bundler
npm start

# iOS (new terminal)
npm run ios

# Android (new terminal)
npm run android
```

---

## 10. Demo script (what to show)

Walk through this flow on the device:

1. **Open the app** — Profile screen shows "Identity Not Verified" amber badge, no blue tick.

2. **Tap "Verify Now"** — VerifyNow screen opens.

3. **Tap the photo slot** — Image picker opens. Choose a clear selfie from the gallery.

   - The app uploads it to S3 via pre-signed URL.
   - Rekognition `DetectFaces` runs — checks pose, eye-open, bounding box size.
   - Status banner turns green: _"Face detected and verified — ready for liveness check"_.

4. **Tap "Start Verification"** — Liveness check screen opens (front camera).

5. **Look at the camera and tap the capture button** — Live selfie is taken.

   - Uploaded to S3 via a fresh pre-signed URL.
   - Rekognition `CompareFaces` runs against the profile photo.
   - If similarity ≥ 90%: MongoDB is updated (`isVerified: true`).

6. **Success screen appears** — Blue tick animation, similarity score shown.

7. **Tap "Continue to Profile"** — Profile screen now shows:

   - Blue tick badge on the avatar
   - "Identity Verified" card in blue

8. **Close and reopen the app** — _(For a full persistence demo, fetch the user doc from MongoDB and pass `isVerified` into initial state.)_

---

## 11. Switching between real and mock mode

| Condition                       | Mode                                         |
| ------------------------------- | -------------------------------------------- |
| `API_BASE_URL` set in `.env`    | **Real AWS** — hits Lambda endpoints         |
| `API_BASE_URL` empty or missing | **Mock** — simulated delays, always succeeds |

`AWS_PROFILE` only affects local deploys and AWS CLI commands. The mobile app itself never reads AWS credentials.

Mock mode is useful when demoing without internet or before deploying.

## 12. Rerunning verification in test mode

Set `ENABLE_VERIFICATION_TEST_MODE=true` in `.env`, rebuild/restart the app, then use the test action on the profile screen. It starts from blank photo slots, requires 4 new photos, and then runs the same Rekognition face detection plus selfie comparison flow. You do not need to clear AsyncStorage, reinstall the app, or reset the demo user before each run.

---

## 13. Tear down (after demo)

```bash
serverless remove
```

This deletes the API Gateway and Lambda functions. The S3 bucket and MongoDB data are unaffected.
