'use client';
import { AnalyzeResult, AlertCard } from '@/lib/types';
import { AlertTriangle, AlertCircle, Target, Activity, Sparkles } from 'lucide-react';
import { useCopilot } from '@/context/CopilotContext';

interface Props { data: AnalyzeResult; }

type SetCtxFn = (ctx: { type: 'alert'; alertRef: string; riskScore: number; riskLevel: 'HIGH' | 'MEDIUM' | 'LOW'; flags: string; breakdown: string }) => void;

function AlertList({ title, color, icon, alerts, maxH, level, setContext }: {
    title: string; color: string; icon: React.ReactNode;
    alerts: AlertCard[]; maxH: number;
    level: 'HIGH' | 'MEDIUM'; setContext: SetCtxFn;
}) {
    return (
        <div className="glass animate-fade-in-up" style={{ borderRadius: 14, display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ padding: '14px 18px', borderBottom: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '1rem', textShadow: `0 0 12px ${color}` }}>{icon}</span>
                    <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color }}>{title}</span>
                </div>
                <span style={{ padding: '2px 8px', borderRadius: 20, background: `${color}15`, color, fontSize: '0.6rem', fontWeight: 800, border: `1px solid ${color}30` }}>
                    {alerts.length} ALERTS
                </span>
            </div>

            {alerts.length === 0 ? (
                <div style={{ padding: 20, fontSize: '0.65rem', color: '#5a8a8a', textAlign: 'center' }}>No alerts in this category.</div>
            ) : (
                <div className="custom-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto', maxHeight: maxH }}>
                    {alerts.map((a, i) => (
                        <div key={i} className="animate-fade-in-up"
                            style={{
                                animationDelay: `${i * 0.04}s`,
                                background: `${color}08`, borderLeft: `3px solid ${color}`, borderRadius: '0 10px 10px 0',
                                padding: 14, position: 'relative', overflow: 'hidden',
                                transition: 'background 0.2s', cursor: 'default'
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${color}15`; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${color}08`; }}
                        >
                            {/* Soft glow bg */}
                            <div style={{ position: 'absolute', top: 0, right: 0, width: 60, height: 60, background: `radial-gradient(circle at top right, ${color}15, transparent 70%)`, pointerEvents: 'none' }} />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, fontFamily: 'monospace', color: '#CFE9E9' }}>{a.ref}</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 900, color, textShadow: `0 0 8px ${color}55` }}>{a.score}</span>
                            </div>

                            <div style={{ display: 'flex', gap: 12, fontSize: '0.6rem', color: '#5a8a8a', marginBottom: 8 }}>
                                <span><strong style={{ color: '#fff' }}>Amt:</strong> {a.amount}</span>
                                <span><strong style={{ color: '#fff' }}>Z-Score:</strong> {a.zScore}σ</span>
                                <span><strong style={{ color: '#fff' }}>Flags:</strong> {a.flagCount}</span>
                            </div>

                            <p style={{ fontSize: '0.62rem', color: `${color}`, opacity: 0.9, lineHeight: 1.5, marginBottom: 6 }}>
                                {a.flags}
                            </p>

                            <p style={{ fontSize: '0.55rem', color: '#5a8a8a', background: 'rgba(0,0,0,0.2)', padding: '6px 8px', borderRadius: 6, fontFamily: 'monospace', marginBottom: 8 }}>
                                {a.breakdown}
                            </p>

                            {/* Ask Copilot */}
                            <button
                                onClick={() => setContext({
                                    type: 'alert',
                                    alertRef: a.ref,
                                    riskScore: a.score,
                                    riskLevel: level,
                                    flags: a.flags,
                                    breakdown: a.breakdown,
                                })}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 5,
                                    padding: '4px 10px', borderRadius: 8, fontSize: '0.6rem', fontWeight: 700,
                                    background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.25)',
                                    color: '#a78bfa', cursor: 'pointer', transition: 'background 0.15s',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.2)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.08)'; }}
                                title="Ask Falcon Copilot to investigate this alert"
                            >
                                <Sparkles size={11} /> Ask Copilot
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function RiskAlertsTab({ data }: Props) {
    const { highAlerts, mediumAlerts, anomalies, kpis } = data;
    const { setContext } = useCopilot();

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1.2fr) 280px', gap: 16, height: '100%' }}>

            {/* ── HIGH Alerts ── */}
            <AlertList title="High Risk" color="#FF4D4D" icon={<AlertTriangle size={16} />} alerts={highAlerts} maxH={700} level="HIGH" setContext={setContext} />

            {/* ── MEDIUM Alerts ── */}
            <AlertList title="Medium Risk" color="#FFA500" icon={<AlertCircle size={16} />} alerts={mediumAlerts} maxH={700} level="MEDIUM" setContext={setContext} />

            {/* ── Right Panel: Z-Score Anomalies & Portfolio ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* Portfolio Gauge mini */}
                <div className="glass animate-fade-in-up" style={{ borderRadius: 14, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <p style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00FFA3', marginBottom: 16, alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Target size={14} /> Portfolio Avg
                    </p>
                    {(() => {
                        const score = kpis.avgScore;
                        const color = score >= 61 ? '#FF4D4D' : score >= 31 ? '#FFA500' : '#00FFA3';
                        const R = 45; const cx = 55; const cy = 55;
                        const start = -210; const sweep = 240;
                        function arc(a: number) { const r = a * Math.PI / 180; return { x: cx + R * Math.cos(r), y: cy + R * Math.sin(r) }; }
                        function arcPath(s: number, w: number) {
                            const p1 = arc(s); const p2 = arc(s + w); const lg = w > 180 ? 1 : 0;
                            return `M ${p1.x} ${p1.y} A ${R} ${R} 0 ${lg} 1 ${p2.x} ${p2.y}`;
                        }
                        return (
                            <div style={{ position: 'relative', width: 110, height: 95 }}>
                                <svg width="110" height="95" viewBox="0 0 110 95" style={{ overflow: 'visible' }}>
                                    <path d={arcPath(start, sweep)} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" strokeLinecap="round" />
                                    <path d={arcPath(start, (score / 100) * sweep)} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${color}88)` }} />
                                </svg>
                                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 10 }}>
                                    <span style={{ fontSize: '1.75rem', fontWeight: 900, color, textShadow: `0 0 12px ${color}55` }}>{score.toFixed(1)}</span>
                                </div>
                            </div>
                        );
                    })()}
                </div>

                {/* Statistical Anomalies list */}
                <div className="glass animate-fade-in-up" style={{ borderRadius: 14, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(0,255,163,0.07)' }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00FFA3', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Activity size={14} /> Z-Score Anomalies
                        </span>
                    </div>
                    <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {anomalies.length === 0 ? (
                            <p style={{ fontSize: '0.65rem', color: '#5a8a8a', textAlign: 'center', padding: 10 }}>No statistical anomalies (|Z| &gt; 2).</p>
                        ) : (
                            anomalies.map((a, i) => {
                                const zc = Math.abs(a.zScore) > 3 ? '#FF4D4D' : '#FFA500';
                                return (
                                    <div key={i} style={{ padding: 10, background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.04)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                            <span style={{ fontSize: '0.65rem', fontWeight: 700, fontFamily: 'monospace', color: '#CFE9E9' }}>{a.ref.slice(0, 10)}</span>
                                            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: zc }}>{a.zScore}σ</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: '#5a8a8a' }}>
                                            <span>Score: <strong style={{ color: '#FF4D4D' }}>{a.score}</strong></span>
                                            <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.flags}</span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
