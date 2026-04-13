'use client';
import { AnalyzeResult } from '@/lib/types';
import TrendChart from '@/components/TrendChart';
import { BarChart2, AlertCircle, Target, FileText, Flag, Globe, TrendingUp, ClipboardList, Users } from 'lucide-react';


interface Props { data: AnalyzeResult; }

const LEVEL_COLOR: Record<string, string> = {
    HIGH: '#FF4D4D', MEDIUM: '#FFA500', LOW: '#00FFA3',
};

/* ── Mini sparkline ──────────────────────────────────────────────────────── */
function Sparkline({ scores }: { scores: number[] }) {
    if (scores.length < 2) return null;
    const W = 120; const H = 32;
    const mn = Math.min(...scores); const mx = Math.max(...scores) || 1;
    const pts = scores.map((s, i) => ({
        x: (i / (scores.length - 1)) * W,
        y: H - ((s - mn) / (mx - mn || 1)) * H,
    }));
    const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const area = `${line} L${W},${H} L0,${H} Z`;
    return (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
            <defs>
                <linearGradient id="spk-trend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00FFA3" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#00FFA3" stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={area} fill="url(#spk-trend)" />
            <path d={line} fill="none" stroke="#00FFA3" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round"
                style={{ filter: 'drop-shadow(0 0 3px #00FFA3)' }} />
        </svg>
    );
}

/* ── Donut ─────────────────────────────────────────────────────────────── */
function Donut({ summary, total }: { summary: AnalyzeResult['riskSummary']; total: number }) {
    const order = ['HIGH', 'MEDIUM', 'LOW'] as const;
    const sorted = order.map(l => summary.find(r => r.level === l)).filter(Boolean) as AnalyzeResult['riskSummary'];
    const R = 72; const cx = 90; const cy = 90;
    let offset = -Math.PI / 2;

    const slices = sorted.map(r => {
        const frac = r.count / (total || 1);
        const sweep = frac * 2 * Math.PI;
        const x1 = cx + R * Math.cos(offset);
        const y1 = cy + R * Math.sin(offset);
        const x2 = cx + R * Math.cos(offset + sweep);
        const y2 = cy + R * Math.sin(offset + sweep);
        const large = sweep > Math.PI ? 1 : 0;
        const d = `M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
        const mid = offset + sweep / 2;
        const lR = R * 0.68;
        offset += sweep;
        return { d, color: LEVEL_COLOR[r.level], pct: Math.round(frac * 100), level: r.level, count: r.count, mid, lR };
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <svg width="180" height="180" viewBox="0 0 180 180">
                <defs>
                    {sorted.map(r => (
                        <filter key={r.level} id={`gf-overview-${r.level}`}>
                            <feGaussianBlur stdDeviation="2" result="b" />
                            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                    ))}
                </defs>

                {slices.map((s, i) => (
                    <path key={i} d={s.d} fill={s.color} opacity="0.88"
                        filter={`url(#gf-overview-${s.level})`}
                        style={{ transition: 'opacity 0.2s' }}
                        onMouseEnter={e => { (e.target as SVGElement).style.opacity = '1'; }}
                        onMouseLeave={e => { (e.target as SVGElement).style.opacity = '0.88'; }} />
                ))}

                {/* Inner hole */}
                <circle cx={cx} cy={cy} r={R * 0.52} fill="var(--card, #071218)" />

                {/* Centre text */}
                <text x={cx} y={cy - 8} textAnchor="middle" fontSize="20" fontWeight="900" fill="var(--text-svg, #CFE9E9)">{total.toLocaleString()}</text>
                <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill="#5a8a8a" letterSpacing="1">TRANSACTIONS</text>
            </svg>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 16 }}>
                {slices.map(s => (
                    <div key={s.level} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{
                            width: 10, height: 10, borderRadius: 3,
                            background: s.color, boxShadow: `0 0 6px ${s.color}`,
                        }} />
                        <div>
                            <p style={{ fontSize: '0.6rem', color: '#5a8a8a', fontWeight: 600, textTransform: 'uppercase' }}>{s.level}</p>
                            <p style={{ fontSize: '0.75rem', fontWeight: 800, color: s.color }}>{s.pct}%</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ── Histogram ─────────────────────────────────────────────────────────── */
function Histogram({ histogram }: { histogram: AnalyzeResult['histogram'] }) {
    const maxC = Math.max(...histogram.map(h => h.count), 1);
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 80 }}>
                {histogram.map((h, i) => {
                    const start = parseInt(h.range.split('-')[0]);
                    const color = start >= 60 ? '#FF4D4D' : start >= 30 ? '#FFA500' : '#00FFA3';
                    const pct = (h.count / maxC) * 100;
                    return (
                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, position: 'relative' }}
                            className="group">
                            {/* Tooltip */}
                            <div style={{
                                position: 'absolute', bottom: '105%',
                                background: color, color: '#000',
                                fontSize: '0.6rem', fontWeight: 700,
                                padding: '2px 5px', borderRadius: 4,
                                whiteSpace: 'nowrap', pointerEvents: 'none',
                                opacity: 0, transition: 'opacity 0.15s',
                            }} className="group-hover:opacity-100">{h.count}</div>
                            <div style={{
                                width: '100%', borderRadius: '3px 3px 0 0',
                                height: `${Math.max(pct, 3)}%`,
                                background: `linear-gradient(180deg, ${color}, ${color}80)`,
                                boxShadow: `0 0 6px ${color}55`,
                                transition: 'height 0.6s cubic-bezier(0.22,1,0.36,1)',
                            }} />
                        </div>
                    );
                })}
            </div>
            {/* Threshold guide */}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem' }}>
                <span style={{ color: '#00FFA3' }}>0 — Low</span>
                <span style={{ color: '#FFA500' }}>30 — Med</span>
                <span style={{ color: '#FF4D4D' }}>60 — High</span>
            </div>
        </div>
    );
}

/* ── Main component ─────────────────────────────────────────────────────── */
export default function OverviewTab({ data }: Props) {
    const { riskSummary, histogram, kpis, trendDaily, trendWeekly, trendMonthly, defaultView } = data;
    const trendScores = (trendDaily ?? []).map(t => t.score);
    const trendDelta = trendScores.length > 1 ? trendScores[trendScores.length - 1] - trendScores[0] : 0;

    // Compute Top 5 Senders and Receivers
    const txs = data.transactions || [];
    
    // Dynamic column detection (careful to avoid country codes)
    const allKeys = txs[0] ? Object.keys(txs[0]) : [];
    
    // Find Sender Key
    const senderKey = allKeys.find(k => k === 'Sender Account') || allKeys.find(k => {
        const lower = k.toLowerCase();
        return lower.includes('sender') && !lower.includes('country') && !lower.includes('currency') && !lower.includes('type');
    }) || 'Sender Account';

    // Find Receiver Key
    const receiverKey = allKeys.find(k => k === 'Receiver Account') || allKeys.find(k => {
        const lower = k.toLowerCase();
        return (lower.includes('receiver') || lower.includes('merchant') || lower.includes('beneficiary')) 
            && !lower.includes('country') && !lower.includes('currency') && !lower.includes('type');
    }) || 'Receiver Account';

    const amtKey = allKeys.find(k => k === 'Amount') || allKeys.find(k => k.toLowerCase().includes('amount')) || 'amount';
    const riskLvlKey = allKeys.find(k => k === 'Risk Level') || allKeys.find(k => k.toLowerCase().includes('level')) || 'risk_level';
    const riskScoreKey = allKeys.find(k => k === 'Risk Score') || allKeys.find(k => k.toLowerCase().includes('score')) || 'xgb_risk';

    const combinedMap = new Map<string, { name: string; role: 'SENDER' | 'RECEIVER'; amount: number; count: number; highRisk: boolean }>();

    txs.forEach((t: any) => {
        const amtStr = String(t[amtKey] || t.base_amount || t.tx_amount || t.amount || '0').replace(/[^0-9.-]+/g, '');
        const amount = parseFloat(amtStr) || 0;
        
        const riskLevelStr = String(t[riskLvlKey] || t.risk_level || '').toUpperCase();
        const scoreVal = parseFloat(String(t[riskScoreKey] || t.xgb_risk || '0'));
        const isHighRisk = riskLevelStr === 'HIGH' || t.is_laundering === 1 || t.is_laundering === '1' || scoreVal > 60 || scoreVal > 0.7;

        const sender = String(t[senderKey] || 'Unknown');
        const receiver = String(t[receiverKey] || 'Unknown');

        if (sender && sender !== 'Unknown') {
            const key = `${sender}_SENDER`;
            const cur = combinedMap.get(key) || { name: sender, role: 'SENDER', amount: 0, count: 0, highRisk: false };
            combinedMap.set(key, { ...cur, amount: cur.amount + amount, count: cur.count + 1, highRisk: cur.highRisk || isHighRisk });
        }
        if (receiver && receiver !== 'Unknown') {
            const key = `${receiver}_RECEIVER`;
            const cur = combinedMap.get(key) || { name: receiver, role: 'RECEIVER', amount: 0, count: 0, highRisk: false };
            combinedMap.set(key, { ...cur, amount: cur.amount + amount, count: cur.count + 1, highRisk: cur.highRisk || isHighRisk });
        }
    });

    const topContributors = Array.from(combinedMap.values())
        .sort((a, b) => b.amount - a.amount).slice(0, 5); // Show top 5

    /* KPI banner */
    const bannerCards = [
        {
            label: 'Total Transactions', value: kpis.total.toLocaleString(), sub: 'uploaded dataset',
            color: '#00FFA3', icon: <BarChart2 size={24} />, glow: true,
        },
        {
            label: 'HIGH Risk', value: kpis.high.toLocaleString(),
            sub: `${kpis.customerRiskPct}% of total`,
            color: '#FF4D4D', icon: <AlertCircle size={24} />, glow: true,
        },
        {
            label: 'Avg Risk Score', value: kpis.avgScore.toFixed(1),
            sub: trendDelta > 0 ? `▲ +${trendDelta.toFixed(1)} vs start` : `▼ ${trendDelta.toFixed(1)} vs start`,
            color: kpis.avgScore >= 61 ? '#FF4D4D' : kpis.avgScore >= 31 ? '#FFA500' : '#00FFA3',
            icon: <Target size={24} />, glow: false,
        },
        {
            label: 'SAR Candidates', value: kpis.sarCandidates.toLocaleString(),
            sub: 'pending MLRO review',
            color: '#FFA500', icon: <FileText size={24} />, glow: false,
        },
        {
            label: 'FATF Hits', value: `${kpis.fatfPct}%`,
            sub: 'high-risk jurisdictions',
            color: '#FF4D4D', icon: <Flag size={24} />, glow: false,
        },
        {
            label: 'Cross-Border', value: `${kpis.geographicRiskPct}%`,
            sub: 'of transactions',
            color: '#3AA0FF', icon: <Globe size={24} />, glow: false,
        },
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* ── Banner KPI row ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 10 }}>
                {bannerCards.map((c, i) => (
                    <div key={i} className="glass animate-fade-in-up"
                        style={{
                            borderRadius: 14, padding: '14px 16px',
                            animationDelay: `${i * 0.05}s`,
                            position: 'relative', overflow: 'hidden',
                            borderTop: `2px solid ${c.color}30`,
                            cursor: 'default',
                            transition: 'transform 0.18s ease, box-shadow 0.18s ease',
                        }}
                        onMouseEnter={e => {
                            (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
                            (e.currentTarget as HTMLElement).style.boxShadow = `0 10px 30px ${c.color}18`;
                        }}
                        onMouseLeave={e => {
                            (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                            (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                        }}
                    >
                        {/* Soft glow */}
                        <div style={{
                            position: 'absolute', top: -24, right: -24,
                            width: 80, height: 80, borderRadius: '50%',
                            background: `radial-gradient(circle, ${c.color}16 0%, transparent 70%)`,
                            pointerEvents: 'none',
                        }} />
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6, marginBottom: 10 }}>
                            <p style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#5a8a8a' }}>
                                {c.label}
                            </p>
                            <span style={{ fontSize: '1rem', lineHeight: 1 }}>{c.icon}</span>
                        </div>
                        <p style={{
                            fontSize: '1.5rem', fontWeight: 900, color: c.color, lineHeight: 1,
                            textShadow: c.glow ? `0 0 18px ${c.color}66` : 'none',
                            fontVariantNumeric: 'tabular-nums',
                            marginBottom: 4,
                        }}>{c.value}</p>
                        <p style={{ fontSize: '0.6rem', color: '#5a8a8a' }}>{c.sub}</p>
                    </div>
                ))}
            </div>

            {/* ── Middle row: Donut | Summary table ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 14 }}>

                {/* Donut */}
                <div className="glass animate-fade-in-up"
                    style={{ borderRadius: 14, padding: '18px 14px', animationDelay: '0.15s', display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <p className="flex items-center gap-2" style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00FFA3' }}>
                        <BarChart2 size={14} /> Risk Distribution
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <Donut summary={riskSummary} total={kpis.total} />
                    </div>
                </div>

                {/* Risk summary table */}
                <div className="glass animate-fade-in-up"
                    style={{ borderRadius: 14, overflow: 'hidden', animationDelay: '0.21s', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(0,255,163,0.07)' }}>
                        <p className="flex items-center gap-2" style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00FFA3' }}>
                            <ClipboardList size={14} /> Summary by Level
                        </p>
                    </div>

                    {/* Level rows */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '10px 0' }}>
                        {(['HIGH', 'MEDIUM', 'LOW'] as const).map(lvl => {
                            const row = riskSummary.find(r => r.level === lvl);
                            if (!row) return null;
                            const color = LEVEL_COLOR[lvl];
                            const barPct = kpis.total > 0 ? (row.count / kpis.total) * 100 : 0;
                            return (
                                <div key={lvl} style={{ padding: '10px 16px', borderBottom: '1px solid rgba(0,255,163,0.04)' }}>
                                    {/* Level + count */}
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                        <span style={{
                                            fontSize: '0.67rem', fontWeight: 700,
                                            padding: '2px 8px', borderRadius: 20,
                                            background: `${color}15`, color,
                                        }}>{lvl}</span>
                                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color, fontVariantNumeric: 'tabular-nums' }}>
                                            {row.count.toLocaleString()}
                                        </span>
                                    </div>
                                    {/* Bar */}
                                    <div style={{ height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.06)', marginBottom: 6, overflow: 'hidden' }}>
                                        <div style={{
                                            height: '100%', borderRadius: 4, width: `${barPct}%`,
                                            background: color, boxShadow: `0 0 8px ${color}88`,
                                            transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                                        }} />
                                    </div>
                                    {/* Stats row */}
                                    <div style={{ display: 'flex', gap: 12 }}>
                                        {[
                                            { label: 'Avg', val: row.avg },
                                            { label: 'Max', val: row.max },
                                            { label: 'Min', val: row.min },
                                        ].map(s => (
                                            <div key={s.label}>
                                                <p style={{ fontSize: '0.55rem', color: '#5a8a8a', textTransform: 'uppercase' }}>{s.label}</p>
                                                <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#CFE9E9', fontVariantNumeric: 'tabular-nums' }}>{s.val}</p>
                                            </div>
                                        ))}
                                        <div style={{ marginLeft: 'auto' }}>
                                            <p style={{ fontSize: '0.55rem', color: '#5a8a8a', textTransform: 'uppercase' }}>Share</p>
                                            <p style={{ fontSize: '0.72rem', fontWeight: 700, color, fontVariantNumeric: 'tabular-nums' }}>
                                                {barPct.toFixed(1)}%
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* ── Bottom: multi-granularity trend chart ── */}
            {(trendDaily ?? []).length > 1 && (
                <TrendChart
                    daily={trendDaily ?? []}
                    weekly={trendWeekly ?? []}
                    monthly={trendMonthly ?? []}
                    defaultView={defaultView ?? 'daily'}
                />
            )}

            {/* ── Bottom: Top Contributors Merged View ── */}
            {topContributors.length > 0 && (
                <div className="glass animate-fade-in-up" style={{ borderRadius: 14, padding: 20, animationDelay: '0.3s', display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,255,163,0.1)', paddingBottom: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ color: '#00FFA3' }}><Users size={18} /></span>
                            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#CFE9E9', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Top 5 Contributors</span>
                        </div>
                        <span style={{ fontSize: '0.65rem', color: '#5a8a8a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>By Total Transaction Volume</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {/* Table Header */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 2.5fr) 1fr 1fr 1.5fr', gap: 16, padding: '8px 16px', fontSize: '0.65rem', fontWeight: 700, color: '#5a8a8a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            <div>Account / Merchant Name</div>
                            <div style={{ textAlign: 'center' }}>Role</div>
                            <div style={{ textAlign: 'right' }}>Tx Count</div>
                            <div style={{ textAlign: 'right' }}>Total Volume ($)</div>
                        </div>

                        {/* Table Rows */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {topContributors.map((c, i) => (
                                <div key={`${c.name}_${c.role}`} style={{
                                    display: 'grid', gridTemplateColumns: 'minmax(120px, 2.5fr) 1fr 1fr 1.5fr', gap: 16,
                                    padding: '12px 16px', borderRadius: 8,
                                    background: 'rgba(255,255,255,0.02)',
                                    alignItems: 'center',
                                    borderLeft: c.highRisk ? '3px solid #FF4D4D' : '3px solid transparent',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        {c.highRisk && <AlertCircle size={14} color="#FF4D4D" />}
                                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: c.highRisk ? '#FF4D4D' : '#CFE9E9', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {c.name}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <span style={{ 
                                            fontSize: '0.6rem', fontWeight: 800, padding: '4px 10px', borderRadius: 12, textTransform: 'uppercase',
                                            background: c.role === 'SENDER' ? 'rgba(58,160,255,0.15)' : 'rgba(0,255,163,0.15)', 
                                            color: c.role === 'SENDER' ? '#3AA0FF' : '#00FFA3', 
                                            border: `1px solid ${c.role === 'SENDER' ? '#3AA0FF30' : '#00FFA330'}`
                                        }}>
                                            {c.role}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>
                                        {c.count.toLocaleString()}
                                    </div>
                                    <div style={{ textAlign: 'right', fontSize: '0.8rem', fontWeight: 800, color: c.highRisk ? '#FF4D4D' : '#00FFA3', fontVariantNumeric: 'tabular-nums' }}>
                                        {c.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
