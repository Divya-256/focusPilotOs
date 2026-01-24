from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class Activity(BaseModel):
    timestamp: datetime
    activity_type: str  # 'window_focus', 'calendar_event', 'task_update'
    description: str
    metadata: dict = Field(default_factory=dict)

class BehaviorLog(BaseModel):
    user_id: str
    activities: List[Activity]

class RiskState(BaseModel):
    user_id: str
    overload_score: float = 0.0  # 0.0 to 1.0
    fragmentation_score: float = 0.0  # 0.0 to 1.0
    detected_anomalies: List[str] = Field(default_factory=list)
    timestamp: datetime = Field(default_factory=datetime.now)

class Task(BaseModel):
    task_id: str
    title: str
    priority: int  # 1 (high) to 3 (low)
    estimated_minutes: int
    scheduled_start: Optional[str] = None # ISO 8601 string

class AdaptivePlan(BaseModel):
    user_id: str
    original_tasks: List[Task]
    modified_tasks: List[Task]
    reasoning: str
    intervention_nudge: str
    timestamp: datetime = Field(default_factory=datetime.now)
