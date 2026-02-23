"""
Pydantic models for API request/response validation.
"""
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# ============= Authentication Models =============

class LoginRequest(BaseModel):
    """Login credentials"""
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    """Login response with JWT token"""
    access_token: str
    token_type: str = "bearer"
    user: dict

class UserResponse(BaseModel):
    """User information response"""
    employee_id: str
    name: str
    email: str
    role: str
    department: Optional[str] = None

# ============= Employee Models =============

class EmployeeCreate(BaseModel):
    """Employee registration data"""
    employee_id: str
    name: str
    email: EmailStr
    password: str
    department: Optional[str] = None
    phone: Optional[str] = None
    role: str = "employee"

class EmployeeResponse(BaseModel):
    """Employee data response"""
    id: str
    employee_id: str
    name: str
    email: str
    department: Optional[str] = None
    phone: Optional[str] = None
    role: str
    is_active: bool
    has_face_registered: bool
    created_at: datetime

class EmployeeUpdate(BaseModel):
    """Employee update data"""
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    department: Optional[str] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None

# ============= Attendance Models =============

class AttendanceMarkRequest(BaseModel):
    """Attendance marking request (with optional location)"""
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class AttendanceRecord(BaseModel):
    """Attendance record"""
    id: str
    employee_id: str
    employee_name: str
    timestamp: datetime
    date: str
    location: Optional[dict] = None
    confidence: float
    status: str = "present"

class AttendanceResponse(BaseModel):
    """Attendance marking response"""
    success: bool
    message: str
    attendance: Optional[AttendanceRecord] = None

class AttendanceHistoryResponse(BaseModel):
    """Attendance history response"""
    total: int
    records: list[AttendanceRecord]

# ============= Face Recognition Models (Updated) =============

class RegisterResponse(BaseModel):
    """Response model for registration endpoint"""
    status: str
    message: str
    id: str
    employee_id: str
    embedding_shape: tuple
    
class RecognitionResponse(BaseModel):
    """Response model for recognition endpoint"""
    match: bool
    employee_id: Optional[str] = None
    employee_name: Optional[str] = None
    similarity: float
    message: str

class HealthResponse(BaseModel):
    """Response model for health check"""
    status: str
    message: str
    total_employees: int
    total_embeddings: int
    
class ErrorResponse(BaseModel):
    """Response model for errors"""
    error: str
    detail: str

# ============= Report Models =============

class AttendanceStats(BaseModel):
    """Attendance statistics"""
    total_employees: int
    present_today: int
    absent_today: int
    attendance_rate: float
