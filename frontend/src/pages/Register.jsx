import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as registerApi } from '../services/api';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { loginUser } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username || !password) {
            setError('Username and password are required.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const res = await registerApi(username, email, password);
            loginUser(res.data.token, res.data.user);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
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
                    <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🚀</div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: 6 }}>Create Account</h1>
                    <p style={{ color: '#a0aec0', fontSize: '0.9rem' }}>Join PhishBlock to track your threat history</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 6, color: '#a0aec0' }}>
                            Username
                        </label>
                        <input
                            className="input-field"
                            type="text"
                            placeholder="Choose a username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 6, color: '#a0aec0' }}>
                            Email (optional)
                        </label>
                        <input
                            className="input-field"
                            type="email"
                            placeholder="your@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 6, color: '#a0aec0' }}>
                            Password
                        </label>
                        <input
                            className="input-field"
                            type="password"
                            placeholder="At least 6 characters"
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
                        {loading ? <><div className="spinner" /> Creating account...</> : '🚀 Create Account'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.9rem', color: '#a0aec0' }}>
                    Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign In</Link>
                </p>
            </div>
        </div>
    );
}
