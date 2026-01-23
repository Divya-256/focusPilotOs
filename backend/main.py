from fastapi import FastAPI
from core.control_plane import FocusPilotControlPlane
from models.schemas import AdaptivePlan, Task
import uvicorn
import opik
from dotenv import load_dotenv
import os
import opik

load_dotenv()

# Configure Opik for tracing
# This will use COMET_API_KEY and other vars from .env
opik.configure()

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="FocusPilot OS Control Plane")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

control_plane = FocusPilotControlPlane()

@app.post("/tasks", response_model=Task)
async def add_task(task: Task):
    """Adds a new task to the system."""
    return control_plane.add_task(task)

@app.post("/cycle/{user_id}", response_model=AdaptivePlan)
async def trigger_cycle(user_id: str):
    """Triggers a planning cycle for a given user."""
    # Note: Opik will automatically capture traces if configured via ENV
    return control_plane.run_cycle(user_id)

@app.get("/health")
def health():
    return {"status": "active", "version": "0.1.0-mvp"}

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
