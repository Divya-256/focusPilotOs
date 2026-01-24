import opik
from opik.evaluation import evaluate
from agents.planning_agent import PlanningAgent
from agents.risk_agent import RiskAgent
from models.schemas import RiskState, Task, BehaviorLog, Activity
from datetime import datetime, timedelta
import json
from dotenv import load_dotenv

load_dotenv()

# Define the "Cognitive Stress Test" Dataset
DATASET_NAME = "FocusPilot_Stress_Tests_v1"

scenarios = [
    {
        "name": "Extreme Fragmentation",
        "overload": 0.4,
        "fragmentation": 0.9,
        "anomalies": ["15 window switches in 30 mins"],
        "tasks": [
            {"task_id": "1", "title": "Heavy Coding", "priority": 1, "estimated_minutes": 120},
            {"task_id": "2", "title": "Check Email", "priority": 3, "estimated_minutes": 15}
        ]
    },
    {
        "name": "Meeting Burnout",
        "overload": 1.0,
        "fragmentation": 0.2,
        "anomalies": ["7 hours of back-to-back meetings"],
        "tasks": [
            {"task_id": "1", "title": "Project Alpha Sync", "priority": 1, "estimated_minutes": 60},
            {"task_id": "2", "title": "Deep Research", "priority": 2, "estimated_minutes": 90}
        ]
    },
    {
        "name": "Normal Flow",
        "overload": 0.2,
        "fragmentation": 0.1,
        "anomalies": [],
        "tasks": [
            {"task_id": "1", "title": "Documentation", "priority": 2, "estimated_minutes": 45}
        ]
    }
]

def run_benchmarks():
    client = opik.Opik()
    
    # 1. Create/Get Dataset
    try:
        dataset = client.get_dataset(DATASET_NAME)
        print(f"Using existing dataset: {DATASET_NAME}")
    except:
        dataset = client.create_dataset(DATASET_NAME)
        dataset.insert([
            {"input": s} for s in scenarios
        ])
        print(f"Created new dataset: {DATASET_NAME}")

    # 2. Define the Evaluation Task
    def evaluation_task(x):
        agent = PlanningAgent(model="gemini-flash-latest") 
        
        scenario = x["input"]
        risk_state = RiskState(
            user_id="benchmark_user",
            overload_score=scenario["overload"],
            fragmentation_score=scenario["fragmentation"],
            detected_anomalies=scenario["anomalies"],
            timestamp=datetime.now()
        )
        tasks = [Task(**t) for t in scenario["tasks"]]
        
        plan = agent.propose_adaptation(risk_state, tasks)
        
        return {
            "reasoning": plan.reasoning,
            "modified_tasks_count": len(plan.modified_tasks),
            "output": plan.json()
        }

    # 3. Define the Judge (Metric)
    from opik.evaluation.metrics import BaseMetric

    from opik.evaluation.metrics import score_result

    class ResilientPlanningMetric(BaseMetric):
        def score(self, output, **kwargs):
            # output is the dict returned by evaluation_task
            try:
                # Handle both dict and string outputs for robustness
                if isinstance(output, str):
                   reasoning = output.lower()
                else:
                   reasoning = output.get("reasoning", "").lower()
                
                score = 0.5
                keywords = ["break", "defer", "space", "buffer", "rearrange", "optimize"]
                if any(k in reasoning for k in keywords):
                    score += 0.5
                return score_result.ScoreResult(value=score, name="resilience_heuristic")
            except Exception as e:
                print(f"Metric Error: {e}")
                return score_result.ScoreResult(value=0.0, name="resilience_heuristic")

    # 4. Run the Experiment
    print("🚀 Starting Opik Experiment...")
    res = evaluate(
        dataset=dataset,
        task=evaluation_task,
        scoring_metrics=[ResilientPlanningMetric(name="resilience_heuristic")],
        experiment_name="Gemini-Flash-Resilience-Audit"
    )
    print("✅ Experiment Complete! View results in Opik Dashboard.")

if __name__ == "__main__":
    run_benchmarks()
