'use client';
import { useState, useMemo } from 'react';
import { AnalyzeResult, TrendPeriod } from '@/lib/types';
import TrendChart from '@/components/TrendChart';
import { TrendingUp, Table } from 'lucide-react';

interface Props { data: AnalyzeResult; }

export default function TrendTab({ data }: Props) {
    const { trendDaily, trendWeekly, trendMonthly, defaultView } = data;

    if (!trendDaily || trendDaily.length < 2) {
        return (
            <div className="glass flex flex-col items-center justify-center p-16 h-full gap-4 animate-fade-in-up" style={{ borderRadius: 14 }}>
                <span style={{ color: '#5a8a8a', opacity: 0.5 }}><TrendingUp size={48} /></span>
                <p style={{ fontSize: '0.9rem', fontWeight: 800, color: '#5a8a8a', letterSpacing: '0.05em' }}>Not Enough Trend Data</p>
                <p style={{ fontSize: '0.65rem', color: '#5a8a8a', maxWidth: 300, textAlign: 'center' }}>
                    Your dataset must contain transactions spanning multiple dates to visualize a trend.
                </p>
            </div>
        );
    }

    const [view, setView] = useState<'daily' | 'weekly' | 'monthly'>(defaultView ?? 'daily');
    const viewData = useMemo(() => view === 'monthly' ? (trendMonthly ?? []) : view === 'weekly' ? (trendWeekly ?? []) : trendDaily, [view, trendDaily, trendWeekly, trendMonthly]);

    const VIEW_LABELS = { monthly: 'Month', weekly: 'Week', daily: 'Day' };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Top Config / Chart */}
            <div className="glass animate-fade-in-up" style={{ borderRadius: 14, padding: '16px 20px', flexShrink: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div>
                        <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#00FFA3', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <TrendingUp size={14} /> Risk Score Trend Analysis
                        </p>
                        <p style={{ fontSize: '0.6rem', color: '#5a8a8a' }}>
                            Explore portfolio risk dynamically. Spikes shaded in <strong style={{ color: '#FFA500' }}>orange</strong> indicate anomalous volume bursts.
                        </p>
                    </div>
                    {/* View Toggle */}
                    <div style={{ display: 'flex', gap: 4, background: 'var(--border)', padding: 4, borderRadius: 8 }}>
                        {(['monthly', 'weekly', 'daily'] as const).map(v => {
                            const disabled = v === 'monthly' ? !trendMonthly?.length : v === 'weekly' ? !trendWeekly?.length : !trendDaily?.length;
                            return (
                                <button key={v} onClick={() => setView(v)} disabled={disabled}
                                    style={{
                                        padding: '4px 12px', borderRadius: 6, fontSize: '0.62rem', fontWeight: 700,
                                        background: view === v ? 'rgba(0,255,163,0.15)' : 'transparent',
                                        color: view === v ? '#00FFA3' : disabled ? '#2a3a3a' : '#5a8a8a',
                                        border: 'none', cursor: disabled ? 'default' : 'pointer', transition: '0.2s'
                                    }}>
                                    {VIEW_LABELS[v]}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <TrendChart
                    daily={trendDaily}
                    weekly={trendWeekly ?? []}
                    monthly={trendMonthly ?? []}
                    defaultView={view}
                />
            </div>

            {/* Bottom Data Table */}
            <div className="glass animate-fade-in-up" style={{ borderRadius: 14, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 400, animationDelay: '0.1s' }}>
                <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00FFA3', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Table size={14} /> {VIEW_LABELS[view]} Raw Data
                    </span>
                </div>
                <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto' }}>
                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', whiteSpace: 'nowrap' }}>
                        <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: 'var(--bg-deep)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                            <tr>
                                {['Period', 'Risk Score', 'Avg Amount', 'Total TXs', 'High Risk', 'Medium Risk', 'Low Risk'].map((h, i) => (
                                    <th key={h} style={{
                                        padding: '12px 16px', fontSize: '0.55rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#00FFA3',
                                        borderBottom: '1px solid rgba(0,255,163,0.15)', textAlign: i === 0 ? 'left' : 'right'
                                    }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {[...viewData].reverse().map((d: TrendPeriod, i) => {
                                const scoreColor = d.score >= 61 ? '#FF4D4D' : d.score >= 31 ? '#FFA500' : '#00FFA3';
                                return (
                                    <tr key={i} className="group" style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', transition: 'background 0.15s' }}
                                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,255,163,0.03)')}
                                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

                                        <td style={{ padding: '12px 16px', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text)' }}>
                                            {String(d.label)}
                                        </td>

                                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                                            <span style={{ fontSize: '0.65rem', fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: `${scoreColor}15`, color: scoreColor, border: `1px solid ${scoreColor}30` }}>
                                                {d.score.toFixed(1)}
                                            </span>
                                        </td>

                                        <td style={{ padding: '12px 16px', fontSize: '0.65rem', fontWeight: 700, fontFamily: 'monospace', color: '#5a8a8a', textAlign: 'right' }}>
                                            ${(d.avgAmount ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>

                                        <td style={{ padding: '12px 16px', fontSize: '0.65rem', fontWeight: 700, color: 'var(--text)', textAlign: 'right' }}>
                                            {d.count ?? 0}
                                        </td>

                                        <td style={{ padding: '12px 16px', fontSize: '0.65rem', fontWeight: 700, color: '#FF4D4D', textAlign: 'right' }}>
                                            {d.highCount ?? 0}
                                        </td>

                                        <td style={{ padding: '12px 16px', fontSize: '0.65rem', fontWeight: 700, color: '#FFA500', textAlign: 'right' }}>
                                            {d.mediumCount ?? 0}
                                        </td>

                                        <td style={{ padding: '12px 16px', fontSize: '0.65rem', fontWeight: 700, color: '#00FFA3', textAlign: 'right' }}>
                                            {d.lowCount ?? 0}
                                        </td>

                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
