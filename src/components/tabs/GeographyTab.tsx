'use client';
import { AnalyzeResult } from '@/lib/types';
import { Shuffle, Flag, Globe, AlertOctagon, Compass, CheckCircle } from 'lucide-react';

interface Props { data: AnalyzeResult; }

export default function GeographyTab({ data }: Props) {
    const { countryData, fatfTransactions, kpis, crossBorderCount } = data;
    const maxCount = Math.max(...(countryData?.map(c => c.count) ?? [1]), 1);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>

            {/* ── Top Row: Quick KPIs ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, flexShrink: 0 }}>
                {[
                    { label: 'Cross-Border Volume', value: (crossBorderCount ?? 0).toLocaleString(), color: '#00FFA3', icon: <Shuffle size={24} /> },
                    { label: 'FATF Jurisdiction Hits', value: fatfTransactions?.length ?? 0, color: '#FF4D4D', icon: <Flag size={24} /> },
                    { label: 'Geographic Risk', value: `${kpis.geographicRiskPct}%`, color: '#FFA500', icon: <Globe size={24} /> },
                ].map((s, i) => (
                    <div key={s.label} className="glass animate-fade-in-up"
                        style={{ borderRadius: 14, padding: '16px 20px', animationDelay: `${i * 0.05}s` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                            <span style={{ fontSize: '1rem', filter: `drop-shadow(0 0 6px ${s.color}66)` }}>{s.icon}</span>
                            <span style={{ fontSize: '0.62rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5a8a8a' }}>{s.label}</span>
                        </div>
                        <p style={{ fontSize: '1.6rem', fontWeight: 900, color: s.color, textShadow: `0 0 16px ${s.color}44`, fontFamily: 'monospace' }}>
                            {s.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* ── Bottom Row: Regions & FATF Details ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16, flex: 1, minHeight: 0 }}>

                {/* Left: Country Distribution (Visual Bars) */}
                <div className="glass animate-fade-in-up" style={{ borderRadius: 14, display: 'flex', flexDirection: 'column', animationDelay: '0.15s', height: '100%' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(0,255,163,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00FFA3', display: 'flex', alignItems: 'center', gap: 6 }}><Globe size={14} /> Top Receiver Regions</span>
                        <span style={{ fontSize: '0.55rem', color: '#FF4D4D', fontWeight: 700, padding: '2px 8px', borderRadius: 12, background: 'rgba(255,77,77,0.1)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <AlertOctagon size={10} /> High-Risk FATF
                        </span>
                    </div>

                    <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {(!countryData || countryData.length === 0) ? (
                            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5a8a8a', fontSize: '0.75rem', flexDirection: 'column', gap: 10 }}>
                                <span className="text-3xl opacity-50"><Compass size={32} /></span> No region data found.
                            </div>
                        ) : (
                            countryData.slice(0, 15).map((c, i) => {
                                const color = c.isFatf ? '#FF4D4D' : '#00FFA3';
                                const pct = (c.count / maxCount) * 100;
                                return (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{ width: 44, textAlign: 'right', fontSize: '0.7rem', fontWeight: 800, fontFamily: 'monospace', color, textShadow: c.isFatf ? `0 0 6px ${color}88` : 'none' }}>
                                            {c.country}
                                        </div>
                                        <div style={{ flex: 1, position: 'relative', height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.03)', overflow: 'hidden' }}>
                                            <div style={{
                                                position: 'absolute', top: 0, left: 0, height: '100%',
                                                width: `${Math.max(pct, 2)}%`,
                                                background: `linear-gradient(90deg, ${color}33, ${color})`,
                                                boxShadow: `inset -2px 0 8px ${color}88`,
                                                borderRadius: 9,
                                                transition: 'width 1s cubic-bezier(0.22, 1, 0.36, 1)',
                                            }} />
                                        </div>
                                        <div style={{ width: 50, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 6 }}>
                                            <span style={{ fontSize: '0.65rem', fontWeight: 800, color }}>{c.count}</span>
                                            {c.isFatf && <span title="FATF High-Risk Jurisdiction" style={{ filter: 'drop-shadow(0 0 4px #FF4D4D)', color: '#FF4D4D' }}><AlertOctagon size={12} /></span>}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right: FATF Transactions Table */}
                <div className="glass animate-fade-in-up" style={{ borderRadius: 14, display: 'flex', flexDirection: 'column', animationDelay: '0.2s', height: '100%' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,77,77,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,77,77,0.03)' }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#FF4D4D', display: 'flex', alignItems: 'center', gap: 6 }}><Flag size={14} /> FATF Jurisdiction Logs</span>
                        <span style={{ padding: '2px 8px', borderRadius: 20, background: 'rgba(255,77,77,0.15)', color: '#FF4D4D', fontSize: '0.6rem', fontWeight: 800, border: '1px solid rgba(255,77,77,0.3)' }}>
                            {fatfTransactions?.length ?? 0} LOGS
                        </span>
                    </div>

                    <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto' }}>
                        {!fatfTransactions || fatfTransactions.length === 0 ? (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00FFA3', fontSize: '0.75rem', fontWeight: 600 }}>
                                <span style={{ marginRight: 8, color: '#00FFA3' }}><CheckCircle size={14} /></span> Clear. No FATF transactions detected.
                            </div>
                        ) : (
                            <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
                                <thead style={{ position: 'sticky', top: 0, background: '#09151A', zIndex: 10 }}>
                                    <tr style={{ borderBottom: '1px solid rgba(255,77,77,0.15)' }}>
                                        {['Destination', 'Amount', 'Score'].map(h => (
                                            <th key={h} style={{ padding: '12px 16px', fontSize: '0.55rem', fontWeight: 800, textTransform: 'uppercase', color: '#FF4D4D', letterSpacing: '0.05em' }}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {fatfTransactions.map((t, i) => (
                                        <tr key={i} className="group" style={{ borderBottom: '1px solid rgba(255,77,77,0.05)', transition: 'background 0.15s', cursor: 'default' }}
                                            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,77,77,0.04)')}
                                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                                            <td style={{ padding: '12px 16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                                    <span style={{ filter: 'drop-shadow(0 0 4px #FF4D4D)', color: '#FF4D4D' }}><AlertOctagon size={12} /></span>
                                                    <span style={{ fontSize: '0.7rem', fontWeight: 800, fontFamily: 'monospace', color: '#FF4D4D' }}>{t.country}</span>
                                                </div>
                                                <div style={{ fontSize: '0.55rem', color: '#5a8a8a', paddingLeft: 20 }}>{t.countryName}</div>
                                            </td>
                                            <td style={{ padding: '12px 16px', fontSize: '0.65rem', color: '#CFE9E9', fontFamily: 'monospace' }}>{t.amount}</td>
                                            <td style={{ padding: '12px 16px', fontSize: '0.75rem', fontWeight: 800, color: '#FF4D4D', fontFamily: 'monospace' }}>{t.score}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
