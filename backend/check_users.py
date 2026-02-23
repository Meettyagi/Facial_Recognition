import asyncio
from database import Database
from dotenv import load_dotenv

load_dotenv()

async def list_users():
    await Database.connect_db()
    try:
        employees = await Database.get_all_employees()
        print(f"Found {len(employees)} employees:")
        for emp in employees:
            print(f"- {emp['name']} ({emp['email']}) Role: {emp['role']}")
    finally:
        await Database.close_db()

if __name__ == "__main__":
    asyncio.run(list_users())
