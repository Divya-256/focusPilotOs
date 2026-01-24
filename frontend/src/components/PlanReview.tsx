import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, X, ArrowRightCircle } from 'lucide-react';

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

interface PlanReviewProps {
    currentTasks: Task[];
    proposedTasks: Task[];
    reasoning: string;
    onApply: (approvedTasks: Task[]) => void;
    onCancel: () => void;
}

export const PlanReview: React.FC<PlanReviewProps> = ({ currentTasks, proposedTasks, reasoning, onApply, onCancel }) => {
    // Track which proposed changes are accepted. Key is task ID.
    // True = accept proposed (default), False = reject (keep original/ignore)
    const [acceptedChanges, setAcceptedChanges] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        proposedTasks.forEach(t => initial[t.id] = true);
        return initial;
    });

    // Helper to diff tasks
    const getDiff = (current: Task | undefined, proposed: Task) => {
        if (!current) return { type: 'new', changes: [] };

        const changes: string[] = [];
        if (current.scheduled_start !== proposed.scheduled_start) changes.push('time');
        if (current.priority !== proposed.priority) changes.push('priority');
        if (current.status !== proposed.status) changes.push('status');

        return { type: 'modification', changes };
    };

    const formatTime = (isoString?: string) => {
        if (!isoString) return 'Not scheduled';
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const handleToggle = (taskId: string) => {
        setAcceptedChanges(prev => ({ ...prev, [taskId]: !prev[taskId] }));
    };

    const handleConfirm = () => {
        // Construct final list
        // 1. Start with proposed tasks that were accepted
        // 2. For rejected tasks, revert to original logic (if existed) or drop (if new)

        const finalTasks: Task[] = [];

        // We'll iterate through proposed. If accepted, use proposed.
        // If rejected, find original. If original exists, use that.
        // Also need to consider deleted tasks? (Not in this MVP scope, assuming safe updates)

        proposedTasks.forEach(pTask => {
            if (acceptedChanges[pTask.id]) {
                finalTasks.push(pTask);
            } else {
                const original = currentTasks.find(t => t.id === pTask.id);
                if (original) {
                    finalTasks.push(original);
                }
            }
        });

        onApply(finalTasks);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-surface"
            style={{
                position: 'fixed',
                top: '5%',
                left: '50%',
                translateX: '-50%',
                width: '90%',
                maxWidth: '600px',
                height: '80vh',
                zIndex: 100,
                border: '1px solid var(--accent-mint)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }}
        >
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.4)' }}>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <SparklesIcon /> AI Optimization Review
                </h2>
                <p className="text-sm" style={{ opacity: 0.8 }}>{reasoning}</p>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {proposedTasks.map(pTask => {
                    const current = currentTasks.find(t => t.id === pTask.id);
                    const diff = getDiff(current, pTask);
                    const isAccepted = acceptedChanges[pTask.id];

                    if (!current && diff.type !== 'new') return null; // Should not happen with current logic

                    return (
                        <div
                            key={pTask.id}
                            style={{
                                padding: '1rem',
                                background: isAccepted ? 'rgba(52, 211, 153, 0.05)' : 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '8px',
                                border: isAccepted ? '1px solid rgba(52, 211, 153, 0.3)' : '1px solid transparent',
                                opacity: isAccepted ? 1 : 0.6
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <h4 style={{ fontWeight: 600 }}>{pTask.title}</h4>
                                <button
                                    onClick={() => handleToggle(pTask.id)}
                                    style={{
                                        background: isAccepted ? 'var(--accent-mint)' : 'var(--bg-tertiary)',
                                        color: isAccepted ? 'black' : 'white',
                                        border: 'none',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.25rem'
                                    }}
                                >
                                    {isAccepted ? <Check size={12} /> : <X size={12} />}
                                    {isAccepted ? 'Keep Change' : 'Reject'}
                                </button>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem' }}>
                                {diff.changes.includes('time') || diff.type === 'new' ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ textDecoration: 'line-through', opacity: 0.5 }}>
                                            {current?.scheduled_start ? formatTime(current.scheduled_start) : 'Unscheduled'}
                                        </div>
                                        <ArrowRight size={14} color="var(--accent-mint)" />
                                        <div style={{ color: 'var(--accent-mint)', fontWeight: 600 }}>
                                            {formatTime(pTask.scheduled_start)}
                                        </div>
                                    </div>
                                ) : (
                                    <span style={{ opacity: 0.6 }}>Time unchanged</span>
                                )}

                                {diff.changes.includes('status') && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
                                        <span style={{ opacity: 0.5 }}>{current?.status}</span>
                                        <ArrowRight size={14} color="var(--accent-rose)" />
                                        <span style={{ color: 'var(--accent-rose)', fontWeight: 600 }}>{pTask.status}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'flex-end', gap: '1rem', background: 'rgba(0,0,0,0.4)' }}>
                <button onClick={onCancel} style={{ background: 'transparent', border: '1px solid var(--glass-border)', padding: '0.75rem 1.5rem', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>
                    Cancel
                </button>
                <button
                    onClick={handleConfirm}
                    style={{
                        background: 'var(--accent-mint)',
                        border: 'none',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '8px',
                        color: 'black',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    Apply Focus Plan <ArrowRightCircle size={18} />
                </button>
            </div>
        </motion.div>
    );
};

function SparklesIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-mint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" /></svg>
    )
}
