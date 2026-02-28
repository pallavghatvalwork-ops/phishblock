import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const navLinks = [
        { to: '/', label: 'Home', icon: '🏠' },
        { to: '/email-analyzer', label: 'Email Analyzer', icon: '📧' },
        { to: '/url-scanner', label: 'URL Scanner', icon: '🔗' },
        { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <nav style={{
            position: 'sticky', top: 0, zIndex: 50,
            background: 'rgba(3, 11, 26, 0.85)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(0, 212, 170, 0.1)',
        }}>
            <div style={{
                maxWidth: 1200, margin: '0 auto',
                padding: '0 24px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                height: 68,
            }}>
                {/* Logo */}
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: 12,
                        background: 'linear-gradient(135deg, #00d4aa, #0099ff)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.2rem', fontWeight: 700, color: '#030b1a',
                    }}>🛡️</div>
                    <span style={{
                        fontSize: '1.35rem', fontWeight: 700, color: '#fff',
                        fontFamily: 'Outfit, sans-serif',
                    }}>
                        Phish<span style={{ color: '#00d4aa' }}>Block</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                }} className="desktop-nav">
                    {navLinks.map(({ to, label, icon }) => (
                        <Link key={to} to={to} style={{
                            padding: '8px 16px', borderRadius: 10,
                            fontSize: '0.9rem', fontWeight: 500,
                            color: isActive(to) ? '#00d4aa' : '#a0aec0',
                            background: isActive(to) ? 'rgba(0, 212, 170, 0.08)' : 'transparent',
                            textDecoration: 'none',
                            transition: 'all 0.2s',
                            display: 'flex', alignItems: 'center', gap: 6,
                        }}>
                            <span style={{ fontSize: '1rem' }}>{icon}</span>
                            {label}
                        </Link>
                    ))}

                    <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.1)', margin: '0 8px' }} />

                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ fontSize: '0.85rem', color: '#a0aec0' }}>
                                👤 {user.username}
                            </span>
                            <button onClick={logout} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: 8 }}>
                            <Link to="/login" className="btn-secondary" style={{
                                padding: '8px 18px', fontSize: '0.85rem', textDecoration: 'none',
                            }}>Sign In</Link>
                            <Link to="/register" className="btn-primary" style={{
                                padding: '8px 18px', fontSize: '0.85rem', textDecoration: 'none',
                            }}>Sign Up</Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="mobile-toggle"
                    style={{
                        display: 'none', background: 'none', border: 'none', color: '#fff',
                        fontSize: '1.5rem', cursor: 'pointer', padding: 8,
                    }}
                >
                    {mobileOpen ? '✕' : '☰'}
                </button>
            </div>

            {/* Mobile Nav */}
            {mobileOpen && (
                <div className="mobile-nav" style={{
                    padding: '16px 24px',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex', flexDirection: 'column', gap: 4,
                }}>
                    {navLinks.map(({ to, label, icon }) => (
                        <Link key={to} to={to} onClick={() => setMobileOpen(false)} style={{
                            padding: '12px 16px', borderRadius: 10,
                            color: isActive(to) ? '#00d4aa' : '#a0aec0',
                            background: isActive(to) ? 'rgba(0, 212, 170, 0.08)' : 'transparent',
                            textDecoration: 'none',
                            display: 'flex', alignItems: 'center', gap: 8,
                        }}>
                            {icon} {label}
                        </Link>
                    ))}
                    {!user && (
                        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                            <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary" style={{
                                flex: 1, textAlign: 'center', textDecoration: 'none',
                            }}>Sign In</Link>
                            <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary" style={{
                                flex: 1, textAlign: 'center', textDecoration: 'none',
                            }}>Sign Up</Link>
                        </div>
                    )}
                </div>
            )}

            <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}</style>
        </nav>
    );
}
