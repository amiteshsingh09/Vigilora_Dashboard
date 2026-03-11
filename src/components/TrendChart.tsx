'use client';
import { useState, useMemo } from 'react';
import { TrendPeriod } from '@/lib/types';
import { TrendingUp, Zap, ArrowUp, ArrowDown } from 'lucide-react';

interface Props {
    daily: TrendPeriod[];
    weekly: TrendPeriod[];
    monthly: TrendPeriod[];
    defaultView: 'daily' | 'weekly' | 'monthly';
}

type View = 'monthly' | 'weekly' | 'daily';

const VIEW_LABELS: Record<View, string> = { monthly: 'Month', weekly: 'Week', daily: 'Day' };
const scoreColor = (s: number) => s >= 61 ? '#FF4D4D' : s >= 31 ? '#FFA500' : '#00FFA3';

function computeSpikes(data: TrendPeriod[]): Set<number> {
    // Mark periods where avgAmount is >2 std deviations above the mean (anomalous spikes)
    const amounts = data.map(d => d.avgAmount ?? 0).filter(a => a > 0);
    if (amounts.length < 3) return new Set();
    const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const std = Math.sqrt(amounts.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / amounts.length);
    const spikes = new Set<number>();
    data.forEach((d, i) => { if ((d.avgAmount ?? 0) > mean + 2 * std) spikes.add(i); });
    return spikes;
}

export default function TrendChart({ daily, weekly, monthly, defaultView }: Props) {
    const [view, setView] = useState<View>(defaultView ?? 'daily');

    const data = useMemo(() => view === 'monthly' ? monthly : view === 'weekly' ? weekly : daily, [view, daily, weekly, monthly]);
    const spikes = useMemo(() => computeSpikes(data), [data]);

    if (!data || data.length === 0) {
        return (
            <div className="glass rounded-2xl p-4 flex items-center justify-center" style={{ height: 200, color: '#5a8a8a', fontSize: '0.75rem' }}>
                No date data available for trend chart.
            </div>
        );
    }

    const W = 780; const H = 130;
    const pad = { l: 36, r: 16, t: 20, b: 36 };
    const iW = W - pad.l - pad.r;
    const iH = H - pad.t - pad.b;

    const scores = data.map(d => d.score);
    const mn = Math.max(0, Math.min(...scores) - 5);
    const mx = Math.max(...scores) + 5;
    const rng = mx - mn || 1;

    const pts = data.map((d, i) => ({
        x: pad.l + (i / Math.max(data.length - 1, 1)) * iW,
        y: pad.t + (1 - (d.score - mn) / rng) * iH,
        d,
        isSpike: spikes.has(i),
    }));

    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${H - pad.b} L${pad.l},${H - pad.b} Z`;

    // Threshold y positions
    const threshY = (v: number) => pad.t + (1 - (v - mn) / rng) * iH;
    const y30 = threshY(30); const y60 = threshY(60);

    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const maxScore = Math.max(...scores);
    const trendDelta = scores.length > 1 ? scores[scores.length - 1] - scores[0] : 0;

    return (
        <div className="glass rounded-2xl flex flex-col animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            {/* Header */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px',
                borderBottom: '1px solid rgba(0,255,163,0.07)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00FFA3', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <TrendingUp size={14} /> Risk Score Trend
                    </span>
                    {/* Stats */}
                    <div style={{ display: 'flex', gap: 12, fontSize: '0.62rem' }}>
                        <span style={{ color: '#5a8a8a' }}>Avg: <strong style={{ color: '#00FFA3' }}>{avgScore.toFixed(1)}</strong></span>
                        <span style={{ color: '#5a8a8a' }}>Peak: <strong style={{ color: '#FF4D4D' }}>{maxScore}</strong></span>
                        <span style={{ color: '#5a8a8a', display: 'flex', alignItems: 'center', gap: 4 }}>
                            Δ: <strong style={{ color: trendDelta > 0 ? '#FF4D4D' : '#00FFA3', display: 'flex', alignItems: 'center', gap: 2 }}>
                                {trendDelta > 0 ? <ArrowUp size={10} /> : <ArrowDown size={10} />} {Math.abs(trendDelta).toFixed(1)}
                            </strong>
                        </span>
                        {spikes.size > 0 && (
                            <span style={{ color: '#FFA500', display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Zap size={10} /> {spikes.size} amount spike{spikes.size > 1 ? 's' : ''} detected
                            </span>
                        )}
                    </div>
                </div>

                {/* View toggle */}
                <div style={{ display: 'flex', gap: 3 }}>
                    {(['monthly', 'weekly', 'daily'] as View[]).map(v => {
                        const disabled = v === 'monthly' ? monthly.length === 0 : v === 'weekly' ? weekly.length === 0 : false;
                        return (
                            <button key={v} onClick={() => setView(v)} disabled={disabled}
                                style={{
                                    padding: '3px 10px', borderRadius: 6, fontSize: '0.62rem', fontWeight: 600,
                                    cursor: disabled ? 'not-allowed' : 'pointer',
                                    border: 'none',
                                    background: view === v ? 'rgba(0,255,163,0.15)' : 'rgba(255,255,255,0.04)',
                                    color: view === v ? '#00FFA3' : disabled ? '#2a3a3a' : '#5a8a8a',
                                    borderBottom: view === v ? '2px solid #00FFA3' : '2px solid transparent',
                                    transition: 'all 0.15s ease',
                                }}>
                                {VIEW_LABELS[v]}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Chart */}
            <div style={{ padding: '8px 12px 12px' }}>
                <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
                    <defs>
                        <linearGradient id="tcGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#00FFA3" stopOpacity="0.18" />
                            <stop offset="100%" stopColor="#00FFA3" stopOpacity="0" />
                        </linearGradient>
                        <filter id="tcGlow">
                            <feGaussianBlur stdDeviation="2.5" result="b" />
                            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                        <filter id="spikeGlow">
                            <feGaussianBlur stdDeviation="4" result="b" />
                            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                    </defs>

                    {/* Threshold guide lines */}
                    {y30 > pad.t && y30 < H - pad.b && (
                        <g>
                            <line x1={pad.l} y1={y30} x2={W - pad.r} y2={y30} stroke="#FFA500" strokeWidth="0.6" strokeDasharray="5,4" opacity="0.4" />
                            <text x={pad.l - 4} y={y30 + 4} textAnchor="end" fontSize="8" fill="#FFA500" opacity="0.7">30</text>
                        </g>
                    )}
                    {y60 > pad.t && y60 < H - pad.b && (
                        <g>
                            <line x1={pad.l} y1={y60} x2={W - pad.r} y2={y60} stroke="#FF4D4D" strokeWidth="0.6" strokeDasharray="5,4" opacity="0.4" />
                            <text x={pad.l - 4} y={y60 + 4} textAnchor="end" fontSize="8" fill="#FF4D4D" opacity="0.7">60</text>
                        </g>
                    )}

                    {/* Spike vertical bands */}
                    {pts.filter(p => p.isSpike).map((p, i) => (
                        <rect key={i} x={p.x - 6} y={pad.t} width={12} height={iH}
                            fill="rgba(255,165,0,0.08)" stroke="rgba(255,165,0,0.2)" strokeWidth="0.5" rx="2" />
                    ))}

                    {/* Area + line */}
                    <path d={areaPath} fill="url(#tcGrad)" />
                    <path d={linePath} fill="none" stroke="#00FFA3" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round" filter="url(#tcGlow)" />

                    {/* Dots + labels */}
                    {pts.map((p, i) => {
                        const col = scoreColor(p.d.score);
                        const showLabel = data.length <= 24 || i % Math.ceil(data.length / 20) === 0 || i === data.length - 1;
                        return (
                            <g key={i}>
                                {/* Spike halo */}
                                {p.isSpike && (
                                    <circle cx={p.x} cy={p.y} r="9" fill="rgba(255,165,0,0.12)"
                                        stroke="rgba(255,165,0,0.5)" strokeWidth="1" filter="url(#spikeGlow)" />
                                )}
                                {/* Score dot */}
                                <circle cx={p.x} cy={p.y} r={p.isSpike ? 5 : 3.5} fill={col}
                                    style={{ filter: `drop-shadow(0 0 ${p.isSpike ? 6 : 4}px ${col})` }} />
                                {/* High-risk badge */}
                                {(p.d.highCount ?? 0) > 0 && (
                                    <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="8" fill="#FF4D4D" fontWeight="700">
                                        {p.d.highCount}H
                                    </text>
                                )}
                                {/* X label */}
                                {showLabel && (
                                    <text x={p.x} y={H - pad.b + 14} textAnchor="middle" fontSize="7.5" fill="#5a8a8a">
                                        {String(p.d.label).slice(0, 7)}
                                    </text>
                                )}
                            </g>
                        );
                    })}
                </svg>

                {/* Legend */}
                <div style={{ display: 'flex', gap: 16, marginTop: 4, paddingLeft: pad.l, fontSize: '0.6rem' }}>
                    {[
                        { color: '#00FFA3', label: 'Low risk (0–30)' },
                        { color: '#FFA500', label: 'Medium risk (31–60)' },
                        { color: '#FF4D4D', label: 'High risk (61–100)' },
                        { color: 'rgba(255,165,0,0.6)', label: <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Zap size={10} /> Amount spike (&gt;2σ above avg)</span>, isSpike: true },
                    ].map((l, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <div style={{
                                width: l.isSpike ? 10 : 8, height: l.isSpike ? 10 : 8,
                                borderRadius: l.isSpike ? 2 : '50%',
                                background: l.color,
                                boxShadow: `0 0 4px ${l.color}`,
                            }} />
                            <span style={{ color: '#5a8a8a' }}>{l.label}</span>
                        </div>
                    ))}
                    <span style={{ color: '#5a8a8a', marginLeft: 'auto' }}>
                        {data.length} {VIEW_LABELS[view].toLowerCase()} periods · nH = HIGH count that {VIEW_LABELS[view].toLowerCase()}
                    </span>
                </div>
            </div>
        </div>
    );
}
