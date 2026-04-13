'use client';
import { useState } from 'react';
import { AnalyzeResult } from '@/lib/types';
import { API_BASE } from '@/lib/api';
import { CheckCircle, FileText, Loader2, Zap, Download, AlertTriangle, Sparkles } from 'lucide-react';
import { useCopilot } from '@/context/CopilotContext';

interface Props { data: AnalyzeResult; cacheKey: string; }

export default function SARGenerator({ data, cacheKey }: Props) {
    const { sarCandidates } = data;
    const [selected, setSelected] = useState(0);
    const [sarText, setSarText] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { setContext } = useCopilot();

    const candidate = sarCandidates?.[selected];

    async function generateSar() {
        if (!candidate) return;
        setLoading(true);
        setError('');
        setSarText('');
        try {
            const res = await fetch(`${API_BASE}/api/sar/${cacheKey}/${candidate.index}`);
            if (!res.ok) throw new Error((await res.json()).detail ?? 'SAR generation failed');
            const json = await res.json();
            setSarText(json.text);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'SAR generation failed');
        } finally {
            setLoading(false);
        }
    }

    async function downloadSar() {
        if (!candidate) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/api/sar/download/${cacheKey}/${candidate.index}`);
            if (!res.ok) throw new Error('Failed to generate Word document');

            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `SAR_${candidate.ref}_${new Date().toISOString().slice(0, 10)}.docx`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Download failed');
        } finally {
            setLoading(false);
        }
    }

    if (!sarCandidates || sarCandidates.length === 0) {
        return (
            <div className="glass rounded-2xl flex flex-col items-center justify-center p-16 gap-4 h-full animate-fade-in-up">
                <div style={{ padding: 16, borderRadius: '50%', background: 'rgba(0,255,163,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle size={40} className="text-[#00FFA3]" />
                </div>
                <p style={{ fontSize: '1.2rem', fontWeight: 800, color: '#00FFA3', letterSpacing: '0.05em' }}>No SARs Required</p>
                <p style={{ fontSize: '0.75rem', color: '#5a8a8a', maxWidth: 300, textAlign: 'center' }}>
                    Your dataset contains zero HIGH risk transactions. No Suspicious Activity Reports need to be filed.
                </p>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>

            {/* ── Header ── */}
            <div className="glass animate-fade-in-up" style={{ borderRadius: 14, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                        <span style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#00FFA3', display: 'flex', alignItems: 'center', gap: 6 }}><FileText size={14} /> SAR Generator</span>
                        <span style={{ fontSize: '0.6rem', fontWeight: 800, padding: '2px 8px', borderRadius: 20, background: 'rgba(255,77,77,0.12)', color: '#FF4D4D', border: '1px solid rgba(255,77,77,0.25)' }}>
                            {sarCandidates.length} CANDIDATES
                        </span>
                    </div>
                    <p style={{ fontSize: '0.6rem', color: '#5a8a8a' }}>
                        Auto-drafted narratives from HIGH risk transactions. Must be MLRO-approved before filing.
                    </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.55rem', color: '#5a8a8a', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>Selected Candidate</p>
                    <p style={{ fontSize: '0.9rem', fontWeight: 800, color: '#CFE9E9', fontFamily: 'monospace' }}>{candidate?.ref || 'None'}</p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: 16, flex: 1, minHeight: 0 }}>

                {/* ── Left Column: Candidate List & Metrics ── */}
                <div style={{ width: '38%', display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto', paddingRight: 4 }}>

                    {/* Candidate list inline */}
                    <div className="glass animate-fade-in-up" style={{ borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column', flexShrink: 0, animationDelay: '0.05s' }}>
                        <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(0,255,163,0.07)' }}>
                            <span style={{ fontSize: '0.55rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5a8a8a' }}>Select Subject</span>
                        </div>
                        <div style={{ maxHeight: 240, overflowY: 'auto' }} className="custom-scroll">
                            {sarCandidates.map((c, i) => {
                                const isSel = selected === i;
                                return (
                                    <div key={i} onClick={() => { setSelected(i); setSarText(''); setError(''); }}
                                        style={{
                                            padding: '10px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                            background: isSel ? 'rgba(0,255,163,0.06)' : 'transparent',
                                            borderLeft: `2px solid ${isSel ? '#00FFA3' : 'transparent'}`,
                                            borderBottom: '1px solid rgba(0,255,163,0.03)',
                                            transition: 'background 0.15s ease',
                                        }}
                                        onMouseEnter={e => { if (!isSel) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'; }}
                                        onMouseLeave={e => { if (!isSel) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                                    >
                                        <div>
                                            <p style={{ fontSize: '0.72rem', fontWeight: 700, color: isSel ? '#00FFA3' : '#CFE9E9', fontFamily: 'monospace' }}>{c.ref}</p>
                                            <p style={{ fontSize: '0.55rem', color: '#5a8a8a', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {c.flagsShort}
                                            </p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ fontSize: '0.75rem', fontWeight: 800, color: '#FF4D4D' }}>{c.score}</p>
                                            <p style={{ fontSize: '0.5rem', color: '#5a8a8a' }}>SCORE</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Metrics */}
                    {candidate && (
                        <div className="glass animate-fade-in-up" style={{ borderRadius: 14, padding: 16, display: 'flex', flexDirection: 'column', gap: 14, flexShrink: 0, animationDelay: '0.1s' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                {[
                                    { label: 'Risk Score', value: `${candidate.score}/100`, color: '#FF4D4D' },
                                    { label: 'Z-Score', value: `${candidate.zScore}σ`, color: Math.abs(candidate.zScore) > 2 ? '#FF4D4D' : '#FFA500' },
                                ].map(m => (
                                    <div key={m.label} style={{ background: 'rgba(0,0,0,0.2)', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.03)' }}>
                                        <p style={{ fontSize: '0.55rem', color: '#5a8a8a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{m.label}</p>
                                        <p style={{ fontSize: '1.05rem', fontWeight: 900, color: m.color, textShadow: `0 0 12px ${m.color}55` }}>{m.value}</p>
                                    </div>
                                ))}
                            </div>
                            <div>
                                <p style={{ fontSize: '0.55rem', color: '#5a8a8a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Score Breakdown</p>
                                <div style={{
                                    background: 'rgba(0,255,163,0.03)', border: '1px solid rgba(0,255,163,0.1)', borderRadius: 8, padding: '8px 10px',
                                    fontSize: '0.62rem', color: '#b0f0c8', fontFamily: 'monospace', lineHeight: 1.5,
                                }}>
                                    {candidate.breakdown}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Right Column: Document Generator ── */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>

                    {/* Actions */}
                    <div className="animate-fade-in-up" style={{ display: 'flex', gap: 12, flexShrink: 0, animationDelay: '0.15s' }}>
                        <button onClick={generateSar} disabled={loading}
                            style={{
                                flex: 1, padding: '14px 20px', borderRadius: 12, fontSize: '0.75rem', fontWeight: 800,
                                border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                                background: loading ? 'rgba(0,255,163,0.15)' : 'linear-gradient(135deg,#00FFA3,#00c97f)',
                                color: loading ? '#00FFA3' : '#000',
                                boxShadow: loading ? 'none' : '0 8px 24px rgba(0,255,163,0.25)',
                                transition: 'all 0.2s ease',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                            }}>
                            {loading ? (
                                <><Loader2 className="animate-spin text-sm" size={14} /> Synthesizing Narrative...</>
                            ) : (
                                <><Zap className="text-sm" size={14} /> Draft SAR Narrative</>
                            )}
                        </button>

                        {/* Ask Copilot */}
                        {candidate && (
                            <button
                                onClick={() => setContext({
                                    type: 'sar_candidate',
                                    sarCandidate: candidate,
                                })}
                                title="Ask Falcon Copilot about this SAR candidate"
                                style={{
                                    padding: '0 18px', borderRadius: 12, fontSize: '0.73rem', fontWeight: 800,
                                    border: '1px solid rgba(167,139,250,0.35)',
                                    background: 'rgba(167,139,250,0.1)',
                                    color: '#a78bfa', cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    display: 'flex', alignItems: 'center', gap: 7,
                                    whiteSpace: 'nowrap',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.2)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.1)'; }}
                            >
                                <Sparkles size={14} /> Ask Copilot
                            </button>
                        )}

                        <button onClick={downloadSar} disabled={!sarText}
                            style={{
                                padding: '0 24px', borderRadius: 12, fontSize: '0.75rem', fontWeight: 800,
                                border: `1px solid ${sarText ? '#00FFA3' : 'rgba(255,255,255,0.1)'}`,
                                background: sarText ? 'rgba(0,255,163,0.08)' : 'rgba(255,255,255,0.02)',
                                color: sarText ? '#00FFA3' : '#5a8a8a',
                                cursor: sarText ? 'pointer' : 'not-allowed',
                                transition: 'all 0.2s ease',
                                display: 'flex', alignItems: 'center', gap: 8,
                            }}>
                            <Download size={14} /> Export TxT
                        </button>
                    </div>

                    {/* Error view */}
                    {error && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderRadius: 10, background: 'rgba(255,77,77,0.12)', border: '1px solid rgba(255,77,77,0.25)', color: '#FF4D4D', fontSize: '0.68rem', fontWeight: 600 }}>
                            <AlertTriangle size={14} /> {error}
                        </div>
                    )}

                    {/* Editor view */}
                    <div className="glass animate-fade-in-up" style={{
                        flex: 1, borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column',
                        borderTop: '3px solid #00FFA3', animationDelay: '0.2s', minHeight: 0,
                    }}>
                        <div style={{
                            padding: '10px 16px', background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(0,255,163,0.08)',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: sarText ? '#00FFA3' : '#FF4D4D', boxShadow: `0 0 8px ${sarText ? '#00FFA3' : '#FF4D4D'}` }} />
                                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#CFE9E9', fontFamily: 'monospace' }}>
                                    {sarText ? `SAR_DRAFT_${candidate?.ref}.txt` : 'Awaiting Generation...'}
                                </span>
                            </div>
                            <span style={{ fontSize: '0.55rem', color: '#5a8a8a', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                FinCEN Form 111
                            </span>
                        </div>
                        <div style={{ flex: 1, overflowY: 'auto', padding: 20, background: '#050A08' }} className="custom-scroll">
                            {sarText ? (
                                <pre style={{
                                    margin: 0, whiteSpace: 'pre-wrap', fontFamily: "'Courier New', Courier, monospace",
                                    fontSize: '0.72rem', lineHeight: 1.7, color: '#b0f0c8',
                                }}>
                                    {sarText}
                                </pre>
                            ) : (
                                <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#2a3a3a' }}>
                                    <span style={{ opacity: 0.5 }}><FileText size={64} /></span>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
