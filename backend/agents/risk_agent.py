import opik
from models.schemas import BehaviorLog, RiskState
from datetime import datetime

class RiskAgent:
    def __init__(self):
        self.dataset_name = "focus_pilot_risk"

    @opik.track()
    def analyze_log(self, log: BehaviorLog) -> RiskState:
        """Analyze a behavior log to derive risk scores based on heuristics."""
        activities = log.activities
        
        # Heuristic 1: Context Switching
        window_focus_events = [a for a in activities if a.activity_type == "window_focus"]
        # Simple count for now: more than 10 switches in the log period is high fragmentation
        fragmentation_score = min(len(window_focus_events) / 15.0, 1.0)
        
        # Heuristic 2: Meeting Load
        calendar_events = [a for a in activities if a.activity_type == "calendar_event"]
        total_meeting_mins = sum(a.metadata.get("duration_minutes", 0) for a in calendar_events)
        # More than 60 mins of meetings in a short window is high overload
        overload_score = min(total_meeting_mins / 60.0, 1.0)
        
        detected_anomalies = []
        if fragmentation_score > 0.7:
            detected_anomalies.append("Extreme context switching detected.")
        if overload_score > 0.8:
            detected_anomalies.append("Meeting density is unsustainably high.")
            
        state = RiskState(
            user_id=log.user_id,
            overload_score=overload_score,
            fragmentation_score=fragmentation_score,
            detected_anomalies=detected_anomalies,
            timestamp=datetime.now()
        )

        # Log metrics directly to Opik trace for online monitoring
        opik.opik_context.update_current_trace(feedback_scores=[
            {"name": "input_overload", "value": overload_score},
            {"name": "input_fragmentation", "value": fragmentation_score}
        ])

        return state
