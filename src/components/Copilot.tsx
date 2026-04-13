'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import {
    Sparkles, X, Trash2, Copy, Check, ChevronDown, ChevronRight,
    Send, Loader2, Bot, User, Zap, Globe, FileText,
    AlertTriangle, BarChart2, HelpCircle, MessageSquare, Lightbulb, Play
} from 'lucide-react';
import { useCopilot } from '@/context/CopilotContext';
import { CopilotMessage, CopilotChunk, CopilotMode } from '@/lib/types';
import { API_BASE } from '@/lib/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/* ── helpers ──────────────────────────────────────────── */
function uid() { return Math.random().toString(36).slice(2, 9); }

const AML_CHIPS: { label: string; prompt: string; icon: React.ReactNode; requiresCtx?: boolean }[] = [
    { label: 'Draft SAR Narrative', prompt: 'Draft a complete SAR narrative for the selected candidate using formal FinCEN/MLRO language.', icon: <FileText size={12} />, requiresCtx: true },
    { label: 'Investigate Alert', prompt: 'Analyse this alert in detail. What are the red flags? What investigation steps should I take next?', icon: <AlertTriangle size={12} />, requiresCtx: true },
    { label: 'Explain Risk Score', prompt: 'Explain the risk score breakdown for this transaction. Why was each component scored this way?', icon: <BarChart2 size={12} />, requiresCtx: true },
    { label: 'Dashboard Summary', prompt: 'Summarise the current AML dashboard metrics. Which items are most urgent? What patterns stand out?', icon: <Sparkles size={12} /> },
    { label: 'FATF Country Risks', prompt: 'Which countries are currently on FATF grey/black lists? What does that mean for monitoring cross-border transactions?', icon: <Globe size={12} /> },
    { label: 'Smurfing Patterns', prompt: 'What are the key indicators of smurfing (structuring) in transaction data and how do I detect it?', icon: <Zap size={12} /> },
    { label: 'SAR Filing Guide', prompt: 'Walk me through the SAR filing process with FinCEN. What information is mandatory?', icon: <FileText size={12} /> },
    { label: 'Escalation Criteria', prompt: 'What criteria should I use to decide whether to escalate an alert to Tier 2 or file a SAR?', icon: <HelpCircle size={12} /> },
];

const GENERAL_CHIPS: { label: string; prompt: string; icon: React.ReactNode }[] = [
    { label: 'Explain This', prompt: 'Please explain the following in simple terms:', icon: <Lightbulb size={12} /> },
    { label: 'Help Me Write', prompt: 'Help me write the following:', icon: <MessageSquare size={12} /> },
    { label: 'Summarise', prompt: 'Please summarise the following concisely:', icon: <FileText size={12} /> },
    { label: 'Think Step by Step', prompt: 'Think step by step and help me work through this:', icon: <Zap size={12} /> },
    { label: 'Give Examples', prompt: 'Give me real-world examples of:', icon: <HelpCircle size={12} /> },
    { label: 'What Is AML?', prompt: 'Explain what Anti-Money Laundering (AML) is and why it matters to financial institutions.', icon: <Globe size={12} /> },
];

/* ── Context label map ────────────────────────────────── */
function formatContextLabel(ctx: ReturnType<typeof useCopilot>['context']) {
    if (!ctx) return null;
    if (ctx.type === 'alert') return `📎 Alert ${ctx.alertRef ?? ''} · Score ${ctx.riskScore ?? '-'} · ${ctx.riskLevel ?? ''}`;
    if (ctx.type === 'sar_candidate') return `📄 SAR Candidate ${ctx.sarCandidate?.ref ?? ''} · Score ${ctx.sarCandidate?.score ?? '-'}`;
    if (ctx.type === 'dashboard_summary') return `📊 Dashboard Summary — ${ctx.kpis?.total ?? '-'} alerts`;
    if (ctx.type === 'investigation') return `👤 Customer Investigation — ${ctx.customerData?.name ?? 'Unknown'}`;
    return '📎 Context loaded';
}

/* ── Copy Button ──────────────────────────────────────── */
function CopyBtn({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };
    return (
        <button onClick={copy} title="Copy" style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px',
            color: copied ? '#00FFA3' : '#5a8a8a', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 4,
            fontSize: '0.6rem', fontWeight: 600, transition: 'color 0.2s',
        }}>
            {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
        </button>
    );
}

/* ── Reasoning Block ──────────────────────────────────── */
function ReasoningBlock({ text }: { text: string }) {
    const [open, setOpen] = useState(false);
    const tokens = text.trim().split(/\s+/).length;
    return (
        <div style={{ marginBottom: 10, borderRadius: 8, border: '1px solid rgba(167,139,250,0.2)', overflow: 'hidden' }}>
            <button onClick={() => setOpen(v => !v)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 10px', background: 'rgba(167,139,250,0.06)',
                border: 'none', cursor: 'pointer', color: '#a78bfa',
                fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.04em',
            }}>
                {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                Model Reasoning · ~{tokens} tokens
            </button>
            {open && (
                <div style={{
                    padding: '10px 12px', background: 'rgba(167,139,250,0.04)',
                    fontSize: '0.68rem', color: '#9b8fbf', fontStyle: 'italic',
                    lineHeight: 1.65, borderTop: '1px solid rgba(167,139,250,0.12)',
                    fontFamily: 'monospace', whiteSpace: 'pre-wrap',
                }}>
                    {text}
                </div>
            )}
        </div>
    );
}

/* ── Message Bubble ───────────────────────────────────── */
function MessageBubble({ msg }: { msg: CopilotMessage }) {
    const isUser = msg.role === 'user';
    return (
        <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: isUser ? 'flex-end' : 'flex-start',
            gap: 4,
            animation: 'copilot-msg-in 0.25s cubic-bezier(0.22,1,0.36,1) both',
        }}>
            {/* Sender label */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: isUser ? 0 : 2, paddingRight: isUser ? 2 : 0 }}>
                {isUser ? (
                    <>
                        <span style={{ fontSize: '0.6rem', color: '#5a8a8a', fontWeight: 600 }}>You</span>
                        <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'linear-gradient(135deg,#00FFA3,#3AA0FF)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <User size={11} color="#000" />
                        </div>
                    </>
                ) : (
                    <>
                        <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Bot size={11} color="#fff" />
                        </div>
                        <span style={{ fontSize: '0.6rem', color: '#a78bfa', fontWeight: 700 }}>Falcon Copilot</span>
                    </>
                )}
            </div>

            {/* Bubble */}
            <div style={{
                maxWidth: '92%',
                padding: '10px 14px',
                borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                background: isUser
                    ? 'linear-gradient(135deg, rgba(0,255,163,0.12), rgba(0,201,127,0.08))'
                    : 'var(--card)',
                border: isUser
                    ? '1px solid rgba(0,255,163,0.2)'
                    : '1px solid var(--border)',
                position: 'relative',
            }}>
                {/* Reasoning block */}
                {msg.reasoning && <ReasoningBlock text={msg.reasoning} />}

                {/* Content */}
                {msg.isStreaming && !msg.content ? (
                    <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '2px 0' }}>
                        {[0, 1, 2].map(i => (
                            <div key={i} style={{
                                width: 6, height: 6, borderRadius: '50%',
                                background: '#a78bfa',
                                animation: `copilot-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
                            }} />
                        ))}
                    </div>
                ) : (
                    <div style={{
                        fontSize: '0.78rem',
                        color: isUser ? 'var(--text)' : 'var(--text)',
                        lineHeight: 1.7,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                    }}>
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                table: ({ node, ...props }) => <div style={{ overflowX: 'auto', margin: '10px 0' }}><table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.75rem' }} {...props} /></div>,
                                th: ({ node, ...props }) => <th style={{ border: '1px solid var(--border)', padding: '6px 10px', background: 'rgba(167,139,250,0.08)', textAlign: 'left', fontWeight: 700, color: '#a78bfa' }} {...props} />,
                                td: ({ node, ...props }) => <td style={{ border: '1px solid var(--border)', padding: '6px 10px' }} {...props} />,
                                p: ({ node, ...props }) => <p style={{ margin: '0 0 10px 0' }} {...props} />,
                                ul: ({ node, ...props }) => <ul style={{ paddingLeft: '20px', margin: '0 0 10px 0' }} {...props} />,
                                ol: ({ node, ...props }) => <ol style={{ paddingLeft: '20px', margin: '0 0 10px 0' }} {...props} />,
                                li: ({ node, ...props }) => <li style={{ marginBottom: '4px' }} {...props} />,
                                strong: ({ node, ...props }) => <strong style={{ fontWeight: 800, color: isUser ? 'var(--text)' : '#a78bfa' }} {...props} />,
                                h1: ({ node, ...props }) => <h1 style={{ fontSize: '1.05rem', margin: '14px 0 8px 0', fontWeight: 800, color: 'var(--text)' }} {...props} />,
                                h2: ({ node, ...props }) => <h2 style={{ fontSize: '0.95rem', margin: '14px 0 8px 0', fontWeight: 700, color: 'var(--text)' }} {...props} />,
                                h3: ({ node, ...props }) => <h3 style={{ fontSize: '0.85rem', margin: '12px 0 6px 0', fontWeight: 700, color: 'var(--text)' }} {...props} />,
                                hr: ({ node, ...props }) => <hr style={{ border: '0', borderTop: '1px solid var(--border)', margin: '16px 0' }} {...props} />,
                                blockquote: ({ node, ...props }) => <blockquote style={{ borderLeft: '3px solid #a78bfa', paddingLeft: '10px', margin: '10px 0', color: '#9b8fbf', fontStyle: 'italic' }} {...props} />,
                                a: ({ node, ...props }) => <a target="_blank" rel="noopener noreferrer" style={{ color: '#00FFA3', textDecoration: 'underline', wordBreak: 'break-all' }} {...props} />
                            }}
                        >
                            {msg.content}
                        </ReactMarkdown>
                        {msg.isStreaming && (
                            <span style={{
                                display: 'inline-block', width: 2, height: 14,
                                background: '#a78bfa', marginLeft: 2,
                                animation: 'copilot-cursor 0.8s ease-in-out infinite',
                                verticalAlign: 'text-bottom',
                            }} />
                        )}
                    </div>
                )}

                {/* Copy button for assistant */}
                {!isUser && !msg.isStreaming && msg.content && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                        <CopyBtn text={msg.content} />
                    </div>
                )}
            </div>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════
   MAIN COPILOT COMPONENT
══════════════════════════════════════════════════════════ */
export default function Copilot() {
    const { isOpen, openCopilot, closeCopilot, context, clearContext, mode, setMode, parentAlertCode } = useCopilot();
    const [messages, setMessages] = useState<CopilotMessage[]>([]);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [hasUnread, setHasUnread] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const abortRef = useRef<AbortController | null>(null);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Mark unread when closed and new messages arrive
    useEffect(() => {
        if (!isOpen && messages.length > 0 && messages[messages.length - 1].role === 'assistant') {
            setHasUnread(true);
        }
    }, [messages, isOpen]);

    // Clear unread on open
    useEffect(() => {
        if (isOpen) setHasUnread(false);
    }, [isOpen]);

    // Auto-resize textarea
    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = Math.min(e.target.scrollHeight, 96) + 'px';
    };

    const clearConversation = () => {
        if (isStreaming) abortRef.current?.abort();
        setMessages([]);
        setIsStreaming(false);
        setInput('');
    };

    const sendMessage = useCallback(async (overrideText?: string) => {
        const text = (overrideText ?? input).trim();
        if (!text || isStreaming) return;
        setInput('');
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }

        const userMsg: CopilotMessage = { id: uid(), role: 'user', content: text, timestamp: Date.now() };
        const assistantMsg: CopilotMessage = { id: uid(), role: 'assistant', content: '', timestamp: Date.now(), isStreaming: true };

        setMessages(prev => [...prev, userMsg, assistantMsg]);
        setIsStreaming(true);

        // Map messages for API (exclude current streaming placeholder)
        const history = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));

        const abort = new AbortController();
        abortRef.current = abort;

        try {
            const endpoint = mode === 'aml' ? `${API_BASE}/api/copilot/analysis` : `${API_BASE}/api/copilot/chat`;
            const requestBody = mode === 'aml'
                ? { parentAlertCode, messages: history }
                : { messages: history };

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
                signal: abort.signal,
            });

            if (!res.ok || !res.body) {
                const err = await res.json().catch(() => ({ error: 'Request failed' }));
                setMessages(prev => prev.map(m =>
                    m.id === assistantMsg.id
                        ? { ...m, content: `⚠️ Error: ${err.error ?? 'Unknown error'}`, isStreaming: false }
                        : m
                ));
                setIsStreaming(false);
                return;
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let contentAcc = '';
            let reasoningAcc = '';
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });

                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';

                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed || !trimmed.startsWith('data: ')) continue;
                    const raw = trimmed.slice(6);
                    let chunk: CopilotChunk;
                    try { chunk = JSON.parse(raw); } catch { continue; }

                    if (chunk.type === 'reasoning') {
                        reasoningAcc += chunk.content ?? '';
                        setMessages(prev => prev.map(m =>
                            m.id === assistantMsg.id ? { ...m, reasoning: reasoningAcc } : m
                        ));
                    } else if (chunk.type === 'content') {
                        contentAcc += chunk.content ?? '';
                        setMessages(prev => prev.map(m =>
                            m.id === assistantMsg.id ? { ...m, content: contentAcc } : m
                        ));
                    } else if (chunk.type === 'done' || chunk.type === 'error') {
                        if (chunk.type === 'error') {
                            contentAcc += `\n⚠️ ${chunk.message ?? 'Stream error'}`;
                        }
                        setMessages(prev => prev.map(m =>
                            m.id === assistantMsg.id ? { ...m, content: contentAcc, isStreaming: false } : m
                        ));
                        setIsStreaming(false);
                        return;
                    }
                }
            }

            // Ensure streaming is marked done
            setMessages(prev => prev.map(m =>
                m.id === assistantMsg.id ? { ...m, isStreaming: false } : m
            ));
        } catch (err: unknown) {
            if ((err as Error)?.name === 'AbortError') return;
            setMessages(prev => prev.map(m =>
                m.id === assistantMsg.id
                    ? { ...m, content: `⚠️ Network error. Please try again.`, isStreaming: false }
                    : m
            ));
        } finally {
            setIsStreaming(false);
        }
    }, [input, isStreaming, messages, mode, context]);

    /* ── Execute Backend Action (from UI) ── */
    const executeAction = async (actionType: 'escalate' | 'save_sar_draft') => {
        if (!context || isActionLoading) return;
        setIsActionLoading(true);

        const fakeAssistantMsg: CopilotMessage = { id: uid(), role: 'assistant', content: '', timestamp: Date.now() };

        try {
            if (actionType === 'escalate' && context.type === 'alert' && context.alertRef) {
                const res = await fetch(`${API_BASE}/api/alerts/${context.alertRef}/status`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'ESCALATED', reason: 'Escalated by Copilot User', analyst: 'Copilot' })
                });
                if (res.ok) fakeAssistantMsg.content = `✅ Successfully escalated alert ${context.alertRef} to Tier 2 via backend store.`;
                else fakeAssistantMsg.content = `⚠️ Failed to escalate alert. Ensure backend is running.`;
            } else if (actionType === 'save_sar_draft' && context.type === 'sar_candidate' && context.sarCandidate?.ref) {
                // Collect the last SAR-looking message from assistant
                const lastAssistMsg = [...messages].reverse().find(m => m.role === 'assistant' && (m.content.includes('SAR') || m.content.includes('SUSPICIOUS')));
                const summaryText = lastAssistMsg ? lastAssistMsg.content : "Draft narrative synthesized from Copilot Context.";

                const res = await fetch(`${API_BASE}/api/sar/draft`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ alertRef: context.sarCandidate.ref, narrativeText: summaryText.substring(0, 500) + '...', draftedBy: 'Copilot UI' })
                });
                if (res.ok) fakeAssistantMsg.content = `✅ SAR Draft effectively saved into backend memory for ${context.sarCandidate.ref}.`;
                else fakeAssistantMsg.content = `⚠️ Failed to save SAR draft. Ensure backend is running.`;
            }

            if (fakeAssistantMsg.content) {
                setMessages(prev => [...prev, fakeAssistantMsg]);
            }
        } catch (e) {
            fakeAssistantMsg.content = `⚠️ Action failed: ${e}`;
            setMessages(prev => [...prev, fakeAssistantMsg]);
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if ((e.key === 'Enter' && !e.shiftKey) || (e.key === 'Enter' && e.ctrlKey)) {
            e.preventDefault();
            sendMessage();
        }
    };

    const chips = mode === 'aml' ? AML_CHIPS : GENERAL_CHIPS;
    const contextLabel = formatContextLabel(context);

    return (
        <>
            {/* ── CSS Styles ── */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes copilot-slide-in {
                    from { transform: translateX(100%); opacity: 0; }
                    to   { transform: translateX(0);    opacity: 1; }
                }
                @keyframes copilot-slide-out {
                    from { transform: translateX(0);    opacity: 1; }
                    to   { transform: translateX(100%); opacity: 0; }
                }
                @keyframes copilot-btn-in {
                    from { transform: scale(0.7) translateY(20px); opacity: 0; }
                    to   { transform: scale(1)   translateY(0);    opacity: 1; }
                }
                @keyframes copilot-msg-in {
                    from { transform: translateY(8px); opacity: 0; }
                    to   { transform: translateY(0);   opacity: 1; }
                }
                @keyframes copilot-dot {
                    0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
                    40%           { transform: scale(1);   opacity: 1; }
                }
                @keyframes copilot-cursor {
                    0%, 100% { opacity: 1; }
                    50%      { opacity: 0; }
                }
                @keyframes copilot-glow {
                    0%   { box-shadow: 0 0 0 0 rgba(0,255,163,0.6); }
                    70%  { box-shadow: 0 0 0 14px rgba(0,255,163,0); }
                    100% { box-shadow: 0 0 0 0 rgba(0,255,163,0); }
                }
                .copilot-scroll::-webkit-scrollbar { width: 3px; }
                .copilot-scroll::-webkit-scrollbar-track { background: transparent; }
                .copilot-scroll::-webkit-scrollbar-thumb { background: rgba(167,139,250,0.2); border-radius: 10px; }
                .copilot-chip { transition: all 0.15s ease !important; }
                .copilot-chip:hover { background: rgba(167,139,250,0.18) !important; border-color: rgba(167,139,250,0.4) !important; transform: translateY(-1px); }
                .copilot-send:hover:not(:disabled) { background: rgba(167,139,250,0.25) !important; }
            ` }} />

            {/* ── Floating Trigger Button ── */}
            <button
                id="copilot-trigger-btn"
                onClick={() => { openCopilot(); setHasUnread(false); }}
                title="Falcon Copilot"
                style={{
                    position: 'fixed', bottom: 28, right: 28,
                    width: 54, height: 54, borderRadius: '50%',
                    background: isOpen
                        ? 'rgba(124,58,237,0.2)'
                        : 'linear-gradient(135deg, #7c3aed, #a78bfa)',
                    border: isOpen ? '1px solid #a78bfa' : 'none',
                    cursor: 'pointer', zIndex: 9990,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: isOpen
                        ? '0 4px 20px rgba(124,58,237,0.25)'
                        : '0 4px 24px rgba(124,58,237,0.5)',
                    animation: 'copilot-btn-in 0.45s cubic-bezier(0.22,1,0.36,1) both, copilot-glow 3s ease-out 1s infinite',
                    transition: 'all 0.25s ease',
                }}
            >
                <Sparkles size={22} color={isOpen ? '#a78bfa' : '#fff'} />
                {/* Unread dot */}
                {hasUnread && !isOpen && (
                    <div style={{
                        position: 'absolute', top: 4, right: 4,
                        width: 10, height: 10, borderRadius: '50%',
                        background: '#FF4D4D', border: '2px solid var(--bg)',
                        boxShadow: '0 0 6px #FF4D4D',
                    }} />
                )}
            </button>

            {/* ── Backdrop ── */}
            {isOpen && (
                <div
                    onClick={closeCopilot}
                    style={{
                        position: 'fixed', inset: 0,
                        background: 'rgba(0,0,0,0.35)',
                        backdropFilter: 'blur(2px)',
                        zIndex: 9995,
                        animation: 'fade-in 0.2s ease both',
                    }}
                />
            )}

            {/* ── Drawer Panel ── */}
            <div style={{
                position: 'fixed', top: 0, right: 0,
                width: 662, height: '100vh',
                background: 'var(--bg-deep)',
                borderLeft: '1px solid var(--border)',
                boxShadow: '-20px 0 60px rgba(0,0,0,0.6)',
                zIndex: 9999,
                display: 'flex', flexDirection: 'column',
                transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
                opacity: isOpen ? 1 : 0,
                transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.25s ease',
                pointerEvents: isOpen ? 'auto' : 'none',
            }}>

                {/* ── Header ── */}
                <div style={{
                    padding: '18px 20px 14px',
                    borderBottom: '1px solid var(--border)',
                    background: 'var(--bg-deep)',
                    flexShrink: 0,
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {/* Logo */}
                            <div style={{
                                width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                                background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                boxShadow: '0 4px 14px rgba(124,58,237,0.4)',
                            }}>
                                <Sparkles size={16} color="#fff" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.01em' }}>
                                    Falcon Copilot
                                </div>
                                <div style={{ fontSize: '0.58rem', color: '#5a8a8a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00FFA3', boxShadow: '0 0 5px #00FFA3', flexShrink: 0 }} />
                                    NVIDIA NIM · gpt-oss-120b
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {messages.length > 0 && (
                                <button onClick={clearConversation} title="Clear conversation" style={{
                                    background: 'none', border: 'none', cursor: 'pointer', color: '#5a8a8a',
                                    padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center',
                                    transition: 'color 0.15s',
                                }}
                                    onMouseEnter={e => (e.currentTarget.style.color = '#FF4D4D')}
                                    onMouseLeave={e => (e.currentTarget.style.color = '#5a8a8a')}>
                                    <Trash2 size={15} />
                                </button>
                            )}
                            <button onClick={closeCopilot} title="Close" style={{
                                background: 'none', border: 'none', cursor: 'pointer', color: '#5a8a8a',
                                padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center',
                            }}
                                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text)')}
                                onMouseLeave={e => (e.currentTarget.style.color = '#5a8a8a')}>
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    {/* ── Mode Selector ── */}
                    <div style={{
                        display: 'flex', background: 'rgba(255,255,255,0.04)',
                        border: '1px solid var(--border)', borderRadius: 30, padding: 3, gap: 2,
                    }}>
                        {([
                            { id: 'aml', label: '🎯 AML Analysis', activeColor: '#00FFA3' },
                            { id: 'general', label: '💬 General Chat', activeColor: '#a78bfa' },
                        ] as { id: CopilotMode; label: string; activeColor: string }[]).map(m => (
                            <button
                                key={m.id}
                                onClick={() => setMode(m.id)}
                                style={{
                                    flex: 1, padding: '7px 0', borderRadius: 26, border: 'none',
                                    cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700,
                                    transition: 'all 0.25s ease',
                                    background: mode === m.id ? `${m.activeColor}18` : 'transparent',
                                    color: mode === m.id ? m.activeColor : '#5a8a8a',
                                    boxShadow: mode === m.id ? `0 0 0 1px ${m.activeColor}30` : 'none',
                                }}
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Context Banner ── */}
                {context && contextLabel && (
                    <div style={{
                        padding: '10px 16px',
                        background: 'rgba(0,255,163,0.06)',
                        borderBottom: '1px solid rgba(0,255,163,0.12)',
                        display: 'flex', flexDirection: 'column', gap: 8,
                        flexShrink: 0,
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '0.65rem', color: '#00FFA3', fontWeight: 600 }}>
                                {contextLabel}
                            </span>
                            <button onClick={clearContext} title="Clear context" style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: '#5a8a8a', padding: 2, display: 'flex', transition: 'color 0.2s',
                            }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#5a8a8a'}>
                                <X size={12} />
                            </button>
                        </div>

                        {/* Inline Actions for Context */}
                        <div style={{ display: 'flex', gap: 6 }}>
                            {context.type === 'alert' && context.alertRef && (
                                <button onClick={() => executeAction('escalate')} disabled={isActionLoading} style={{
                                    padding: '4px 8px', borderRadius: 6, fontSize: '0.6rem', fontWeight: 700,
                                    border: '1px solid rgba(0,255,163,0.3)', background: 'rgba(0,255,163,0.1)', color: '#00FFA3',
                                    cursor: isActionLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'background 0.2s'
                                }}>
                                    {isActionLoading ? <Loader2 size={10} className="animate-spin" /> : <Play size={10} />} Escalate Frame
                                </button>
                            )}
                            {context.type === 'sar_candidate' && context.sarCandidate?.ref && (
                                <button onClick={() => executeAction('save_sar_draft')} disabled={isActionLoading} style={{
                                    padding: '4px 8px', borderRadius: 6, fontSize: '0.6rem', fontWeight: 700,
                                    border: '1px solid rgba(167,139,250,0.3)', background: 'rgba(167,139,250,0.1)', color: '#a78bfa',
                                    cursor: isActionLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'background 0.2s'
                                }}>
                                    {isActionLoading ? <Loader2 size={10} className="animate-spin" /> : <Play size={10} />} Commit SAR Draft
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* ── Quick Prompt Chips ── */}
                <div style={{
                    padding: '10px 14px',
                    borderBottom: '1px solid var(--border)',
                    flexShrink: 0, overflowX: 'auto',
                    display: 'flex', gap: 6,
                    scrollbarWidth: 'none',
                }}>
                    {chips.map(chip => (
                        <button
                            key={chip.label}
                            className="copilot-chip"
                            onClick={() => sendMessage(chip.prompt)}
                            disabled={isStreaming}
                            style={{
                                whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 5,
                                padding: '5px 12px', borderRadius: 20,
                                background: 'rgba(167,139,250,0.08)',
                                border: '1px solid rgba(167,139,250,0.2)',
                                color: '#a78bfa', fontSize: '0.65rem', fontWeight: 600,
                                cursor: isStreaming ? 'not-allowed' : 'pointer',
                                opacity: isStreaming ? 0.5 : 1,
                                flexShrink: 0,
                            }}
                        >
                            {chip.icon} {chip.label}
                        </button>
                    ))}
                </div>

                {/* ── Message List ── */}
                <div
                    className="copilot-scroll"
                    style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 8px', display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                    {/* Empty state */}
                    {messages.length === 0 && (
                        <div style={{
                            flex: 1, display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center',
                            gap: 14, padding: '40px 20px', textAlign: 'center',
                        }}>
                            <div style={{
                                width: 56, height: 56, borderRadius: '50%',
                                background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(167,139,250,0.1))',
                                border: '1px solid rgba(167,139,250,0.2)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Sparkles size={24} color="#a78bfa" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text)', marginBottom: 6 }}>
                                    How can I help?
                                </div>
                                <div style={{ fontSize: '0.72rem', color: '#5a8a8a', lineHeight: 1.6, maxWidth: 280 }}>
                                    {mode === 'aml'
                                        ? 'Ask me about alerts, SAR narratives, typologies, FATF risks, or investigation steps.'
                                        : 'Ask me anything. I\'m here to help with writing, analysis, summaries, or general questions.'}
                                </div>
                            </div>
                            {context && (
                                <div style={{
                                    padding: '8px 14px', borderRadius: 20,
                                    background: 'rgba(0,255,163,0.08)', border: '1px solid rgba(0,255,163,0.2)',
                                    fontSize: '0.65rem', color: '#00FFA3', fontWeight: 600,
                                }}>
                                    ✓ Context loaded — ready for targeted analysis
                                </div>
                            )}
                        </div>
                    )}

                    {messages.map(msg => (
                        <MessageBubble key={msg.id} msg={msg} />
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* ── Input Bar ── */}
                <div style={{
                    padding: '12px 16px',
                    borderTop: '1px solid var(--border)',
                    background: 'var(--bg-deep)',
                    flexShrink: 0,
                }}>
                    <div style={{
                        display: 'flex', gap: 10, alignItems: 'flex-end',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid var(--border)',
                        borderRadius: 14, padding: '10px 12px',
                        transition: 'border-color 0.2s',
                    }}
                        onFocus={() => { }} // handled below
                    >
                        <textarea
                            ref={textareaRef}
                            id="copilot-input"
                            value={input}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                            placeholder={mode === 'aml'
                                ? '✦ Ask about alerts, SAR, FATF risks...'
                                : '✦ Ask Falcon Copilot anything...'}
                            rows={1}
                            disabled={isStreaming}
                            style={{
                                flex: 1, background: 'none', border: 'none', outline: 'none', resize: 'none',
                                color: 'var(--text)', fontSize: '0.78rem', lineHeight: 1.5,
                                fontFamily: 'inherit', minHeight: 22, maxHeight: 96,
                                overflowY: 'auto', padding: 0,
                            }}
                            onFocus={e => {
                                const parent = e.currentTarget.parentElement;
                                if (parent) parent.style.borderColor = 'rgba(167,139,250,0.4)';
                            }}
                            onBlur={e => {
                                const parent = e.currentTarget.parentElement;
                                if (parent) parent.style.borderColor = 'var(--border)';
                            }}
                        />
                        <button
                            id="copilot-send-btn"
                            className="copilot-send"
                            onClick={() => isStreaming ? abortRef.current?.abort() : sendMessage()}
                            disabled={!isStreaming && !input.trim()}
                            title={isStreaming ? 'Stop' : 'Send (Enter)'}
                            style={{
                                width: 34, height: 34, borderRadius: 10, border: 'none',
                                background: isStreaming
                                    ? 'rgba(255,77,77,0.15)'
                                    : (input.trim() ? 'linear-gradient(135deg, #7c3aed, #a78bfa)' : 'rgba(255,255,255,0.05)'),
                                color: isStreaming ? '#FF4D4D' : (input.trim() ? '#fff' : '#5a8a8a'),
                                cursor: (!isStreaming && !input.trim()) ? 'not-allowed' : 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0, transition: 'all 0.2s ease',
                                boxShadow: (input.trim() && !isStreaming) ? '0 4px 14px rgba(124,58,237,0.4)' : 'none',
                            }}
                        >
                            {isStreaming ? <Loader2 size={15} style={{ animation: 'spin-slow 1s linear infinite' }} /> : <Send size={15} />}
                        </button>
                    </div>
                    <div style={{ marginTop: 6, textAlign: 'center', fontSize: '0.55rem', color: '#5a8a8a' }}>
                        Enter to send · Shift+Enter for new line · Powered by NVIDIA NIM
                    </div>
                </div>
            </div>
        </>
    );
}
