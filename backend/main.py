from fastapi import FastAPI, HTTPException
from core.control_plane import FocusPilotControlPlane
from models.schemas import AdaptivePlan, Task as TaskSchema
from database import get_db
import uvicorn
import opik
from dotenv import load_dotenv
import os
# focuspilot app
load_dotenv()
opik.configure()

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="FocusPilot OS Control Plane")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

control_plane = FocusPilotControlPlane()

# Default user ID for simplified auth-less mode
DEFAULT_USER_ID = "default_user"

# --- Root Endpoint ---

@app.get("/")
async def root():
    return {"message": "FocusPilot OS API is running", "docs": "/docs", "health": "/health"}

# --- Task Endpoints (No Auth Required) ---

@app.post("/tasks", response_model=TaskSchema)
async def add_task(task: TaskSchema):
    """Adds a new task to the system."""
    db = await get_db()
    return await control_plane.add_task(task, db, DEFAULT_USER_ID)

@app.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    """Deletes a task from the system."""
    db = await get_db()
    return await control_plane.delete_task(task_id, db, DEFAULT_USER_ID)

@app.put("/tasks/{task_id}", response_model=TaskSchema)
async def update_task(task_id: str, task: TaskSchema):
    """Updates an existing task."""
    db = await get_db()
    updated = await control_plane.update_task(task_id, task, db, DEFAULT_USER_ID)
    if not updated:
        raise HTTPException(status_code=404, detail="Task not found")
    return updated

@app.post("/tasks/{task_id}/complete")
async def complete_task(task_id: str):
    """Marks a task as completed."""
    db = await get_db()
    return await control_plane.complete_task(task_id, db, DEFAULT_USER_ID)

@app.post("/cycle", response_model=AdaptivePlan)
async def trigger_cycle():
    """Triggers a planning cycle for the default user."""
    db = await get_db()
    return await control_plane.run_cycle(DEFAULT_USER_ID, db)

@app.get("/tasks", response_model=list[TaskSchema])
async def get_tasks():
    """Get all active tasks for user."""
    db = await get_db()
    return await control_plane.get_tasks(DEFAULT_USER_ID, db)

@app.get("/health")
def health():
    return {"status": "active", "version": "0.4.0-no-auth"}

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
