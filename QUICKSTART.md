# Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:

- [ ] Python 3.9 or higher installed
- [ ] Node.js 18 or higher installed
- [ ] MongoDB installed and running
- [ ] Git installed

## 5-Minute Setup

### Step 1: Clone/Navigate to Project

```bash
cd c:\facereco
```

### Step 2: Start MongoDB

```bash
# Windows (if MongoDB installed as service)
net start MongoDB

# Or run manually
mongod --dbpath C:\data\db
```

### Step 3: Setup Backend (Terminal 1)

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
venv\Scripts\activate

# Install dependencies (this may take a few minutes)
pip install -r requirements.txt

# Start backend
python main.py
```

Wait for: `✅ API ready to accept requests`

### Step 4: Setup Web App (Terminal 2)

```bash
cd web

# Install dependencies
npm install

# Start dev server
npm run dev
```

Web app will open at http://localhost:3000

### Step 5: Test the System

1. **Register a face:**
   - Go to http://localhost:3000
   - Click "Register" tab
   - Upload a clear face photo
   - Note the returned ID

2. **Recognize the face:**
   - Click "Recognize" tab
   - Upload the same or similar photo
   - Should show match with high similarity

## Mobile Setup (Optional)

### Android

```bash
cd mobile

# Install dependencies
npm install

# Make sure Android emulator is running or device is connected

# Run app
npm run android
```

### iOS (Mac only)

```bash
cd mobile

# Install dependencies
npm install

# Install pods
cd ios && pod install && cd ..

# Run app
npm run ios
```

## Troubleshooting

### Backend Issues

**"ModuleNotFoundError: No module named 'insightface'"**
```bash
pip install insightface
```

**"Connection refused" to MongoDB**
```bash
# Make sure MongoDB is running
mongod --dbpath C:\data\db
```

**Models downloading slowly**
- First run downloads ArcFace models (~100MB)
- Be patient, this is one-time only

### Web Issues

**"ECONNREFUSED" error**
- Make sure backend is running on port 8000
- Check http://localhost:8000 in browser

**Port 3000 already in use**
```bash
# Vite will automatically use next available port
# Or specify a different port in vite.config.js
```

### Mobile Issues

**Camera permission denied**
- Uninstall and reinstall the app
- Grant camera permission when prompted

**"Unable to connect to backend"**
- Android emulator: Backend should use `http://10.0.2.2:8000`
- iOS simulator: Backend should use `http://localhost:8000`
- Check `src/api.ts` for correct URL

**react-native-vision-camera not working**
- Make sure you've added camera permissions to AndroidManifest.xml and Info.plist
- Rebuild the app after adding permissions

## Verification

### Check Backend Health

```bash
curl http://localhost:8000
```

Should return:
```json
{
  "status": "healthy",
  "message": "Facial Recognition API is running",
  "total_embeddings": 0
}
```

### Check Web App

- Open http://localhost:3000
- Should see "🔐 Facial Recognition System" header
- Should see Register and Recognize tabs

### Check Mobile App

- App should open to Register screen
- Tapping "Open Camera" should request camera permission
- Camera should show front-facing view

## Next Steps

1. Read [README.md](README.md) for full documentation
2. Read [ARCHITECTURE.md](ARCHITECTURE.md) for system design
3. Test registration and recognition flows
4. Experiment with different photos and thresholds

## Common Commands

### Backend
```bash
# Start backend
cd backend
venv\Scripts\activate
python main.py

# Check logs
# Look for "✅" success messages
```

### Web
```bash
# Start web app
cd web
npm run dev

# Build for production
npm run build
```

### Mobile
```bash
# Android
cd mobile
npm run android

# iOS
cd mobile
npm run ios

# View logs
npx react-native log-android
npx react-native log-ios
```

## Support

For issues:
1. Check error messages in terminal
2. Review ARCHITECTURE.md for system design
3. Check browser console for frontend errors
4. Review backend logs for API errors
