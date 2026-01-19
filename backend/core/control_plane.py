import opik
from agents.risk_agent import RiskAgent
from agents.planning_agent import PlanningAgent
from simulation.generator import generate_chaotic_morning, get_mock_tasks
from models.schemas import AdaptivePlan
from dotenv import load_dotenv
import os

load_dotenv()
# opik.configure() # Environment variables from .env will be picked up automatically

class FocusPilotControlPlane:
    def __init__(self):
        self.risk_agent = RiskAgent()
        self.planning_agent = PlanningAgent()

    @opik.track()
    def run_cycle(self, user_id: str) -> AdaptivePlan:
        """Runs one full cycle of the FocusPilot Control Plane."""
        
        # 1. Observe (Simulated)
        log = generate_chaotic_morning(user_id)
        current_tasks = get_mock_tasks(user_id)
        
        # 2. Analyze Risk
        risk_state = self.risk_agent.analyze_log(log)
        
        # 3. Propose Adaptation
        plan = self.planning_agent.propose_adaptation(risk_state, current_tasks)
        
        return plan

if __name__ == "__main__":
    # Test script
    cp = FocusPilotControlPlane()
    result = cp.run_cycle("test_user_001")
    print("\n--- FocusPilot Plan Adaptation ---")
    print(f"Reasoning: {result.reasoning}")
    print(f"Nudge: {result.intervention_nudge}")
    print("Modified Tasks:")
    for t in result.modified_tasks:
        print(f"  - {t.title} (Priority: {t.priority})")
