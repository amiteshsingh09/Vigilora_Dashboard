'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, FileText,   X, Download, Paperclip, CheckSquare, CheckCircle } from 'lucide-react';
import { Image as ImageIcon } from 'lucide-react';

export interface Attachment {
    id: string;
    name: string;
    size: string;
    type: 'pdf' | 'image' | 'doc' | 'other';
    url: string;
    date: Date;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function AttachmentsModal({ isOpen, onClose }: Props) {
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [showToast, setShowToast] = useState(false);
    
    // New Form State
    const [decision, setDecision] = useState<'legitimate' | 'suspicious' | null>(null);
    const [remarks, setRemarks] = useState('');
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter(); // Next.js router

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const handleFiles = (files: FileList) => {
        const newAttachments: Attachment[] = Array.from(files).map((file) => {
            let type: Attachment['type'] = 'other';
            if (file.type.includes('pdf')) type = 'pdf';
            else if (file.type.includes('image')) type = 'image';
            else if (file.type.includes('word') || file.name.endsWith('.docx')) type = 'doc';

            return {
                id: Math.random().toString(36).substring(2, 9),
                name: file.name,
                size: formatBytes(file.size),
                type,
                url: URL.createObjectURL(file),
                date: new Date(),
            };
        });
        setAttachments((prev) => [...prev, ...newAttachments]);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const removeAttachment = (id: string) => {
        setAttachments(prev => prev.filter(att => att.id !== id));
    };

    const handleSubmit = () => {
        if (!decision) return;
        setIsSubmitting(true);
        // Simulate API saving
        setTimeout(() => {
            setShowToast(true);
            setIsSubmitting(false);
            
            // Wait to show the toast, then redirect to home
            setTimeout(() => {
                onClose();
                router.push('/home');
            }, 2000);
            
        }, 1200);
    };

    // Submittable checking
    const canSubmit = decision !== null && !isSubmitting && !showToast;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 5, 10, 0.7)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999,
        }} onClick={onClose}>
            <div style={{
                width: '100%', maxWidth: '900px',
                background: 'rgba(5,14,20,0.95)', border: '1px solid rgba(0,255,163,0.15)',
                borderRadius: '16px', boxShadow: '0 24px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,255,163,0.05)',
                display: 'flex', flexDirection: 'column',
                maxHeight: '90vh', overflow: 'hidden',
                animation: 'zoomIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }} onClick={(e) => e.stopPropagation()}>
                
                {/* ── Header ── */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(0,255,163,0.1)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(0,255,163,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CheckSquare size={18} color="#00FFA3" />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#fff', fontWeight: 700, letterSpacing: '0.02em' }}>Alert Finalization</h3>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: '#88b3b3' }}>Upload evidence and record your final AML conclusion.</p>
                    </div>
                    <button onClick={onClose} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', cursor: 'pointer', color: '#5a8a8a', padding: 4, display: 'flex' }}>
                        <X size={20} />
                    </button>
                </div>

                {/* ── Split Body ── */}
                <div style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: '400px' }}>
                    
                    {/* LEFT: Attachments */}
                    <div style={{ flex: 1, padding: '24px', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column' }}>
                        <h4 style={{ margin: '0 0 16px 0', fontSize: '0.75rem', color: '#00FFA3', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            1. Evidence Attachments
                        </h4>
                        
                        <div
                            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                            onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            style={{
                                border: `2px dashed ${isDragging ? '#00FFA3' : 'rgba(0,255,163,0.2)'}`,
                                borderRadius: '12px', padding: '24px 20px', textAlign: 'center',
                                cursor: 'pointer', background: isDragging ? 'rgba(0,255,163,0.05)' : 'rgba(0,0,0,0.2)',
                                transition: 'all 0.2s ease', marginBottom: '20px'
                            }}>
                            <input type="file" multiple ref={fileInputRef} style={{ display: 'none' }} onChange={(e) => e.target.files && handleFiles(e.target.files)} />
                            <UploadCloud size={28} color={isDragging ? '#00FFA3' : '#5a8a8a'} style={{ margin: '0 auto 12px' }} />
                            <p style={{ margin: 0, fontSize: '0.8rem', color: isDragging ? '#fff' : '#CFE9E9' }}>
                                <span style={{ color: '#00FFA3', fontWeight: 600 }}>Browse</span> or drop files
                            </p>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {attachments.map((att) => (
                                    <div key={att.id} style={{
                                        display: 'flex', alignItems: 'center', gap: '14px',
                                        background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
                                        borderRadius: '10px', padding: '10px 14px',
                                    }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(0,255,163,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {att.type === 'image' ? <ImageIcon size={16} color="#00FFA3" /> : att.type === 'pdf' ? <FileText size={16} color="#FF4D4D" /> : <FileText size={16} color="#3AA0FF" />}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: '0.8rem', color: '#e0f2f1', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{att.name}</div>
                                            <div style={{ fontSize: '0.65rem', color: '#88b3b3', marginTop: '2px' }}>{att.size}</div>
                                        </div>
                                        <button onClick={() => removeAttachment(att.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#FF4D4D', padding: 4 }}>
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                                {attachments.length === 0 && (
                                    <div style={{ textAlign: 'center', padding: '20px 0', color: '#5a8a8a' }}>
                                        <p style={{ fontSize: '0.75rem', margin: 0 }}>No files attached.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: Conclusion & Decision */}
                    <div style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', background: 'rgba(0,0,0,0.15)' }}>
                        <h4 style={{ margin: '0 0 16px 0', fontSize: '0.75rem', color: '#00FFA3', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            2. MLRO Decision
                        </h4>

                        {/* Radio Buttons */}
                        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                            <label style={{
                                flex: 1, padding: '16px', borderRadius: '10px',
                                border: `2px solid ${decision === 'legitimate' ? '#00FFA3' : 'rgba(255,255,255,0.05)'}`,
                                background: decision === 'legitimate' ? 'rgba(0,255,163,0.08)' : 'rgba(255,255,255,0.02)',
                                cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '12px'
                            }}>
                                <input type="radio" name="decision" checked={decision === 'legitimate'} onChange={() => setDecision('legitimate')} style={{ display: 'none' }} />
                                <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${decision === 'legitimate' ? '#00FFA3' : '#5a8a8a'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {decision === 'legitimate' && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00FFA3' }} />}
                                </div>
                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: decision === 'legitimate' ? '#fff' : '#88b3b3' }}>Legitimate (False Positive)</span>
                            </label>

                            <label style={{
                                flex: 1, padding: '16px', borderRadius: '10px',
                                border: `2px solid ${decision === 'suspicious' ? '#FF4D4D' : 'rgba(255,255,255,0.05)'}`,
                                background: decision === 'suspicious' ? 'rgba(255,77,77,0.08)' : 'rgba(255,255,255,0.02)',
                                cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '12px'
                            }}>
                                <input type="radio" name="decision" checked={decision === 'suspicious'} onChange={() => setDecision('suspicious')} style={{ display: 'none' }} />
                                <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${decision === 'suspicious' ? '#FF4D4D' : '#5a8a8a'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {decision === 'suspicious' && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF4D4D' }} />}
                                </div>
                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: decision === 'suspicious' ? '#fff' : '#88b3b3' }}>Suspicious (File SAR)</span>
                            </label>
                        </div>

                        {/* Remarks Box */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <label style={{ fontSize: '0.75rem', color: '#CFE9E9', marginBottom: '8px', fontWeight: 600 }}>Remarks & Conclusion Analyst Note</label>
                            <textarea 
                                value={remarks}
                                onChange={e => setRemarks(e.target.value)}
                                placeholder="Detail your findings and justification for the decision above..."
                                style={{
                                    flex: 1, width: '100%', background: 'rgba(0,0,0,0.3)',
                                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
                                    padding: '16px', color: '#fff', fontSize: '0.85rem',
                                    resize: 'none', outline: 'none', lineHeight: 1.6
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Footer ── */}
                <div style={{ padding: '20px 24px', borderTop: '1px solid rgba(0,255,163,0.1)', background: 'rgba(0,0,0,0.2)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={onClose} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#CFE9E9', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!canSubmit}
                        style={{
                            padding: '10px 24px',
                            background: canSubmit ? '#00FFA3' : 'rgba(255,255,255,0.1)',
                            border: 'none', borderRadius: '8px', color: canSubmit ? '#050e14' : '#5a8a8a',
                            fontSize: '0.85rem', fontWeight: 700, cursor: canSubmit ? 'pointer' : 'not-allowed',
                            display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s',
                        }}
                    >
                        <CheckSquare size={16} />
                        {isSubmitting ? 'Recording...' : showToast ? 'Saved!' : 'Submit Final Conclusion'}
                    </button>
                </div>

                {/* This div was holding the toast, removed it from here to place it in the fixed backdrop */}
            </div>

            {/* Toast Notification Overlay */}
            {showToast && (
                <div style={{
                    position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
                    background: 'rgba(0, 255, 163, 0.15)', border: '1px solid rgba(0, 255, 163, 0.4)',
                    padding: '12px 24px', borderRadius: '40px', display: 'flex', alignItems: 'center', gap: '10px',
                    backdropFilter: 'blur(12px)', boxShadow: '0 8px 32px rgba(0, 255, 163, 0.2)',
                    animation: 'slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards', zIndex: 999999,
                }}>
                    <CheckCircle size={20} color="#00FFA3" />
                    <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600, letterSpacing: '0.02em' }}>
                        Case Submitted Successfully
                    </span>
                </div>
            )}
            
            <style dangerouslySetInnerHTML={{__html: `
                @keyframes zoomIn {
                    from { opacity: 0; transform: scale(0.95) translateY(10px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }
                @keyframes slideDown {
                    from { opacity: 0; transform: translate(-50%, -20px); }
                    to { opacity: 1; transform: translate(-50%, 0); }
                }
            `}} />
        </div>
    );
}
