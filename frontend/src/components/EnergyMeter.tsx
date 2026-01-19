import React from 'react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Zap } from 'lucide-react';

const mockData = [
    { time: '9am', energy: 0.82, demand: 0.2 },
    { time: '10am', energy: 0.88, demand: 0.45 },
    { time: '11am', energy: 0.72, demand: 0.85 },
    { time: '12pm', energy: 0.55, demand: 0.92 },
    { time: '1pm', energy: 0.42, demand: 0.55 },
    { time: '2pm', energy: 0.48, demand: 0.25 },
    { time: '3pm', energy: 0.68, demand: 0.35 },
    { time: '4pm', energy: 0.62, demand: 0.58 },
];

export const EnergyMeter: React.FC = () => {
    return (
        <div className="glass-surface" style={{ padding: '2rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <Zap size={14} color="var(--accent-amber)" />
                        <span className="text-xs tracking-widest" style={{ fontWeight: 700 }}>Energy Wave</span>
                    </div>
                    <h3 style={{ fontSize: '1.25rem' }}>Optimal Flow</h3>
                </div>

                <div style={{ textAlign: 'right' }}>
                    <p className="text-xs tracking-widest" style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Stability</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--accent-mint)' }}>84%</p>
                </div>
            </header>

            <div style={{ height: '180px', width: '100%', margin: '1rem 0' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mockData}>
                        <defs>
                            <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--accent-mint)" stopOpacity={0.15} />
                                <stop offset="95%" stopColor="var(--accent-mint)" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="demandGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--accent-indigo)" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="var(--accent-indigo)" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="time" hide />
                        <YAxis hide domain={[0, 1]} />
                        <Tooltip
                            contentStyle={{
                                background: 'rgba(13, 13, 14, 0.95)',
                                border: '1px solid var(--glass-border)',
                                borderRadius: '12px',
                                backdropFilter: 'blur(10px)',
                            }}
                            itemStyle={{ fontSize: '12px', fontWeight: '500' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="energy"
                            stroke="var(--accent-mint)"
                            fill="url(#energyGradient)"
                            strokeWidth={2.5}
                            isAnimationActive={true}
                        />
                        <Area
                            type="monotone"
                            dataKey="demand"
                            stroke="var(--accent-indigo)"
                            fill="url(#demandGradient)"
                            strokeWidth={1.5}
                            strokeDasharray="4 4"
                            isAnimationActive={true}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <footer style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-mint)' }} />
                    <span className="text-xs" style={{ fontWeight: 500 }}>Resilient Capability</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', border: '1px dashed var(--accent-indigo)' }} />
                    <span className="text-xs" style={{ fontWeight: 500 }}>Cognitive Pressure</span>
                </div>
            </footer>
        </div>
    );
};
