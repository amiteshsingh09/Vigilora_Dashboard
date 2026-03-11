'use client';
import { Alert } from '@/lib/types';
import { Bell, Globe, ClipboardList, BarChart2, AlertTriangle } from 'lucide-react';

const SEV_STYLE = {
    info: { bg: 'rgba(58,160,255,0.12)', color: '#3AA0FF', border: 'rgba(58,160,255,0.25)' },
    warning: { bg: 'rgba(255,165,0,0.12)', color: '#FFA500', border: 'rgba(255,165,0,0.25)' },
    danger: { bg: 'rgba(255,77,77,0.12)', color: '#FF4D4D', border: 'rgba(255,77,77,0.25)' },
};

interface Props { alerts: Alert[]; }

export default function AlertsPanel({ alerts }: Props) {
    return (
        <div className="glass rounded-2xl flex flex-col animate-fade-in-up" style={{ animationDelay: '0.3s', height: '100%' }}>
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(0,255,163,0.08)' }}>
                <span className="text-xs font-bold tracking-widest uppercase flex items-center gap-2" style={{ color: '#00FFA3' }}>
                    <Bell size={14} /> Compliance Alerts
                </span>
                <span className="text-[10px] px-3 py-1 rounded-full font-bold"
                    style={{ background: 'rgba(255,77,77,0.15)', color: '#FF4D4D', border: '1px solid rgba(255,77,77,0.3)' }}>
                    {alerts.length} Active
                </span>
            </div>

            <div className="flex flex-col gap-2 p-3 overflow-y-auto flex-1">
                {alerts.map((a, i) => {
                    const s = SEV_STYLE[a.severity] ?? SEV_STYLE.info;
                    return (
                        <div key={a.id}
                            className="flex items-center gap-3 rounded-xl p-3 transition-all duration-200 cursor-pointer"
                            style={{ background: s.bg, border: `1px solid ${s.border}`, animationDelay: `${0.3 + i * 0.08}s` }}
                            onMouseEnter={e => (e.currentTarget.style.transform = 'translateX(4px)')}
                            onMouseLeave={e => (e.currentTarget.style.transform = 'translateX(0)')}>
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
                                style={{ background: `${s.color}22` }}>
                                {a.icon === 'globe' ? <Globe size={16} /> :
                                    a.icon === 'clipboard' ? <ClipboardList size={16} /> :
                                        a.icon === 'bar-chart' ? <BarChart2 size={16} /> :
                                            <AlertTriangle size={16} />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold" style={{ color: '#CFE9E9' }}>{a.title}</p>
                                <p className="text-[10px] mt-0.5" style={{ color: '#5a8a8a' }}>Timestamp: {a.timestamp}</p>
                            </div>
                            <button className="shrink-0 text-[10px] px-2.5 py-1 rounded-lg font-semibold transition-all"
                                style={{ background: `${s.color}22`, color: s.color, border: `1px solid ${s.color}44` }}
                                onMouseEnter={e => (e.currentTarget.style.background = `${s.color}44`)}
                                onMouseLeave={e => (e.currentTarget.style.background = `${s.color}22`)}>
                                Action
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
