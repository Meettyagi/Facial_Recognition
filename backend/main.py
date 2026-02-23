"""
FastAPI backend for attendance management system.
Privacy-first design: processes images in-memory only, stores only embeddings.
Includes authentication, employee management, and attendance tracking.
"""
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta
import sys
import os
from dotenv import load_dotenv

from database import Database
from face_processor import get_face_processor
from models import (
    LoginRequest, LoginResponse, UserResponse,
    EmployeeCreate, EmployeeResponse, EmployeeUpdate,
    AttendanceMarkRequest, AttendanceResponse, AttendanceRecord,
    AttendanceHistoryResponse, AttendanceStats,
    RegisterResponse, RecognitionResponse, HealthResponse
)
from auth import (
    create_access_token, verify_password, get_password_hash,
    get_current_user, require_admin, require_employee
)

load_dotenv()

# Lifespan context manager for startup/shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Starting Attendance Management API...")
    await Database.connect_db()
    
    # Create default admin if not exists
    await create_default_admin()
    
    # Initialize face processor (loads models)
    get_face_processor()
    print("✅ API ready to accept requests")
    
    yield
    
    # Shutdown
    print("🛑 Shutting down...")
    await Database.close_db()

# Initialize FastAPI app
app = FastAPI(
    title="Attendance Management API",
    description="Privacy-first attendance system using facial recognition",
    version="2.0.0",
    lifespan=lifespan
)

# CORS configuration for web and mobile clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def create_default_admin():
    """Create default admin user if not exists"""
    admin_email = os.getenv("ADMIN_EMAIL", "admin@company.com")
    admin_password = os.getenv("ADMIN_PASSWORD", "admin123")
    admin_name = os.getenv("ADMIN_NAME", "System Administrator")
    
    existing_admin = await Database.get_employee_by_email(admin_email)
    
    if not existing_admin:
        admin_data = {
            "employee_id": "ADMIN001",
            "name": admin_name,
            "email": admin_email,
            "password_hash": get_password_hash(admin_password),
            "role": "admin",
            "department": "Administration"
        }
        
        await Database.create_employee(admin_data)
        print(f"✅ Default admin created: {admin_email}")

# ============= Health & Info Endpoints =============

@app.get("/", response_model=HealthResponse)
async def root():
    """Health check endpoint"""
    employee_count = await Database.get_employee_count()
    embedding_count = await Database.get_embedding_count()
    
    return HealthResponse(
        status="healthy",
        message="Attendance Management API is running",
        total_employees=employee_count,
        total_embeddings=embedding_count
    )

@app.get("/api/stats")
async def get_stats(current_user: dict = Depends(require_employee)):
    """Get system statistics"""
    employee_count = await Database.get_employee_count()
    embedding_count = await Database.get_embedding_count()
    
    today = date.today().isoformat()
    attendance_stats = await Database.get_attendance_stats(today)
    
    return {
        "total_employees": employee_count,
        "total_embeddings": embedding_count,
        "embedding_dimension": 512,
        "model": "ArcFace (buffalo_l)",
        "attendance_today": attendance_stats
    }

# ============= Authentication Endpoints =============

@app.post("/api/auth/login", response_model=LoginResponse)
async def login(credentials: LoginRequest):
    """
    Employee/Admin login endpoint.
    Returns JWT token for authentication.
    """
    try:
        # Get employee by email
        employee = await Database.get_employee_by_email(credentials.email)
        
        if not employee:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Verify password
        if not verify_password(credentials.password, employee["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Check if active
        if not employee.get("is_active", True):
            raise HTTPException(status_code=403, detail="Account is inactive")
        
        # Create access token
        token_data = {
            "sub": employee["email"],
            "employee_id": employee["employee_id"],
            "role": employee["role"],
            "name": employee["name"]
        }
        
        access_token = create_access_token(data=token_data)
        
        return LoginResponse(
            access_token=access_token,
            token_type="bearer",
            user={
                "employee_id": employee["employee_id"],
                "name": employee["name"],
                "email": employee["email"],
                "role": employee["role"],
                "department": employee.get("department")
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Login error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@app.get("/api/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current authenticated user information"""
    employee = await Database.get_employee_by_id(current_user["employee_id"])
    
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    return UserResponse(
        employee_id=employee["employee_id"],
        name=employee["name"],
        email=employee["email"],
        role=employee["role"],
        department=employee.get("department")
    )

# ============= Employee Management Endpoints (Admin Only) =============

@app.post("/api/employees", response_model=RegisterResponse)
async def register_employee(
    file: UploadFile = File(...),
    employee_id: str = Form(...),
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    department: str = Form(None),
    phone: str = Form(None),
    current_user: dict = Depends(require_admin)
):
    """
    Register a new employee with face photo (Admin only).
    
    Privacy guarantee: Image is processed in-memory only and never stored.
    Only the 512-D embedding is persisted in the database.
    """
    try:
        # Check if employee already exists
        existing = await Database.get_employee_by_id(employee_id)
        if existing:
            raise HTTPException(status_code=400, detail="Employee ID already exists")
        
        existing_email = await Database.get_employee_by_email(email)
        if existing_email:
            raise HTTPException(status_code=400, detail="Email already exists")
        
        # Read image bytes (in-memory only)
        image_bytes = await file.read()
        
        # Process image and extract embedding
        processor = get_face_processor()
        embedding = processor.process_image_bytes(image_bytes)
        
        # Image bytes are discarded here - never stored!
        
        if embedding is None:
            raise HTTPException(
                status_code=400,
                detail="No face detected in the image. Please provide a clear face photo."
            )
        
        # Create employee record
        employee_data = {
            "employee_id": employee_id,
            "name": name,
            "email": email,
            "password_hash": get_password_hash(password),
            "role": "employee",
            "department": department,
            "phone": phone
        }
        
        emp_id = await Database.create_employee(employee_data)
        
        # Store embedding linked to employee
        face_id = await Database.store_embedding(embedding, employee_id)
        
        # Link face to employee
        await Database.link_face_to_employee(employee_id, face_id)
        
        return RegisterResponse(
            status="registered",
            message="Employee registered successfully",
            id=face_id,
            employee_id=employee_id,
            embedding_shape=embedding.shape
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Registration error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Registration failed: {str(e)}"
        )

@app.get("/api/employees")
async def list_employees(current_user: dict = Depends(require_admin)):
    """Get list of all employees (Admin only)"""
    try:
        employees = await Database.get_all_employees()
        
        # Add face registration status
        for emp in employees:
            has_face = await Database.get_embedding_by_employee(emp["employee_id"])
            emp["has_face_registered"] = has_face is not None
            # Remove password hash from response
            emp.pop("password_hash", None)
        
        return {"total": len(employees), "employees": employees}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/employees/{employee_id}")
async def get_employee(employee_id: str, current_user: dict = Depends(require_admin)):
    """Get employee details (Admin only)"""
    employee = await Database.get_employee_by_id(employee_id)
    
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Remove password hash
    employee.pop("password_hash", None)
    
    # Add face registration status
    has_face = await Database.get_embedding_by_employee(employee_id)
    employee["has_face_registered"] = has_face is not None
    
    return employee

@app.put("/api/employees/{employee_id}")
async def update_employee(
    employee_id: str,
    update_data: EmployeeUpdate,
    current_user: dict = Depends(require_admin)
):
    """Update employee information (Admin only)"""
    # Check if employee exists
    employee = await Database.get_employee_by_id(employee_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Update employee
    update_dict = update_data.dict(exclude_unset=True)
    success = await Database.update_employee(employee_id, update_dict)
    
    if success:
        return {"message": "Employee updated successfully"}
    else:
        raise HTTPException(status_code=500, detail="Update failed")

@app.delete("/api/employees/{employee_id}")
async def delete_employee(employee_id: str, current_user: dict = Depends(require_admin)):
    """Delete employee (soft delete) (Admin only)"""
    success = await Database.delete_employee(employee_id)
    
    if success:
        return {"message": "Employee deleted successfully"}
    else:
        raise HTTPException(status_code=404, detail="Employee not found")

# ============= Attendance Endpoints =============

@app.post("/api/attendance/mark", response_model=AttendanceResponse)
async def mark_attendance(
    file: UploadFile = File(...),
    latitude: float = None,
    longitude: float = None,
    current_user: dict = Depends(require_employee)
):
    """
    Mark attendance using camera selfie.
    
    Privacy guarantee: Image is processed in-memory only and never stored.
    """
    try:
        print(f"DEBUG: current_user payload: {current_user}")
        employee_id = current_user["employee_id"]
        employee_name = current_user["name"]
        
        # Check if already marked today
        today = date.today().isoformat()
        existing_attendance = await Database.check_attendance_today(employee_id)
        
        if existing_attendance:
            return AttendanceResponse(
                success=False,
                message=f"Attendance already marked today at {existing_attendance['timestamp'].strftime('%I:%M %p')}",
                attendance=None
            )
        
        # Read image bytes (in-memory only)
        image_bytes = await file.read()
        
        # Process image and extract embedding
        processor = get_face_processor()
        query_embedding = processor.process_image_bytes(image_bytes)
        
        # Image bytes are discarded here - never stored!
        
        if query_embedding is None:
            raise HTTPException(
                status_code=400,
                detail="No face detected. Please take a clear selfie."
            )
        
        # Get all stored embeddings
        stored_embeddings = await Database.get_all_embeddings()
        
        # Find best match
        matched_id, similarity = processor.find_best_match(
            query_embedding,
            stored_embeddings,
            threshold=0.4
        )
        
        # Verify it matches the logged-in employee
        if not matched_id or matched_id != employee_id:
            return AttendanceResponse(
                success=False,
                message="Face does not match your registered photo. Please contact admin.",
                attendance=None
            )
        
        # Mark attendance
        attendance_data = {
            "employee_id": employee_id,
            "employee_name": employee_name,
            "timestamp": datetime.utcnow(),
            "date": today,
            "confidence": similarity,
            "status": "present"
        }
        
        if latitude and longitude:
            attendance_data["location"] = {
                "latitude": latitude,
                "longitude": longitude
            }
        
        attendance_id = await Database.mark_attendance(attendance_data)
        
        # Create response
        attendance_record = AttendanceRecord(
            id=attendance_id,
            employee_id=employee_id,
            employee_name=employee_name,
            timestamp=attendance_data["timestamp"],
            date=today,
            location=attendance_data.get("location"),
            confidence=similarity,
            status="present"
        )
        
        return AttendanceResponse(
            success=True,
            message=f"Attendance marked successfully at {attendance_data['timestamp'].strftime('%I:%M %p')}",
            attendance=attendance_record
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Attendance marking error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Attendance marking failed: {str(e)}"
        )

@app.get("/api/attendance/history", response_model=AttendanceHistoryResponse)
async def get_attendance_history(
    limit: int = 30,
    current_user: dict = Depends(require_employee)
):
    """Get attendance history for logged-in employee"""
    try:
        employee_id = current_user["employee_id"]
        records = await Database.get_attendance_history(employee_id, limit)
        
        attendance_records = [
            AttendanceRecord(
                id=r["_id"],
                employee_id=r["employee_id"],
                employee_name=r["employee_name"],
                timestamp=r["timestamp"],
                date=r["date"],
                location=r.get("location"),
                confidence=r["confidence"],
                status=r["status"]
            )
            for r in records
        ]
        
        return AttendanceHistoryResponse(
            total=len(attendance_records),
            records=attendance_records
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/attendance/today")
async def check_today_attendance(current_user: dict = Depends(require_employee)):
    """Check if attendance is already marked today"""
    employee_id = current_user["employee_id"]
    attendance = await Database.check_attendance_today(employee_id)
    
    return {
        "marked": attendance is not None,
        "attendance": attendance
    }

# ============= Admin Attendance Reports =============

@app.get("/api/attendance/report")
async def get_attendance_report(
    start_date: str = None,
    end_date: str = None,
    employee_id: str = None,
    current_user: dict = Depends(require_admin)
):
    """Get attendance report (Admin only)"""
    try:
        # Default to last 30 days if not specified
        if not start_date:
            start_date = (date.today() - timedelta(days=30)).isoformat()
        if not end_date:
            end_date = date.today().isoformat()
        
        records = await Database.get_attendance_by_date_range(start_date, end_date, employee_id)
        
        return {
            "start_date": start_date,
            "end_date": end_date,
            "total_records": len(records),
            "records": records
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/attendance/stats/today", response_model=AttendanceStats)
async def get_today_stats(current_user: dict = Depends(require_admin)):
    """Get today's attendance statistics (Admin only)"""
    today = date.today().isoformat()
    stats = await Database.get_attendance_stats(today)
    
    return AttendanceStats(**stats)

# ============= Utility Endpoints =============

@app.delete("/api/admin/reset")
async def reset_all_data(current_user: dict = Depends(require_admin)):
    """Delete all data except admin (for testing) (Admin only)"""
    try:
        # Don't delete admin
        admin_email = os.getenv("ADMIN_EMAIL", "admin@company.com")
        
        result = await Database.delete_all_data()
        
        # Recreate admin
        await create_default_admin()
        
        return {
            "status": "success",
            "message": "All data reset successfully",
            "deleted": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
