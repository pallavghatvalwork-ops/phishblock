import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardStats } from '../services/api';
import ThreatBadge from '../components/ThreatBadge';
import { Doughnut, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS, ArcElement, Tooltip, Legend,
    CategoryScale, LinearScale, PointElement, LineElement, Filler,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler);

const SAFETY_TIPS = [
    { icon: '🔐', title: 'Enable 2FA', desc: 'Always enable two-factor authentication on important accounts.' },
    { icon: '🔗', title: 'Check URLs', desc: 'Hover over links before clicking. Look for HTTPS and correct domain spelling.' },
    { icon: '📧', title: 'Verify Senders', desc: 'Legitimate companies use corporate email domains, not free ones.' },
    { icon: '🚫', title: 'Avoid Urgency', desc: "Real organizations don't pressure you with tight deadlines via email." },
    { icon: '💳', title: 'Protect Data', desc: 'Never share passwords, credit card numbers, or SSN via email or chat.' },
    { icon: '📱', title: 'Update Software', desc: 'Keep your OS, browser, and apps updated to patch vulnerabilities.' },
];

export default function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        getDashboardStats()
            .then((res) => setStats(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [user, navigate]);

    if (!user) return null;

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '120px 0' }}>
                <div className="spinner" style={{ width: 40, height: 40 }} />
            </div>
        );
    }

    const threatData = {
        labels: ['Low', 'Medium', 'High'],
        datasets: [{
            data: [
                stats?.threat_distribution?.Low || 0,
                stats?.threat_distribution?.Medium || 0,
                stats?.threat_distribution?.High || 0,
            ],
            backgroundColor: ['rgba(46,213,115,0.7)', 'rgba(255,165,2,0.7)', 'rgba(255,71,87,0.7)'],
            borderColor: ['#2ed573', '#ffa502', '#ff4757'],
            borderWidth: 2,
        }],
    };

    const recentScores = (stats?.recent_scans || []).slice().reverse();
    const lineData = {
        labels: recentScores.map((s, i) => `Scan ${i + 1}`),
        datasets: [{
            label: 'Risk Score',
            data: recentScores.map(s => s.risk_score),
            borderColor: '#00d4aa',
            backgroundColor: 'rgba(0,212,170,0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#00d4aa',
            pointBorderColor: '#030b1a',
            pointBorderWidth: 2,
        }],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { labels: { color: '#a0aec0', font: { family: 'Inter' } } },
        },
        scales: {
            x: { ticks: { color: '#a0aec0' }, grid: { color: 'rgba(255,255,255,0.05)' } },
            y: {
                min: 0, max: 100,
                ticks: { color: '#a0aec0' }, grid: { color: 'rgba(255,255,255,0.05)' },
            },
        },
    };

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 80px' }}>
            <div className="animate-fadeInUp">
                <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 8 }}>
                    📊 Privacy Awareness Dashboard
                </h1>
                <p style={{ color: '#a0aec0', marginBottom: 32, fontSize: '1.05rem' }}>
                    Your threat history, statistics, and safety education.
                </p>
            </div>

            {/* Stat Cards */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 20, marginBottom: 32,
            }}>
                {[
                    { label: 'Total Scans', value: stats?.total_scans || 0, icon: '🔍' },
                    { label: 'Email Scans', value: stats?.email_scans || 0, icon: '📧' },
                    { label: 'URL Scans', value: stats?.url_scans || 0, icon: '🔗' },
                    { label: 'Avg Risk Score', value: stats?.avg_risk_score || 0, icon: '📈' },
                ].map((card, i) => (
                    <div key={i} className={`glass-card animate-fadeInUp stagger-${i + 1}`}
                        style={{ textAlign: 'center', padding: '24px 16px' }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{card.icon}</div>
                        <div style={{
                            fontSize: '2rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif',
                            color: '#00d4aa',
                        }}>
                            {card.value}
                        </div>
                        <div style={{ color: '#a0aec0', fontSize: '0.85rem', marginTop: 4 }}>{card.label}</div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32,
            }} className="charts-grid">
                <div className="glass-card animate-fadeInUp">
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
                        Threat Level Distribution
                    </h3>
                    <div style={{ maxWidth: 280, margin: '0 auto' }}>
                        <Doughnut data={threatData} options={{
                            plugins: { legend: { labels: { color: '#a0aec0', font: { family: 'Inter' } } } },
                        }} />
                    </div>
                </div>
                <div className="glass-card animate-fadeInUp">
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
                        Risk Score Trend
                    </h3>
                    {recentScores.length > 0 ? (
                        <Line data={lineData} options={chartOptions} />
                    ) : (
                        <p style={{ color: '#a0aec0', textAlign: 'center', padding: '60px 0', fontSize: '0.9rem' }}>
                            No scan data yet. Analyze an email or URL to get started.
                        </p>
                    )}
                </div>
            </div>

            {/* Recent Scans */}
            {stats?.recent_scans?.length > 0 && (
                <div className="glass-card animate-fadeInUp" style={{ marginBottom: 32 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
                        📋 Recent Scans
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                                    <th style={{ padding: '10px 12px', textAlign: 'left', color: '#a0aec0', fontSize: '0.8rem', fontWeight: 600 }}>Type</th>
                                    <th style={{ padding: '10px 12px', textAlign: 'left', color: '#a0aec0', fontSize: '0.8rem', fontWeight: 600 }}>Content</th>
                                    <th style={{ padding: '10px 12px', textAlign: 'left', color: '#a0aec0', fontSize: '0.8rem', fontWeight: 600 }}>Threat</th>
                                    <th style={{ padding: '10px 12px', textAlign: 'left', color: '#a0aec0', fontSize: '0.8rem', fontWeight: 600 }}>Score</th>
                                    <th style={{ padding: '10px 12px', textAlign: 'left', color: '#a0aec0', fontSize: '0.8rem', fontWeight: 600 }}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recent_scans.map((scan, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                        <td style={{ padding: '10px 12px', fontSize: '0.85rem' }}>
                                            {scan.scan_type === 'email' ? '📧' : '🔗'} {scan.scan_type}
                                        </td>
                                        <td style={{ padding: '10px 12px', fontSize: '0.8rem', color: '#a0aec0', maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {scan.input_content}
                                        </td>
                                        <td style={{ padding: '10px 12px' }}>
                                            <ThreatBadge level={scan.threat_level} />
                                        </td>
                                        <td style={{ padding: '10px 12px', fontWeight: 600, fontFamily: 'Outfit, sans-serif', color: scan.risk_score > 66 ? '#ff4757' : scan.risk_score > 33 ? '#ffa502' : '#2ed573' }}>
                                            {scan.risk_score}
                                        </td>
                                        <td style={{ padding: '10px 12px', fontSize: '0.8rem', color: '#a0aec0' }}>
                                            {new Date(scan.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Safety Tips */}
            <div className="animate-fadeInUp">
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>
                    🎓 Scam Education & Safety Tips
                </h3>
                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: 16,
                }}>
                    {SAFETY_TIPS.map((tip, i) => (
                        <div key={i} className="glass-card" style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                                <span style={{ fontSize: '1.4rem' }}>{tip.icon}</span>
                                <strong style={{ fontSize: '0.95rem' }}>{tip.title}</strong>
                            </div>
                            <p style={{ color: '#a0aec0', fontSize: '0.85rem', lineHeight: 1.5 }}>{tip.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            <style>{`
        @media (max-width: 768px) {
          .charts-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
        </div>
    );
}
