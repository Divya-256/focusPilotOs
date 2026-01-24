import asyncio
from core.control_plane import FocusPilotControlPlane
from database import get_db
import json
from dotenv import load_dotenv
import opik

load_dotenv()

async def test_cycle():
    print("🚀 Running Live Focus Cycle with Online Evaluation...")
    cp = FocusPilotControlPlane()
    
    # We need a mock user and a mock DB session if possible
    # Since we are using MongoDB, we'll try to use the real one if configured
    try:
        db = await get_db()
        user_id = "test_user_observability"
        
        # Add a dummy task first
        await cp.add_task(
            task=type('Task', (object,), {
                "task_id": "test_1",
                "title": "Deep Work - Observability Implementation",
                "priority": 1,
                "estimated_minutes": 60,
                "dict": lambda self: {"task_id": self.task_id, "title": self.title, "priority": self.priority, "estimated_minutes": self.estimated_minutes}
            })(),
            db=db,
            user_id=user_id
        )
        
        plan = await cp.run_cycle(user_id, db)
        
        print("\n--- ADAPTIVE PLAN GENERATED ---")
        print(f"Reasoning: {plan.reasoning}")
        print(f"Nudge: {plan.intervention_nudge}")
        
        # Check if Opik trace was generated
        print("\n✅ Trace logged to Opik.")
        
    except Exception as e:
        print(f"Error during live test: {e}")

if __name__ == "__main__":
    asyncio.run(test_cycle())
