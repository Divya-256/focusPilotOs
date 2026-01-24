from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
import certifi

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
if not MONGODB_URL:
    raise ValueError("MONGODB_URL not found in environment variables")

# Use certifi's CA bundle for SSL certificate verification
# This fixes SSL issues on macOS with Python 3.14
client = AsyncIOMotorClient(MONGODB_URL, tlsCAFile=certifi.where())
db = client.get_database("focuspilot") # Explicit database name

async def get_db():
    return db
