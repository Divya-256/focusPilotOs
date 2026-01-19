import random
from datetime import datetime, timedelta
from typing import List
from models.schemas import BehaviorLog, Activity, Task

def generate_chaotic_morning(user_id: str) -> BehaviorLog:
    """Generates a log representing a chaotic morning with high context switching."""
    activities = []
    base_time = datetime.now().replace(hour=9, minute=0, second=0, microsecond=0)
    
    # Simulate high context switching between different apps
    apps = ["Slack", "Browser - Documentation", "VS Code", "Email", "Zoom"]
    for i in range(20):
        activities.append(Activity(
            timestamp=base_time + timedelta(minutes=i * 5),
            activity_type="window_focus",
            description=f"Focused on {random.choice(apps)}",
            metadata={"duration_seconds": random.randint(30, 300)}
        ))
    
    # Add some calendar events
    activities.append(Activity(
        timestamp=base_time + timedelta(minutes=30),
        activity_type="calendar_event",
        description="Daily Standup",
        metadata={"duration_minutes": 15}
    ))
    
    activities.append(Activity(
        timestamp=base_time + timedelta(minutes=60),
        activity_type="calendar_event",
        description="Urgent Sync",
        metadata={"duration_minutes": 30}
    ))

    return BehaviorLog(user_id=user_id, activities=activities)

def get_mock_tasks(user_id: str) -> List[Task]:
    return [
        Task(task_id="1", title="Deep Work: Core Engine Refactor", priority=1, estimated_minutes=120),
        Task(task_id="2", title="Update Documentation", priority=2, estimated_minutes=45),
        Task(task_id="3", title="Review PRs", priority=3, estimated_minutes=30),
    ]
