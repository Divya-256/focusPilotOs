import React, { useState } from 'react';
import { Settings, Cpu, Activity, Database } from 'lucide-react';

export const ControlCenter: React.FC = () => {
    const [autonomyLevel, setAutonomyLevel] = useState(75);
    const [selectedModel, setSelectedModel] = useState('gemini-flash-latest');

    return (
        <div className="space-y-8">
            <header>
                <h2 className="flex items-center gap-3">
                    <Settings className="text-accent-indigo" />
                    Control Center
                </h2>
                <p className="text-sm mt-2">Manage the FocusPilot OS core parameters and AI guardrails.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* AI Configuration */}
                <section className="glass-surface p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <Cpu className="text-accent-mint" size={20} />
                        <h3>Logic Engine</h3>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs tracking-widest text-text-tertiary block mb-2">PRIMARY MODEL</label>
                            <select
                                value={selectedModel}
                                onChange={(e) => setSelectedModel(e.target.value)}
                                className="w-full bg-bg-tertiary p-3 rounded-xl border border-glass-border text-sm"
                            >
                                <option value="gemini-flash-latest">Gemini 1.5 Flash (Performance)</option>
                                <option value="gemini-pro-latest">Gemini 1.5 Pro (Reasoning)</option>
                                <option value="gemini-2.0-flash">Gemini 2.0 Flash (Latest)</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-xs tracking-widest text-text-tertiary block mb-2">AUTONOMY LEVEL</label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={autonomyLevel}
                                onChange={(e) => setAutonomyLevel(parseInt(e.target.value))}
                                className="w-full accent-accent-mint mt-2"
                            />
                            <div className="flex justify-between text-xs mt-2">
                                <span>Co-pilot (0%)</span>
                                <span className="text-accent-mint font-bold">{autonomyLevel}%</span>
                                <span>Autonomous (100%)</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* System Health */}
                <section className="glass-surface p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <Activity className="text-accent-rose" size={20} />
                        <h3>System Integrity</h3>
                    </div>

                    <div className="space-y-4">
                        <HealthItem label="API Connection" status="healthy" />
                        <HealthItem label="Gemini API" status="healthy" />
                        <HealthItem label="Opik Tracing" status="healthy" />
                        <HealthItem label="Cognitive Cache" status="warning" message="Cache size 1.2GB" />
                    </div>
                </section>

                {/* Observability Data */}
                <section className="glass-surface p-6 md:col-span-2">
                    <div className="flex items-center gap-3 mb-6">
                        <Database className="text-accent-amber" size={20} />
                        <h3>Observability Context</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 bg-bg-tertiary rounded-xl border border-glass-border">
                            <p className="text-xs text-text-tertiary mb-1">PROJECT NAME</p>
                            <p className="font-mono text-sm">focus-pilot-os</p>
                        </div>
                        <div className="p-4 bg-bg-tertiary rounded-xl border border-glass-border">
                            <p className="text-xs text-text-tertiary mb-1">ACTIVE TRACES</p>
                            <p className="font-mono text-sm">1,242</p>
                        </div>
                        <div className="p-4 bg-bg-tertiary rounded-xl border border-glass-border">
                            <p className="text-xs text-text-tertiary mb-1">EVALUATION JOBS</p>
                            <p className="font-mono text-sm">Running</p>
                        </div>
                    </div>
                </section>
            </div>

            <style>{`
                .space-y-8 > * + * { margin-top: 2rem; }
                .space-y-4 > * + * { margin-top: 1rem; }
                .grid { display: grid; }
                .gap-6 { gap: 1.5rem; }
                .gap-4 { gap: 1rem; }
                .p-6 { padding: 1.5rem; }
                .p-4 { padding: 1rem; }
                .mb-6 { margin-bottom: 1.5rem; }
                .mb-2 { margin-bottom: 0.5rem; }
                .mt-2 { margin-top: 0.5rem; }
                .block { display: block; }
                .accent-accent-mint { accent-color: var(--accent-mint); }
            `}</style>
        </div>
    );
};

const HealthItem: React.FC<{ label: string, status: 'healthy' | 'warning' | 'error', message?: string }> = ({ label, status, message }) => {
    const color = status === 'healthy' ? 'var(--accent-mint)' : status === 'warning' ? 'var(--accent-amber)' : 'var(--accent-rose)';
    return (
        <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{label}</span>
            <div className="flex items-center gap-2">
                {message && <span className="text-[10px] text-text-tertiary uppercase">{message}</span>}
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }} />
            </div>
        </div>
    );
};
