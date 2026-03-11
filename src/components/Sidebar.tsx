'use client';
import { useState } from 'react';
import { Hexagon, Target, Activity, Bell, Settings } from 'lucide-react';

const NAV = [
    { icon: <Hexagon size={18} />, label: 'Dashboard', href: '#' },
    { icon: <Target size={18} />, label: 'Risk Scoring', href: '#' },
    { icon: <Activity size={18} />, label: 'TX Monitoring', href: '#' },
    { icon: <Bell size={18} />, label: 'Compliance Alerts', href: '#' },
    { icon: <Settings size={18} />, label: 'Settings', href: '#' },
];

export default function Sidebar() {
    const [active, setActive] = useState(0);
    const [hovered, setHovered] = useState<number | null>(null);

    return (
        <aside
            style={{
                display: 'flex', flexDirection: 'column',
                width: 64, flexShrink: 0, height: '100vh',
                background: 'rgba(4,12,18,0.96)',
                borderRight: '1px solid rgba(0,255,163,0.09)',
                zIndex: 30,
                transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
            }}
            className="group hover:w-[196px]"
        >
            {/* ── Logo ── */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '0 14px', height: 52,
                borderBottom: '1px solid rgba(0,255,163,0.09)',
                flexShrink: 0,
            }}>
                <div className="pulse-ring" style={{
                    width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                    background: 'linear-gradient(135deg,#00FFA3,#00c97f)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.85rem', fontWeight: 900, color: '#000',
                    boxShadow: '0 0 16px rgba(0,255,163,0.25)',
                }}>
                    V
                </div>
                <div className="hidden group-hover:flex" style={{ flexDirection: 'column', gap: 1, overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.12em', color: '#00FFA3' }}>VIGILORA</span>
                    <span style={{ fontSize: '0.58rem', letterSpacing: '0.06em', color: '#5a8a8a', textTransform: 'uppercase' }}>AML Platform</span>
                </div>
            </div>

            {/* ── Nav items ── */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '12px 8px', flex: 1 }}>
                {NAV.map((item, i) => {
                    const isActive = active === i;
                    const isHovered = hovered === i;
                    return (
                        <button
                            key={i}
                            onClick={() => setActive(i)}
                            onMouseEnter={() => setHovered(i)}
                            onMouseLeave={() => setHovered(null)}
                            title={item.label}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 12,
                                padding: '9px 10px', borderRadius: 10,
                                border: 'none', cursor: 'pointer',
                                background: isActive
                                    ? 'rgba(0,255,163,0.1)'
                                    : isHovered ? 'rgba(255,255,255,0.04)' : 'transparent',
                                borderLeft: `2px solid ${isActive ? '#00FFA3' : 'transparent'}`,
                                color: isActive ? '#00FFA3' : '#5a8a8a',
                                transition: 'all 0.15s ease',
                                textAlign: 'left',
                            }}
                        >
                            <span style={{ fontSize: '1rem', flexShrink: 0, lineHeight: 1 }}>{item.icon}</span>
                            <span
                                className="hidden group-hover:block"
                                style={{
                                    fontSize: '0.72rem', fontWeight: 600,
                                    letterSpacing: '0.02em', whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                }}
                            >
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </nav>

            {/* ── Bottom user card ── */}
            <div style={{
                padding: '10px 8px',
                borderTop: '1px solid rgba(0,255,163,0.09)',
                flexShrink: 0,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px' }}>
                    <div style={{
                        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                        background: 'linear-gradient(135deg,#00FFA3,#3AA0FF)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.72rem', fontWeight: 800, color: '#000',
                    }}>
                        A
                    </div>
                    <div className="hidden group-hover:flex" style={{ flexDirection: 'column', gap: 1, overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        <p style={{ fontSize: '0.72rem', fontWeight: 600, color: '#CFE9E9' }}>AML Analyst</p>
                        <p style={{ fontSize: '0.62rem', color: '#5a8a8a' }}>MLRO Officer</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
