# Testing on Physical Android Phone

## Prerequisites
✅ Android phone with USB debugging enabled
✅ USB cable to connect phone to computer
✅ Both phone and computer on the same WiFi network

## Step-by-Step Setup

### 1. Enable USB Debugging on Your Phone

**For most Android phones:**
1. Go to **Settings** → **About Phone**
2. Tap **Build Number** 7 times (you'll see "You are now a developer!")
3. Go back to **Settings** → **Developer Options**
4. Enable **USB Debugging**
5. Enable **Install via USB** (if available)

### 2. Connect Your Phone

1. Connect your phone to computer via USB cable
2. On your phone, allow USB debugging when prompted
3. Select "File Transfer" or "MTP" mode

### 3. Verify Connection

Open a terminal and run:
```bash
# Check if phone is detected
adb devices
```

You should see your device listed. If `adb` is not found, you need to install Android SDK Platform Tools.

### 4. Ensure Backend is Accessible

**Important:** Your phone needs to access the backend server running on your computer.

**Your computer's IP:** `100.64.5.245`
**Backend URL:** `http://100.64.5.245:8000`

✅ Already configured in `src/api.ts`

**Test from your phone's browser:**
1. Open Chrome/Safari on your phone
2. Navigate to: `http://100.64.5.245:8000`
3. You should see the API health check response

If it doesn't work:
- Ensure both devices are on the same WiFi network
- Check Windows Firewall settings (allow port 8000)
- Try disabling firewall temporarily for testing

### 5. Allow Firewall Access (Windows)

Run this in PowerShell as Administrator:
```powershell
# Allow Python through firewall
New-NetFirewallRule -DisplayName "Python Backend" -Direction Inbound -Program "C:\facereco\backend\venv\Scripts\python.exe" -Action Allow

# Or allow port 8000
New-NetFirewallRule -DisplayName "Backend Port 8000" -Direction Inbound -LocalPort 8000 -Protocol TCP -Action Allow
```

### 6. Run the Mobile App

```bash
cd c:\facereco\mobile

# Start Metro bundler
npm start

# In a NEW terminal, build and install on phone
npm run android
```

**What happens:**
1. Metro bundler starts (JavaScript packager)
2. App builds and installs on your phone
3. App launches automatically
4. You can see logs in the terminal

### 7. Test the App

**Login:**
- Use employee credentials created from web admin
- Example: `test@company.com` / `test123`

**Mark Attendance:**
1. Tap "Take Selfie"
2. Allow camera permissions
3. Take a clear selfie
4. Photo uploads and deletes immediately
5. Attendance marked!

**View History:**
- Tap "History" tab
- See your attendance records

## Troubleshooting

### "Cannot connect to server"
- Verify phone can access `http://100.64.5.245:8000` in browser
- Check firewall settings
- Ensure both on same WiFi network

### "adb: command not found"
**Option 1: Install Android Studio** (Recommended)
- Download from: https://developer.android.com/studio
- Includes Android SDK and adb tools

**Option 2: Install Platform Tools Only**
- Download: https://developer.android.com/studio/releases/platform-tools
- Extract and add to PATH

### "No devices found"
- Check USB cable connection
- Enable USB debugging on phone
- Try different USB port
- Revoke USB debugging authorizations and reconnect

### "Build failed"
- Ensure Java JDK is installed
- Run: `cd android && ./gradlew clean`
- Try again: `npm run android`

### Camera not working
- Allow camera permissions in app settings
- Restart the app

## Alternative: Expo Go (Easier but Limited)

If you want a quicker test without building:

1. Install **Expo Go** app from Play Store
2. Convert project to Expo (requires changes)
3. Scan QR code to run

**Note:** Our current setup uses bare React Native, not Expo.

## Current Configuration

✅ API URL updated to: `http://100.64.5.245:8000`
✅ Backend CORS allows all origins
✅ Dependencies installed
✅ Code ready

## Next Steps

1. **Enable USB debugging** on your phone
2. **Connect phone** via USB
3. **Allow firewall** access (see step 5)
4. **Run** `npm run android` in `c:\facereco\mobile`
5. **Test** the app!

---

**Need Help?**
- Check if backend is running: `http://100.64.5.245:8000`
- Check Metro bundler logs for errors
- Check Android logcat: `adb logcat | grep ReactNative`
