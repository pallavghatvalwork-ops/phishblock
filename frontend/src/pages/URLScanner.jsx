import { useState } from 'react';
import { scanUrl as scanUrlApi } from '../services/api';
import ThreatBadge from '../components/ThreatBadge';
import RiskGauge from '../components/RiskGauge';

const SAMPLE_URLS = [
    { label: '🚨 Phishing URL', url: 'http://paypa1-secure.xyz/login/verify?user=12345' },
    { label: '⚠️ Suspicious', url: 'http://bit.ly/3xF9kL2' },
    { label: '✅ Legitimate', url: 'https://www.google.com' },
];

export default function URLScanner() {
    const [url, setUrl] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleScan = async () => {
        if (!url.trim()) {
            setError('Please enter a URL to scan.');
            return;
        }
        setError('');
        setLoading(true);
        setResult(null);
        try {
            const res = await scanUrlApi(url);
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Scan failed. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleScan();
    };

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 80px' }}>
            <div className="animate-fadeInUp">
                <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 8 }}>
                    🔗 Malicious Link Scanner
                </h1>
                <p style={{ color: '#a0aec0', marginBottom: 32, fontSize: '1.05rem', lineHeight: 1.6 }}>
                    Enter a URL to check for suspicious redirection patterns, shortened link hazards,
                    URL mismatches, and phony domains.
                </p>
            </div>

            {/* URL Input */}
            <div className="glass-card animate-fadeInUp stagger-1" style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                    {SAMPLE_URLS.map((sample, i) => (
                        <button key={i}
                            onClick={() => { setUrl(sample.url); setResult(null); }}
                            style={{
                                padding: '6px 14px', borderRadius: 8, fontSize: '0.8rem',
                                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                                color: '#a0aec0', cursor: 'pointer', transition: 'all 0.2s',
                            }}>
                            {sample.label}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: 12 }} className="url-input-row">
                    <input
                        className="input-field"
                        type="text"
                        placeholder="Enter a URL to scan (e.g., https://example.com)"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyDown={handleKeyDown}
                        style={{ flex: 1 }}
                    />
                    <button
                        className="btn-primary"
                        onClick={handleScan}
                        disabled={loading}
                        style={{ whiteSpace: 'nowrap' }}
                    >
                        {loading ? <><div className="spinner" /> Scanning...</> : '🔍 Scan URL'}
                    </button>
                </div>

                {error && (
                    <p style={{ color: '#ff4757', marginTop: 12, fontSize: '0.9rem' }}>
                        ⚠️ {error}
                    </p>
                )}
            </div>

            {/* Results */}
            {result ? (
                <div className="animate-fadeInUp" style={{
                    display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24,
                }} className="scan-results-grid">

                    {/* Score Panel */}
                    <div className="glass-card" style={{ textAlign: 'center', padding: '32px' }}>
                        <RiskGauge score={result.risk_score} size={160} />
                        <div style={{ marginTop: 20 }}>
                            <ThreatBadge level={result.threat_level} />
                        </div>
                        {result.url_info && (
                            <div style={{ marginTop: 20, textAlign: 'left' }}>
                                <div style={{ fontSize: '0.8rem', color: '#a0aec0', marginBottom: 8 }}>URL Details</div>
                                <div style={{
                                    padding: '10px 14px', borderRadius: 8,
                                    background: 'rgba(3,11,26,0.6)', fontSize: '0.8rem',
                                    wordBreak: 'break-all', color: '#e2e8f0',
                                }}>
                                    <div><strong>Domain:</strong> {result.url_info.domain || 'N/A'}</div>
                                    <div><strong>Protocol:</strong> {result.url_info.scheme || 'N/A'}</div>
                                    <div><strong>Path:</strong> {result.url_info.path || '/'}</div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Findings & Recommendations */}
                    <div>
                        {result.findings.length > 0 && (
                            <div className="glass-card" style={{ marginBottom: 20 }}>
                                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
                                    🔎 Scan Findings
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
                                        <p style={{ color: '#a0aec0', fontSize: '0.85rem' }}>{f.description}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="glass-card">
                            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
                                💡 Recommendations
                            </h3>
                            {result.recommendations.map((r, i) => (
                                <p key={i} style={{
                                    color: '#a0aec0', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 10,
                                }}>
                                    {r}
                                </p>
                            ))}
                        </div>
                    </div>
                </div>
            ) : !loading && (
                <div className="glass-card animate-fadeInUp stagger-2" style={{
                    textAlign: 'center', padding: '80px 32px', color: '#a0aec0',
                }}>
                    <div style={{ fontSize: '3rem', marginBottom: 16 }}>🌐</div>
                    <h3 style={{ fontWeight: 600, color: '#fff', marginBottom: 8 }}>
                        Enter a URL to scan
                    </h3>
                    <p style={{ fontSize: '0.9rem' }}>
                        Our scanner checks for suspicious patterns, domain impersonation,
                        URL shorteners, and phony TLDs.
                    </p>
                </div>
            )}

            <style>{`
        @media (max-width: 768px) {
          .url-input-row { flex-direction: column !important; }
          .scan-results-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
        </div>
    );
}
