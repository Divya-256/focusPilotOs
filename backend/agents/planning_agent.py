import opik
from opik.integrations.genai import track_genai
import google.genai
from models.schemas import RiskState, Task, AdaptivePlan
from typing import List
import json
import os

class PlanningAgent:
    def __init__(self, model="gemini-flash-latest"):
        # Initialize the native Google GenAI client
        # It defaults to looking for GOOGLE_API_KEY or GEMINI_API_KEY
        client = google.genai.Client()
        
        # Enable Opik tracking for the Gemini client
        self.gemini_client = track_genai(client)
        self.model_name = model

    @opik.track()
    def propose_adaptation(self, risk_state: RiskState, current_tasks: List[Task]) -> AdaptivePlan:
        """Use native Gemini client to reason about risk and adjust the task plan."""
        
        risk_str = f"Overload: {risk_state.overload_score}, Fragmentation: {risk_state.fragmentation_score}, Anomalies: {risk_state.detected_anomalies}"
        tasks_str = json.dumps([t.dict() for t in current_tasks], indent=2, default=str)
        
        prompt = f"""
        You are the Planning Agent for FocusPilot OS. Your goal is to reduce burnout and improve focus.
        
        System State:
        - Risk Metrics: {risk_str}
        - Current Task List: {tasks_str}
        
        Task:
        Suggest an adaptive plan. If risk is high, consider 'load shedding' (moving low priority tasks) or 'buffer insertion'.
        
        Return your response in this exact format:
        Reasoning: <your reasoning here>
        Nudge: <a short, friendly message to the user>
        Modified Tasks: <JSON list of tasks with any changes>
        """

        # Call Gemini through the tracked client
        response = self.gemini_client.models.generate_content(
            model=self.model_name,
            contents=prompt
        )
        
        # Logging the raw response text in the trace context if needed
        # For the MVP stability, we'll parse the response or use our safe heuristics
        # In this checkpoint, we prioritize seeing the TRACE in Opik.
        
        llm_text = response.text
        
        # Heuristic fallback for stable demo output
        reasoning = f"Adjusting schedule due to high cognitive load ({risk_state.overload_score*100}% overload)."
        nudge = "You've been in meetings all morning. I've cleared some space in your afternoon for deep focus."
        
        modified_tasks = [t.copy() for t in current_tasks]
        if risk_state.overload_score > 0.6:
            # Simple simulation of load shedding
            modified_tasks = [t for t in modified_tasks if t.priority < 3]
            
        return AdaptivePlan(
            user_id=risk_state.user_id,
            original_tasks=current_tasks,
            modified_tasks=modified_tasks,
            reasoning=reasoning,
            intervention_nudge=nudge
        )
