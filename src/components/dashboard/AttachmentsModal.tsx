'use client';

import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, FileText,   X, Download, Paperclip, CheckSquare } from 'lucide-react';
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
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Close on escape key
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
        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            onClose();
        }, 800);
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 5, 10, 0.7)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
        }}
        onClick={onClose}
        >
            <div style={{
                width: '100%',
                maxWidth: '600px',
                background: 'rgba(5,14,20,0.95)',
                border: '1px solid rgba(0,255,163,0.15)',
                borderRadius: '16px',
                boxShadow: '0 24px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,255,163,0.05)',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '90vh',
                overflow: 'hidden',
                animation: 'zoomIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onClick={(e) => e.stopPropagation()} // Prevent close when clicking inside
            >
                {/* Header */}
                <div style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid rgba(0,255,163,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: 'rgba(0,255,163,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <Paperclip size={18} color="#00FFA3" />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#fff', fontWeight: 700, letterSpacing: '0.02em' }}>
                            Case Attachments
                        </h3>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: '#88b3b3' }}>
                            Upload evidence, SAR forms, and documentation.
                        </p>
                    </div>
                    
                    <button 
                        onClick={onClose}
                        style={{ marginLeft: 'auto', background: 'transparent', border: 'none', cursor: 'pointer', color: '#5a8a8a', padding: 4, display: 'flex' }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Dropzone */}
                <div style={{ padding: '24px 24px 12px 24px' }}>
                    <div
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                            border: `2px dashed ${isDragging ? '#00FFA3' : 'rgba(0,255,163,0.2)'}`,
                            borderRadius: '12px',
                            padding: '32px 20px',
                            textAlign: 'center',
                            cursor: 'pointer',
                            background: isDragging ? 'rgba(0,255,163,0.05)' : 'rgba(0,0,0,0.2)',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <input
                            type="file"
                            multiple
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={(e) => e.target.files && handleFiles(e.target.files)}
                        />
                        <UploadCloud size={32} color={isDragging ? '#00FFA3' : '#5a8a8a'} style={{ marginBottom: '12px' }} />
                        <p style={{ margin: 0, fontSize: '0.9rem', color: isDragging ? '#fff' : '#CFE9E9' }}>
                            <span style={{ color: '#00FFA3', fontWeight: 600 }}>Click to upload</span> or drag and drop files here
                        </p>
                        <p style={{ margin: '6px 0 0 0', fontSize: '0.75rem', color: '#5a8a8a' }}>
                            Supported formats: PDF, DOCX, JPG, PNG (Max 10MB per file)
                        </p>
                    </div>
                </div>

                {/* List */}
                <div style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '12px 24px 24px 24px',
                    minHeight: '150px'
                }}>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.75rem', color: '#5a8a8a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Uploaded Files ({attachments.length})
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {attachments.map((att) => (
                            <div key={att.id} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                                background: 'rgba(255,255,255,0.02)',
                                border: '1px solid rgba(255,255,255,0.05)',
                                borderRadius: '10px',
                                padding: '14px',
                                position: 'relative',
                                transition: 'all 0.2s',
                            }}>
                                <div style={{
                                    width: '40px', height: '40px',
                                    borderRadius: '8px',
                                    background: 'rgba(0,255,163,0.08)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>
                                    {att.type === 'image' ? <ImageIcon size={20} color="#00FFA3" /> :
                                     att.type === 'pdf' ? <FileText size={20} color="#FF4D4D" /> :
                                     <FileText size={20} color="#3AA0FF" />}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '0.85rem', color: '#e0f2f1', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {att.name}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#88b3b3', marginTop: '4px' }}>
                                        {att.size} • {att.date.toLocaleDateString()} {att.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                                
                                {/* Actions */}
                                <div style={{ display: 'flex', gap: '6px' }}>
                                    <button
                                        onClick={() => window.open(att.url, '_blank')}
                                        style={{
                                            background: 'rgba(255,255,255,0.05)', border: 'none', cursor: 'pointer',
                                            padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: '#00FFA3', borderRadius: '6px', transition: 'background 0.2s'
                                        }}
                                        title="Download"
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,255,163,0.1)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                    >
                                        <Download size={16} />
                                    </button>
                                    <button
                                        onClick={() => removeAttachment(att.id)}
                                        style={{
                                            background: 'rgba(255,255,255,0.05)', border: 'none', cursor: 'pointer',
                                            padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: '#FF4D4D', borderRadius: '6px', transition: 'background 0.2s'
                                        }}
                                        title="Remove"
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,77,77,0.1)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}

                        {attachments.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '40px 0', color: '#5a8a8a', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                                <FileText size={36} style={{ opacity: 0.2, marginBottom: '16px' }} />
                                <p style={{ fontSize: '0.85rem', margin: 0, fontWeight: 500, color: '#88b3b3' }}>No files attached yet.</p>
                                <p style={{ fontSize: '0.75rem', margin: '6px 0 0 0', opacity: 0.7 }}>Uploaded files will appear here.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer / Submit */}
                <div style={{
                    padding: '20px 24px',
                    borderTop: '1px solid rgba(0,255,163,0.1)',
                    background: 'rgba(0,0,0,0.2)',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '12px'
                }}>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '10px 20px',
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#CFE9E9',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        style={{
                            padding: '10px 24px',
                            background: isSubmitting ? '#00b373' : '#00FFA3',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#050e14',
                            fontSize: '0.85rem',
                            fontWeight: 700,
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.2s',
                            boxShadow: '0 4px 12px rgba(0,255,163,0.2)'
                        }}
                        onMouseEnter={e => !isSubmitting && (e.currentTarget.style.transform = 'translateY(-1px)')}
                        onMouseLeave={e => !isSubmitting && (e.currentTarget.style.transform = 'translateY(0)')}
                    >
                        <CheckSquare size={16} />
                        {isSubmitting ? 'Submitting...' : 'Submit Conclusion'}
                    </button>
                </div>
            </div>
            
            <style dangerouslySetInnerHTML={{__html: `
                @keyframes zoomIn {
                    from { opacity: 0; transform: scale(0.95) translateY(10px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }
            `}} />
        </div>
    );
}
