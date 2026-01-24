import opik
from opik.evaluation import metrics
import google.genai
import json
from models.schemas import AdaptivePlan, RiskState
from typing import List

class CognitiveEvaluator:
    def __init__(self, model="gemini-flash-latest"):
        self.client = google.genai.Client()
        self.model_name = model

    @opik.track()
    def evaluate_plan(self, risk_state: RiskState, plan: AdaptivePlan):
        """
        LLM-as-a-judge to evaluate if the proposed plan actually addresses the cognitive risk.
        """
        
        eval_prompt = f"""
        You are a Cognitive Science Expert auditing an AI Planning Agent.
        
        USER CONTEXT (Risk State):
        - Overload Score: {risk_state.overload_score}
        - Fragmentation Score: {risk_state.fragmentation_score}
        - Anomalies: {risk_state.detected_anomalies}
        
        PROPOSED PLAN:
        - Reasoning: {plan.reasoning}
        - Adjustments: {[t.title for t in plan.modified_tasks]}
        
        EVALUATION CRITERIA:
        1. Resilience (0.0 - 1.0): Does the plan effectively reduce the risk of burnout? 
        2. Feasibility (0.0 - 1.0): Are the time slots realistic?
        3. Alignment (0.0 - 1.0): Does the change match the detected risk (e.g., if fragmented, did it consolidate work)?

        Return a JSON object:
        {{
            "resilience_score": float,
            "feasibility_score": float,
            "alignment_score": float,
            "brief_critique": "string"
        }}
        """

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=eval_prompt
            )
            
            cleaned_text = response.text.strip()
            if cleaned_text.startswith("```json"):
                cleaned_text = cleaned_text[7:-3]
            elif cleaned_text.startswith("```"):
                cleaned_text = cleaned_text[3:-3]
            
            results = json.loads(cleaned_text)
            
            # Log results to Opik as manual scores/metadata for this trace
            opik.opik_context.update_current_trace(
                feedback_scores=[
                    {"name": "cognitive_resilience", "value": results.get("resilience_score", 0)},
                    {"name": "plan_feasibility", "value": results.get("feasibility_score", 0)},
                    {"name": "risk_alignment", "value": results.get("alignment_score", 0)}
                ],
                tags=["evaluation", "llm-judge"]
            )
                
            return results

        except Exception as e:
            print(f"Evaluation Error: {e}")
            return None
