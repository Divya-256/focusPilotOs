import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle2, Sparkles } from 'lucide-react';

interface Task {
    id: string;
    title: string;
    priority: number;
    estimatedMinutes: number;
    status: 'active' | 'deferred' | 'completed';
    autonomyDelta?: boolean;
    reason?: string;
}

interface FocusPlanProps {
    tasks: Task[];
}

export const FocusPlan: React.FC<FocusPlanProps> = ({ tasks }) => {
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
                    {tasks.map((task, index) => (
                        <motion.div
                            key={task.id}
                            layout
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="glass-surface"
                            style={{ padding: '1.25rem 1.5rem', opacity: task.status === 'deferred' ? 0.4 : 1 }}
                        >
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

                                {task.status === 'completed' ? (
                                    <CheckCircle2 size={20} color="var(--accent-mint)" />
                                ) : null}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};
