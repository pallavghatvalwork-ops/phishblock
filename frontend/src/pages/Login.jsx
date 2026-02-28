import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginApi } from '../services/api';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { loginUser } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username || !password) {
            setError('Please fill in all fields.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const res = await loginApi(username, password);
            loginUser(res.data.token, res.data.user);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            maxWidth: 440, margin: '0 auto', padding: '80px 24px',
        }}>
            <div className="glass-card animate-fadeInUp" style={{ padding: '40px 32px' }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🛡️</div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: 6 }}>Welcome Back</h1>
                    <p style={{ color: '#a0aec0', fontSize: '0.9rem' }}>Sign in to access your dashboard</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 6, color: '#a0aec0' }}>
                            Username
                        </label>
                        <input
                            className="input-field"
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 6, color: '#a0aec0' }}>
                            Password
                        </label>
                        <input
                            className="input-field"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    {error && (
                        <p style={{ color: '#ff4757', fontSize: '0.85rem', marginBottom: 16 }}>⚠️ {error}</p>
                    )}

                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={loading}
                        style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
                    >
                        {loading ? <><div className="spinner" /> Signing in...</> : '🔐 Sign In'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.9rem', color: '#a0aec0' }}>
                    Don't have an account? <Link to="/register" style={{ fontWeight: 600 }}>Sign Up</Link>
                </p>
            </div>
        </div>
    );
}
