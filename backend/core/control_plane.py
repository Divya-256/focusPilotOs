import opik
from agents.risk_agent import RiskAgent
from agents.planning_agent import PlanningAgent
from agents.evaluator_agent import CognitiveEvaluator
from simulation.generator import generate_chaotic_morning
from models.schemas import AdaptivePlan, Task as TaskSchema
from models.db_models import TaskDB
from dotenv import load_dotenv
import os
from datetime import datetime

load_dotenv()

class FocusPilotControlPlane:
    def __init__(self):
        self.risk_agent = RiskAgent()
        self.planning_agent = PlanningAgent()
        self.evaluator = CognitiveEvaluator()

    @opik.track()
    async def run_cycle(self, user_id: str, db) -> AdaptivePlan:
        """Runs one full cycle of the FocusPilot Control Plane."""
        
        # 1. Observe (Simulated)
        log = generate_chaotic_morning(user_id)
        
        # Fetch current tasks from DB
        cursor = db.tasks.find({"user_id": user_id, "status": {"$ne": "completed"}})
        db_tasks = await cursor.to_list(length=100)
        
        current_tasks = [
            TaskSchema(
                task_id=t["_id"],
                title=t["title"],
                priority=t["priority"],
                estimated_minutes=t["estimated_minutes"],
                scheduled_start=t.get("scheduled_start"),
                status=t.get("status", "active")
            ) for t in db_tasks
        ]
        
        # 2. Analyze Risk
        risk_state = self.risk_agent.analyze_log(log)
        risk_state.user_id = user_id
        
        # 3. Propose Adaptation
        plan = self.planning_agent.propose_adaptation(risk_state, current_tasks)
        
        # 4. Observability: Evaluate the Quality of the Plan (Online Evaluation)
        evaluation = self.evaluator.evaluate_plan(risk_state, plan)
        
        # We can attach the evaluation summary to the reasoning for UI visibility
        if evaluation:
            plan.reasoning += f"\n\n[System Guardrail Audit: Resilience {evaluation['resilience_score']*100:.0f}%, Alignment {evaluation['alignment_score']*100:.0f}%]"
        
        return plan

    async def add_task(self, task: TaskSchema, db, user_id: str):
        task_doc = task.dict()
        task_doc["_id"] = task.task_id # Map to Mongo ID
        task_doc["user_id"] = user_id
        del task_doc["task_id"] # Remove duplicate
        
        await db.tasks.insert_one(task_doc)
        return task

    async def delete_task(self, task_id: str, db, user_id: str):
        result = await db.tasks.delete_one({"_id": task_id, "user_id": user_id})
        if result.deleted_count == 1:
            return {"status": "success", "task_id": task_id}
        return {"status": "error", "message": "Not found"}

    async def update_task(self, task_id: str, task_update: TaskSchema, db, user_id: str):
        # We update specific fields
        update_data = {
            "title": task_update.title,
            "priority": task_update.priority,
            "estimated_minutes": task_update.estimated_minutes,
            "scheduled_start": task_update.scheduled_start
        }
        
        result = await db.tasks.update_one(
            {"_id": task_id, "user_id": user_id},
            {"$set": update_data}
        )
        
        if result.matched_count == 1:
            return task_update
        return None

    async def complete_task(self, task_id: str, db, user_id: str):
        result = await db.tasks.update_one(
            {"_id": task_id, "user_id": user_id},
            {"$set": {"status": "completed", "actual_end": datetime.utcnow()}}
        )
        if result.matched_count == 1:
            return {"status": "success", "task_id": task_id}
        return {"status": "error", "message": "Not found"}

    async def get_tasks(self, user_id: str, db):
        cursor = db.tasks.find({"user_id": user_id, "status": {"$ne": "completed"}})
        db_tasks = await cursor.to_list(length=100)
        return [
             TaskSchema(
                task_id=t["_id"],
                title=t["title"],
                priority=t["priority"],
                estimated_minutes=t["estimated_minutes"],
                scheduled_start=t.get("scheduled_start"),
                status=t.get("status", "active")
            ) for t in db_tasks
        ]

if __name__ == "__main__":
    pass
