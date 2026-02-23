"""
Database module for MongoDB operations.
Handles employees, face embeddings, and attendance records.
"""
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, date
from typing import List, Optional, Dict
import numpy as np
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB connection settings
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "facereco")

class Database:
    client: Optional[AsyncIOMotorClient] = None
    
    @classmethod
    async def connect_db(cls):
        """Initialize MongoDB connection"""
        cls.client = AsyncIOMotorClient(MONGODB_URL)
        print(f"✅ Connected to MongoDB at {MONGODB_URL}")
        
        # Create indexes
        await cls.create_indexes()
    
    @classmethod
    async def close_db(cls):
        """Close MongoDB connection"""
        if cls.client:
            cls.client.close()
            print("✅ MongoDB connection closed")
    
    @classmethod
    def get_db(cls):
        """Get the database"""
        if not cls.client:
            raise Exception("Database not connected")
        return cls.client[DATABASE_NAME]
    
    @classmethod
    async def create_indexes(cls):
        """Create database indexes for performance"""
        db = cls.get_db()
        
        # Employees indexes
        await db.employees.create_index("employee_id", unique=True)
        await db.employees.create_index("email", unique=True)
        
        # Attendance indexes
        await db.attendance.create_index([("employee_id", 1), ("date", 1)], unique=True)
        await db.attendance.create_index("date")
        
        print("✅ Database indexes created")
    
    # ============= Employee Operations =============
    
    @classmethod
    async def create_employee(cls, employee_data: dict) -> str:
        """
        Create a new employee.
        
        Args:
            employee_data: Employee information
            
        Returns:
            str: The inserted document ID
        """
        db = cls.get_db()
        employee_data["created_at"] = datetime.utcnow()
        employee_data["updated_at"] = datetime.utcnow()
        employee_data["is_active"] = True
        
        result = await db.employees.insert_one(employee_data)
        return str(result.inserted_id)
    
    @classmethod
    async def get_employee_by_email(cls, email: str) -> Optional[Dict]:
        """Get employee by email"""
        db = cls.get_db()
        employee = await db.employees.find_one({"email": email})
        if employee:
            employee["_id"] = str(employee["_id"])
        return employee
    
    @classmethod
    async def get_employee_by_id(cls, employee_id: str) -> Optional[Dict]:
        """Get employee by employee_id"""
        db = cls.get_db()
        employee = await db.employees.find_one({"employee_id": employee_id})
        if employee:
            employee["_id"] = str(employee["_id"])
        return employee
    
    @classmethod
    async def get_all_employees(cls) -> List[Dict]:
        """Get all employees"""
        db = cls.get_db()
        cursor = db.employees.find({})
        
        employees = []
        async for employee in cursor:
            employee["_id"] = str(employee["_id"])
            employees.append(employee)
        
        return employees
    
    @classmethod
    async def update_employee(cls, employee_id: str, update_data: dict) -> bool:
        """Update employee information"""
        db = cls.get_db()
        update_data["updated_at"] = datetime.utcnow()
        
        result = await db.employees.update_one(
            {"employee_id": employee_id},
            {"$set": update_data}
        )
        
        return result.modified_count > 0
    
    @classmethod
    async def delete_employee(cls, employee_id: str) -> bool:
        """Delete employee (soft delete - set is_active to False)"""
        db = cls.get_db()
        result = await db.employees.update_one(
            {"employee_id": employee_id},
            {"$set": {"is_active": False, "updated_at": datetime.utcnow()}}
        )
        
        return result.modified_count > 0
    
    @classmethod
    async def link_face_to_employee(cls, employee_id: str, face_embedding_id: str) -> bool:
        """Link face embedding to employee"""
        db = cls.get_db()
        result = await db.employees.update_one(
            {"employee_id": employee_id},
            {"$set": {"face_embedding_id": face_embedding_id}}
        )
        
        return result.modified_count > 0
    
    # ============= Face Embedding Operations =============
    
    @classmethod
    async def store_embedding(cls, embedding: np.ndarray, employee_id: str) -> str:
        """
        Store a facial embedding linked to an employee.
        
        Args:
            embedding: 512-dimensional numpy array
            employee_id: Employee identifier
            
        Returns:
            str: The inserted document ID
        """
        db = cls.get_db()
        
        # Convert numpy array to list for MongoDB storage
        embedding_list = embedding.tolist()
        
        document = {
            "embedding": embedding_list,
            "employee_id": employee_id,
            "created_at": datetime.utcnow(),
        }
        
        result = await db.faces.insert_one(document)
        return str(result.inserted_id)
    
    @classmethod
    async def get_all_embeddings(cls) -> List[Dict]:
        """
        Retrieve all stored embeddings with employee info.
        
        Returns:
            List of dictionaries containing embedding and employee data
        """
        db = cls.get_db()
        cursor = db.faces.find({})
        
        embeddings = []
        async for document in cursor:
            # Skip if employee_id is missing
            if "employee_id" not in document:
                continue
                
            # Get employee info
            employee = await db.employees.find_one({"employee_id": document["employee_id"]})
            
            embeddings.append({
                "id": str(document["_id"]),
                "embedding": np.array(document["embedding"], dtype=np.float32),
                "employee_id": document["employee_id"],
                "employee_name": employee["name"] if employee else "Unknown",
                "created_at": document.get("created_at")
            })
        
        return embeddings
    
    @classmethod
    async def get_embedding_by_employee(cls, employee_id: str) -> Optional[Dict]:
        """Get face embedding for a specific employee"""
        db = cls.get_db()
        document = await db.faces.find_one({"employee_id": employee_id})
        
        if document:
            return {
                "id": str(document["_id"]),
                "embedding": np.array(document["embedding"], dtype=np.float32),
                "employee_id": document["employee_id"],
                "created_at": document.get("created_at")
            }
        
        return None
    
    # ============= Attendance Operations =============
    
    @classmethod
    async def mark_attendance(cls, attendance_data: dict) -> str:
        """
        Mark attendance for an employee.
        
        Args:
            attendance_data: Attendance information
            
        Returns:
            str: The inserted document ID
        """
        db = cls.get_db()
        attendance_data["created_at"] = datetime.utcnow()
        
        result = await db.attendance.insert_one(attendance_data)
        return str(result.inserted_id)
    
    @classmethod
    async def check_attendance_today(cls, employee_id: str) -> Optional[Dict]:
        """Check if employee has already marked attendance today"""
        db = cls.get_db()
        today = date.today().isoformat()
        
        attendance = await db.attendance.find_one({
            "employee_id": employee_id,
            "date": today
        })
        
        if attendance:
            attendance["_id"] = str(attendance["_id"])
        
        return attendance
    
    @classmethod
    async def get_attendance_history(cls, employee_id: str, limit: int = 30) -> List[Dict]:
        """Get attendance history for an employee"""
        db = cls.get_db()
        cursor = db.attendance.find({"employee_id": employee_id}).sort("timestamp", -1).limit(limit)
        
        records = []
        async for record in cursor:
            record["_id"] = str(record["_id"])
            records.append(record)
        
        return records
    
    @classmethod
    async def get_attendance_by_date_range(cls, start_date: str, end_date: str, employee_id: Optional[str] = None) -> List[Dict]:
        """Get attendance records for a date range"""
        db = cls.get_db()
        
        query = {
            "date": {"$gte": start_date, "$lte": end_date}
        }
        
        if employee_id:
            query["employee_id"] = employee_id
        
        cursor = db.attendance.find(query).sort("timestamp", -1)
        
        records = []
        async for record in cursor:
            record["_id"] = str(record["_id"])
            records.append(record)
        
        return records
    
    @classmethod
    async def get_attendance_stats(cls, date_str: str) -> Dict:
        """Get attendance statistics for a specific date"""
        db = cls.get_db()
        
        # Total active employees
        total_employees = await db.employees.count_documents({"is_active": True})
        
        # Present today
        present_count = await db.attendance.count_documents({"date": date_str})
        
        # Calculate attendance rate
        attendance_rate = (present_count / total_employees * 100) if total_employees > 0 else 0
        
        return {
            "total_employees": total_employees,
            "present_today": present_count,
            "absent_today": total_employees - present_count,
            "attendance_rate": round(attendance_rate, 2)
        }
    
    # ============= Utility Operations =============
    
    @classmethod
    async def get_employee_count(cls) -> int:
        """Get total number of active employees"""
        db = cls.get_db()
        return await db.employees.count_documents({"is_active": True})
    
    @classmethod
    async def get_embedding_count(cls) -> int:
        """Get the total number of stored embeddings"""
        db = cls.get_db()
        return await db.faces.count_documents({})
    
    @classmethod
    async def delete_all_data(cls) -> Dict:
        """Delete all data (for testing purposes)"""
        db = cls.get_db()
        
        employees_deleted = await db.employees.delete_many({})
        faces_deleted = await db.faces.delete_many({})
        attendance_deleted = await db.attendance.delete_many({})
        
        return {
            "employees_deleted": employees_deleted.deleted_count,
            "faces_deleted": faces_deleted.deleted_count,
            "attendance_deleted": attendance_deleted.deleted_count
        }
