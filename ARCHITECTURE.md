# System Architecture

## High-Level Overview

```
┌─────────────────┐         ┌──────────────────┐
│   React Web     │         │ React Native     │
│   (Upload)      │         │   (Camera)       │
└────────┬────────┘         └────────┬─────────┘
         │                           │
         │      HTTP/REST API        │
         │                           │
         └───────────┬───────────────┘
                     │
         ┌───────────▼────────────┐
         │   FastAPI Backend      │
         │  ┌──────────────────┐  │
         │  │ Face Detection   │  │
         │  │ Face Alignment   │  │
         │  │ ArcFace ONNX     │  │
         │  └──────────────────┘  │
         └───────────┬────────────┘
                     │
              Embeddings Only
                     │
         ┌───────────▼────────────┐
         │      MongoDB           │
         │  ┌──────────────────┐  │
         │  │ faces collection │  │
         │  │ - embedding[]    │  │
         │  │ - user_id        │  │
         │  │ - created_at     │  │
         │  └──────────────────┘  │
         └────────────────────────┘
```

## Component Responsibilities

### Frontend (Web & Mobile)

**React Web Application**
- Image file upload interface
- Registration and recognition flows
- Results display
- Statistics dashboard

**React Native Mobile Application**
- Camera permission management
- Front camera capture
- Image upload to backend
- **Privacy**: Immediate photo deletion after upload

**Shared Frontend Responsibilities**
- ❌ No ML processing
- ❌ No face detection
- ❌ No embedding extraction
- ✅ Only image capture/upload

### Backend (FastAPI)

**API Layer** (`main.py`)
- RESTful endpoints
- CORS configuration
- Request validation
- Error handling
- File upload handling

**Face Processing** (`face_processor.py`)
- Face detection using InsightFace
- Face alignment
- ArcFace embedding extraction (512-D)
- Cosine similarity computation
- **Privacy**: In-memory processing only

**Database Layer** (`database.py`)
- MongoDB connection management
- Embedding CRUD operations
- Async operations with Motor
- **Privacy**: Stores embeddings only, never images

**Models** (`models.py`)
- Pydantic request/response schemas
- Type validation
- API documentation

## Data Flow

### Registration Flow

```
1. User captures/uploads image
   ↓
2. Frontend sends image to /api/register
   ↓
3. Backend receives multipart/form-data
   ↓
4. Image loaded into memory (bytes)
   ↓
5. InsightFace detects face
   ↓
6. Face aligned and normalized
   ↓
7. ArcFace extracts 512-D embedding
   ↓
8. Embedding normalized (L2)
   ↓
9. Embedding stored in MongoDB
   ↓
10. Image discarded (never stored)
    ↓
11. Success response with ID
    ↓
12. Mobile: Delete photo from device
```

### Recognition Flow

```
1. User captures/uploads image
   ↓
2. Frontend sends image to /api/recognize
   ↓
3. Backend receives multipart/form-data
   ↓
4. Image loaded into memory (bytes)
   ↓
5. InsightFace detects face
   ↓
6. Face aligned and normalized
   ↓
7. ArcFace extracts 512-D embedding
   ↓
8. Embedding normalized (L2)
   ↓
9. Load all stored embeddings from MongoDB
   ↓
10. Compute cosine similarity with each
    ↓
11. Find best match above threshold
    ↓
12. Image discarded (never stored)
    ↓
13. Return match result
    ↓
14. Mobile: Delete photo from device
```

## Privacy Architecture

### Image Lifecycle

```
Mobile Camera
    ↓
Temporary File (mobile only)
    ↓
Upload to Backend
    ↓
Loaded into Memory (bytes)
    ↓
Processed by InsightFace
    ↓
Embedding Extracted
    ↓
IMAGE DISCARDED ← Never reaches disk
    ↓
Embedding Stored in MongoDB
    ↓
Mobile: Temp File Deleted
```

### What Gets Stored

**✅ Stored in MongoDB:**
- 512-dimensional embedding (array of floats)
- Optional user_id (string)
- Timestamp (created_at)

**❌ Never Stored:**
- Original images
- Face crops
- Intermediate processing results
- Biometric images of any kind

## Technology Decisions

### Why InsightFace?

- Production-ready face detection
- Built-in ArcFace model (buffalo_l)
- ONNX runtime support
- Well-maintained and documented
- Easy integration with Python

### Why ArcFace?

- State-of-the-art face recognition
- 512-D embeddings (compact)
- High accuracy
- L2 normalized vectors
- Cosine similarity for matching

### Why MongoDB?

- Native array storage for embeddings
- Flexible schema
- Easy to scale
- Async support with Motor
- Good for POC/dummy systems

### Why FastAPI?

- Modern async Python framework
- Automatic API documentation
- Type validation with Pydantic
- Easy file upload handling
- Built-in CORS support

### Why react-native-vision-camera?

- Modern camera library
- Front camera support
- Photo capture API
- Active maintenance
- Good documentation

## Security Considerations

### Current (Dummy System)

- HTTP (not HTTPS)
- No authentication
- No rate limiting
- CORS allows all origins
- No input sanitization beyond basic validation

### Production Requirements

1. **Transport Security**
   - HTTPS/TLS encryption
   - Certificate management

2. **Authentication**
   - API key authentication
   - JWT tokens
   - User session management

3. **Authorization**
   - Role-based access control
   - Per-user embedding isolation

4. **Input Validation**
   - File type verification
   - File size limits
   - Image format validation
   - Malware scanning

5. **Rate Limiting**
   - Per-IP limits
   - Per-user limits
   - DDoS protection

6. **Audit Logging**
   - API access logs
   - Registration events
   - Recognition attempts
   - No biometric data in logs

## Performance Considerations

### Current (Dummy System)

- CPU-only inference
- Synchronous embedding extraction
- No caching
- No optimization

### Production Optimizations

1. **GPU Acceleration**
   - CUDA for ONNX Runtime
   - Batch processing
   - Model optimization

2. **Caching**
   - Redis for embeddings
   - CDN for static assets

3. **Database**
   - Indexing on user_id
   - Vector similarity search
   - Sharding for scale

4. **Load Balancing**
   - Multiple backend instances
   - Request distribution
   - Health checks

## Scalability Path

### Current Capacity

- Single backend instance
- Local MongoDB
- Sequential processing

### Scaling Strategy

1. **Horizontal Scaling**
   - Multiple API servers
   - Load balancer
   - Stateless design

2. **Database Scaling**
   - MongoDB replica set
   - Sharding by user_id
   - Read replicas

3. **ML Optimization**
   - GPU instances
   - Model quantization
   - Batch inference

4. **Caching Layer**
   - Redis for hot embeddings
   - CDN for static content

## Error Handling

### Backend Errors

- No face detected → 400 Bad Request
- Multiple faces → Use first, warn in logs
- Invalid image → 400 Bad Request
- Database error → 500 Internal Server Error
- Model loading error → 500 Internal Server Error

### Frontend Errors

- Network error → Retry with exponential backoff
- Camera permission denied → Show permission request
- File too large → Show error message
- Invalid file type → Show error message

## Monitoring (Production)

### Metrics to Track

- API response times
- Embedding extraction time
- Database query time
- Error rates
- Registration/recognition counts
- Active users

### Alerts

- High error rate
- Slow response times
- Database connection issues
- Disk space (should always be low - no images!)
- Memory usage

## Compliance

### Privacy Regulations

- GDPR: Right to deletion (delete embeddings)
- CCPA: Data access requests
- BIPA: Biometric consent requirements

### Best Practices

- Minimal data collection
- Clear privacy policy
- User consent
- Data retention policies
- Secure deletion
