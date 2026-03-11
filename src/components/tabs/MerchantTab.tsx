'use client';
import { AnalyzeResult } from '@/lib/types';
import { Store, AlertOctagon, AlertTriangle, CheckCircle } from 'lucide-react';

interface Props { data: AnalyzeResult; }

export default function MerchantTab({ data }: Props) {
    const { merchantData } = data;

    if (!merchantData || merchantData.length === 0) {
        return (
            <div className="glass rounded-2xl flex flex-col items-center justify-center p-16 gap-4 h-full animate-fade-in-up">
                <span style={{ color: '#5a8a8a', opacity: 0.5 }}><Store size={48} /></span>
                <p style={{ fontSize: '0.9rem', fontWeight: 800, color: '#5a8a8a', letterSpacing: '0.05em' }}>No Merchant Data</p>
                <p style={{ fontSize: '0.65rem', color: '#5a8a8a', maxWidth: 300, textAlign: 'center' }}>
                    No Merchant Category Code (MCC) column detected in the uploaded dataset.
                </p>
            </div>
        );
    }

    const maxCount = Math.max(...merchantData.map(m => m.count), 1);
    const highRisk = merchantData.filter(m => m.isHighRisk);

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr)', gap: 16, height: '100%' }}>

            {/* ── Left: Volume Bars ── */}
            <div className="glass animate-fade-in-up" style={{ borderRadius: 14, display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(0,255,163,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00FFA3', display: 'flex', alignItems: 'center', gap: 6 }}><Store size={14} /> Top MCCs by Volume</span>
                    <span style={{ fontSize: '0.55rem', color: '#FF4D4D', fontWeight: 700, padding: '2px 8px', borderRadius: 12, background: 'rgba(255,77,77,0.1)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <AlertOctagon size={10} /> High-Risk FATF Category
                    </span>
                </div>

                <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {merchantData.map((m, i) => {
                        const color = m.isHighRisk ? '#FF4D4D' : '#00FFA3';
                        const pct = (m.count / maxCount) * 100;
                        return (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }} className="group">
                                {/* MCC Code */}
                                <div style={{ width: 40, textAlign: 'right', fontSize: '0.65rem', fontWeight: 800, fontFamily: 'monospace', color: '#CFE9E9' }}>
                                    {m.mcc}
                                </div>
                                {/* Bar */}
                                <div style={{ flex: 1, position: 'relative', height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                                    <div style={{
                                        position: 'absolute', top: 0, left: 0, height: '100%',
                                        width: `${Math.max(pct, 2)}%`,
                                        background: `linear-gradient(90deg, ${color}33, ${color})`,
                                        boxShadow: `inset -2px 0 8px ${color}88`,
                                        borderRadius: 12,
                                        transition: 'width 1s cubic-bezier(0.22, 1, 0.36, 1)',
                                    }} />
                                    {/* Internal count label if wide enough */}
                                    {pct > 15 && (
                                        <span style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', fontSize: '0.6rem', fontWeight: 900, color: '#000', textShadow: `0 0 4px ${color}` }}>
                                            {m.count.toLocaleString()} tx
                                        </span>
                                    )}
                                </div>
                                {/* External count / flag */}
                                <div style={{ width: 44, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                                    {pct <= 15 && <span style={{ fontSize: '0.65rem', fontWeight: 800, color }}>{m.count}</span>}
                                    {m.isHighRisk ? (
                                        <span title={m.description} style={{ filter: 'drop-shadow(0 0 4px #FF4D4D)', color: '#FF4D4D' }}><AlertOctagon size={12} /></span>
                                    ) : (
                                        <span style={{ width: 14 }} /> /* Spacer */
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ── Right: High-Risk Breakdown Table ── */}
            <div className="glass animate-fade-in-up" style={{ borderRadius: 14, display: 'flex', flexDirection: 'column', height: '100%', animationDelay: '0.1s' }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,77,77,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,77,77,0.03)' }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#FF4D4D', display: 'flex', alignItems: 'center', gap: 6 }}><AlertTriangle size={14} /> High-Risk MCC Breakdown</span>
                    <span style={{ padding: '2px 8px', borderRadius: 20, background: 'rgba(255,77,77,0.15)', color: '#FF4D4D', fontSize: '0.6rem', fontWeight: 800, border: '1px solid rgba(255,77,77,0.3)' }}>
                        {highRisk.length} CATEGORIES
                    </span>
                </div>

                {highRisk.length === 0 ? (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00FFA3', fontSize: '0.75rem', fontWeight: 600 }}>
                        <span style={{ marginRight: 8, color: '#00FFA3' }}><CheckCircle size={14} /></span> No transactions matched high-risk MCC categories.
                    </div>
                ) : (
                    <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto' }}>
                        <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
                            <thead style={{ position: 'sticky', top: 0, background: '#09151A', zIndex: 10 }}>
                                <tr style={{ borderBottom: '1px solid rgba(255,77,77,0.15)' }}>
                                    {['Code', 'Category Description', 'Volume', 'Avg Risk'].map(h => (
                                        <th key={h} style={{ padding: '12px 16px', fontSize: '0.55rem', fontWeight: 800, textTransform: 'uppercase', color: '#FF4D4D', letterSpacing: '0.05em' }}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {highRisk.map((m, i) => (
                                    <tr key={i} className="group" style={{ borderBottom: '1px solid rgba(255,77,77,0.05)', transition: 'background 0.15s', cursor: 'default' }}
                                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,77,77,0.04)')}
                                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                                        <td style={{ padding: '14px 16px', fontSize: '0.75rem', fontWeight: 800, fontFamily: 'monospace', color: '#FF4D4D' }}>{m.mcc}</td>
                                        <td style={{ padding: '14px 16px', fontSize: '0.65rem', color: '#CFE9E9', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.description}</td>
                                        <td style={{ padding: '14px 16px', fontSize: '0.7rem', fontWeight: 800, color: '#CFE9E9' }}>{m.count.toLocaleString()}</td>
                                        <td style={{ padding: '14px 16px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#FF4D4D' }}>{m.avgScore.toFixed(0)}</span>
                                                <div style={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                                    <div style={{ height: '100%', width: `${m.avgScore}%`, background: '#FF4D4D', boxShadow: '0 0 6px #FF4D4D' }} />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}
