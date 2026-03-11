'use client';
import { ReactNode, useEffect, useRef } from 'react';

interface Props {
    label: string;
    value: number;
    color: string;
    icon: ReactNode;
    delay?: number;
}

export default function MetricCard({ label, value, color, icon, delay = 0 }: Props) {
    const numRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const el = numRef.current;
        if (!el) return;
        let frame: number;
        const duration = 900;
        const start = performance.now();

        function tick(now: number) {
            const t = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - t, 3); // ease-out-cubic
            el!.textContent = (ease * value).toFixed(1) + '%';
            if (t < 1) frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [value]);

    return (
        <div
            className="glass animate-fade-in-up"
            style={{
                borderRadius: 14,
                padding: '14px 18px',
                animationDelay: `${delay}s`,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                cursor: 'default',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                position: 'relative',
                overflow: 'hidden',
            }}
            onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 32px ${color}18`;
            }}
            onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
            }}
        >
            {/* Subtle glow blob */}
            <div style={{
                position: 'absolute', top: -20, right: -20,
                width: 80, height: 80, borderRadius: '50%',
                background: `radial-gradient(circle, ${color}12 0%, transparent 70%)`,
                pointerEvents: 'none',
            }} />

            {/* Icon */}
            <div style={{
                width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                background: `${color}14`,
                border: `1px solid ${color}28`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.05rem',
            }}>
                {icon}
            </div>

            {/* Text */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#5a8a8a', marginBottom: 4 }}>
                    {label}
                </p>
                <span
                    ref={numRef}
                    style={{
                        fontSize: '1.35rem', fontWeight: 900, color,
                        textShadow: `0 0 18px ${color}66`,
                        fontVariantNumeric: 'tabular-nums',
                    }}
                >
                    {value.toFixed(1)}%
                </span>
            </div>

            {/* Progress bar */}
            <div style={{ width: 36, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 3, height: 36, borderRadius: 3, background: 'rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{
                        position: 'absolute', bottom: 0, left: 0, width: '100%',
                        height: `${Math.min(value, 100)}%`,
                        background: color,
                        boxShadow: `0 0 8px ${color}`,
                        borderRadius: 3,
                        transition: 'height 0.9s cubic-bezier(0.22,1,0.36,1)',
                    }} />
                </div>
                <span style={{ fontSize: '0.6rem', color: '#5a8a8a', fontVariantNumeric: 'tabular-nums' }}>{value.toFixed(0)}%</span>
            </div>
        </div>
    );
}
