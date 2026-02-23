# Testing with Expo Go

## 🚀 The Easiest Way to Test!

We have created a separate Expo version of the app in `c:\facereco\mobile-expo`. This allows you to test on your phone WITHOUT building anything or connecting via USB.

### Prerequisites

1. Install **Expo Go** app on your phone (from Play Store / App Store)
2. Ensure phone and computer are on the **same WiFi network**

### Step 1: Start the Expo App

Open a terminal and run:

```bash
cd c:\facereco\mobile-expo
npx expo start
```

### Step 2: Run on Your Phone

**Android:**
- Open Expo Go app
- Scan the QR code displayed in the terminal

**iOS:**
- Open Camera app
- Scan the QR code

### Step 3: Test Functionality

1. **Login:** Use employee credentials (e.g., `test@company.com` / `test123`)
2. **Attendance:** 
   - Tap "Take Selfie"
   - Use the camera to take a photo
   - Attendance will be marked!
3. **History:** Check your records

### Troubleshooting

**"Network request failed"**
- Your phone cannot reach your computer.
- Ensure both are on the same WiFi.
- Check firewall settings (allow port 8000).
- We pre-configured the IP to `100.64.5.245`. If your IP changes, update `mobile-expo/src/api.ts`.

**"Camera permission denied"**
- Allow camera access when prompted.
- If denied previously, go to Phone Settings -> Apps -> Expo Go -> Permissions and allow Camera.

### Configuration

The app is pre-configured to connect to:
`http://100.64.5.245:8000`

If you need to change this, edit:
`c:\facereco\mobile-expo\src\api.ts`
