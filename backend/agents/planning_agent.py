import opik
from opik.integrations.genai import track_genai
import google.genai
from datetime import datetime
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
        
        opik.opik_context.update_current_span(tags=["planning-v1", self.model_name, "adaptive-cycle"])
        
        risk_str = f"Overload: {risk_state.overload_score}, Fragmentation: {risk_state.fragmentation_score}, Anomalies: {risk_state.detected_anomalies}"
        tasks_str = json.dumps([t.dict() for t in current_tasks], indent=2, default=str)
        
        current_time = datetime.now()
        prompt = f"""
        You are the Planning Agent for FocusPilot OS. Your goal is to optimize the user's schedule to reduce burnout and improve focus.

        Current Time: {current_time.strftime("%H:%M")}
        Date: {current_time.date()}
        
        System State:
        - Risk Metrics: {risk_str}
        - Current Task List: {tasks_str}
        
        Task:
        1. Analyze the risk state and task list.
        2. Assign a specific 'scheduled_start' (ISO 8601 string, e.g. "{current_time.date()}T14:30:00") for EVERY task.
           - CRITICAL: If a task ALREADY has a 'scheduled_start' set by the user, TRY TO RESPECT IT unless it causes a major conflict (overlap) or burnout risk. If you must change it, move it as little as possible or explain why.
           - If a task has no time, assign one based on priority and available slots.
           - Ensure tasks do not overlap. Add buffer breaks if overload > 0.6.
        3. If risk is high, you may suggest deferring low priority tasks.
        
        Return a VALID JSON object (no markdown formatting) with this structure:
        {{
            "reasoning": "Brief explanation of your changes...",
            "nudge": "Short message to the user...",
            "modified_tasks": [List of task objects with updated 'scheduled_start']
        }}
        """

        try:
            # Call Gemini through the tracked client
            response = self.gemini_client.models.generate_content(
                model=self.model_name,
                contents=prompt
            )
            
            raw_text = response.text
            # Clean markdown code fences if present
            cleaned_text = raw_text.strip()
            if cleaned_text.startswith("```"):
                cleaned_text = cleaned_text.split("\n", 1)[1]
                if cleaned_text.endswith("```"):
                    cleaned_text = cleaned_text.rsplit("\n", 1)[0]
                # Remove specific 'json' language identifier if present
                if cleaned_text.startswith("json"):
                    cleaned_text = cleaned_text[4:]
            
            data = json.loads(cleaned_text)
            
            modified_tasks_data = data.get("modified_tasks", [])
            modified_tasks = []
            for t_data in modified_tasks_data:
                # Ensure we map back to Task objects, preserving IDs
                # We trust the LLM to return valid dicts, but let's be safe
                if "task_id" in t_data:
                    modified_tasks.append(Task(**t_data))
            
            # Fallback if LLM returns empty list but we have input tasks (safety)
            if not modified_tasks and current_tasks:
                 modified_tasks = current_tasks

            return AdaptivePlan(
                user_id=risk_state.user_id,
                original_tasks=current_tasks,
                modified_tasks=modified_tasks,
                reasoning=data.get("reasoning", "Optimized by FocusPilot AI."),
                intervention_nudge=data.get("nudge", "Here is your optimized plan.")
            )

        except Exception as e:
            print(f"Planning Agent Error: {e}")
            return self._heuristic_fallback(risk_state, current_tasks, current_time)

    def _heuristic_fallback(self, risk_state: RiskState, current_tasks: List[Task], current_time: datetime) -> AdaptivePlan:
        """Fallback logic if LLM fails."""
        reasoning = f"Optimizing schedule for energy. High load detected ({risk_state.overload_score*100:.0f}%)."
        if risk_state.overload_score < 0.3:
            reasoning = "Energy levels optimal. Scheduling deep work blocks."

        nudge = "I've arranged your tasks match your energy curve. (Offline Mode)"
        
        modified_tasks = []
        current_schedule_time = current_time
        # Round up to next 15 min
        if current_schedule_time.minute % 15 != 0:
            current_schedule_time = current_schedule_time.replace(minute=(current_schedule_time.minute // 15 + 1) * 15 % 60, second=0, microsecond=0)
            if current_schedule_time.minute == 0:
                 current_schedule_time = current_schedule_time.replace(hour=current_schedule_time.hour + 1)

        for t in current_tasks:
            new_task = t.copy()
            # If user already has a time, keep it in fallback mode? 
            # Or just overwrite to ensure valid schedule?
            # Let's simple overwrite for safety in fallback
            if not new_task.scheduled_start:
                new_task.scheduled_start = current_schedule_time.isoformat()
                from datetime import timedelta
                current_schedule_time += timedelta(minutes=t.estimated_minutes + 5)
            else:
                 # If it has a start time, leaving it alone might overlap, but it's safer than destroying user intent in fallback
                 pass
            modified_tasks.append(new_task)
            
        return AdaptivePlan(
            user_id=risk_state.user_id,
            original_tasks=current_tasks,
            modified_tasks=modified_tasks,
            reasoning=reasoning,
            intervention_nudge=nudge
        )
