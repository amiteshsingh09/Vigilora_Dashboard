'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell, Users, Inbox, BarChart2, Clock, AlertTriangle,
  TrendingUp, TrendingDown, CheckCircle, Zap, UserCheck,
  FileText, ArrowRight, Plus,
} from 'lucide-react';
import {
  currentUser, myAlerts, teamMembers, unassignedAlerts,
  performanceStats, AlertTask,
} from '@/lib/mockData';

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
      <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#CFE9E9', lineHeight: 1 }}>{value}</div>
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
        background: hov ? 'rgba(0,255,163,0.05)' : 'rgba(11,31,41,0.6)',
        border: `1px solid ${hov ? 'rgba(0,255,163,0.2)' : 'rgba(0,255,163,0.08)'}`,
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
      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#CFE9E9' }}>{task.customer}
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
          <span style={{ fontSize: '0.62rem', color: 'var(--muted)' }}>{fmtDate(task.dateAssigned)}</span>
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
        background: 'rgba(11,31,41,0.55)',
        border: `1px solid ${hov ? 'rgba(255,165,0,0.2)' : 'rgba(255,255,255,0.05)'}`,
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
      <div style={{ fontSize: '0.77rem', fontWeight: 600, color: '#CFE9E9', marginBottom: 3 }}>{task.customer}</div>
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

/* ── MINI BAR CHART (inline SVG) ─────────────────────── */
function BarChart({ data, width = 260, height = 80 }: {
  data: { day: string; closed: number; opened: number }[];
  width?: number; height?: number;
}) {
  const maxVal = Math.max(...data.flatMap(d => [d.closed, d.opened]));
  const barW = (width / data.length) * 0.35;
  const gap  = (width / data.length) * 0.05;
  const pad  = 4;

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height + 16}`} style={{ overflow: 'visible' }}>
      {data.map((d, i) => {
        const x = (width / data.length) * i + (width / data.length) * 0.1;
        const ch = ((d.closed / maxVal) * height) || 2;
        const oh = ((d.opened / maxVal) * height) || 2;
        return (
          <g key={d.day}>
            {/* opened (muted) */}
            <rect x={x} y={height - oh + pad} width={barW} height={oh}
              rx={3} fill="rgba(255,165,0,0.25)" />
            {/* closed (accent) */}
            <rect x={x + barW + gap} y={height - ch + pad} width={barW} height={ch}
              rx={3} fill="rgba(0,255,163,0.55)" />
          </g>
        );
      })}
    </svg>
  );
}

/* ── MINI LINE CHART ──────────────────────────────────── */
function LineChart({ data, width = 260, height = 80 }: {
  data: { month: string; closed: number; opened: number }[];
  width?: number; height?: number;
}) {
  const maxVal = Math.max(...data.flatMap(d => [d.closed, d.opened]));
  const pts = (arr: number[]) => arr.map((v, i) => {
    const x = (i / (arr.length - 1)) * width;
    const y = height - (v / maxVal) * height + 4;
    return `${x},${y}`;
  }).join(' ');

  const closedPts = data.map(d => d.closed);
  const openedPts = data.map(d => d.opened);

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height + 8}`} style={{ overflow: 'visible' }}>
      <polyline points={pts(openedPts)} fill="none" stroke="rgba(255,165,0,0.5)" strokeWidth={2} strokeLinejoin="round" />
      <polyline points={pts(closedPts)} fill="none" stroke="rgba(0,255,163,0.8)" strokeWidth={2} strokeLinejoin="round" />
      {data.map((d, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (d.closed / maxVal) * height + 4;
        return <circle key={d.month} cx={x} cy={y} r={3} fill="#00FFA3" />;
      })}
      {/* x labels */}
      {data.map((d, i) => (
        <text key={d.month} x={(i / (data.length - 1)) * width} y={height + 18}
          textAnchor="middle" style={{ fontSize: 9, fill: 'var(--muted)' }}>{d.month}</text>
      ))}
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
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const assignToMe = (task: AlertTask) => {
    setQueue(q => q.filter(t => t.id !== task.id));
    setMyQueue(q => [...q, { ...task, assignedTo: currentUser.id, status: 'In Progress' as const }]);
    
    // Show toast
    setToastMsg(`Task ${task.ref} successfully assigned to you`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const openAlert = () => { router.push('/dashboard?auto=1'); };

  // Derived stats
  const totalAlerts = myQueue.length + queue.length + teamMembers.reduce((a, t) => a + t.activeTasks, 0);
  const teamTotal   = teamMembers.reduce((a, t) => a + t.activeTasks, 0);
  const perf        = performanceStats;
  const resoDiff    = perf.avgResolutionMinPrev - perf.avgResolutionMin;

  /* ─── render ─── */
  return (
    <div style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Welcome bar ── */}
      <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#CFE9E9', letterSpacing: '-0.01em' }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {currentUser.name.split(' ')[0]} 👋
          </h1>
          <p style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 2 }}>
            {currentUser.role} · {currentUser.team} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ padding: '5px 14px', borderRadius: 20, background: 'rgba(255,77,77,0.1)', border: '1px solid rgba(255,77,77,0.2)', fontSize: '0.68rem', fontWeight: 700, color: '#FF4D4D', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#FF4D4D', display: 'inline-block', animation: 'pulse-ring 2.5s ease-out infinite' }} />
            {queue.length} Unassigned Alerts
          </div>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div style={{ display: 'flex', gap: 12 }}>
        <StatCard icon={<Bell size={18} />}      label="Total Alerts"      value={totalAlerts}                      sub="All time active"                                              delay={0.05} />
        <StatCard icon={<Zap size={18} />}       label="My Active Tasks"   value={myQueue.length}                   sub={`${myQueue.filter(a=>a.riskLevel==='HIGH').length} HIGH risk`} color="#FF4D4D" delay={0.10} />
        <StatCard icon={<Users size={18} />}     label="Team Active Tasks" value={teamTotal}                        sub={`${teamMembers.length} analysts`}                             color="#3AA0FF" delay={0.15} />
        <StatCard icon={<Inbox size={18} />}     label="Unassigned Queue"  value={queue.length}                     sub="Needs assignment"                                             color="#FFA500" delay={0.20} />
        <StatCard icon={<Clock size={18} />}     label="Avg Resolution"    value={fmtMinutes(perf.avgResolutionMin)} sub={`${resoDiff > 0 ? '▼' : '▲'} ${fmtMinutes(Math.abs(resoDiff))} vs last month`} color="#a78bfa" delay={0.25} />
      </div>

      {/* ── Main 3-col grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, flex: '0 0 auto' }}>

        {/* ── MY ACTIVITY ── */}
        <div className="glass" style={{ borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 480, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#00FFA3', display: 'flex' }}><Zap size={15} /></span>
              <span className="section-label">My Activity</span>
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--muted)', background: 'rgba(0,255,163,0.07)', border: '1px solid rgba(0,255,163,0.12)', borderRadius: 20, padding: '1px 8px' }}>{myQueue.length} tasks</span>
          </div>
          <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 2 }}>
            {myQueue.length === 0 && (
              <p style={{ color: 'var(--muted)', fontSize: '0.73rem', textAlign: 'center', padding: '24px 0' }}>No active alerts assigned to you.</p>
            )}
            {myQueue.map((task, i) => (
              <div key={task.id} className="animate-fade-in-up" style={{ animationDelay: `${0.04 * i}s` }}>
                <AlertCard task={task} onClick={openAlert} />
              </div>
            ))}
          </div>
        </div>

        {/* ── TEAM TASKS ── */}
        <div className="glass" style={{ borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 480, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span style={{ color: '#3AA0FF', display: 'flex' }}><Users size={15} /></span>
            <span className="section-label">Team Tasks</span>
          </div>
          <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 2 }}>
            {teamMembers.map((m, i) => {
              const maxTasks = Math.max(...teamMembers.map(t => t.activeTasks));
              return (
                <div key={m.id} className="animate-fade-in-up" style={{ animationDelay: `${0.05 * i}s`, padding: '11px 13px', borderRadius: 11, background: 'rgba(11,31,41,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <div style={{ width: 30, height: 30, borderRadius: '50%', background: `linear-gradient(135deg,${m.color}60,${m.color}30)`, border: `1.5px solid ${m.color}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 800, color: m.color, flexShrink: 0 }}>
                      {m.initials}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#CFE9E9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</div>
                      <div style={{ fontSize: '0.62rem', color: 'var(--muted)' }}>{m.role}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 800, color: m.color }}>{m.activeTasks}</div>
                      <div style={{ fontSize: '0.58rem', color: 'var(--muted)' }}>tasks</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <div style={{ flex: 1, height: 3, borderRadius: 99, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(m.activeTasks / maxTasks) * 100}%`, background: `linear-gradient(90deg,${m.color}80,${m.color})`, borderRadius: 99, transition: 'width 0.6s ease' }} />
                    </div>
                    <span style={{ fontSize: '0.6rem', color: 'var(--muted)', flexShrink: 0 }}>Avg {m.avgScore} score</span>
                  </div>
                </div>
              );
            })}
          </div>
          {/* My row at bottom */}
          <div style={{ borderTop: '1px solid rgba(0,255,163,0.08)', paddingTop: 10, flexShrink: 0 }}>
            <div style={{ padding: '10px 13px', borderRadius: 11, background: 'rgba(0,255,163,0.05)', border: '1px solid rgba(0,255,163,0.12)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#00FFA3,#3AA0FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 800, color: '#000', flexShrink: 0 }}>
                  {currentUser.initials}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.73rem', fontWeight: 700, color: '#00FFA3' }}>{currentUser.name} <span style={{ fontSize: '0.6rem', background: 'rgba(0,255,163,0.1)', padding: '1px 6px', borderRadius: 10, fontWeight: 600, color: '#00FFA3' }}>You</span></div>
                  <div style={{ fontSize: '0.62rem', color: 'var(--muted)' }}>{currentUser.role}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#00FFA3' }}>{myQueue.length}</div>
                  <div style={{ fontSize: '0.58rem', color: 'var(--muted)' }}>tasks</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── UNASSIGNED QUEUE ── */}
        <div className="glass" style={{ borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 480, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#FFA500', display: 'flex' }}><Inbox size={15} /></span>
              <span className="section-label">Unassigned Queue</span>
            </div>
            {queue.length > 0 && (
              <span style={{ fontSize: '0.6rem', color: '#FFA500', background: 'rgba(255,165,0,0.1)', border: '1px solid rgba(255,165,0,0.2)', borderRadius: 20, padding: '1px 8px', fontWeight: 700 }}>
                {queue.length} pending
              </span>
            )}
          </div>
          <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 2 }}>
            {queue.length === 0 && (
              <div style={{ textAlign: 'center', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={28} color="#00FFA3" opacity={0.4} />
                <p style={{ color: 'var(--muted)', fontSize: '0.73rem' }}>All alerts assigned! 🎉</p>
              </div>
            )}
            {queue.map((task, i) => (
              <UnassignedAlertCard key={task.id} task={task} index={i} onAssign={() => assignToMe(task)} />
            ))}
          </div>
        </div>
      </div>

      {/* ── PERFORMANCE PANEL ── */}
      <div className="glass animate-fade-in-up" style={{ borderRadius: 16, padding: 20, animationDelay: '0.3s' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <span style={{ color: '#a78bfa', display: 'flex' }}><BarChart2 size={15} /></span>
          <span className="section-label">Analyst Performance</span>
          <span style={{ fontSize: '0.63rem', color: 'var(--muted)', marginLeft: 4 }}>— {currentUser.name}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: 20 }}>

          {/* Day-wise bar chart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Day-wise (Last 14 days)</div>
            <div style={{ position: 'relative' }}>
              <BarChart data={perf.daily} width={260} height={80} />
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: '0.6rem', color: 'var(--muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: 'rgba(0,255,163,0.55)', display: 'inline-block' }} /> Closed</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: 'rgba(255,165,0,0.35)', display: 'inline-block' }} /> Opened</span>
            </div>
          </div>

          {/* Month-wise line chart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Month-wise Trend</div>
            <LineChart data={perf.monthly} width={200} height={80} />
          </div>

          {/* Stat pills */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 2 }}>This Month</div>

            {[
              { icon: <CheckCircle size={13} />, label: 'Reviewed', value: perf.totalReviewed, color: '#00FFA3' },
              { icon: <AlertTriangle size={13} />, label: 'Escalated', value: perf.totalEscalated, color: '#FF4D4D' },
              { icon: <FileText size={13} />, label: 'SARs Filed', value: perf.sarsFiled, color: '#3AA0FF' },
              { icon: <UserCheck size={13} />, label: 'Accuracy', value: `${perf.accuracyPct}%`, color: '#a78bfa' },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 12px', borderRadius: 9, background: 'rgba(11,31,41,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: s.color }}>
                  {s.icon}
                  <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{s.label}</span>
                </div>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: s.color }}>{s.value}</span>
              </div>
            ))}

            {/* Avg resolution */}
            <div style={{ marginTop: 2, padding: '10px 12px', borderRadius: 9, background: 'rgba(167,139,250,0.06)', border: '1px solid rgba(167,139,250,0.15)' }}>
              <div style={{ fontSize: '0.6rem', color: 'var(--muted)', marginBottom: 3 }}>AVG RESOLUTION TIME</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#a78bfa' }}>{fmtMinutes(perf.avgResolutionMin)}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: '0.63rem', color: resoDiff > 0 ? '#00FFA3' : '#FF4D4D' }}>
                  {resoDiff > 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                  {fmtMinutes(Math.abs(resoDiff))} vs prev
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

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
