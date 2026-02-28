import { Link } from 'react-router-dom';

const STATS = [
    { value: '90%', label: 'Phishing emails are often the first step in successful cyberattacks.' },
    { value: '₹22,845cr', label: 'Lost in cyber fraud India (2024)' },
    { value: '44%', label: 'People faced phishing messages last year' },
];

const FEATURES = [
    {
        icon: '📧', title: 'Phishing Email Analyzer',
        desc: 'NLP-based detection of spoof email patterns, phony sender domains, suspicious keywords and urgency tactics.',
        to: '/email-analyzer',
    },
    {
        icon: '🔗', title: 'Malicious Link Scanner',
        desc: 'Detects suspicious redirection patterns, shortened link hazards, URL mismatches, and phony domains.',
        to: '/url-scanner',
    },
    {
        icon: '🤖', title: 'AI Threat Scoring',
        desc: 'Classifies content into Low, Medium, and High threat levels with risk scores between 0 and 100.',
        to: '/email-analyzer',
    },
    {
        icon: '📊', title: 'Privacy Awareness Dashboard',
        desc: 'Maintains threat history, offers safety advice, and provides scam education tips.',
        to: '/dashboard',
    },
];

export default function Home() {
    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
            {/* Hero Section */}
            <section style={{
                textAlign: 'center', padding: '80px 0 60px',
                position: 'relative',
            }}>
                <div className="animate-fadeInUp">
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                        padding: '8px 20px', borderRadius: 999,
                        background: 'rgba(0, 212, 170, 0.08)',
                        border: '1px solid rgba(0, 212, 170, 0.2)',
                        fontSize: '0.85rem', color: '#00d4aa',
                        marginBottom: 24,
                    }}>
                        🛡️ Digital Privacy & Data Protection
                    </div>
                    <h1 style={{
                        fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
                        fontWeight: 800, lineHeight: 1.15,
                        marginBottom: 20,
                    }}>
                        <span style={{ color: '#fff' }}>AI-Powered </span>
                        <span style={{
                            background: 'linear-gradient(135deg, #00d4aa, #0099ff)',
                            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                        }}>Cybersecurity</span>
                        <br />
                        <span style={{ color: '#fff' }}>Protection Platform</span>
                    </h1>
                    <p style={{
                        fontSize: '1.15rem', color: '#a0aec0', maxWidth: 680,
                        margin: '0 auto 36px', lineHeight: 1.7,
                    }}>
                        PhishBlock detects phishing emails, scam messages, and harmful URLs through
                        advanced AI threat analysis and ongoing risk evaluation — keeping you safe online.
                    </p>
                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link to="/email-analyzer" className="btn-primary" style={{ fontSize: '1.05rem', padding: '14px 32px' }}>
                            🔍 Analyze Email
                        </Link>
                        <Link to="/url-scanner" className="btn-secondary" style={{ fontSize: '1.05rem', padding: '14px 32px', textDecoration: 'none' }}>
                            🔗 Scan URL
                        </Link>
                    </div>
                </div>
            </section>

            {/* Problem Stats */}
            <section style={{ padding: '40px 0 60px' }}>
                <h2 style={{
                    textAlign: 'center', fontSize: '1.1rem', fontWeight: 600,
                    color: '#a0aec0', marginBottom: 32, textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                }}>
                    The Problem We Solve
                </h2>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: 24,
                }}>
                    {STATS.map((stat, i) => (
                        <div key={i} className={`glass-card animate-fadeInUp stagger-${i + 1}`}
                            style={{ textAlign: 'center', padding: '32px 24px' }}>
                            <div style={{
                                fontSize: '2.5rem', fontWeight: 800,
                                fontFamily: 'Outfit, sans-serif',
                                background: 'linear-gradient(135deg, #00d4aa, #0099ff)',
                                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                marginBottom: 12,
                            }}>
                                {stat.value}
                            </div>
                            <p style={{ color: '#a0aec0', fontSize: '0.95rem', lineHeight: 1.5 }}>
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section style={{ padding: '40px 0 80px' }}>
                <h2 style={{
                    textAlign: 'center', fontSize: '2rem', fontWeight: 700,
                    marginBottom: 12,
                }}>
                    Proposed Solution
                </h2>
                <p style={{
                    textAlign: 'center', color: '#a0aec0', maxWidth: 600,
                    margin: '0 auto 40px', lineHeight: 1.6,
                }}>
                    Four powerful tools working together to protect you from digital threats.
                </p>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: 24,
                }}>
                    {FEATURES.map((feat, i) => (
                        <Link key={i} to={feat.to} style={{ textDecoration: 'none' }}>
                            <div className={`glass-card animate-fadeInUp stagger-${i + 1}`}
                                style={{ height: '100%', cursor: 'pointer' }}>
                                <div style={{
                                    width: 56, height: 56, borderRadius: 14,
                                    background: 'linear-gradient(135deg, rgba(0,212,170,0.15), rgba(0,153,255,0.15))',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1.6rem', marginBottom: 16,
                                }}>
                                    {feat.icon}
                                </div>
                                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: 10, color: '#fff' }}>
                                    {feat.title}
                                </h3>
                                <p style={{ color: '#a0aec0', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    {feat.desc}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section style={{
                textAlign: 'center', padding: '60px 24px',
                borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(0,212,170,0.06), rgba(0,153,255,0.06))',
                border: '1px solid rgba(0,212,170,0.1)',
                marginBottom: 60,
            }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: 12 }}>
                    Start Protecting Yourself Today
                </h2>
                <p style={{ color: '#a0aec0', marginBottom: 28, fontSize: '1.05rem' }}>
                    No downloads needed. Analyze emails and scan URLs instantly.
                </p>
                <Link to="/register" className="btn-primary" style={{ fontSize: '1.05rem', padding: '14px 36px' }}>
                    🚀 Get Started Free
                </Link>
            </section>
        </div>
    );
}
