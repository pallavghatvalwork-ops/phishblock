export default function ThreatBadge({ level }) {
    const cls = level === 'High' ? 'badge-high' : level === 'Medium' ? 'badge-medium' : 'badge-low';
    const icon = level === 'High' ? '🔴' : level === 'Medium' ? '🟡' : '🟢';
    return <span className={`badge ${cls}`}>{icon} {level} Threat</span>;
}
