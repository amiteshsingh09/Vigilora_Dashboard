'use client';

import React from 'react';
import { User, Home, TrendingUp, AlertTriangle, Store, Globe, Search, FileText, Paperclip } from 'lucide-react';

type Tab = { id: string; icon: React.ReactNode; label: string; };

const TABS: Tab[] = [
    { id: 'overview',  icon: <Home size={16} />,           label: 'Overview' },
    { id: 'customer',  icon: <User size={16} />,          label: 'Customer' },
    { id: 'alerts',    icon: <AlertTriangle size={16} />,  label: 'Risk & Alerts' },
    { id: 'explorer',  icon: <Search size={16} />,         label: 'Transactions' },
    { id: 'trend',     icon: <TrendingUp size={16} />,     label: 'Trend Analysis' },
    { id: 'merchant',  icon: <Store size={16} />,          label: 'Merchant' },
    { id: 'geography', icon: <Globe size={16} />,          label: 'Geography' },
    { id: 'sar',       icon: <FileText size={16} />,       label: 'SAR Generator' },
];

const DANGER_TABS  = new Set(['alerts', 'sar']);
const BLUE_TABS    = new Set(['customer', 'geography']);


interface Props {
    active: string;
    onChange: (id: string) => void;
    counts?: Record<string, number>;
    onOpenAttachments?: () => void;
}

export default function TabNav({ active, onChange, counts = {}, onOpenAttachments }: Props) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            padding: '0 16px',
            height: 44,
            flexShrink: 0,
            background: 'rgba(5,14,20,0.88)',
            borderBottom: '1px solid rgba(0,255,163,0.07)',
            backdropFilter: 'blur(12px)',
            overflowX: 'auto',
        }}>
            {TABS.map(tab => {
                const isActive = active === tab.id;
                const count = counts[tab.id];
                const isDanger = DANGER_TABS.has(tab.id) && count && count > 0;
                const isBlue   = BLUE_TABS.has(tab.id);
                const accentColor = isDanger ? '#FF4D4D' : isBlue ? '#3AA0FF' : '#00FFA3';

                return (
                    <button
                        key={tab.id}
                        onClick={() => onChange(tab.id)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '5px 12px',
                            borderRadius: 8,
                            border: 'none',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            letterSpacing: '0.02em',
                            transition: 'all 0.15s ease',
                            background: isActive ? `rgba(${isDanger ? '255,77,77' : '0,255,163'},0.1)` : 'transparent',
                            color: isActive ? accentColor : '#5a8a8a',
                            borderBottom: isActive ? `2px solid ${accentColor}` : '2px solid transparent',
                            borderTop: '2px solid transparent',
                            borderLeft: 'none',
                            borderRight: 'none',
                            marginBottom: isActive ? -1 : 0,  /* flush with the container border */
                            position: 'relative',
                            boxShadow: isActive ? `0 1px 0 ${accentColor}` : 'none',
                        }}
                    >
                        <span style={{ fontSize: '0.85rem', lineHeight: 1 }}>{tab.icon}</span>
                        <span>{tab.label}</span>
                        {count !== undefined && count > 0 && (
                            <span style={{
                                padding: '1px 5px',
                                borderRadius: 10,
                                fontSize: '0.6rem',
                                fontWeight: 700,
                                background: isDanger ? 'rgba(255,77,77,0.2)' : 'rgba(0,255,163,0.15)',
                                color: isDanger ? '#FF4D4D' : '#00FFA3',
                                minWidth: 16,
                                textAlign: 'center',
                            }}>
                                {count}
                            </span>
                        )}
                    </button>
                );
            })}

            {onOpenAttachments && (
                <button
                    onClick={onOpenAttachments}
                    style={{
                        marginLeft: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 14px',
                        borderRadius: 8,
                        border: '1px solid rgba(0,255,163,0.3)',
                        background: 'rgba(0,255,163,0.1)',
                        color: '#00FFA3',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        transition: 'all 0.15s ease',
                        whiteSpace: 'nowrap'
                    }}
                >
                    <Paperclip size={14} />
                    Attachments
                </button>
            )}
        </div>
    );
}
