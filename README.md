# Facial Recognition System

A privacy-first facial recognition proof-of-concept system with React Web, React Native Mobile, and FastAPI backend using ArcFace embeddings.

## 🎯 System Overview

This system demonstrates a complete facial recognition pipeline with strict privacy constraints:

- **Backend**: FastAPI + InsightFace (ArcFace ONNX) + MongoDB
- **Web**: React with Vite
- **Mobile**: React Native with react-native-vision-camera
- **Privacy**: Images processed in-memory only, never stored

## 🔑 Key Features

✅ **Privacy-First Design**
- Images processed in-memory only
- No image storage (disk or database)
- Only 512-D embeddings persisted
- Mobile photos deleted immediately after upload

✅ **Architecture**
- Backend handles all ML processing
- Same API serves web and mobile clients
- Clear separation of concerns
- MongoDB for embedding storage

✅ **Facial Recognition**
- Face detection and alignment
- ArcFace 512-D embeddings
- Cosine similarity matching
- Configurable threshold

## 📁 Project Structure

```
facereco/
├── backend/              # FastAPI backend
│   ├── main.py          # API endpoints
│   ├── face_processor.py # InsightFace + ArcFace
│   ├── database.py      # MongoDB operations
│   ├── models.py        # Pydantic models
│   └── requirements.txt
├── web/                 # React web app
│   ├── src/
│   │   ├── components/  # Register & Recognize
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── mobile/              # React Native app
    ├── src/
    │   ├── components/  # CameraCapture
    │   ├── screens/     # Register & Recognize
    │   └── api.ts
    ├── App.tsx
    └── package.json
```

## 🚀 Setup Instructions

### Prerequisites

- Python 3.9+
- Node.js 18+
- MongoDB (running locally on port 27017)
- For mobile: Android Studio or Xcode

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start MongoDB (if not running)
# mongod --dbpath /path/to/data

# Run backend
python main.py
# or
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at `http://localhost:8000`

### Web App Setup

```bash
cd web

# Install dependencies
npm install

# Start development server
npm run dev
```

Web app will open at `http://localhost:3000`

### Mobile App Setup

```bash
cd mobile

# Install dependencies
npm install

# Install iOS pods (Mac only)
cd ios && pod install && cd ..

# Run on Android
npm run android

# Run on iOS (Mac only)
npm run ios
```

**Important**: Update camera permissions before running:

#### Android Permissions

Add to `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" />
<uses-feature android:name="android.hardware.camera.front" />
```

#### iOS Permissions

Add to `ios/mobile/Info.plist`:

```xml
<key>NSCameraUsageDescription</key>
<string>We need camera access to capture your face for recognition</string>
```

## 📡 API Endpoints

### `POST /api/register`

Register a new face.

**Request:**
- `file`: Image file (multipart/form-data)
- `user_id`: Optional user identifier

**Response:**
```json
{
  "status": "registered",
  "message": "Face registered successfully",
  "id": "507f1f77bcf86cd799439011",
  "embedding_shape": [512]
}
```

### `POST /api/recognize`

Recognize a face.

**Request:**
- `file`: Image file (multipart/form-data)
- `threshold`: Similarity threshold (default: 0.5)

**Response:**
```json
{
  "match": true,
  "user_id": "user123",
  "similarity": 0.87,
  "message": "Match found with 87% confidence"
}
```

### `GET /api/stats`

Get system statistics.

**Response:**
```json
{
  "total_embeddings": 5,
  "embedding_dimension": 512,
  "model": "ArcFace (buffalo_l)"
}
```

### `DELETE /api/embeddings`

Delete all embeddings (testing only).

## 🔒 Privacy Guarantees

1. **No Image Storage**
   - Images never written to disk on backend
   - Images processed in-memory only
   - Mobile photos deleted immediately after upload

2. **Embedding-Only Storage**
   - Only 512-D vectors stored in MongoDB
   - No facial images in database
   - No biometric data in logs

3. **Data Flow**
   ```
   Mobile Camera → Temp File → Upload → Backend Memory → Embedding → MongoDB
                      ↓
                  Deleted immediately
   ```

## 🧪 Testing the System

### 1. Start Backend
```bash
cd backend
python main.py
```

### 2. Test Registration (Web)
- Open http://localhost:3000
- Click "Register" tab
- Upload a clear face photo
- Note the returned ID

### 3. Test Recognition (Web)
- Click "Recognize" tab
- Upload the same or similar photo
- Should show match with high similarity

### 4. Test Mobile
- Run mobile app on device/simulator
- Grant camera permissions
- Use "Register" to capture and register face
- Use "Recognize" to verify

### 5. Cross-Platform Test
- Register face via web
- Recognize same face via mobile (or vice versa)

## 🛠️ Technology Stack

### Backend
- **FastAPI**: Modern Python web framework
- **InsightFace**: Face detection and ArcFace embeddings
- **ONNX Runtime**: Model inference
- **Motor**: Async MongoDB driver
- **OpenCV**: Image processing

### Web
- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **Axios**: HTTP client

### Mobile
- **React Native**: Cross-platform mobile framework
- **react-native-vision-camera**: Camera access
- **Axios**: HTTP client

## 📊 Database Schema

MongoDB collection: `faces`

```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439011"),
  embedding: [0.123, -0.456, ...], // 512 floats
  user_id: "user123",              // optional
  created_at: ISODate("2026-02-03T14:00:00Z")
}
```

## ⚠️ Limitations (Dummy System)

This is a proof-of-concept system with the following limitations:

- ❌ No liveness detection
- ❌ No multi-face support
- ❌ Single face per image only
- ❌ Not production-optimized
- ❌ HTTP (not HTTPS) for local testing
- ❌ No authentication/authorization

## 🔄 Next Steps for Production

1. **Security**
   - Add HTTPS/TLS
   - Implement authentication
   - Add rate limiting
   - Secure MongoDB connection

2. **Performance**
   - GPU acceleration for embeddings
   - Caching layer
   - Load balancing
   - Database indexing

3. **Features**
   - Liveness detection
   - Multi-face support
   - Face quality checks
   - Audit logging

4. **Deployment**
   - Containerization (Docker)
   - Cloud deployment
   - CI/CD pipeline
   - Monitoring and alerts

## 📝 License

This is a proof-of-concept system for educational purposes.

## 🤝 Contributing

This is a dummy system for testing and validation. For production use, significant enhancements are required.
