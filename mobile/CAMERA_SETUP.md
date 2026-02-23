# Mobile Camera Permissions Setup

## Important Note

The mobile app requires camera permissions to be configured in the native platform files. Since we're building a proof-of-concept, you'll need to add these manually when you initialize the React Native project.

## Android Configuration

**File:** `android/app/src/main/AndroidManifest.xml`

Add these permissions inside the `<manifest>` tag:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
<uses-feature android:name="android.hardware.camera.front" android:required="false" />
```

## iOS Configuration

**File:** `ios/FaceRecoMobile/Info.plist`

Add this key-value pair inside the `<dict>` tag:

```xml
<key>NSCameraUsageDescription</key>
<string>We need camera access to capture your face for recognition</string>
```

## React Native Vision Camera Setup

The app uses `react-native-vision-camera` v3.8.2. After installing dependencies, you may need to:

### Android
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### iOS
```bash
cd ios
pod install
cd ..
npm run ios
```

## Troubleshooting

### "Camera permission denied"
1. Uninstall the app
2. Make sure permissions are added to manifest/plist
3. Rebuild the app
4. Grant permission when prompted

### "react-native-vision-camera not found"
```bash
npm install react-native-vision-camera@3.8.2
# Then rebuild
```

### Android Build Issues
```bash
cd android
./gradlew clean
cd ..
npx react-native run-android
```

### iOS Build Issues
```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
npx react-native run-ios
```

## Alternative: Initialize Fresh React Native Project

If you want to start from scratch with proper native setup:

```bash
# Create new React Native project
npx react-native@latest init FaceRecoMobile --version 0.73.2

# Copy our source files
cp -r mobile/src FaceRecoMobile/
cp mobile/App.tsx FaceRecoMobile/
cp mobile/package.json FaceRecoMobile/

# Install dependencies
cd FaceRecoMobile
npm install

# Add camera permissions as described above
# Then run
npm run android  # or npm run ios
```

## RNFS Dependency

The app also uses `react-native-fs` for deleting photos. Install it:

```bash
npm install react-native-fs
```

Then rebuild the app.

## Complete Mobile Dependencies

Make sure your `package.json` includes:

```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-native": "0.73.2",
    "react-native-vision-camera": "^3.8.2",
    "react-native-fs": "^2.20.0",
    "axios": "^1.6.5"
  }
}
```
