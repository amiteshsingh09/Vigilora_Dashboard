'use client';
import { useState, useMemo } from 'react';
import { AnalyzeResult } from '@/lib/types';
import { API_BASE } from '@/lib/api';
import { Search, Download, Loader2, Sparkles } from 'lucide-react';
import { useCopilot } from '@/context/CopilotContext';

interface Props { data: AnalyzeResult; cacheKey: string; }

const riskColor = (score: unknown) => {
    const n = Number(score);
    return n >= 61 ? '#FF4D4D' : n >= 31 ? '#FFA500' : '#00FFA3';
};

export default function ExplorerTab({ data, cacheKey }: Props) {
    const { transactions } = data;

    const [search, setSearch] = useState('');
    const [levelFilt, setLevelFilt] = useState<'All' | 'HIGH' | 'MEDIUM' | 'LOW'>('All');
    const [scoreMin, setScoreMin] = useState(0);
    const [scoreMax, setScoreMax] = useState(100);
    const [page, setPage] = useState(0);
    const [exporting, setExporting] = useState(false);
    const PAGE = 15;
    const { setContext } = useCopilot();

    const filtered = useMemo(() => {
        return transactions.filter(tx => {
            const score = Number(tx['Risk Score'] ?? 0);
            if (score < scoreMin || score > scoreMax) return false;
            if (levelFilt !== 'All' && tx['Risk Level'] !== levelFilt) return false;
            if (search) {
                const q = search.toLowerCase();
                return Object.values(tx).some(v => String(v).toLowerCase().includes(q));
            }
            return true;
        });
    }, [transactions, search, levelFilt, scoreMin, scoreMax]);

    const paged = filtered.slice(page * PAGE, (page + 1) * PAGE);
    const totalPages = Math.ceil(filtered.length / PAGE);

    // Detect key columns for mapped extraction
    const allKeys = transactions[0] ? Object.keys(transactions[0]) : [];
    const refKey = allKeys.find(k => k.toLowerCase().includes('reference') || k.toLowerCase().includes('ref'));
    const dateKey = allKeys.find(k => k.toLowerCase().includes('date'));
    const amtKey = allKeys.find(k => k.toLowerCase().includes('amount'));
    const rcKey = allKeys.find(k => k.toLowerCase().includes('receiver') && k.toLowerCase().includes('country'));
    const mccKey = allKeys.find(k => k.toLowerCase().includes('merchant') || k.toLowerCase().includes('mcc'));

    async function handleExport() {
        setExporting(true);
        try {
            const res = await fetch(`${API_BASE}/api/export/${cacheKey}`);
            if (!res.ok) throw new Error('Export failed');
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `AML_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
            a.click();
            URL.revokeObjectURL(url);
        } catch {
            alert('Export failed. Make sure the Python API is running.');
        } finally {
            setExporting(false);
        }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>

            {/* ── Top Control Bar ── */}
            <div className="glass animate-fade-in-up" style={{ borderRadius: 14, padding: '16px 20px', flexShrink: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 16 }}>

                    {/* Search */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 200 }}>
                        <label style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a8a8a', display: 'flex', alignItems: 'center', gap: 6 }}><Search size={12} /> Global Search</label>
                        <input value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
                            placeholder="Reference, card, country…"
                            style={{
                                padding: '10px 14px', borderRadius: 10, fontSize: '0.75rem', outline: 'none',
                                background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--text)',
                                transition: 'border-color 0.2s, background 0.2s',
                            }}
                            onFocus={e => { e.currentTarget.style.borderColor = '#00FFA3'; e.currentTarget.style.background = 'rgba(0,255,163,0.05)'; }}
                            onBlur={e => { e.currentTarget.style.borderColor = 'rgba(0,255,163,0.15)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                        />
                    </div>

                    {/* Risk Filters */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <label style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a8a8a' }}>Risk Level</label>
                        <div style={{ display: 'flex', gap: 6, background: 'var(--border)', padding: 4, borderRadius: 10 }}>
                            {(['All', 'HIGH', 'MEDIUM', 'LOW'] as const).map(l => {
                                const isSel = levelFilt === l;
                                const color = l === 'HIGH' ? '#FF4D4D' : l === 'MEDIUM' ? '#FFA500' : l === 'LOW' ? '#00FFA3' : '#5a8a8a';
                                return (
                                    <button key={l} onClick={() => { setLevelFilt(l); setPage(0); }}
                                        style={{
                                            padding: '6px 14px', borderRadius: 8, fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
                                            background: isSel ? `${color}15` : 'transparent',
                                            color: isSel ? color : '#5a8a8a',
                                            border: isSel ? `1px solid ${color}44` : '1px solid transparent',
                                            transition: 'all 0.15s ease', cursor: 'pointer'
                                        }}
                                        onMouseEnter={e => { if (!isSel) (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                                        onMouseLeave={e => { if (!isSel) (e.currentTarget as HTMLElement).style.color = '#5a8a8a'; }}
                                    >
                                        {l}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Score Sliders */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 200 }}>
                        <label style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a8a8a', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Score Range</span>
                            <span style={{ color: '#00FFA3' }}>{scoreMin} — {scoreMax}</span>
                        </label>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center', height: 32 }}>
                            <input type="range" min={0} max={100} value={scoreMin} onChange={e => { setScoreMin(Number(e.target.value)); setPage(0); }}
                                style={{ flex: 1, accentColor: '#00FFA3' }} />
                            <input type="range" min={0} max={100} value={scoreMax} onChange={e => { setScoreMax(Number(e.target.value)); setPage(0); }}
                                style={{ flex: 1, accentColor: '#FF4D4D' }} />
                        </div>
                    </div>

                    {/* Export */}
                    <button onClick={handleExport} disabled={exporting}
                        style={{
                            padding: '10px 20px', borderRadius: 10, fontSize: '0.75rem', fontWeight: 800, border: 'none',
                            background: exporting ? 'rgba(0,255,163,0.15)' : 'linear-gradient(135deg,#00FFA3,#00c97f)',
                            color: exporting ? '#00FFA3' : '#000',
                            boxShadow: exporting ? 'none' : '0 4px 16px rgba(0,255,163,0.25)',
                            cursor: exporting ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                            display: 'flex', alignItems: 'center', gap: 6
                        }}>
                        {exporting ? (
                            <><Loader2 className="animate-spin" size={14} /> Exporting...</>
                        ) : (
                            <><Download size={14} /> Export Excel</>
                        )}
                    </button>
                </div>
            </div>

            {/* ── Table Container ── */}
            <div className="glass animate-fade-in-up"
                style={{ borderRadius: 14, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', animationDelay: '0.1s', minHeight: 0 }}>

                {/* Caption */}
                <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg)' }}>
                    <span style={{ fontSize: '0.65rem', color: '#5a8a8a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Showing <strong style={{ color: '#00FFA3' }}>{filtered.length.toLocaleString()}</strong> results
                        {search && <span style={{ color: '#FFA500', marginLeft: 8 }}>/ Filter: "{search}"</span>}
                    </span>
                    <span style={{ fontSize: '0.65rem', color: '#5a8a8a' }}>
                        Page {page + 1} of {Math.max(1, totalPages)}
                    </span>
                </div>

                {/* Scrollable Table Area */}
                <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto' }}>
                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', whiteSpace: 'nowrap' }}>
                        <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: 'var(--bg-deep)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                            <tr>
                                {['#', 'Reference', 'Date', 'Amount', 'Country', 'Merchant', 'Level', 'Score', 'Flags Triggered', ''].map((h, i) => (
                                    <th key={h+i} style={{
                                        padding: '12px 16px', fontSize: '0.55rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#00FFA3',
                                        borderBottom: '1px solid rgba(0,255,163,0.15)', textAlign: i === 0 ? 'center' : 'left'
                                    }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paged.length === 0 ? (
                                <tr>
                                    <td colSpan={9} style={{ padding: 40, textAlign: 'center', color: '#5a8a8a', fontSize: '0.8rem' }}>
                                        No transactions match your current filters.
                                    </td>
                                </tr>
                            ) : (
                                paged.map((tx, i) => {
                                    const absIdx = page * PAGE + i + 1;
                                    const rs = Number(tx['Risk Score'] ?? 0);
                                    const col = riskColor(rs);
                                    const lvl = String(tx['Risk Level'] ?? 'LOW');
                                    return (
                                        <tr key={i} className="group" style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', transition: 'background 0.15s' }}
                                            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,255,163,0.03)')}
                                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

                                            <td style={{ padding: '12px 16px', fontSize: '0.65rem', color: '#5a8a8a', textAlign: 'center' }}>{absIdx}</td>

                                            <td style={{ padding: '12px 16px', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'monospace', color: 'var(--text)' }}>
                                                {refKey ? String(tx[refKey] ?? '—').slice(0, 16) : `#${absIdx}`}
                                            </td>

                                            <td style={{ padding: '12px 16px', fontSize: '0.65rem', color: '#5a8a8a' }}>
                                                {dateKey ? String(tx[dateKey] ?? '').slice(0, 16) : '—'}
                                            </td>

                                            <td style={{ padding: '12px 16px', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'monospace', color: 'var(--text)' }}>
                                                {amtKey ? (typeof tx[amtKey] === 'number' ? `$${Number(tx[amtKey]).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : String(tx[amtKey] ?? '—')) : '—'}
                                            </td>

                                            <td style={{ padding: '12px 16px', fontSize: '0.65rem', color: '#5a8a8a' }}>
                                                {rcKey ? String(tx[rcKey] ?? '—').slice(0, 12) : '—'}
                                            </td>

                                            <td style={{ padding: '12px 16px', fontSize: '0.65rem', color: '#5a8a8a' }}>
                                                {mccKey ? String(tx[mccKey] ?? '—').slice(0, 12) : '—'}
                                            </td>

                                            <td style={{ padding: '12px 16px' }}>
                                                <span style={{ fontSize: '0.6rem', fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: `${col}15`, color: col, border: `1px solid ${col}30` }}>
                                                    {lvl}
                                                </span>
                                            </td>

                                            <td style={{ padding: '12px 16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: col }}>{rs}</span>
                                                    <div style={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                                        <div style={{ height: '100%', width: `${rs}%`, background: col, boxShadow: `0 0 6px ${col}88` }} />
                                                    </div>
                                                </div>
                                            </td>

                                            <td style={{ padding: '12px 16px', fontSize: '0.6rem', color: '#5a8a8a', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {String(tx['Risk Flags'] ?? '—').slice(0, 50)}
                                            </td>

                                            {/* Ask Copilot cell */}
                                            <td style={{ padding: '12px 14px' }}>
                                                <button
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        setContext({
                                                            type: 'alert',
                                                            alertRef: refKey ? String(tx[refKey] ?? `#${absIdx}`) : `#${absIdx}`,
                                                            riskScore: rs,
                                                            riskLevel: lvl as 'HIGH' | 'MEDIUM' | 'LOW',
                                                            flags: String(tx['Risk Flags'] ?? ''),
                                                            breakdown: String(tx['Score Breakdown'] ?? ''),
                                                        });
                                                    }}
                                                    title="Ask Falcon Copilot about this transaction"
                                                    style={{
                                                        background: 'rgba(167,139,250,0.08)',
                                                        border: '1px solid rgba(167,139,250,0.2)',
                                                        borderRadius: 8, padding: '4px 8px',
                                                        color: '#a78bfa', cursor: 'pointer',
                                                        display: 'flex', alignItems: 'center', gap: 4,
                                                        fontSize: '0.6rem', fontWeight: 700,
                                                        transition: 'all 0.15s',
                                                        whiteSpace: 'nowrap',
                                                    }}
                                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.2)'; }}
                                                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.08)'; }}
                                                >
                                                    <Sparkles size={11} /> Ask
                                                </button>
                                            </td>

                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer Pagination */}
                {totalPages > 1 && (
                    <div style={{ padding: '10px 20px', borderTop: '1px solid var(--border)', background: 'var(--bg)', display: 'flex', justifyContent: 'center', gap: 6, flexShrink: 0 }}>
                        <button onClick={() => setPage(0)} disabled={page === 0}
                            style={{ padding: '4px 10px', borderRadius: 6, fontSize: '0.7rem', background: 'rgba(255,255,255,0.05)', color: page === 0 ? '#5a8a8a' : '#00FFA3', border: 'none', cursor: page === 0 ? 'default' : 'pointer' }}>«</button>
                        <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                            style={{ padding: '4px 10px', borderRadius: 6, fontSize: '0.7rem', background: 'rgba(255,255,255,0.05)', color: page === 0 ? '#5a8a8a' : '#00FFA3', border: 'none', cursor: page === 0 ? 'default' : 'pointer' }}>‹ Prev</button>
                        <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}
                            style={{ padding: '4px 10px', borderRadius: 6, fontSize: '0.7rem', background: 'rgba(255,255,255,0.05)', color: page === totalPages - 1 ? '#5a8a8a' : '#00FFA3', border: 'none', cursor: page === totalPages - 1 ? 'default' : 'pointer' }}>Next ›</button>
                        <button onClick={() => setPage(totalPages - 1)} disabled={page === totalPages - 1}
                            style={{ padding: '4px 10px', borderRadius: 6, fontSize: '0.7rem', background: 'rgba(255,255,255,0.05)', color: page === totalPages - 1 ? '#5a8a8a' : '#00FFA3', border: 'none', cursor: page === totalPages - 1 ? 'default' : 'pointer' }}>»</button>
                    </div>
                )}
            </div>

        </div>
    );
}
