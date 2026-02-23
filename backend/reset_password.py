import asyncio
from database import Database
from auth import get_password_hash
from dotenv import load_dotenv

load_dotenv()

async def reset_password(email, new_password):
    await Database.connect_db()
    try:
        employee = await Database.get_employee_by_email(email)
        if not employee:
            print(f"❌ Employee with email {email} not found.")
            return

        new_hash = get_password_hash(new_password)
        success = await Database.update_employee(employee["employee_id"], {"password_hash": new_hash})
        
        if success:
            print(f"✅ Password for {email} reset successfully to: {new_password}")
        else:
            print("❌ Failed to update password in database.")
            
    finally:
        await Database.close_db()

if __name__ == "__main__":
    # Resetting password for 'abc@company.com' (from previous list)
    target_email = "abc@company.com"
    target_password = "password123"
    asyncio.run(reset_password(target_email, target_password))
