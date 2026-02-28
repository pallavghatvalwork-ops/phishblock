import { useEffect, useState } from 'react';

export default function RiskGauge({ score = 0, size = 140 }) {
    const [animatedScore, setAnimatedScore] = useState(0);
    const strokeWidth = 10;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    useEffect(() => {
        const timer = setTimeout(() => setAnimatedScore(score), 100);
        return () => clearTimeout(timer);
    }, [score]);

    const offset = circumference - (animatedScore / 100) * circumference;
    const color =
        score <= 33 ? '#2ed573' :
            score <= 66 ? '#ffa502' :
                '#ff4757';

    return (
        <div className="risk-gauge-container">
            <div className="risk-gauge-circle" style={{ width: size, height: size }}>
                <svg width={size} height={size}>
                    <circle
                        className="gauge-bg"
                        cx={size / 2} cy={size / 2} r={radius}
                        fill="none" strokeWidth={strokeWidth}
                    />
                    <circle
                        className="gauge-fill"
                        cx={size / 2} cy={size / 2} r={radius}
                        fill="none" stroke={color} strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                    />
                </svg>
                <div className="risk-gauge-score" style={{ color }}>{animatedScore}</div>
            </div>
            <span style={{ fontSize: '0.8rem', color: '#a0aec0', fontWeight: 500 }}>
                Risk Score / 100
            </span>
        </div>
    );
}
