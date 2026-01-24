import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { AgentHistory } from './components/AgentHistory'
import { EnergyModel } from './components/EnergyModel'
import { FocusPlan } from './components/FocusPlan'
import { PlanReview } from './components/PlanReview'
import { EnergyMeter } from './components/EnergyMeter'
import { ControlCenter } from './components/ControlCenter'
import {
  Shield,
  Settings,
  Zap,
  LayoutDashboard,
  History,
  RefreshCw,
  Plus
} from 'lucide-react'

// Define Task locally for strict typing matching the backend mapping
interface Task {
  id: string;
  title: string;
  priority: number;
  estimatedMinutes: number;
  status: 'active' | 'deferred' | 'completed';
  autonomyDelta?: boolean;
  reason?: string;
  scheduled_start?: string;
}

function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'energy' | 'settings'>('overview')
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [reasoning, setReasoning] = useState<string>("")
  const [nudge, setNudge] = useState<string>("Initializing focus engine...")

  // Add Task State
  const [showAddTask, setShowAddTask] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskMinutes, setNewTaskMinutes] = useState(30)
  const [newTaskPriority, setNewTaskPriority] = useState(2)
  const [newTaskTime, setNewTaskTime] = useState("") // Format: "HH:MM"

  // Review State
  const [isReviewingPlan, setIsReviewingPlan] = useState(false)
  const [proposedTasks, setProposedTasks] = useState<Task[]>([])

  const getHeaders = () => {
    return {
      'Content-Type': 'application/json'
    };
  };

  const fetchTasks = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://focuspilotos.onrender.com';
      const res = await fetch(`${apiUrl}/tasks`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        const mapped: Task[] = data.map((t: any) => ({
          id: t.task_id,
          title: t.title,
          priority: t.priority,
          estimatedMinutes: t.estimated_minutes,
          status: t.status,
          scheduled_start: t.scheduled_start
        }));
        setTasks(mapped);
      }
    } catch (e) {
      console.error("Fetch tasks failed", e);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (!newTaskTitle) {
      setNudge("Please enter a task title.")
      return;
    }

    // Combine today's date with the selected time
    let scheduledStartIso = undefined;
    if (newTaskTime) {
      const now = new Date();
      const [hours, minutes] = newTaskTime.split(':').map(Number);
      const scheduledDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
      scheduledStartIso = scheduledDate.toISOString();
    }

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://focuspilotos.onrender.com';
      const payload = {
        task_id: crypto.randomUUID(),
        title: newTaskTitle,
        priority: newTaskPriority, // 1=High, 3=Low
        estimated_minutes: newTaskMinutes,
        scheduled_start: scheduledStartIso
      }

      setNudge("Adding task to system...")

      const response = await fetch(`${apiUrl}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        // Refresh list
        await fetchTasks();

        // Reset and Feedback
        setShowAddTask(false)
        setNewTaskTitle("")
        setNewTaskTime("")
        setNudge("Task added successfully.")
        setTimeout(() => setNudge("Focus engine active."), 3000)
      } else {
        setNudge("Failed to add task. Check backend connection.")
      }
    } catch (error) {
      console.error("Failed to add task", error)
      setNudge("Network error. Is backend running?")
    }
  }

  const fetchPlan = async () => {
    setLoading(true)
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://focuspilotos.onrender.com';
      const response = await fetch(`${apiUrl}/cycle`, {
        method: 'POST',
        headers: getHeaders()
      })
      const data = await response.json()

      const mappedTasks: Task[] = data.modified_tasks.map((t: any) => ({
        id: t.task_id,
        title: t.title,
        priority: t.priority,
        estimatedMinutes: t.estimated_minutes,
        status: t.title.includes('[DEFERRED]') ? 'deferred' : 'active',
        autonomyDelta: true,
        reason: data.reasoning.split('.')[0],
        scheduled_start: t.scheduled_start
      }))

      setProposedTasks(mappedTasks)
      setReasoning(data.reasoning)
      // Open the review modal instead of applying immediately
      setIsReviewingPlan(true)
      setNudge("New focus plan generated. Please review.")

    } catch (error) {
      console.error("Failed to fetch plan:", error)
      setNudge("Error syncing with FocusPilot. Please check backend.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-container">
      {/* Background Ambience */}
      <div className="energy-glow" style={{ top: '-10%', right: '-5%', width: '40%', height: '40%', backgroundColor: 'var(--accent-mint)' }} />
      <div className="energy-glow" style={{ bottom: '-10%', left: '-5%', width: '30%', height: '40%', backgroundColor: 'var(--accent-indigo)' }} />

      {/* Sidebar */}
      <aside className="sidebar">
        <div>
          <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3.5rem' }}>
            <div style={{ width: '44px', height: '44px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={24} color="var(--accent-mint)" />
            </div>
            <div>
              <h3 style={{ fontWeight: 600 }}>FocusPilot</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '2px' }}>
                <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-mint)', animation: 'pulse 2s infinite' }} />
                <span className="text-xs" style={{ fontWeight: 700, letterSpacing: '0.1em' }}>ACTIVE</span>
              </div>
            </div>
          </header>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <NavItem
              icon={<LayoutDashboard size={20} />}
              label="Overview"
              active={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
            />
            <NavItem
              icon={<History size={20} />}
              label="Agent History"
              active={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
            />
            <NavItem
              icon={<Zap size={20} />}
              label="Energy Model"
              active={activeTab === 'energy'}
              onClick={() => setActiveTab('energy')}
            />
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-surface" style={{ padding: '1.25rem' }}>
            <p className="text-xs tracking-widest" style={{ marginBottom: '0.75rem', fontWeight: 600 }}>Autonomy</p>
            <div style={{ height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '92%' }}
                className="h-full"
                style={{ height: '100%', backgroundColor: 'var(--accent-mint)' }}
              />
            </div>
            <p className="text-xs" style={{ marginTop: '0.75rem' }}>92% Precision</p>
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <NavItem
              icon={<Settings size={20} />}
              label="Control Center"
              active={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
            />
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4rem' }}>
          <div>
            <p className="text-sm" style={{ marginBottom: '0.5rem' }}>{nudge}</p>
            <h1>Your Focus Path.</h1>
          </div>

          <button
            onClick={fetchPlan}
            disabled={loading}
            className="glass-surface"
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', cursor: 'pointer', outline: 'none' }}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Sync Focus</span>
          </button>
        </header>

        <div className="grid-layout">
          <section style={{ gridColumn: 'span 7' }}>
            {activeTab === 'overview' && (
              <>
                <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => setShowAddTask(!showAddTask)}
                    className="glass-surface"
                    style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                  >
                    <Plus size={16} />
                    <span className="text-sm">Add Task</span>
                  </button>
                </div>

                {showAddTask && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-surface"
                    style={{ padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid var(--accent-mint)' }}
                  >
                    <h3 style={{ marginBottom: '1rem' }}>New Task</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <input
                        type="text"
                        placeholder="What needs focus?"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        style={{ background: 'var(--bg-tertiary)', border: 'none', padding: '0.75rem', borderRadius: '8px', color: 'white' }}
                      />
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <select
                          value={newTaskPriority}
                          onChange={(e) => setNewTaskPriority(Number(e.target.value))}
                          style={{ background: 'var(--bg-tertiary)', border: 'none', padding: '0.75rem', borderRadius: '8px', color: 'white', flex: 1 }}
                        >
                          <option value={1}>High Priority</option>
                          <option value={2}>Medium Priority</option>
                          <option value={3}>Low Priority</option>
                        </select>
                        <input
                          type="number"
                          value={newTaskMinutes}
                          onChange={(e) => setNewTaskMinutes(Number(e.target.value))}
                          style={{ background: 'var(--bg-tertiary)', border: 'none', padding: '0.75rem', borderRadius: '8px', color: 'white', width: '100px' }}
                        />
                        <span style={{ alignSelf: 'center', fontSize: '0.8rem' }}>min</span>

                        <input
                          type="time"
                          value={newTaskTime}
                          onChange={(e) => setNewTaskTime(e.target.value)}
                          style={{ background: 'var(--bg-tertiary)', border: 'none', padding: '0.75rem', borderRadius: '8px', color: 'white', fontFamily: 'inherit' }}
                        />
                      </div>
                      <button
                        onClick={addTask}
                        style={{ background: 'var(--accent-mint)', color: 'black', padding: '0.75rem', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
                      >
                        Confirm Task
                      </button>
                    </div>
                  </motion.div>
                )}

                <FocusPlan
                  tasks={tasks}
                  onDelete={async (id) => {
                    const apiUrl = import.meta.env.VITE_API_URL || 'https://focuspilotos.onrender.com';
                    try {
                      const res = await fetch(`${apiUrl}/tasks/${id}`, { method: 'DELETE', headers: getHeaders() });
                      if (res.ok) {
                        setTasks(prev => prev.filter(t => t.id !== id));
                        setNudge("Task deleted.");
                      }
                    } catch (e) {
                      console.error("Delete failed", e);
                      setNudge("Failed to delete task.");
                    }
                  }}
                  onUpdate={async (updatedTask) => {
                    const apiUrl = import.meta.env.VITE_API_URL || 'https://focuspilotos.onrender.com';
                    try {
                      const payload = {
                        task_id: updatedTask.id,
                        title: updatedTask.title,
                        priority: updatedTask.priority,
                        estimated_minutes: updatedTask.estimatedMinutes,
                        scheduled_start: updatedTask.scheduled_start
                      };
                      const res = await fetch(`${apiUrl}/tasks/${updatedTask.id}`, {
                        method: 'PUT',
                        headers: getHeaders(),
                        body: JSON.stringify(payload)
                      });
                      if (res.ok) {
                        setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
                        setNudge("Task updated.");
                      }
                    } catch (e) {
                      console.error("Update failed", e);
                      setNudge("Failed to update task.");
                    }
                  }}
                />
              </>
            )}
            {activeTab === 'history' && <AgentHistory />}
            {activeTab === 'energy' && <EnergyModel />}
            {activeTab === 'settings' && <ControlCenter />}
          </section>

          {/* Plan Review Modal */}
          {isReviewingPlan && (
            <>
              <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 90 }} />
              <PlanReview
                currentTasks={tasks}
                proposedTasks={proposedTasks}
                reasoning={reasoning}
                onCancel={() => setIsReviewingPlan(false)}
                onApply={async (finalTasks) => {
                  // Here we should probably sync these changes back to the server
                  // For now, let's update local state and conceptually "accept" them.
                  // Real implementation would batch update tasks.

                  // Simulating applying changes:
                  setTasks(finalTasks);
                  setIsReviewingPlan(false);
                  setNudge("Focus plan applied successfully.");
                }}
              />
            </>
          )}

          <aside style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            <EnergyMeter />

            <div className="glass-surface">
              <p className="text-xs tracking-widest" style={{ marginBottom: '1.5rem', fontWeight: 600 }}>System State</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <AgentObservation
                  title="Cognitive Shift"
                  content={reasoning || "Observing focus baseline..."}
                  severity="neutral"
                />
                <AgentObservation
                  title="Context Guard"
                  content="Automatic window shielding active. Reducing notification pressure."
                  severity="safe"
                />
              </div>
            </div>
          </aside>
        </div>
      </main>

      <style>{`
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}
      </style>
    </div>
  )
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <div className={`nav-item ${active ? 'active' : ''}`} onClick={onClick} style={{ cursor: 'pointer' }}>
      {icon}
      <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{label}</span>
    </div>
  )
}

function AgentObservation({ title, content, severity }: { title: string, content: string, severity: 'safe' | 'warning' | 'neutral' }) {
  const color = severity === 'safe' ? 'var(--accent-mint)' : severity === 'warning' ? 'var(--accent-rose)' : 'var(--accent-indigo)'
  return (
    <div className="risk-item">
      <div className="risk-dot" style={{ backgroundColor: color }} />
      <div>
        <p style={{ fontSize: '0.85rem', fontWeight: 600, margin: 0 }}>{title}</p>
        <p className="text-xs" style={{ marginTop: '0.25rem', lineHeight: 1.5 }}>{content}</p>
      </div>
    </div>
  )
}

export default App
