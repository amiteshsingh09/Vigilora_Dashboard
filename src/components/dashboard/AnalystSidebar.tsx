'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  X, Paperclip, Clock, MessageSquare, 
  UploadCloud, FileText, Download, 
  Send, User, CheckCircle, AlertCircle, Sparkles
} from 'lucide-react';
import { Image as ImageIcon } from 'lucide-react';
import { useCopilot } from '@/context/CopilotContext';

export interface Attachment {
    id: string;
    name: string;
    size: string;
    type: 'pdf' | 'image' | 'doc' | 'other';
    url: string;
    date: Date;
}

export interface Comment {
    id: string;
    user: string;
    initials: string;
    text: string;
    timestamp: string;
}

export interface HistoryEvent {
    id: string;
    type: 'system' | 'user';
    text: string;
    timestamp: string;
    icon?: React.ReactNode;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    alertRef?: string;
}

export default function AnalystSidebar({ isOpen, onClose, alertRef = 'ALT-00143' }: Props) {
    const [activeTab, setActiveTab] = useState<'feed'>('feed');
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [comments, setComments] = useState<Comment[]>([
        { id: 'c1', user: 'Priya Sharma', initials: 'PS', text: 'Velocity looks high, checking linked accounts.', timestamp: '1 hour ago' },
        { id: 'c2', user: 'Aditya Joshi', initials: 'AJ', text: 'Confirmed, the sender is from a FATF-listed region.', timestamp: '45 mins ago' }
    ]);
    const [history, setHistory] = useState<HistoryEvent[]>([
        { id: 'h1', type: 'system', text: 'Alert generated (Score: 92)', timestamp: '2 hours ago', icon: <AlertCircle size={12} /> },
        { id: 'h2', type: 'user', text: 'Case opened for investigation', timestamp: '1.5 hours ago', icon: <User size={12} /> },
    ]);
    const [showSubmitMenu, setShowSubmitMenu] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'success' | null>(null);
    const { setContext } = useCopilot();

    const router = useRouter();

    const handleResolve = (action: 'escalate' | 'safe') => {
        setHistory(prev => [...prev, {
            id: Date.now().toString(),
            type: 'system',
            text: action === 'escalate' ? 'Case escalated to Tier 2' : 'Case marked as False Positive (Not Risky)',
            timestamp: 'Just now',
            icon: action === 'escalate' ? <AlertCircle size={12} /> : <CheckCircle size={12} />
        }]);
        setShowSubmitMenu(false);
        setSubmitStatus('success');
        // Navigate back to Home
        setTimeout(() => router.push('/home'), 1500);
    };

    // Build the combined feed (attachments, comments, and history)
    const feed = [
        ...history.map(h => ({ ...h, feedType: 'history' as const })),
        ...comments.map(c => ({ ...c, feedType: 'comment' as const, text: c.text, timestamp: c.timestamp })),
        ...attachments.map(a => ({ ...a, feedType: 'attachment' as const, text: `Attached evidence: ${a.name}`, timestamp: a.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }))
    ].sort((a, b) => {
        // Simple heuristic for sort order: History < Comments < Attachments for same relative times
        // In a real app we'd use actual Date timestamps
        const scores: any = { '2 hours ago': 0, '1.5 hours ago': 1, '1 hour ago': 2, '45 mins ago': 3, '30 mins ago': 4 };
        const scoreA = scores[a.timestamp] ?? 99;
        const scoreB = scores[b.timestamp] ?? 99;
        return scoreA - scoreB;
    });

    const [newComment, setNewComment] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleFiles = (files: FileList) => {
        const newAtts: Attachment[] = Array.from(files).map((file) => {
            let type: Attachment['type'] = 'other';
            if (file.type.includes('pdf')) type = 'pdf';
            else if (file.type.includes('image')) type = 'image';
            else if (file.type.includes('word') || file.name.endsWith('.docx')) type = 'doc';

            return {
                id: Math.random().toString(36).substring(2, 9),
                name: file.name,
                size: (file.size / 1024).toFixed(1) + ' KB',
                type,
                url: URL.createObjectURL(file),
                date: new Date(),
            };
        });
        setAttachments(prev => [...prev, ...newAtts]);
    };

    const addComment = () => {
        if (!newComment.trim()) return;
        setComments([...comments, {
            id: Date.now().toString(),
            user: 'Amitesh Singh',
            initials: 'AS',
            text: newComment,
            timestamp: 'Just now'
        }]);
        setNewComment('');
    };

    return (
        <>
            {/* Backdrop */}
            <div 
                style={{ 
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', 
                    backdropFilter: 'blur(4px)', zIndex: 9998 
                }} 
                onClick={onClose} 
            />

            {/* Sidebar */}
            <div style={{
                position: 'fixed', top: 0, right: 0, width: '400px', height: '100%',
                background: 'var(--bg-deep)', borderLeft: '1px solid var(--border)',
                boxShadow: '-10px 0 40px rgba(0,0,0,0.5)', zIndex: 9999,
                display: 'flex', flexDirection: 'column',
                animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}>
                {/* Header */}
                <div style={{ padding: '24px', borderBottom: '1px solid rgba(0,255,163,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <h3 style={{ margin: 0, color: '#fff', fontSize: '1.1rem', fontWeight: 800 }}>Collaboration Feed</h3>
                            <div style={{ color: '#00FFA3', fontSize: '0.7rem', fontWeight: 600, marginTop: 4, fontFamily: 'monospace' }}>{alertRef}</div>
                        </div>
                        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#5a8a8a', cursor: 'pointer', padding: 4 }}>
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Success Toast Overlay */}
                {submitStatus === 'success' && (
                    <div style={{
                        position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
                        background: 'rgba(0, 255, 163, 0.15)', border: '1px solid #00FFA3',
                        color: '#00FFA3', padding: '10px 16px', borderRadius: 20, zIndex: 100,
                        display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', fontWeight: 600,
                        boxShadow: '0 4px 15px rgba(0,255,163,0.3)', backdropFilter: 'blur(8px)',
                        animation: 'slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}>
                        <CheckCircle size={16} /> Case Submitted Successfully!
                    </div>
                )}

                {/* Content Area */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }} className="custom-scroll">
                    
                    {/* Permanent Upload Dropzone */}
                    <div
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setIsDragging(false); e.dataTransfer.files && handleFiles(e.dataTransfer.files); }}
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                            border: `1px dashed ${isDragging ? '#00FFA3' : 'rgba(0,255,163,0.2)'}`,
                            borderRadius: 12, padding: 16, textAlign: 'center', cursor: 'pointer',
                            background: isDragging ? 'rgba(0,255,163,0.05)' : 'rgba(0,0,0,0.1)',
                            transition: 'all 0.2s', marginBottom: 24
                        }}
                    >
                        <input type="file" multiple ref={fileInputRef} style={{ display: 'none' }} onChange={(e) => e.target.files && handleFiles(e.target.files)} />
                        <UploadCloud size={20} color={isDragging ? '#00FFA3' : '#5a8a8a'} style={{ margin: '0 auto 8px' }} />
                        <p style={{ margin: 0, fontSize: '0.7rem', color: '#88b3b3', fontWeight: 600 }}>Drop evidence here or click to browse</p>
                    </div>

                    {/* Unified Chronological Feed */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'relative' }}>
                        <div style={{ position: 'absolute', left: 13, top: 10, bottom: 10, width: 2, background: 'rgba(0,255,163,0.08)' }} />
                        
                        {feed.map((item: any) => {
                            const isComment = item.feedType === 'comment';
                            const isHistory = item.feedType === 'history';
                            const isAttachment = item.feedType === 'attachment';

                            return (
                                <div key={item.id} style={{ display: 'flex', gap: 16, position: 'relative' }}>
                                    {/* Icon / Marker */}
                                    <div style={{
                                        width: 28, height: 28, borderRadius: 8, 
                                        background: isComment ? 'rgba(58,160,255,0.1)' : isHistory ? 'rgba(0,255,163,0.05)' : 'rgba(167,139,250,0.1)',
                                        border: `1px solid ${isComment ? 'rgba(58,160,255,0.2)' : isHistory ? 'rgba(0,255,163,0.15)' : 'rgba(167,139,250,0.2)'}`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        zIndex: 1, color: isComment ? '#3AA0FF' : isHistory ? '#00FFA3' : '#a78bfa',
                                        flexShrink: 0
                                    }}>
                                        {isComment ? <MessageSquare size={13} /> : isHistory ? (item.icon || <Clock size={13} />) : <Paperclip size={13} />}
                                    </div>

                                    {/* Content Body */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: isComment ? '#fff' : '#00FFA3' }}>
                                                {isComment ? item.user : isHistory ? 'System Event' : 'Analyst Evidence'}
                                            </span>
                                            <span style={{ fontSize: '0.6rem', color: '#5a8a8a' }}>{item.timestamp}</span>
                                        </div>

                                        {isComment ? (
                                            <div style={{ 
                                                fontSize: '0.78rem', color: '#CFE9E9', lineHeight: 1.5, 
                                                padding: '10px 14px', background: 'rgba(255,255,255,0.02)', 
                                                borderRadius: '0 12px 12px 12px', border: '1px solid rgba(255,255,255,0.04)' 
                                            }}>
                                                {item.text}
                                            </div>
                                        ) : isHistory ? (
                                            <div style={{ fontSize: '0.75rem', color: '#88B3B3', fontStyle: 'italic' }}>
                                                {item.text}
                                            </div>
                                        ) : (
                                            <div style={{
                                                display: 'flex', alignItems: 'center', gap: 12, padding: 10,
                                                background: 'rgba(167,139,250,0.05)', border: '1px solid rgba(167,139,250,0.1)',
                                                borderRadius: 10
                                            }}>
                                                <div style={{ width: 26, height: 26, borderRadius: 6, background: 'rgba(167,139,250,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    {item.type === 'image' ? <ImageIcon size={12} color="#a78bfa" /> : <FileText size={12} color="#a78bfa" />}
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                                                    <div style={{ fontSize: '0.6rem', color: '#a78bfa' }}>{item.size}</div>
                                                </div>
                                                <button style={{ background: 'none', border: 'none', color: '#a78bfa', cursor: 'pointer' }}><Download size={13} /></button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer Input */}
                <div style={{ padding: '20px 24px', borderTop: '1px solid rgba(0,255,163,0.1)', background: 'rgba(0,0,0,0.2)', position: 'relative' }}>
                    
                    {/* Resolution Menu Popover */}
                    {showSubmitMenu && (
                        <div style={{
                            position: 'absolute', bottom: '100%', left: 24, right: 24, marginBottom: 16,
                            background: '#0a1922', border: '1px solid rgba(0,255,163,0.2)', borderRadius: 12,
                            padding: 16, boxShadow: '0 -4px 30px rgba(0,0,0,0.8)', zIndex: 10,
                            animation: 'slideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <span style={{ fontSize: '0.75rem', color: '#fff', fontWeight: 600 }}>Resolve Case Workflow</span>
                                <button onClick={() => setShowSubmitMenu(false)} style={{ background: 'none', border: 'none', color: '#5a8a8a', cursor: 'pointer', padding: 0 }}>
                                    <X size={14} />
                                </button>
                            </div>
                            <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
                                <button
                                    onClick={() => handleResolve('escalate')}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                                        background: 'rgba(255,77,77,0.1)', border: '1px solid rgba(255,77,77,0.2)',
                                        borderRadius: 8, color: '#FF4D4D', fontSize: '0.8rem', fontWeight: 600,
                                        cursor: 'pointer', transition: 'all 0.2s'
                                    }}
                                    onMouseOver={e => e.currentTarget.style.background = 'rgba(255,77,77,0.2)'}
                                    onMouseOut={e => e.currentTarget.style.background = 'rgba(255,77,77,0.1)'}
                                >
                                    <AlertCircle size={16} /> Escalate Case to Tier 2
                                </button>
                                <button
                                    onClick={() => handleResolve('safe')}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                                        background: 'rgba(0,255,163,0.1)', border: '1px solid rgba(0,255,163,0.2)',
                                        borderRadius: 8, color: '#00FFA3', fontSize: '0.8rem', fontWeight: 600,
                                        cursor: 'pointer', transition: 'all 0.2s'
                                    }}
                                    onMouseOver={e => e.currentTarget.style.background = 'rgba(0,255,163,0.2)'}
                                    onMouseOut={e => e.currentTarget.style.background = 'rgba(0,255,163,0.1)'}
                                >
                                    <CheckCircle size={16} /> Mark as Not Risky (False Positive)
                                </button>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: 10 }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <input
                                value={newComment}
                                onChange={e => setNewComment(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addComment()}
                                placeholder="Type a message..."
                                style={{
                                    width: '100%', padding: '12px 40px 12px 14px', borderRadius: 10,
                                    background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,163,0.2)',
                                    color: '#fff', fontSize: '0.75rem', outline: 'none'
                                }}
                            />
                            <button
                                onClick={addComment}
                                style={{
                                    position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                                    background: 'none', border: 'none', color: '#00FFA3', cursor: 'pointer', padding: 4,
                                    display: 'flex'
                                }}
                            >
                                <Send size={16} />
                            </button>
                        </div>

                        {/* Ask Copilot */}
                        <button
                            onClick={() => setContext({ type: 'alert', alertRef })}
                            title="Open Falcon Copilot for this alert"
                            style={{
                                padding: '0 12px', borderRadius: 10,
                                background: 'rgba(167,139,250,0.12)',
                                border: '1px solid rgba(167,139,250,0.3)',
                                color: '#a78bfa', cursor: 'pointer',
                                fontSize: '0.65rem', fontWeight: 700, whiteSpace: 'nowrap',
                                display: 'flex', alignItems: 'center', gap: 5,
                                transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.22)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.12)'; }}
                        >
                            <Sparkles size={13} /> AI
                        </button>

                        <button
                            onClick={() => setShowSubmitMenu(!showSubmitMenu)}
                            style={{
                                background: showSubmitMenu ? '#00FFA3' : 'rgba(0,255,163,0.1)',
                                border: showSubmitMenu ? '1px solid #00FFA3' : '1px solid rgba(0,255,163,0.3)',
                                color: showSubmitMenu ? '#000' : '#00FFA3',
                                borderRadius: 10, padding: '0 16px', fontSize: '0.75rem', fontWeight: 700,
                                cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
                                display: 'flex', alignItems: 'center', gap: 6
                            }}
                        >
                            <CheckCircle size={14} /> {showSubmitMenu ? 'Close' : 'Submit Case'}
                        </button>
                    </div>
                </div>

                <style dangerouslySetInnerHTML={{ __html: `
                    @keyframes slideIn {
                        from { transform: translateX(100%); }
                        to { transform: translateX(0); }
                    }
                    @keyframes slideUp {
                        from { transform: translateY(10px); opacity: 0; }
                        to { transform: translateY(0); opacity: 1; }
                    }
                    @keyframes slideDown {
                        from { transform: translate(-50%, -20px); opacity: 0; }
                        to { transform: translate(-50%, 0); opacity: 1; }
                    }
                    .custom-scroll::-webkit-scrollbar { width: 4px; }
                    .custom-scroll::-webkit-scrollbar-track { background: transparent; }
                    .custom-scroll::-webkit-scrollbar-thumb { background: rgba(0,255,163,0.1); border-radius: 10px; }
                    .custom-scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,255,163,0.2); }
                ` }} />
            </div>
        </>
    );
}
