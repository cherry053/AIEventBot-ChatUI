# Face Detection & Liveness — Setup Guide

## Overview

This feature implements the photo upload screen with two verification layers:

1. **Face Detection** — When a user uploads their first photo, ML Kit checks it contains exactly one face.
2. **Liveness Check** — After the first photo is accepted, the front camera opens and takes a live selfie to confirm the user is a real person.

---

## New files added

```
src/
├── types/
│   └── faceDetection.ts          ← Shared TypeScript types
├── utils/
│   └── faceDetectionUtils.ts     ← ML Kit face detection + liveness logic
├── hooks/
│   └── useFaceDetection.ts       ← State machine hook (upload → liveness → complete)
└── screens/
    ├── PhotoUploadScreen.tsx     ← 2×2 grid UI (matches the app design)
    └── LivenessCheckScreen.tsx   ← Front-camera liveness capture
```

---

## 1. Install dependencies

```bash
npm install \
  @react-native-ml-kit/face-detection \
  react-native-image-picker \
  react-native-vision-camera
```

---

## 2. iOS — Permissions (Info.plist)

Add these keys to `ios/RN0772/Info.plist`:

```xml
<key>NSCameraUsageDescription</key>
<string>RealSwipe needs camera access to verify your identity.</string>

<key>NSPhotoLibraryUsageDescription</key>
<string>RealSwipe needs access to your photos to let you upload profile pictures.</string>
```

Then install pods:

```bash
cd ios && bundle exec pod install && cd ..
```

---

## 3. Android — Permissions (AndroidManifest.xml)

Add inside `<manifest>` in `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
```

---

## 4. Android — Vision Camera setup

In `android/app/build.gradle`, ensure:

```groovy
android {
    ...
    defaultConfig {
        ...
        minSdkVersion 26   // Vision Camera requires API 26+
    }
}
```

---

## 5. ML Kit — Face Detection (Android)

In `android/app/build.gradle`, add:

```groovy
dependencies {
    implementation 'com.google.mlkit:face-detection:16.1.7'
}
```

---

## User Flow

```
[Add Photo - Slot 0]
        │
        ▼
[Image Picker opens]
        │
        ▼
[ML Kit: detect faces in selected image]
        │
   ┌────┴────────────┐
   │                 │
No face /       Face found
multiple        (1 face)
faces               │
   │                ▼
Show error    [Save slot 0]
(slot NOT           │
 saved)             ▼
             [LivenessCheckScreen opens]
             Shows instructions, then camera
                    │
                    ▼
             [User takes selfie]
                    │
             [ML Kit: check eye open probability]
                    │
            ┌───────┴───────┐
            │               │
          PASS             FAIL
            │               │
   livenessVerified=true  Show retry alert
   Return to upload        Slot 0 cleared
            │
            ▼
   [Slots 1–3 optional, no face requirement]
            │
            ▼
   [NEXT button enabled]
```

---

## Future Enhancement — AWS Rekognition Face Liveness

For production, replace `performLivenessCheck()` in `faceDetectionUtils.ts` with
AWS Amplify's `FaceLivenessDetector`:

```bash
npm install @aws-amplify/ui-react-native aws-amplify
```

```ts
import { FaceLivenessDetector } from '@aws-amplify/ui-react-native';
// See: https://ui.docs.amplify.aws/react-native/connected-components/liveness
```

This provides server-side anti-spoofing (printed photos, screens, masks)
and integrates with your existing AWS serverless stack.
