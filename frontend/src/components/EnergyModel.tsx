import React from 'react';
import { Battery, Brain, Activity } from 'lucide-react';
import { EnergyMeter } from './EnergyMeter';

export const EnergyModel: React.FC = () => {
    return (
        <div style={{ padding: '0.5rem' }}>
            <header style={{ marginBottom: '2.5rem' }}>
                <h2>Energy Model</h2>
                <p className="text-sm" style={{ marginTop: '0.5rem' }}>
                    Real-time estimation of cognitive resources.
                </p>
            </header>

            <div className="grid-layout" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-surface" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                        <Battery size={20} color="var(--accent-mint)" />
                        <h3>Physical Battery</h3>
                    </div>
                    <div className="text-2xl" style={{ fontWeight: 700, marginBottom: '0.5rem' }}>85%</div>
                    <p className="text-xs opacity-70">Based on sleep data & activity</p>
                </div>

                <div className="glass-surface" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                        <Brain size={20} color="var(--accent-indigo)" />
                        <h3>Cognitive Load</h3>
                    </div>
                    <div className="text-2xl" style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Medium</div>
                    <p className="text-xs opacity-70">Context switching penalty applied</p>
                </div>
            </div>

            <section className="glass-surface" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Real-time Drain Rate</h3>
                <EnergyMeter />
                <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Activity size={16} />
                        <span className="text-sm">Current depletion rate: <strong>-5% / hour</strong></span>
                    </div>
                </div>
            </section>
        </div>
    );
};
