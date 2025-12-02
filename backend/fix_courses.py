import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

async def fix_courses():
    # MongoDB connection
    MONGODB_URI = os.getenv("MONGODB_URI", "mongodb+srv://edu-pulse:edupulse%40123@cluster0.9ndzyfa.mongodb.net/edupulse?retryWrites=true&w=majority")
    
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client.edupulse
    
    try:
        # Update all courses that don't have created_at
        result = await db.courses.update_many(
            {"created_at": {"$exists": False}},
            {"$set": {"created_at": datetime.utcnow()}}
        )
        
        print(f"✅ Updated {result.modified_count} courses with created_at field")
        
        # Verify
        all_courses = await db.courses.find({}).to_list(length=None)
        print(f"📊 Total courses in database: {len(all_courses)}")
        
        for course in all_courses:
            print(f"  - {course['title']}: has created_at = {'created_at' in course}")
        
    finally:
        client.close()
        print("✅ Database connection closed")

if __name__ == "__main__":
    asyncio.run(fix_courses())
