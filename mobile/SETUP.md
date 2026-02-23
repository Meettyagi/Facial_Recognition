# Mobile App Setup Guide

## Prerequisites

### For Android:
1. **Android Studio** installed
2. **Android SDK** and **Android Emulator** configured
3. **Java Development Kit (JDK)** installed

### For iOS (Mac only):
1. **Xcode** installed
2. **CocoaPods** installed (`sudo gem install cocoapods`)

## Quick Start

### 1. Install Dependencies
```bash
cd c:\facereco\mobile
npm install
```

### 2. Install iOS Pods (Mac only)
```bash
cd ios
pod install
cd ..
```

### 3. Run the App

#### Android:
```bash
# Start Metro bundler
npm start

# In a new terminal, run on Android
npm run android
```

#### iOS (Mac only):
```bash
npm run ios
```

## Important Configuration

### Camera Permissions

The app requires camera permissions. These are already configured in:
- **Android**: `android/app/src/main/AndroidManifest.xml`
- **iOS**: `ios/FaceRecoMobile/Info.plist`

### API URL Configuration

The API URL is automatically configured based on platform:
- **Android Emulator**: `http://10.0.2.2:8000` (localhost from emulator)
- **iOS Simulator**: `http://localhost:8000`
- **Physical Device**: Update to your computer's IP address in `src/api.ts`

## Testing the Mobile App

### 1. Login
- Use employee credentials created from web admin panel
- Example: `test@company.com` / `test123`

### 2. Mark Attendance
- Tap "Take Selfie" button
- Allow camera permissions
- Position your face in the frame
- Capture photo
- Photo is automatically deleted after upload
- Attendance is marked!

### 3. View History
- Tap "History" tab
- See all your attendance records
- Pull down to refresh

## Troubleshooting

### "Metro bundler not running"
```bash
npm start
```

### "Android SDK not found"
- Install Android Studio
- Configure Android SDK path
- Set ANDROID_HOME environment variable

### "Camera not working"
- Check permissions in device settings
- Ensure react-native-vision-camera is properly installed
- Rebuild the app: `npm run android` or `npm run ios`

### "Cannot connect to backend"
- Ensure backend is running on `http://localhost:8000`
- For physical device, update API URL to your computer's IP
- Check firewall settings

## Current Status

✅ Dependencies installed
✅ Code ready
⚠️ Need to run on emulator/device

## Next Steps

1. **Start Android Emulator** (or connect physical device)
2. Run `npm run android` to build and launch the app
3. Test login with employee credentials
4. Test attendance marking with camera
