from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.server_api import ServerApi
import os
from decouple import config

# MongoDB configuration
MONGODB_URI = config("MONGODB_URI", default="mongodb://localhost:27017")
DATABASE_NAME = "edupulse"

# MongoDB client
client = None
database = None

async def connect_to_mongo():
    """Connect to MongoDB"""
    global client, database
    try:
        client = AsyncIOMotorClient(MONGODB_URI, server_api=ServerApi('1'))
        database = client[DATABASE_NAME]
        # Test connection
        await client.admin.command('ping')
        print("✅ Successfully connected to MongoDB!")
    except Exception as e:
        print(f"❌ Error connecting to MongoDB: {e}")
        raise e

async def close_mongo_connection():
    """Close MongoDB connection"""
    global client
    if client:
        client.close()
        print("MongoDB connection closed")

def get_database():
    """Get database instance"""
    return database
