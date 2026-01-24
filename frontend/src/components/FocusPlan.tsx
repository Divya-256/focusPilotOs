import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle2, Sparkles, Trash2, Edit2, Save, X } from 'lucide-react';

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

interface FocusPlanProps {
    tasks: Task[];
    onDelete?: (id: string) => void;
    onUpdate?: (task: Task) => void;
}

export const FocusPlan: React.FC<FocusPlanProps> = ({ tasks, onDelete, onUpdate }) => {
    const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Task>>({});

    const handleExpand = (task: Task) => {
        if (expandedTaskId === task.id) {
            setExpandedTaskId(null);
            setEditForm({});
        } else {
            setExpandedTaskId(task.id);
            setEditForm(task);
        }
    };

    const handleSave = () => {
        if (expandedTaskId && onUpdate && editForm.id) {
            // Reconstruct the task object effectively
            const originalTask = tasks.find(t => t.id === expandedTaskId);
            if (originalTask) {
                onUpdate({ ...originalTask, ...editForm } as Task);
                setExpandedTaskId(null);
            }
        }
    };

    const formatTime = (isoString?: string) => {
        if (!isoString) return null;
        const date = new Date(isoString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div style={{ padding: '0.5rem' }}>
            <header style={{ marginBottom: '2.5rem' }}>
                <h2>Focus Stack</h2>
                <p className="text-sm" style={{ marginTop: '0.5rem' }}>
                    Prioritized based on current cognitive resilience.
                </p>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <AnimatePresence mode="popLayout">
                    {tasks.map((task, index) => {
                        const isExpanded = expandedTaskId === task.id;
                        return (
                            <motion.div
                                key={task.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: index * 0.05 }}
                                className="glass-surface"
                                style={{
                                    padding: '1.25rem 1.5rem',
                                    opacity: task.status === 'deferred' ? 0.4 : 1,
                                    border: isExpanded ? '1px solid var(--accent-mint)' : 'none',
                                    cursor: isExpanded ? 'default' : 'pointer'
                                }}
                                onClick={() => !isExpanded && handleExpand(task)}
                            >
                                {isExpanded ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} onClick={(e) => e.stopPropagation()}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Edit2 size={16} className="text-xs" />
                                            <span className="text-xs" style={{ fontWeight: 600 }}>EDIT MODE</span>
                                        </div>
                                        <input
                                            value={editForm.title || ''}
                                            onChange={e => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                                            style={{ background: 'var(--bg-tertiary)', border: 'none', padding: '0.5rem', borderRadius: '6px', color: 'white', fontSize: '1rem', width: '100%' }}
                                        />
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <div style={{ flex: 1 }}>
                                                <label className="text-xs" style={{ display: 'block', marginBottom: '0.25rem' }}>Duration (min)</label>
                                                <input
                                                    type="number"
                                                    value={editForm.estimatedMinutes || 0}
                                                    onChange={e => setEditForm(prev => ({ ...prev, estimatedMinutes: Number(e.target.value) }))}
                                                    style={{ background: 'var(--bg-tertiary)', border: 'none', padding: '0.5rem', borderRadius: '6px', color: 'white', width: '100%' }}
                                                />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <label className="text-xs" style={{ display: 'block', marginBottom: '0.25rem' }}>Priority</label>
                                                <select
                                                    value={editForm.priority || 2}
                                                    onChange={(e) => setEditForm(prev => ({ ...prev, priority: Number(e.target.value) }))}
                                                    style={{ background: 'var(--bg-tertiary)', border: 'none', padding: '0.5rem', borderRadius: '6px', color: 'white', width: '100%' }}
                                                >
                                                    <option value={1}>High</option>
                                                    <option value={2}>Medium</option>
                                                    <option value={3}>Low</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                                            <button onClick={() => setExpandedTaskId(null)} style={{ background: 'transparent', border: '1px solid var(--glass-border)', color: 'white', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <X size={14} /> Cancel
                                            </button>
                                            <button onClick={handleSave} style={{ background: 'var(--accent-mint)', border: 'none', color: 'black', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <Save size={14} /> Save
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                                            <div style={{
                                                width: '6px',
                                                height: '6px',
                                                borderRadius: '50%',
                                                backgroundColor: task.priority === 1 ? 'var(--accent-rose)' : 'var(--accent-mint)'
                                            }} />

                                            <div>
                                                <h3 style={{ color: 'var(--text-primary)', opacity: 0.9 }}>{task.title}</h3>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                        <Clock size={12} className="text-xs" />
                                                        <span className="text-xs" style={{ fontWeight: 500 }}>{task.estimatedMinutes}m</span>
                                                    </div>

                                                    {task.scheduled_start && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', opacity: 0.7 }}>
                                                            <span className="text-xs">at {formatTime(task.scheduled_start)}</span>
                                                        </div>
                                                    )}

                                                    {task.autonomyDelta && (
                                                        <div style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.4rem',
                                                            background: 'rgba(52, 211, 153, 0.05)',
                                                            padding: '2px 8px',
                                                            borderRadius: '10px',
                                                            border: '1px solid rgba(52, 211, 153, 0.1)'
                                                        }}>
                                                            <Sparkles size={10} color="var(--accent-mint)" />
                                                            <span style={{ fontSize: '10px', color: 'var(--accent-mint)', fontWeight: 700 }}>AI OPTIMIZED</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            {task.status === 'completed' && (
                                                <CheckCircle2 size={20} color="var(--accent-mint)" />
                                            )}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (onDelete) onDelete(task.id);
                                                }}
                                                className="btn-icon"
                                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px', opacity: 0.6, transition: 'opacity 0.2s' }}
                                                onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                                                onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.6')}
                                            >
                                                <Trash2 size={16} color="var(--accent-rose)" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
};
