'use client';
import { Search, Bell } from 'lucide-react';

export default function Topbar() {
    return (
        <header
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 24px',
                height: 52,
                flexShrink: 0,
                background: 'rgba(5,14,20,0.92)',
                borderBottom: '1px solid rgba(0,255,163,0.09)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                zIndex: 20,
                gap: 16,
            }}
        >
            {/* ── Left: breadcrumb ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a8a8a' }}>
                    AML Operations
                </span>
                <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: '0.65rem' }}>/</span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#00FFA3' }}>
                    Dashboard
                </span>
            </div>

            {/* ── Center: date + status ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, flex: 1, justifyContent: 'center' }}>
                <span style={{ fontSize: '0.7rem', color: '#5a8a8a', fontVariantNumeric: 'tabular-nums' }}>
                    {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '4px 10px', borderRadius: 20,
                    background: 'rgba(0,255,163,0.08)',
                    border: '1px solid rgba(0,255,163,0.2)',
                    fontSize: '0.67rem', fontWeight: 600, color: '#00FFA3',
                }}>
                    <span style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: '#00FFA3',
                        boxShadow: '0 0 6px #00FFA3',
                        animation: 'pulse-ring 2s ease-out infinite',
                    }} />
                    LIVE
                </div>
            </div>

            {/* ── Right: search + avatar ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                {/* Search */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '5px 12px', borderRadius: 8,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.07)',
                }}>
                    <span style={{ color: '#5a8a8a' }}><Search size={14} /></span>
                    <input
                        placeholder="Search transactions…"
                        style={{
                            background: 'transparent', border: 'none', outline: 'none',
                            fontSize: '0.72rem', color: '#CFE9E9', width: 140,
                        }}
                    />
                </div>
                {/* Notification dot */}
                <div style={{
                    position: 'relative', width: 30, height: 30, borderRadius: 8,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                }}>
                    <Bell size={16} color="#CFE9E9" />
                    <span style={{
                        position: 'absolute', top: 4, right: 4,
                        width: 6, height: 6, borderRadius: '50%',
                        background: '#FF4D4D', boxShadow: '0 0 6px #FF4D4D',
                    }} />
                </div>
                {/* Avatar */}
                <div style={{
                    width: 30, height: 30, borderRadius: '50%',
                    background: 'linear-gradient(135deg,#00FFA3,#3AA0FF)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.72rem', fontWeight: 800, color: '#000',
                    cursor: 'pointer', boxShadow: '0 0 10px rgba(0,255,163,0.2)',
                }}>
                    A
                </div>
            </div>
        </header>
    );
}
