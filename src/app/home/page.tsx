'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell, Users, Inbox, BarChart2, Clock, AlertTriangle,
  TrendingUp, TrendingDown, CheckCircle, Zap, UserCheck,
  FileText, ArrowRight, Plus, CheckSquare,
} from 'lucide-react';
import {
  currentUser, myAlerts, teamMembers, unassignedAlerts, closedAlerts,
  performanceStats, AlertTask,
} from '@/lib/mockData';
import ThemeToggle from '@/components/ThemeToggle';


/* ── helpers ──────────────────────────────────────────── */
function riskColor(level: string) {
  if (level === 'HIGH')   return '#FF4D4D';
  if (level === 'MEDIUM') return '#FFA500';
  return '#00FFA3';
}
function riskBg(level: string) {
  if (level === 'HIGH')   return 'rgba(255,77,77,0.12)';
  if (level === 'MEDIUM') return 'rgba(255,165,0,0.12)';
  return 'rgba(0,255,163,0.1)';
}
function fmtAge(h: number) {
  if (h < 1)  return '<1h ago';
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
function fmtMinutes(m: number) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return h > 0 ? `${h}h ${min}m` : `${m}m`;
}
function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
function fmtDateAge(iso: string) {
  const h = (new Date().getTime() - new Date(iso).getTime()) / 3600000;
  return fmtAge(Math.max(0, h));
}

/* ── STAT CARD ────────────────────────────────────────── */
function StatCard({ icon, label, value, sub, color = '#00FFA3', delay = 0 }:
  { icon: React.ReactNode; label: string; value: string | number; sub?: string; color?: string; delay?: number }) {
  return (
    <div className="glass animate-fade-in-up" style={{
      borderRadius: 14, padding: '16px 20px', flex: 1, minWidth: 0,
      display: 'flex', flexDirection: 'column', gap: 8,
      animationDelay: `${delay}s`,
      borderTop: `2px solid ${color}`,
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: -16, right: -16, opacity: 0.04, fontSize: 72, transform: 'rotate(-10deg)' }}>
        {icon}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color, display: 'flex' }}>{icon}</span>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>{label}</span>
      </div>
      <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>{sub}</div>}
    </div>
  );
}

/* ── ALERT TASK CARD (My Activity) ───────────────────── */
function AlertCard({ task, onClick }: { task: AlertTask; onClick: () => void }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '12px 14px',
        borderRadius: 12,
        background: hov ? 'rgba(var(--accent-rgb, 0,255,163),0.05)' : 'var(--card)',
        border: `1px solid ${hov ? 'rgba(0,255,163,0.2)' : 'var(--border)'}`,
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        display: 'flex', flexDirection: 'column', gap: 8,
        transform: hov ? 'translateX(3px)' : 'none',
      }}
    >
      {/* Row 1: ref + risk badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#00FFA3', letterSpacing: '0.05em' }}>{task.ref}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{
            fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.06em',
            padding: '2px 8px', borderRadius: 20,
            background: riskBg(task.riskLevel), color: riskColor(task.riskLevel),
            border: `1px solid ${riskColor(task.riskLevel)}40`,
          }}>{task.riskLevel}</span>
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: riskColor(task.riskLevel) }}>{task.riskScore}</span>
        </div>
      </div>
      {/* Row 2: customer name */}
      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)' }}>{task.customer}
        <span style={{ fontWeight: 400, color: 'var(--muted)', marginLeft: 6, fontSize: '0.68rem' }}>{task.accountId}</span>
      </div>
      {/* Row 3: flags */}
      <div style={{ fontSize: '0.66rem', color: '#5a8a8a', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {task.flags.split(', ').map(f => (
          <span key={f} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 4, padding: '1px 6px', border: '1px solid rgba(255,255,255,0.06)' }}>{f}</span>
        ))}
      </div>
      {/* Row 4: status + date + open */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '0.6rem', fontWeight: 600, letterSpacing: '0.04em',
          padding: '2px 8px', borderRadius: 20,
          background: task.status === 'Escalated' ? 'rgba(255,77,77,0.1)' : task.status === 'Under Review' ? 'rgba(58,160,255,0.1)' : 'rgba(0,255,163,0.07)',
          color: task.status === 'Escalated' ? '#FF4D4D' : task.status === 'Under Review' ? '#3AA0FF' : '#00FFA3',
        }}>{task.status}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1.5 }}>
             <span style={{ fontSize: '0.64rem', color: 'var(--text)' }}>
               Assigned <span style={{ color: 'var(--accent)' }}>{fmtDateAge(task.dateAssigned)}</span>
             </span>
             <span style={{ fontSize: '0.55rem', color: 'var(--muted)' }}>
               Alert Gen: {fmtAge(task.ageHours)} ({fmtDate(task.dateAssigned).split(',')[0]})
             </span>
          </div>
          <span style={{ display: 'flex', alignItems: 'center', color: '#00FFA3', opacity: hov ? 1 : 0.4, transition: 'opacity 0.18s' }}><ArrowRight size={14} /></span>
        </div>
      </div>
    </div>
  );
}

function UnassignedAlertCard({ task, index, onAssign }: { task: AlertTask; index: number; onAssign: () => void }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      className="animate-fade-in-up"
      style={{
        animationDelay: `${0.04 * index}s`,
        padding: '11px 12px',
        borderRadius: 11,
        background: 'var(--card)',
        border: `1px solid ${hov ? 'rgba(255,165,0,0.2)' : 'var(--border)'}`,
        transition: 'border-color 0.15s'
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#00FFA3', letterSpacing: '0.04em' }}>{task.ref}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '1px 7px', borderRadius: 20, background: riskBg(task.riskLevel), color: riskColor(task.riskLevel), border: `1px solid ${riskColor(task.riskLevel)}40` }}>{task.riskLevel}</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: riskColor(task.riskLevel) }}>{task.riskScore}</span>
        </div>
      </div>
      <div style={{ fontSize: '0.77rem', fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>{task.customer}</div>
      <div style={{ fontSize: '0.63rem', color: 'var(--muted)', marginBottom: 8, display: 'flex', gap: 6 }}>
        <span>{task.source}</span>
        <span>·</span>
        <span style={{ color: task.ageHours > 12 ? '#FFA500' : 'var(--muted)' }}>{fmtAge(task.ageHours)}</span>
      </div>
      <button
        onClick={onAssign}
        style={{
          width: '100%', padding: '6px 0', borderRadius: 8, border: 'none',
          background: 'rgba(0,255,163,0.08)', color: '#00FFA3',
          fontSize: '0.67rem', fontWeight: 700, cursor: 'pointer', letterSpacing: '0.03em',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
          transition: 'background 0.15s',
        }}
        onMouseEnter={e => { (e.target as HTMLButtonElement).style.background = 'rgba(0,255,163,0.16)'; }}
        onMouseLeave={e => { (e.target as HTMLButtonElement).style.background = 'rgba(0,255,163,0.08)'; }}
      >
        <Plus size={12} /> Assign to Me
      </button>
    </div>
  );
}

/* ── WEEKLY PERF CHART ──────────────────────────────────── */
function WeeklyPerfChart({ data, width = 450, height = 120 }: {
  data: { week: string; reviewed: number; accuracy: number }[];
  width?: number; height?: number;
}) {
  const pad = 8;
  const barW = (width / data.length) * 0.45;

  // Zone 1: Top 50px for Accuracy Line
  const lineH = 45;
  const minAcc = Math.max(0, Math.min(...data.map(d => d.accuracy)) - 5);
  const maxAcc = Math.min(100, Math.max(...data.map(d => d.accuracy)) + 5);
  const accRange = maxAcc - minAcc || 1;

  const pts = data.map((d, i) => {
    const x = (width / data.length) * i + (width / data.length) * 0.5;
    const norm = (d.accuracy - minAcc) / accRange; // 0 to 1
    const y = pad + lineH - (norm * lineH);
    return `${x},${y}`;
  }).join(' ');

  // Zone 2: Bottom 50px for Reviewed Bars
  const barH = 45;
  const maxReviewed = Math.max(...data.map(d => d.reviewed), 1) * 1.1;

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height + 26}`} style={{ overflow: 'visible' }}>
      {/* Background horizontal grid lines */}
      {[0, 0.5, 1].map(frac => (
          <line key={frac} x1={0} y1={height - height * frac + pad} x2={width} y2={height - height * frac + pad} stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
      ))}

      {data.map((d, i) => {
        const xCenter = (width / data.length) * i + (width / data.length) * 0.5;
        const x = xCenter - barW / 2;
        const rh = ((d.reviewed / maxReviewed) * barH) || 2;
        return (
          <g key={d.week}>
            {/* reviewed bars */}
            <rect x={x} y={height - rh + pad} width={barW} height={rh} rx={3} fill="rgba(58,160,255,0.25)" />
            {/* reviewed text placed just above the bar */}
            <text x={xCenter} y={height - rh + pad - 5} textAnchor="middle" style={{ fontSize: 9, fill: '#3AA0FF', fontWeight: 800 }}>
              {d.reviewed}
            </text>
            {/* x labels */}
            <text x={xCenter} y={height + 24} textAnchor="middle" style={{ fontSize: 10, fill: 'var(--muted)', fontWeight: 600 }}>{d.week}</text>
          </g>
        );
      })}
      
      {/* Accuracy line overlay */}
      <polyline points={pts} fill="none" stroke="#00FFA3" strokeWidth={2.5} strokeLinejoin="round" />
      
      {/* Accuracy dots */}
      {data.map((d, i) => {
        const xCenter = (width / data.length) * i + (width / data.length) * 0.5;
        const norm = (d.accuracy - minAcc) / accRange; 
        const y = pad + lineH - (norm * lineH);
        return (
          <g key={'dot'+d.week}>
            <circle cx={xCenter} cy={y} r={4.5} fill="var(--bg-deep, #050e14)" stroke="#00FFA3" strokeWidth={2} />
            <text x={xCenter} y={y - 10} textAnchor="middle" style={{ fontSize: 9, fill: '#CFE9E9', fontWeight: 800 }}>{d.accuracy}%</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════ */
export default function HomePage() {
  const router = useRouter();

  // Unassigned queue — manage locally
  const [myQueue, setMyQueue] = useState(myAlerts);
  const [queue, setQueue] = useState(unassignedAlerts);
  const [completed, setCompleted] = useState(closedAlerts);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  
  // Tab State
  const [activeTab, setActiveTab] = useState<'workdesk' | 'team'>('workdesk');

  const assignToMe = (task: AlertTask) => {
    setQueue(q => q.filter(t => t.id !== task.id));
    setMyQueue(q => [...q, { ...task, assignedTo: currentUser.id, status: 'In Progress' as const }]);
    
    // Show toast
    setToastMsg(`Task ${task.ref} successfully assigned to you`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const openAlert = () => { router.push('/dashboard?auto=1'); };

  // Derived stats
  const teamTotal   = teamMembers.reduce((a, t) => a + t.activeTasks, 0) + myQueue.length;
  const totalAlerts = teamTotal + queue.length;
  const perf        = performanceStats;
  const resoDiff    = perf.avgResolutionMinPrev - perf.avgResolutionMin;
  const teamClosed  = teamMembers.reduce((a, t) => a + t.closed, 0) + perf.totalReviewed;

  /* ─── render ─── */
  return (
    <div style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Welcome bar & Tabs ── */}
      <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.01em' }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {currentUser.name.split(' ')[0]} 👋
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {currentUser.role} · {currentUser.team} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        
        {/* Right side: Theme Toggle + Tab Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ThemeToggle />

          {/* Sleek Tab Switcher */}
          <div style={{
              display: 'flex', background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: '40px', padding: '4px', gap: '4px',
          }}>
              <button
                  onClick={() => setActiveTab('workdesk')}
                  style={{
                      padding: '8px 20px', borderRadius: '30px', border: 'none', cursor: 'pointer',
                      fontSize: '0.75rem', fontWeight: 700, transition: 'all 0.3s ease',
                      background: activeTab === 'workdesk' ? 'rgba(0, 255, 163, 0.15)' : 'transparent',
                      color: activeTab === 'workdesk' ? '#00FFA3' : 'var(--muted)',
                      display: 'flex', alignItems: 'center', gap: '8px'
                  }}
              >
                  <Zap size={14} /> My Workdesk
              </button>
              <button
                  onClick={() => setActiveTab('team')}
                  style={{
                      padding: '8px 20px', borderRadius: '30px', border: 'none', cursor: 'pointer',
                      fontSize: '0.75rem', fontWeight: 700, transition: 'all 0.3s ease',
                      background: activeTab === 'team' ? 'rgba(58, 160, 255, 0.15)' : 'transparent',
                      color: activeTab === 'team' ? '#3AA0FF' : 'var(--muted)',
                      display: 'flex', alignItems: 'center', gap: '8px'
                  }}
              >
                  <Users size={14} /> Team Overview
              </button>
          </div>
        </div>
      </div>


      {/* ── Tab Views ── */}
      {activeTab === 'workdesk' ? (
          <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 24, animationDuration: '0.4s' }}>
              {/* Stat cards - Personal View */}
              <div style={{ display: 'flex', gap: 16 }}>
                <StatCard icon={<CheckCircle size={22} />} label="My Total Tasks"  value={perf.totalReviewed + myQueue.length} sub="Processed + Active" color="#00FFA3" delay={0.00} />
                <StatCard icon={<Zap size={22} />}       label="My Active Tasks"   value={myQueue.length}                   sub={`${myQueue.filter(a=>a.riskLevel==='HIGH').length} HIGH risk`} color="#FF4D4D" delay={0.05} />
                <StatCard icon={<Inbox size={22} />}     label="Unassigned Queue"  value={queue.length}                     sub="Needs assignment"                                             color="#FFA500" delay={0.10} />
                <StatCard icon={<Clock size={22} />}     label="Avg Resolution"    value={fmtMinutes(perf.avgResolutionMin)} sub={`${resoDiff > 0 ? '▼' : '▲'} ${fmtMinutes(Math.abs(resoDiff))} vs last month`} color="#a78bfa" delay={0.15} />
              </div>

              {/* Main 3-col grid for Workdesk */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
                {/* ── MY ACTIVITY ── */}
                <div className="glass" style={{ borderRadius: 20, padding: 24, display: 'flex', flexDirection: 'column', gap: 16, height: 500, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(0,255,163,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00FFA3' }}><Zap size={16} /></span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>My Activity Stream</span>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#00FFA3', background: 'rgba(0,255,163,0.08)', border: '1px solid rgba(0,255,163,0.2)', borderRadius: 20, padding: '2px 10px', fontWeight: 700 }}>{myQueue.length} active</span>
                  </div>
                  <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 4 }}>
                    {myQueue.length === 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12, opacity: 0.6 }}>
                          <CheckCircle size={40} color="#00FFA3" />
                          <p style={{ color: 'var(--muted)', fontSize: '0.8rem', textAlign: 'center' }}>Great job! Your queue is cleared.</p>
                      </div>
                    )}
                    {myQueue.map((task, i) => (
                      <div key={task.id} className="animate-fade-in-up" style={{ animationDelay: `${0.04 * i}s` }}>
                        <AlertCard task={task} onClick={openAlert} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── UNASSIGNED QUEUE ── */}
                <div className="glass" style={{ borderRadius: 20, padding: 24, display: 'flex', flexDirection: 'column', gap: 16, height: 500, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(255,165,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFA500' }}><Inbox size={16} /></span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#CFE9E9', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Unassigned Inbox</span>
                    </div>
                    {queue.length > 0 && (
                      <span style={{ fontSize: '0.7rem', color: '#FFA500', background: 'rgba(255,165,0,0.1)', border: '1px solid rgba(255,165,0,0.3)', borderRadius: 20, padding: '2px 10px', fontWeight: 700 }}>
                        {queue.length} pending
                      </span>
                    )}
                  </div>
                  <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 4 }}>
                    {queue.length === 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12, opacity: 0.6 }}>
                        <CheckCircle size={40} color="#00FFA3" />
                        <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Inbox Zero! 🎉</p>
                      </div>
                    )}
                    {queue.map((task, i) => (
                      <UnassignedAlertCard key={task.id} task={task} index={i} onAssign={() => assignToMe(task)} />
                    ))}
                  </div>
                </div>

                {/* ── TOTAL TASKS ── */}
                <div className="glass" style={{ borderRadius: 20, padding: 24, display: 'flex', flexDirection: 'column', gap: 16, height: 500, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(58,160,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3AA0FF' }}><CheckSquare size={16} /></span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#CFE9E9', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Completed Tasks</span>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#3AA0FF', background: 'rgba(58,160,255,0.1)', border: '1px solid rgba(58,160,255,0.3)', borderRadius: 20, padding: '2px 10px', fontWeight: 700 }}>
                      {completed.length} total
                    </span>
                  </div>
                  <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 4 }}>
                    {completed.map((task, i) => (
                      <div key={task.id} className="animate-fade-in-up" style={{ animationDelay: `${0.04 * i}s` }}>
                        <AlertCard task={task} onClick={openAlert} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ── PERFORMANCE PANEL ── */}
              <div className="glass" style={{ borderRadius: 20, padding: 28 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                  <span style={{ color: '#a78bfa', display: 'flex' }}><BarChart2 size={18} /></span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Analyst Performance Metrics</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted)', marginLeft: 4 }}>— {currentUser.name}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 40 }}>
                  {/* Weekly Accuracy x Reviewed Hybrid Chart */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 8 }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Weekly Timeline (Last 8 Weeks)</div>
                        <div style={{ display: 'flex', gap: 20, fontSize: '0.65rem', color: 'var(--muted)', fontWeight: 600 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(58,160,255,0.4)', display: 'inline-block' }} /> Reviewed Volume</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 3, background: '#00FFA3', display: 'inline-block' }} /> Accuracy %</span>
                        </div>
                    </div>
                    <div style={{ position: 'relative', marginTop: 4, paddingRight: 20 }}>
                      <WeeklyPerfChart data={perf.weekly} width={500} height={140} />
                    </div>
                  </div>

                  {/* Stat pills */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 4, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 8 }}>This Month's Impact</div>

                    {[
                      { icon: <CheckCircle size={15} />, label: 'Total Reviewed', value: perf.totalReviewed, color: '#00FFA3' },
                      { icon: <AlertTriangle size={15} />, label: 'Total Escalated', value: perf.totalEscalated, color: '#FF4D4D' },
                      { icon: <FileText size={15} />, label: 'SARs Filed', value: perf.sarsFiled, color: '#3AA0FF' },
                      { icon: <UserCheck size={15} />, label: 'Current Accuracy', value: `${perf.accuracyPct}%`, color: '#a78bfa' },
                    ].map(s => (
                      <div key={s.label} className="glass" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderRadius: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: s.color }}>
                          {s.icon}
                          <span style={{ fontSize: '0.75rem', color: 'var(--text)', fontWeight: 600 }}>{s.label}</span>
                        </div>
                        <span style={{ fontSize: '0.9rem', fontWeight: 800, color: s.color }}>{s.value}</span>
                      </div>
                    ))}

                    {/* Avg resolution */}
                    <div style={{ marginTop: 8, padding: '14px 16px', borderRadius: 12, background: 'linear-gradient(135deg, rgba(167,139,250,0.1), rgba(167,139,250,0.02))', border: '1px solid rgba(167,139,250,0.2)' }}>
                      <div style={{ fontSize: '0.65rem', color: '#a78bfa', marginBottom: 4, fontWeight: 700, letterSpacing: '0.05em' }}>AVG RESOLUTION TIME</div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff' }}>{fmtMinutes(perf.avgResolutionMin)}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 20, background: resoDiff > 0 ? 'rgba(0,255,163,0.15)' : 'rgba(255,77,77,0.15)', fontSize: '0.65rem', fontWeight: 700, color: resoDiff > 0 ? '#00FFA3' : '#FF4D4D' }}>
                          {resoDiff > 0 ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
                          {fmtMinutes(Math.abs(resoDiff))} less
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
          </div>
      ) : (
          <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 24, animationDuration: '0.4s' }}>
              {/* Stat cards - Team View */}
              <div style={{ display: 'flex', gap: 16 }}>
                <StatCard icon={<Users size={22} />}     label="Team Load (Active)" value={teamTotal}                        sub={`${teamMembers.length + 1} active analysts`}                             color="#3AA0FF" delay={0.05} />
                <StatCard icon={<CheckCircle size={22} />} label="Team Processed" value={teamTotal + teamClosed}           sub="Total lifetime tasks across team"                                      color="#00FFA3" delay={0.10} />
                <StatCard icon={<Bell size={22} />}       label="Global Unassigned"      value={queue.length}                      sub="System wide pending"                                              color="#FFA500" delay={0.15} />
              </div>

              {/* ── TEAM TASKS ── */}
              <div className="glass" style={{ borderRadius: 20, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(58,160,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3AA0FF' }}><Users size={16} /></span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Team Bandwidth Overview</span>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 16 }}>
                    {teamMembers.map((m, i) => {
                      const maxTasks = Math.max(...teamMembers.map(t => t.activeTasks));
                      return (
                        <div key={m.id} className="animate-fade-in-up" style={{ animationDelay: `${0.05 * i}s`, padding: '16px 20px', borderRadius: 16, background: 'var(--card)', border: '1px solid var(--border)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                            <div style={{ width: 42, height: 42, borderRadius: '50%', background: `linear-gradient(135deg,${m.color}60,${m.color}30)`, border: `2px solid ${m.color}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 800, color: m.color, flexShrink: 0 }}>
                              {m.initials}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{m.role}</div>
                            </div>
                        <div style={{ textAlign: 'right', flexShrink: 0, background: 'var(--border)', padding: '6px 12px', borderRadius: 12, border: '1px solid var(--border)' }}>
                              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: m.color }}>{m.activeTasks}</div>
                              <div style={{ fontSize: '0.6rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>tasks</div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--muted)', fontWeight: 600 }}>
                                <span>Current Load</span>
                                <span>Avg Score {m.avgScore}</span>
                            </div>
                            <div style={{ height: 6, borderRadius: 99, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${(m.activeTasks / maxTasks) * 100}%`, background: `linear-gradient(90deg,${m.color}80,${m.color})`, borderRadius: 99, transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)' }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* My row in Team view */}
                    <div className="animate-fade-in-up" style={{ animationDelay: `${0.05 * teamMembers.length}s`, padding: '16px 20px', borderRadius: 16, background: 'linear-gradient(135deg, rgba(0,255,163,0.1), rgba(0,255,163,0.03))', border: '1px solid rgba(0,255,163,0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                        <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg,#00FFA3,#3AA0FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 800, color: '#000', flexShrink: 0 }}>
                            {currentUser.initials}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#00FFA3', display: 'flex', alignItems: 'center', gap: 8 }}>
                                {currentUser.name} 
                                <span style={{ fontSize: '0.65rem', background: 'rgba(0,255,163,0.2)', padding: '2px 8px', borderRadius: 10, fontWeight: 700, color: '#00FFA3' }}>YOU</span>
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{currentUser.role}</div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0, background: 'rgba(0,0,0,0.3)', padding: '6px 12px', borderRadius: 12, border: '1px solid rgba(0,255,163,0.1)' }}>
                            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#00FFA3' }}>{myQueue.length}</div>
                            <div style={{ fontSize: '0.6rem', color: '#00FFA3', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>tasks</div>
                        </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#00FFA3', opacity: 0.8, fontWeight: 600 }}>
                            <span>Current Load</span>
                            <span>Avg Score 82</span>
                        </div>
                        <div style={{ height: 6, borderRadius: 99, background: 'rgba(0,255,163,0.1)', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${(myQueue.length / Math.max(1, myQueue.length)) * 100}%`, background: '#00FFA3', borderRadius: 99, transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)' }} />
                        </div>
                        </div>
                    </div>
                  </div>
              </div>
          </div>
      )}

      {/* bottom padding */}
      <div style={{ height: 12 }} />

      {/* Global Page Toast */}
      {toastMsg && (
        <div style={{
            position: 'fixed', bottom: '40px', left: '50%', transform: 'translateX(-50%)',
            background: 'rgba(0, 255, 163, 0.15)', border: '1px solid rgba(0, 255, 163, 0.4)',
            padding: '12px 24px', borderRadius: '40px', display: 'flex', alignItems: 'center', gap: '10px',
            backdropFilter: 'blur(12px)', boxShadow: '0 8px 32px rgba(0, 255, 163, 0.2)',
            animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards', zIndex: 999999,
        }}>
            <CheckCircle size={20} color="#00FFA3" />
            <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600, letterSpacing: '0.02em' }}>
                {toastMsg}
            </span>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideUp {
            from { opacity: 0; transform: translate(-50%, 20px); }
            to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}} />
    </div>
  );
}
