'use client';
import { useState } from 'react';
import { Transaction } from '@/lib/types';

const riskColor = (score: unknown) => {
    const n = Number(score);
    return n >= 80 ? '#FF4D4D' : n >= 50 ? '#FFA500' : '#00FFA3';
};

const statusStyle = (level: unknown) => {
    const l = String(level).toUpperCase();
    if (l === 'HIGH') return { bg: 'rgba(255,77,77,0.12)', color: '#FF4D4D', dot: '#FF4D4D' };
    if (l === 'MEDIUM') return { bg: 'rgba(255,165,0,0.12)', color: '#FFA500', dot: '#FFA500' };
    return { bg: 'rgba(0,255,163,0.12)', color: '#00FFA3', dot: '#00FFA3' };
};

interface Props { transactions: Transaction[]; }

export default function TransactionsTable({ transactions }: Props) {
    const [selected, setSelected] = useState<number | null>(null);
    const [page, setPage] = useState(0);
    const PAGE = 8;
    const paged = transactions.slice(page * PAGE, (page + 1) * PAGE);
    const totalPages = Math.ceil(transactions.length / PAGE);

    // Detect key columns dynamically
    const refKey = transactions[0] ? Object.keys(transactions[0]).find(k => k.toLowerCase().includes('reference') || k.toLowerCase().includes('ref')) : undefined;
    const dateKey = transactions[0] ? Object.keys(transactions[0]).find(k => k.toLowerCase().includes('date')) : undefined;
    const amtKey = transactions[0] ? Object.keys(transactions[0]).find(k => k.toLowerCase().includes('amount')) : undefined;
    const rcKey = transactions[0] ? Object.keys(transactions[0]).find(k => k.toLowerCase().includes('receiver') && k.toLowerCase().includes('country')) : undefined;
    const scoreKey = 'Risk Score';
    const levelKey = 'Risk Level';

    return (
        <div className="glass rounded-2xl flex flex-col animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: 'rgba(0,255,163,0.08)' }}>
                <span className="text-xs font-bold tracking-widest uppercase" style={{ color: '#00FFA3' }}>
                    📊 Transaction Monitoring
                </span>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(0,255,163,0.12)', color: '#00FFA3', border: '1px solid rgba(0,255,163,0.25)' }}>
                        ● {transactions.length.toLocaleString()} transactions
                    </span>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-xs">
                    <thead>
                        <tr style={{ borderBottom: '1px solid rgba(0,255,163,0.08)' }}>
                            {['#', 'Reference', 'Date', 'Amount', 'Country', 'Status', 'Risk Score'].map(h => (
                                <th key={h} className="px-4 py-2.5 text-left font-semibold tracking-wider"
                                    style={{ color: '#00FFA3', fontSize: '0.65rem', textTransform: 'uppercase', background: 'rgba(0,255,163,0.04)' }}>
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {paged.map((tx, i) => {
                            const absIdx = page * PAGE + i;
                            const s = statusStyle(tx[levelKey]);
                            const rs = Number(tx[scoreKey] ?? 0);
                            const isSelected = selected === absIdx;
                            return (
                                <tr key={absIdx}
                                    onClick={() => setSelected(isSelected ? null : absIdx)}
                                    className="cursor-pointer transition-all duration-150"
                                    style={{
                                        borderBottom: '1px solid rgba(0,255,163,0.04)',
                                        background: isSelected ? 'rgba(0,255,163,0.06)' : i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent',
                                    }}
                                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(0,255,163,0.03)'; }}
                                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent'; }}>
                                    {/* Row number */}
                                    <td className="px-4 py-2.5" style={{ color: '#5a8a8a' }}>{absIdx + 1}</td>
                                    {/* Reference */}
                                    <td className="px-4 py-2.5 font-mono font-bold" style={{ color: isSelected ? '#00FFA3' : '#CFE9E9' }}>
                                        {refKey ? String(tx[refKey] ?? '—').slice(0, 14) : `#${absIdx + 1}`}
                                    </td>
                                    {/* Date */}
                                    <td className="px-4 py-2.5" style={{ color: '#5a8a8a' }}>
                                        {dateKey ? String(tx[dateKey] ?? '—').slice(0, 16) : '—'}
                                    </td>
                                    {/* Amount */}
                                    <td className="px-4 py-2.5 font-bold" style={{ color: '#CFE9E9' }}>
                                        {amtKey ? (typeof tx[amtKey] === 'number' ? `$${Number(tx[amtKey]).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : String(tx[amtKey] ?? '—')) : '—'}
                                    </td>
                                    {/* Country */}
                                    <td className="px-4 py-2.5 font-mono" style={{ color: '#5a8a8a' }}>
                                        {rcKey ? String(tx[rcKey] ?? '—') : '—'}
                                    </td>
                                    {/* Status badge */}
                                    <td className="px-4 py-2.5">
                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                            style={{ background: s.bg, color: s.color }}>
                                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }}></span>
                                            {String(tx[levelKey] ?? 'LOW')}
                                        </span>
                                    </td>
                                    {/* Risk bar */}
                                    <td className="px-4 py-2.5">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 rounded-full overflow-hidden" style={{ height: 4, background: 'rgba(255,255,255,0.06)' }}>
                                                <div className="h-full rounded-full" style={{ width: `${rs}%`, background: riskColor(rs) }} />
                                            </div>
                                            <span className="font-bold w-6 text-right" style={{ color: riskColor(rs) }}>{rs}</span>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between px-5 py-2 border-t text-[10px]"
                    style={{ borderColor: 'rgba(0,255,163,0.08)', color: '#5a8a8a' }}>
                    <span>Page {page + 1} of {totalPages}</span>
                    <div className="flex gap-1">
                        <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                            className="px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: page === 0 ? '#3a3a3a' : '#00FFA3' }}>
                            ← Prev
                        </button>
                        <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}
                            className="px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: page === totalPages - 1 ? '#3a3a3a' : '#00FFA3' }}>
                            Next →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
