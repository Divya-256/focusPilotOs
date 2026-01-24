import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

interface AuthProps {
    onLogin: (token: string) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const apiUrl = import.meta.env.VITE_API_URL || 'https://focuspilotos.onrender.com';

        try {
            if (isLogin) {
                const formData = new FormData();
                formData.append('username', email);
                formData.append('password', password);

                const res = await fetch(`${apiUrl}/token`, {
                    method: 'POST',
                    body: formData,
                });

                if (!res.ok) throw new Error("Invalid credentials");

                const data = await res.json();
                localStorage.setItem('focuspilot_token', data.access_token);
                onLogin(data.access_token);
            } else {
                // Signup
                const res = await fetch(`${apiUrl}/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                if (!res.ok) {
                    const errData = await res.json();
                    throw new Error(errData.detail || "Signup failed");
                }

                // Auto-login after signup
                setIsLogin(true);
                // Ideally directly log in, but for now switch to login view or auto-submit
                setError("Account created! Please log in.");
                setLoading(false);
                return;
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'radial-gradient(circle at 50% 10%, #1a1a1a, black)' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-surface"
                style={{ padding: '3rem', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1.5rem', border: '1px solid var(--glass-border)' }}
            >
                <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    <div style={{
                        margin: '0 auto 1.5rem',
                        width: '60px',
                        height: '60px',
                        background: 'var(--glass-bg)',
                        border: '1px solid var(--accent-mint)',
                        borderRadius: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 20px rgba(52, 211, 153, 0.2)'
                    }}>
                        <Shield size={32} color="var(--accent-mint)" />
                    </div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>FocusPilot OS</h1>
                    <p style={{ opacity: 0.6 }}>Cognitive Orchestration Layer</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    <div style={{ position: 'relative' }}>
                        <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white' }}
                        />
                    </div>

                    <div style={{ position: 'relative' }}>
                        <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white' }}
                        />
                    </div>

                    {error && <p style={{ color: 'var(--accent-rose)', fontSize: '0.9rem', textAlign: 'center' }}>{error}</p>}

                    <button
                        disabled={loading}
                        style={{
                            background: 'var(--accent-mint)',
                            color: 'black',
                            padding: '0.875rem',
                            borderRadius: '8px',
                            fontWeight: 600,
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '0.5rem',
                            marginTop: '0.5rem'
                        }}
                    >
                        {loading ? 'Processing...' : (isLogin ? 'Initialize Session' : 'Create Account')}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <div style={{ textAlign: 'center', fontSize: '0.9rem', opacity: 0.7, marginTop: '1rem' }}>
                    {isLogin ? "New user? " : "Already have access? "}
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-mint)', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline' }}
                    >
                        {isLogin ? "Sign up" : "Log in"}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
