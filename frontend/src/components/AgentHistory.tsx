import React from 'react';
import { History, AlertTriangle } from 'lucide-react';

interface AgentLog {
    id: string;
    timestamp: string;
    trigger: string;
    action: string;
    outcome: string;
}

const MOCK_LOGS: AgentLog[] = [
    {
        id: '1',
        timestamp: '10:45 AM',
        trigger: 'High Fragmentation (15 window switches/min)',
        action: 'Enabled Context Guard',
        outcome: 'Notifications muted for 30m'
    },
    {
        id: '2',
        timestamp: '09:30 AM',
        trigger: 'Meeting Overload (3 back-to-back)',
        action: 'Load Shedding',
        outcome: 'Moved "Review PRs" to Afternoon'
    },
    {
        id: '3',
        timestamp: '08:00 AM',
        trigger: 'Routine Check',
        action: 'Plan Generation',
        outcome: 'Daily schedule derived from calendar'
    }
];

export const AgentHistory: React.FC = () => {
    return (
        <div style={{ padding: '0.5rem' }}>
            <header style={{ marginBottom: '2.5rem' }}>
                <h2>Agent History</h2>
                <p className="text-sm" style={{ marginTop: '0.5rem' }}>
                    Log of autonomous decisions made by FocusPilot.
                </p>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {MOCK_LOGS.map((log) => (
                    <div key={log.id} className="glass-surface" style={{ padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ background: 'var(--bg-tertiary)', padding: '0.5rem', borderRadius: '8px' }}>
                            <History size={16} />
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '0.5rem' }}>
                                <span style={{ fontWeight: 600 }}>{log.action}</span>
                                <span className="text-xs" style={{ opacity: 0.7 }}>{log.timestamp}</span>
                            </div>
                            <p className="text-sm" style={{ marginBottom: '0.5rem' }}>{log.outcome}</p>
                            <div className="text-xs" style={{ opacity: 0.6, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <AlertTriangle size={12} />
                                Trigger: {log.trigger}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
