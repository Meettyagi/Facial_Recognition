# MongoDB Installation Required

## Status Check

MongoDB is not currently installed or not in your system PATH.

## Quick MongoDB Installation (Windows)

### Option 1: MongoDB Community Edition (Recommended)

1. **Download MongoDB:**
   - Visit: https://www.mongodb.com/try/download/community
   - Select: Windows x64
   - Download the MSI installer

2. **Install:**
   - Run the MSI installer
   - Choose "Complete" installation
   - Install as a Windows Service (recommended)
   - Use default data directory: `C:\Program Files\MongoDB\Server\7.0\data`

3. **Verify Installation:**
   ```powershell
   mongod --version
   ```

### Option 2: MongoDB via Chocolatey (Fast)

```powershell
# Install Chocolatey first if not installed
# Then run:
choco install mongodb

# Start MongoDB service
net start MongoDB
```

### Option 3: Use Docker (Alternative)

If you have Docker installed:

```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## After Installation

Once MongoDB is installed and running, you can start the backend:

```powershell
cd c:\facereco\backend
.\venv\Scripts\activate
python main.py
```

## Current Installation Progress

The following are currently installing:
- ✅ Backend Python dependencies (in progress)
- ✅ Web app Node dependencies (in progress)

Once MongoDB is ready, the system will be fully operational!

## Alternative: Use MongoDB Atlas (Cloud - Free Tier)

If you don't want to install MongoDB locally:

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a free cluster
4. Get your connection string
5. Update `backend/database.py` line 11:
   ```python
   MONGODB_URL = "your-atlas-connection-string"
   ```

This allows you to test the system without local MongoDB installation.
