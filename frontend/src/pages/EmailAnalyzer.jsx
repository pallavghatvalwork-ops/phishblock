import { useState } from 'react';
import { analyzeEmail as analyzeEmailApi } from '../services/api';
import ThreatBadge from '../components/ThreatBadge';
import RiskGauge from '../components/RiskGauge';

const SAMPLE_EMAILS = [
    {
        label: '🚨 Phishing Example',
        content: `From: security@amaz0n-verify.tk
Subject: URGENT: Your Account Will Be Suspended!

Dear Customer,

We have detected unauthorized access to your Amazon account. Your account will be SUSPENDED within 24 hours unless you verify your identity immediately!

Click here to verify your account: http://amaz0n-secure.tk/login

You must enter your password, credit card details, and social security number to complete verification.

URGENT! Act now or your account will be permanently deleted!

Best regards,
Amazon Security Team
support@amaz0n-help.xyz`,
    },
    {
        label: '✅ Clean Example',
        content: `From: john.smith@company.com
Subject: Meeting Notes - Q4 Planning

Hi team,

Please find attached the meeting notes from today's Q4 planning session. 
Key decisions made:
- Budget allocation finalized
- Timeline for product launch confirmed
- Marketing strategy approved

Let me know if you have any questions or need clarification on any items discussed.

Best regards,
John Smith
Product Manager`,
    },
];

export default function EmailAnalyzer() {
    const [content, setContent] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAnalyze = async () => {
        if (!content.trim()) {
            setError('Please paste an email to analyze.');
            return;
        }
        setError('');
        setLoading(true);
        setResult(null);
        try {
            const res = await analyzeEmailApi(content);
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Analysis failed. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 80px' }}>
            <div className="animate-fadeInUp">
                <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 8 }}>
                    📧 Phishing Email Analyzer
                </h1>
                <p style={{ color: '#a0aec0', marginBottom: 32, fontSize: '1.05rem', lineHeight: 1.6 }}>
                    Paste suspicious email content below. Our AI engine analyzes for spoof patterns,
                    phony sender domains, urgency tactics, and suspicious keywords.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'start' }}
                className="analysis-grid">

                {/* Input Panel */}
                <div className="glass-card animate-fadeInUp stagger-1">
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}>
                        Email Content
                    </h2>

                    {/* Sample buttons */}
                    <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                        {SAMPLE_EMAILS.map((sample, i) => (
                            <button key={i}
                                onClick={() => { setContent(sample.content); setResult(null); }}
                                style={{
                                    padding: '6px 14px', borderRadius: 8, fontSize: '0.8rem',
                                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                                    color: '#a0aec0', cursor: 'pointer', transition: 'all 0.2s',
                                }}>
                                {sample.label}
                            </button>
                        ))}
                    </div>

                    <textarea
                        className="input-field"
                        placeholder="Paste the email content here..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        style={{ minHeight: 320 }}
                    />

                    {error && (
                        <p style={{ color: '#ff4757', marginTop: 12, fontSize: '0.9rem' }}>
                            ⚠️ {error}
                        </p>
                    )}

                    <button
                        className="btn-primary"
                        onClick={handleAnalyze}
                        disabled={loading}
                        style={{ marginTop: 16, width: '100%', justifyContent: 'center' }}
                    >
                        {loading ? <><div className="spinner" /> Analyzing...</> : '🔍 Analyze Email'}
                    </button>
                </div>

                {/* Results Panel */}
                <div>
                    {result ? (
                        <div className="animate-slideInRight">
                            {/* Score Header */}
                            <div className="glass-card" style={{
                                display: 'flex', alignItems: 'center', gap: 32,
                                marginBottom: 20, padding: '28px 32px',
                            }}>
                                <RiskGauge score={result.risk_score} />
                                <div>
                                    <ThreatBadge level={result.threat_level} />
                                    <p style={{ marginTop: 12, color: '#a0aec0', fontSize: '0.9rem' }}>
                                        {result.findings.length} threat signal{result.findings.length !== 1 ? 's' : ''} detected
                                    </p>
                                </div>
                            </div>

                            {/* Findings */}
                            {result.findings.length > 0 && (
                                <div className="glass-card" style={{ marginBottom: 20 }}>
                                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
                                        🔎 Findings
                                    </h3>
                                    {result.findings.map((f, i) => (
                                        <div key={i} className={`finding-card severity-${f.severity}`}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                                <strong style={{ fontSize: '0.9rem' }}>{f.category}</strong>
                                                <span className={`badge badge-${f.severity === 'high' ? 'high' : f.severity === 'medium' ? 'medium' : 'low'}`}
                                                    style={{ fontSize: '0.7rem', padding: '3px 10px' }}>
                                                    {f.severity}
                                                </span>
                                            </div>
                                            <p style={{ color: '#a0aec0', fontSize: '0.85rem', marginBottom: 6 }}>{f.description}</p>
                                            {f.matches && f.matches.length > 0 && (
                                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                                    {f.matches.map((m, j) => (
                                                        <span key={j} style={{
                                                            padding: '3px 10px', borderRadius: 6, fontSize: '0.75rem',
                                                            background: 'rgba(255,71,87,0.1)', color: '#ff6b7a',
                                                            border: '1px solid rgba(255,71,87,0.2)',
                                                        }}>
                                                            {m}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Recommendations */}
                            <div className="glass-card">
                                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
                                    💡 Recommendations
                                </h3>
                                {result.recommendations.map((r, i) => (
                                    <p key={i} style={{
                                        color: '#a0aec0', fontSize: '0.9rem', lineHeight: 1.6,
                                        marginBottom: 10, paddingLeft: 4,
                                    }}>
                                        {r}
                                    </p>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="glass-card animate-fadeInUp stagger-2" style={{
                            textAlign: 'center', padding: '80px 32px', color: '#a0aec0',
                        }}>
                            <div style={{ fontSize: '3rem', marginBottom: 16 }}>📨</div>
                            <h3 style={{ fontWeight: 600, color: '#fff', marginBottom: 8 }}>
                                Paste an email to analyze
                            </h3>
                            <p style={{ fontSize: '0.9rem' }}>
                                Our AI will scan for phishing indicators, urgency tactics,
                                suspicious links, and more.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
        @media (max-width: 768px) {
          .analysis-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
        </div>
    );
}
