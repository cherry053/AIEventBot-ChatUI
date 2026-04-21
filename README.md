## RealSwipe — Face Verification Module

### What this is

A standalone face verification module built for integration into the RealSwipe iOS app. Built with React Native, AWS Rekognition, AWS Lambda, AWS S3, and MongoDB.

The module handles two-step identity verification: profile photo quality check via Rekognition DetectFaces, followed by a live selfie comparison via Rekognition CompareFaces. Verification results are written to MongoDB.

---

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- For iOS development: macOS with Xcode 15+, CocoaPods installed (`sudo gem install cocoapods`)
- For Android development: Android Studio with SDK 33+
- AWS CLI configured with project credentials
- Serverless Framework for Lambda deployment (`npm install -g serverless`)

---

### Setup for iOS (Mac users)

1. Clone the repo

   ```
   git clone <repo-url>
   cd SDSRealSwipe
   ```

2. Install dependencies

   ```
   npm install
   ```

3. Copy the environment template and fill in values (get from team lead)

   ```
   cp .env.example .env
   ```

4. Install iOS native dependencies

   ```
   cd ios && pod install && cd ..
   ```

5. Run on iOS simulator or device
   ```
   npm run ios
   ```

**Permissions required (iOS):** Camera access and photo library access. Both are declared in `ios/TempRN/Info.plist` under `NSCameraUsageDescription` and `NSPhotoLibraryUsageDescription`. No manual changes needed.

**react-native-config (iOS):** Handled automatically after `pod install`.

---

### Setup for Android (Windows or Mac users)

1. Clone the repo

   ```
   git clone <repo-url>
   cd SDSRealSwipe
   ```

2. Install dependencies

   ```
   npm install
   ```

3. Copy the environment template and fill in values (get from team lead)

   ```
   cp .env.example .env
   ```

4. Open the `android/` folder in Android Studio and let Gradle sync finish

5. Run on Android emulator or device
   ```
   npm run android
   ```

**Windows setup notes:** Install Node.js LTS, Android Studio, Android SDK Platform 35, Android SDK Build-Tools 35, and a JDK supported by Android Studio. After installing Node, verify PowerShell can run:

```powershell
node -v
npm -v
npx -v
```

**Permissions required (Android):** Already declared in `android/app/src/main/AndroidManifest.xml`.

**react-native-config (Android):** Already wired in `android/app/build.gradle` via `node_modules/react-native-config/android/dotenv.gradle`.

---

### Environment variables

All runtime configuration is loaded from `.env` via `react-native-config` (mobile) and Serverless `useDotenv` (Lambda deploy config). The `.env` file is gitignored and must never be committed.

| Variable                        | Description                                                                        | Where to get it                                   |
| ------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------- |
| `API_BASE_URL`                  | Base URL of the deployed API Gateway                                               | From Reuben after running `serverless deploy`     |
| `AWS_REGION`                    | AWS region where services are deployed                                             | From team lead                                    |
| `AWS_PROFILE`                   | Optional local AWS CLI profile name used for Serverless deploys                    | Your local `~/.aws/config` / `~/.aws/credentials` |
| `S3_BUCKET_NAME`                | Name of the S3 bucket for temporary photo storage                                  | Provided by the client                            |
| `MONGO_URI`                     | MongoDB connection string                                                          | Provided by the client                            |
| `DEMO_USER_ID`                  | Demo user ID used by the mobile app during local testing                           | Any stable test ID                                |
| `ENABLE_VERIFICATION_TEST_MODE` | Optional mobile UI for rerunning verification with 4 fresh photos and a new selfie | `true` for QA/testing builds only                 |

The team lead shares the completed `.env` file privately — do not share it over public channels.

---

### Deploying the Lambda functions

1. Install the Serverless Framework globally

   ```
   npm install -g serverless
   ```

2. Install Lambda dependencies

   ```
   cd lambda && npm install && cd ..
   ```

3. Configure AWS credentials

   ```
   aws configure --profile <your-profile-name>
   ```

   Enter the Access Key ID and Secret Access Key provided by the team lead.

4. Set the profile for deploys

   ```
   export AWS_PROFILE=<your-profile-name>
   ```

   Or add it to your local `.env`:

   ```
   AWS_PROFILE=<your-profile-name>
   ```

5. Deploy

   ```
   serverless deploy
   ```

   If you prefer a one-off command:

   ```
   serverless deploy --aws-profile <your-profile-name>
   ```

6. Copy the API Gateway base URL printed in the terminal output

7. Add the base URL to your `.env` as `API_BASE_URL`
   ```
   API_BASE_URL=https://xxxxxxxxxx.execute-api.<your-region>.amazonaws.com/dev
   ```

Your AWS profile is only used locally for AWS CLI and Serverless access. The mobile app does not store AWS keys and does not call Rekognition directly.

---

### Project structure

```
src/screens/          — all app screens (profile, verification flow, photo upload)
src/components/       — reusable UI components
src/services/         — all API and AWS service calls
src/hooks/            — custom React hooks (useOnboardingPhotos, useVerificationStatus, useFaceDetection)
src/types/            — TypeScript type definitions
src/utils/            — utility functions (ML Kit face detection)
lambda/               — AWS Lambda function handlers
.env.example          — environment variable template
serverless.yml        — Lambda deployment configuration
```

---

### Photo & face verification flow (updated)

**Onboarding → Profile → Verification:**

1. User uploads up to 4 photos on `PhotoUploadScreen` during onboarding.
2. Photos are persisted to device storage (`AsyncStorage` key: `@realswipe:onboarding_photos`).
3. `ProfileScreen` reads those photos and displays the first one as the profile picture. The edit pencil (✏️) returns to `PhotoUploadScreen` to update photos at any time.
4. When the user starts face verification (`FaceDetectingScreen`), the app **automatically scans the saved onboarding photos** — no re-upload needed.
5. Each candidate photo is sent to AWS Rekognition (via Lambda) for face detection until one passes.
   - If a face is found → advance to liveness check.
   - If no face is found → the user is prompted to upload a dedicated face photo inline, without leaving the screen.
6. The liveness check (`LivenessCheckScreen`) captures a live selfie and compares it against the verified photo via Rekognition `CompareFaces`. Results are written to MongoDB.

**AWS Rekognition is handled entirely by the Lambda backend — no Rekognition SDK calls exist in the mobile app.**

**Testing reruns:** Set `ENABLE_VERIFICATION_TEST_MODE=true` in `.env` to show a test-only profile action. It opens `PhotoUploadScreen` with blank slots, requires 4 fresh photos, then reruns the normal Rekognition face scan and captures a new selfie. This avoids clearing AsyncStorage or resetting the demo user just to exercise the verification flow again.

---

### `@react-native-async-storage/async-storage` — iOS setup note

This package is listed in `package.json`. After running `npm install` you **must** run pod install for iOS:

```
cd ios && pod install && cd ..
```

If you skip this step the app will crash on launch on iOS with a native module not found error.

---

### Handover notes for integration team

- All AWS API calls live in `src/services/verificationService.ts`
- All Lambda function handlers are in `lambda/`
- The MongoDB document schema is documented at the top of `lambda/liveness-check-handler.js`
- No credentials are hardcoded anywhere in the codebase
- Environment variables must be configured in `.env` before running
- Onboarding photos are stored locally on-device only. The backend team should add an upload endpoint to sync them to S3/MongoDB as part of the full user profile implementation.
- See `HANDOVER.md` for full integration instructions
