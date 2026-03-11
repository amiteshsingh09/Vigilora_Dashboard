'use client';
import { useEffect, useState } from 'react';
import { Bot } from 'lucide-react';

interface Props { score: number; }

export default function RiskGauge({ score }: Props) {
    const [displayed, setDisplayed] = useState(0);

    useEffect(() => {
        let curr = 0;
        const step = Math.ceil(score / 60);
        const t = setInterval(() => {
            curr = Math.min(curr + step, score);
            setDisplayed(curr);
            if (curr >= score) clearInterval(t);
        }, 20);
        return () => clearInterval(t);
    }, [score]);

    const level = score >= 80 ? 'HIGH RISK' : score >= 50 ? 'MEDIUM RISK' : 'LOW RISK';
    const color = score >= 80 ? '#FF4D4D' : score >= 50 ? '#FFA500' : '#00FFA3';

    /* SVG arc params */
    const R = 70;
    const cx = 90; const cy = 90;
    const startAngle = -210;
    const sweepAngle = 240;
    const pct = score / 100;
    const filled = sweepAngle * pct;

    function arc(angle: number) {
        const rad = (angle * Math.PI) / 180;
        return { x: cx + R * Math.cos(rad), y: cy + R * Math.sin(rad) };
    }

    function describeArc(start: number, sweep: number) {
        const s = arc(start); const e = arc(start + sweep);
        const lg = sweep > 180 ? 1 : 0;
        return `M ${s.x} ${s.y} A ${R} ${R} 0 ${lg} 1 ${e.x} ${e.y}`;
    }

    return (
        <div className="glass rounded-2xl p-5 flex flex-col h-full animate-fade-in-up"
            style={{ animationDelay: '0.05s' }}>
            <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold tracking-widest uppercase flex items-center gap-2" style={{ color: '#00FFA3' }}>
                    <Bot size={14} /> AI AML Risk Scoring
                </span>
                <span className="text-[10px] px-3 py-1 rounded-full font-bold"
                    style={{ background: 'rgba(0,255,163,0.12)', color: '#00FFA3', border: '1px solid rgba(0,255,163,0.25)' }}>
                    LIVE
                </span>
            </div>

            <div className="flex items-center gap-6 mt-2">
                {/* Gauge SVG */}
                <div className="relative shrink-0">
                    <svg width="180" height="140" viewBox="0 0 180 140">
                        {/* Track */}
                        <path d={describeArc(startAngle, sweepAngle)} fill="none"
                            stroke="rgba(0,255,163,0.1)" strokeWidth="10" strokeLinecap="round" />
                        {/* Filled */}
                        <path d={describeArc(startAngle, filled)} fill="none"
                            stroke={color} strokeWidth="10" strokeLinecap="round"
                            style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: 'all 0.3s ease' }} />
                        {/* Tick marks */}
                        {[0, 25, 50, 75, 100].map(v => {
                            const a = startAngle + (v / 100) * sweepAngle;
                            const p1 = arc(a); const p2 = { x: cx + (R - 12) * Math.cos((a * Math.PI) / 180), y: cy + (R - 12) * Math.sin((a * Math.PI) / 180) };
                            return <line key={v} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="rgba(0,255,163,0.25)" strokeWidth="1.5" />;
                        })}
                    </svg>
                    {/* Center number */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: 16 }}>
                        <span className="text-4xl font-black glow" style={{ color, lineHeight: 1 }}>{displayed}</span>
                        <span className="text-xs font-medium mt-0.5" style={{ color: '#5a8a8a' }}>/100</span>
                    </div>
                </div>

                {/* Right info */}
                <div className="flex flex-col gap-3">
                    <div>
                        <p className="text-2xl font-black tracking-tight" style={{ color }}>
                            {score}<span className="text-base font-normal text-gray-400">/100</span>
                        </p>
                        <div className="mt-2 px-4 py-1.5 rounded-lg text-xs font-bold inline-block tracking-wide"
                            style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}>
                            {level}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                        {[
                            { l: 'Velocity', v: '8.4', u: 'tx/hr' },
                            { l: 'Z-Score', v: '2.91', u: 'σ' },
                            { l: 'FATF Hit', v: 'Yes', u: '' },
                            { l: 'MCC Risk', v: 'High', u: '' },
                        ].map(s => (
                            <div key={s.l} className="rounded-lg p-2" style={{ background: 'rgba(0,255,163,0.05)', border: '1px solid rgba(0,255,163,0.1)' }}>
                                <p style={{ color: '#5a8a8a' }}>{s.l}</p>
                                <p className="font-bold" style={{ color: '#00FFA3' }}>{s.v} <span style={{ color: '#5a8a8a' }}>{s.u}</span></p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
