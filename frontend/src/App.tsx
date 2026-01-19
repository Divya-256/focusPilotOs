import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FocusPlan } from './components/FocusPlan'
import { EnergyMeter } from './components/EnergyMeter'
import {
  Shield,
  Settings,
  Zap,
  LayoutDashboard,
  History,
  LifeBuoy,
  RefreshCw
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
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [reasoning, setReasoning] = useState<string>("")
  const [nudge, setNudge] = useState<string>("Initializing focus engine...")

  const fetchPlan = async () => {
    setLoading(true)
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/cycle/user_001`, {
        method: 'POST',
      })
      const data = await response.json()

      const mappedTasks: Task[] = data.modified_tasks.map((t: any) => ({
        id: t.task_id,
        title: t.title,
        priority: t.priority,
        estimatedMinutes: t.estimated_minutes,
        status: t.title.includes('[DEFERRED]') ? 'deferred' : 'active',
        autonomyDelta: true,
        reason: data.reasoning.split('.')[0]
      }))

      setTasks(mappedTasks)
      setReasoning(data.reasoning)
      setNudge(data.intervention_nudge)
    } catch (error) {
      console.error("Failed to fetch plan:", error)
      setNudge("Error syncing with FocusPilot. Please check backend.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlan()
  }, [])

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
            <NavItem icon={<LayoutDashboard size={20} />} label="Overview" active />
            <NavItem icon={<History size={20} />} label="Agent History" />
            <NavItem icon={<Zap size={20} />} label="Energy Model" />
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
            <NavItem icon={<Settings size={20} />} label="Control Center" />
            <NavItem icon={<LifeBuoy size={20} />} label="Docs" />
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
            <FocusPlan tasks={tasks} />
          </section>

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
      `}</style>
    </div>
  )
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`nav-item ${active ? 'active' : ''}`}>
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
