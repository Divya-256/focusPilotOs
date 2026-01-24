from pydantic import BaseModel, Field, BeforeValidator, ConfigDict
from typing import Optional, List, Annotated, Any
from datetime import datetime
from bson import ObjectId

# Helper to map ObjectId to string
PyObjectId = Annotated[str, BeforeValidator(str)]

class TaskDB(BaseModel):
    id: str = Field(..., alias="_id") # Use the UUID string from frontend as the mongo _id
    user_id: str 
    title: str
    priority: int
    estimated_minutes: int
    scheduled_start: Optional[str] = None
    status: str = "active"
    actual_start: Optional[datetime] = None
    actual_end: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )
