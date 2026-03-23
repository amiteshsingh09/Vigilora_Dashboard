'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Lock, User, Loader2, AlertCircle, Eye, EyeOff, Shield, Activity, FileText, Flag } from 'lucide-react';
import { useRouter } from 'next/navigation';

/* ── Design tokens ───────────────────────────────────────────── */
const C = {
  bg:      '#050e14',
  bgDeep:  '#071218',
  card:    'rgba(11, 31, 41, 0.95)',
  accent:  '#00FFA3',
  accent2: '#00c97f',
  danger:  '#FF4D4D',
  warning: '#FFA500',
  blue:    '#3AA0FF',
  text:    '#CFE9E9',
  muted:   '#5a8a8a',
  border:  'rgba(0, 255, 163, 0.12)',
  borderW: 'rgba(255, 255, 255, 0.07)',
};

/* ── Alert feed data ─────────────────────────────────────────── */
const ALERTS = [
  { id: 'TXN-8821', acc: 'ACC-0041-KX', amt: '$142,300', risk: 'HIGH',   flag: 'Structuring Pattern' },
  { id: 'TXN-9134', acc: 'ACC-7782-BZ', amt: '$89,150',  risk: 'HIGH',   flag: 'Round-Amount Chain' },
  { id: 'TXN-6672', acc: 'ACC-2210-MR', amt: '$23,500',  risk: 'MED',    flag: 'Cross-Border FATF' },
  { id: 'TXN-3301', acc: 'ACC-9953-JQ', amt: '$318,900', risk: 'HIGH',   flag: 'Layering — Shell Co.' },
  { id: 'TXN-4450', acc: 'ACC-5534-TP', amt: '$7,800',   risk: 'LOW',    flag: 'Velocity Spike' },
  { id: 'TXN-1120', acc: 'ACC-6631-WN', amt: '$56,020',  risk: 'MED',    flag: 'High-Risk Jurisdiction' },
];
const RISK_CLR: Record<string, string> = { HIGH: C.danger, MED: C.warning, LOW: C.accent };
const VISIBLE = 4;

function AlertFeed() {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setOffset(p => (p + 1) % ALERTS.length), 2800);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      background: C.card,
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      border: `1px solid ${C.border}`,
      borderRadius: 14,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '9px 14px',
        borderBottom: `1px solid ${C.border}`,
        background: 'rgba(0,255,163,0.02)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div className="vg-dot-pulse" />
          <span style={{ fontSize: '0.62rem', fontWeight: 700, color: C.accent, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Live Alert Feed
          </span>
        </div>
        <span style={{ fontSize: '0.58rem', color: C.muted }}>AML Engine · Real-time</span>
      </div>

      {/* Rows — CSS transition only, no AnimatePresence */}
      <div style={{ padding: '4px 0' }}>
        {Array.from({ length: VISIBLE }, (_, i) => {
          const a = ALERTS[(offset + i) % ALERTS.length];
          const clr = RISK_CLR[a.risk];
          return (
            <div key={`${a.id}-${offset}`} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '7px 14px',
              borderLeft: `3px solid ${clr}`,
              borderBottom: i < VISIBLE - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none',
              transition: 'opacity 0.4s ease',
            }}>
              <span style={{
                fontSize: '0.5rem', fontWeight: 800, padding: '2px 5px', borderRadius: 4,
                background: `${clr}18`, color: clr, border: `1px solid ${clr}30`,
                letterSpacing: '0.05em', flexShrink: 0, width: 34, textAlign: 'center',
              }}>{a.risk}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, color: C.text, fontFamily: 'monospace' }}>{a.acc}</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: clr }}>{a.amt}</span>
                </div>
                <span style={{ fontSize: '0.58rem', color: C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{a.flag}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Static metric bars (replaces NetworkGraph) ──────────────── */
const METRICS = [
  { label: 'Structuring',       pct: 82, color: C.danger  },
  { label: 'Cross-Border FATF', pct: 64, color: C.warning },
  { label: 'Round-Amount',      pct: 55, color: C.warning },
  { label: 'Velocity Spike',    pct: 38, color: C.blue    },
  { label: 'Shell Entities',    pct: 91, color: C.danger  },
];

function MetricBars() {
  return (
    <div style={{
      background: C.card,
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      border: `1px solid ${C.border}`,
      borderRadius: 14,
      padding: '12px 16px',
      display: 'flex', flexDirection: 'column', gap: 2,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <Activity size={11} style={{ color: C.accent }} />
        <span style={{ fontSize: '0.6rem', fontWeight: 700, color: C.accent, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Top Risk Indicators
        </span>
      </div>
      {METRICS.map((m, i) => (
        <div key={i} style={{ marginBottom: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: '0.65rem', color: C.text, fontWeight: 500 }}>{m.label}</span>
            <span style={{ fontSize: '0.65rem', color: m.color, fontWeight: 700 }}>{m.pct}%</span>
          </div>
          <div style={{ height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 4,
              width: `${m.pct}%`,
              background: `linear-gradient(90deg, ${m.color}cc, ${m.color})`,
              boxShadow: `0 0 6px ${m.color}66`,
              /* CSS animation — no JS, GPU-composited via width */
              animation: `vg-bar-in 0.9s cubic-bezier(0.22,1,0.36,1) ${i * 0.08}s both`,
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── KPI chips ───────────────────────────────────────────────── */
function KpiChip({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div style={{
      flex: 1, background: `${color}0a`, border: `1px solid ${color}22`,
      borderRadius: 10, padding: '9px 10px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
        <span style={{ color }}>{icon}</span>
        <span style={{ fontSize: '0.55rem', color: C.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</span>
      </div>
      <span style={{ fontSize: '1rem', fontWeight: 900, color, textShadow: `0 0 10px ${color}44` }}>{value}</span>
    </div>
  );
}

/* ── Main ────────────────────────────────────────────────────── */
export default function LoginForm() {
  const [creds, setCreds]           = useState({ id: '', password: '' });
  const [showPw, setShowPw]         = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [focused, setFocused]       = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    setTimeout(() => {
      if (creds.id === '12345678' && creds.password === '123') {
        router.push('/home');
      } else {
        setError('Invalid ID or Password. Use 12345678 / 123');
        setLoading(false);
      }
    }, 1500);
  };

  const inp = (field: string): React.CSSProperties => ({
    width: '100%', padding: '12px 42px 12px 42px',
    background: focused === field ? 'rgba(0,255,163,0.04)' : 'rgba(255,255,255,0.03)',
    border: `1.5px solid ${focused === field ? C.accent : C.borderW}`,
    borderRadius: 10, color: C.text, fontSize: '0.93rem', outline: 'none',
    fontFamily: "'Outfit', sans-serif", transition: 'border-color 0.2s, background 0.2s',
    boxSizing: 'border-box', caretColor: C.accent,
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');

        @keyframes vg-logo-pulse {
          0%,100% { box-shadow: 0 0 16px rgba(0,255,163,0.15), 0 0 0 0 rgba(0,255,163,0.08); }
          50%      { box-shadow: 0 0 28px rgba(0,255,163,0.30), 0 0 0 8px rgba(0,255,163,0.03); }
        }
        @keyframes vg-dot-pulse {
          0%,100% { opacity:0.5; transform:scale(1); }
          50%      { opacity:1;  transform:scale(1.3); }
        }
        @keyframes vg-bar-in {
          from { width: 0 !important; }
          to   { width: var(--w, 100%); }
        }
        @keyframes vg-radar {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        .vg-dot-pulse {
          width: 7px; height: 7px; border-radius: 50%;
          background: #00FFA3;
          box-shadow: 0 0 8px #00FFA3;
          animation: vg-dot-pulse 1.8s ease-in-out infinite;
          flex-shrink: 0;
        }
        .vg-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(0,255,163,0.32) !important;
          filter: brightness(1.06);
        }
        .vg-btn:active:not(:disabled) { transform: translateY(0); }
        .vg-eye:hover { color: #00FFA3 !important; }
        input::placeholder { color: #5a8a8a; }
        input:-webkit-autofill,input:-webkit-autofill:hover,input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px #071218 inset;
          -webkit-text-fill-color: #CFE9E9;
        }

        /* ── Responsive ── */
        .vg-right { display: flex; }
        @media (max-width: 820px) {
          .vg-wrapper { flex-direction: column !important; max-width: 480px !important; min-height: auto !important; }
          .vg-left    { flex: unset !important; width: 100% !important; }
          .vg-right   { display: none !important; }
        }
        @media (max-width: 500px) {
          .vg-left { padding: 36px 28px !important; }
        }
      `}</style>

      {/* ── Card ── */}
      <motion.div
        className="vg-wrapper"
        initial={{ opacity: 0, scale: 0.97, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{
          display: 'flex',
          width: '92vw', maxWidth: 1040, minHeight: 600,
          borderRadius: 22, overflow: 'hidden',
          boxShadow: `0 32px 80px rgba(0,0,0,0.65), 0 0 0 1px ${C.border}`,
          fontFamily: "'Outfit', sans-serif",
        }}
      >
        {/* ═══ LEFT ═══ */}
        <div className="vg-left" style={{
          flex: '0 0 400px',
          background: 'linear-gradient(155deg, rgba(11,31,41,0.97) 0%, rgba(5,14,20,0.99) 100%)',
          backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
          borderRight: `1px solid ${C.border}`,
          padding: '48px 44px',
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Top accent */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 2,
            background: `linear-gradient(90deg, transparent, ${C.accent}, ${C.accent2}, transparent)`,
          }} />

          <div>
            {/* Logo */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 140, height: 140, borderRadius: 32,
                background: 'rgba(0,255,163,0.04)',
                border: `1px solid rgba(0,255,163,0.14)`,
                animation: 'vg-logo-pulse 3.5s ease-in-out infinite',
                marginBottom: 14, position: 'relative',
              }}>
                {/* Corner brackets */}
                {([
                  { top: 6, left: 6,   borderTop: `2px solid ${C.accent}`, borderLeft:  `2px solid ${C.accent}`, borderRadius: '4px 0 0 0' },
                  { top: 6, right: 6,  borderTop: `2px solid ${C.accent}`, borderRight: `2px solid ${C.accent}`, borderRadius: '0 4px 0 0' },
                  { bottom: 6, left: 6,  borderBottom: `2px solid ${C.accent}`, borderLeft:  `2px solid ${C.accent}`, borderRadius: '0 0 0 4px' },
                  { bottom: 6, right: 6, borderBottom: `2px solid ${C.accent}`, borderRight: `2px solid ${C.accent}`, borderRadius: '0 0 4px 0' },
                ] as React.CSSProperties[]).map((s, i) => (
                  <div key={i} style={{ position: 'absolute', width: 14, height: 14, ...s }} />
                ))}
                <Image
                  src="/falcon_logo.png" alt="AML Falcon"
                  width={105} height={105}
                  style={{ mixBlendMode: 'screen', objectFit: 'contain' }}
                  priority
                />
              </div>
              <h1 style={{ fontSize: '1.55rem', fontWeight: 900, color: C.text, margin: '0 0 3px' }}>
                AML <span style={{ color: C.accent }}>Falcon</span>
              </h1>
              <p style={{ fontSize: '0.64rem', color: C.muted, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600, margin: 0 }}>
                Advanced Intelligence Platform
              </p>
            </div>

            {/* Divider */}
            <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.border}, transparent)`, marginBottom: 24 }} />

            <p style={{ fontSize: '0.8rem', color: C.muted, margin: '0 0 26px', lineHeight: 1.55 }}>
              Sign in to access real-time AML monitoring and automated SAR reporting.
            </p>

            {/* Form */}
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* ID */}
              <div>
                <label style={{
                  display: 'block', fontSize: '0.66rem', fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.12em',
                  color: focused === 'id' ? C.accent : C.muted,
                  marginBottom: 6, transition: 'color 0.2s',
                }}>Agent ID <span style={{ color: C.danger }}>*</span></label>
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{
                    position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)',
                    color: focused === 'id' ? C.accent : C.muted, transition: 'color 0.2s', pointerEvents: 'none',
                  }} />
                  <input
                    type="text" placeholder="12345678"
                    value={creds.id}
                    onChange={e => setCreds({ ...creds, id: e.target.value })}
                    onFocus={() => setFocused('id')} onBlur={() => setFocused(null)}
                    style={inp('id')} required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label style={{
                  display: 'block', fontSize: '0.66rem', fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.12em',
                  color: focused === 'pw' ? C.accent : C.muted,
                  marginBottom: 6, transition: 'color 0.2s',
                }}>Password <span style={{ color: C.danger }}>*</span></label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{
                    position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)',
                    color: focused === 'pw' ? C.accent : C.muted, transition: 'color 0.2s', pointerEvents: 'none',
                  }} />
                  <input
                    type={showPw ? 'text' : 'password'} placeholder="Min. 3 characters"
                    value={creds.password}
                    onChange={e => setCreds({ ...creds, password: e.target.value })}
                    onFocus={() => setFocused('pw')} onBlur={() => setFocused(null)}
                    style={inp('pw')} required
                  />
                  <button type="button" className="vg-eye"
                    onClick={() => setShowPw(!showPw)}
                    style={{
                      position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', padding: 4,
                      color: C.muted, display: 'flex', alignItems: 'center', transition: 'color 0.2s',
                    }}>
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div style={{
                  padding: '9px 13px', borderRadius: 8,
                  background: `${C.danger}0d`, border: `1px solid ${C.danger}30`,
                  display: 'flex', alignItems: 'center', gap: 8,
                  color: C.danger, fontSize: '0.76rem', fontWeight: 500,
                }}>
                  <AlertCircle size={13} style={{ flexShrink: 0 }} />{error}
                </div>
              )}

              {/* Submit */}
              <button type="submit" disabled={loading} className="vg-btn"
                style={{
                  marginTop: 4, padding: '13px', borderRadius: 10, border: 'none',
                  background: `linear-gradient(135deg, ${C.accent} 0%, ${C.accent2} 100%)`,
                  color: C.bgDeep, fontSize: '0.88rem', fontWeight: 800,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: `0 5px 20px ${C.accent}28`,
                  opacity: loading ? 0.75 : 1,
                  transition: 'transform 0.25s, box-shadow 0.25s, filter 0.25s',
                  fontFamily: "'Outfit', sans-serif",
                  letterSpacing: '0.06em', textTransform: 'uppercase',
                }}>
                {loading ? <Loader2 size={19} className="animate-spin" /> : <><Shield size={15} /> Access Dashboard</>}
              </button>
            </form>
          </div>

          <p style={{ fontSize: '0.62rem', color: `${C.muted}65`, margin: 0, marginTop: 24 }}>
            © 2026 Vigilora AML Systems · All Rights Reserved
          </p>
        </div>

        {/* ═══ RIGHT ═══ */}
        <div className="vg-right" style={{
          flex: 1,
          background: 'linear-gradient(145deg, #040c12 0%, #071218 60%, #050e14 100%)',
          position: 'relative', overflow: 'hidden',
          flexDirection: 'column',
          padding: '24px 28px',
          gap: 16,
        }}>
          {/* Radar — CSS-only, no JS, GPU composited via transform */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            width: 460, height: 460, marginTop: -230, marginLeft: -230,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, rgba(0,255,163,0.06) 0deg, rgba(0,255,163,0.01) 80deg, transparent 110deg)',
            animation: 'vg-radar 10s linear infinite',
            willChange: 'transform',
            pointerEvents: 'none', zIndex: 0,
          }} />
          {/* Radar rings */}
          {[110, 200, 295].map((r, i) => (
            <div key={i} style={{
              position: 'absolute', top: '50%', left: '50%',
              width: r, height: r, marginTop: -r/2, marginLeft: -r/2,
              borderRadius: '50%',
              border: `1px solid rgba(0,255,163,${0.07 - i * 0.018})`,
              pointerEvents: 'none', zIndex: 0,
            }} />
          ))}
          {/* Dot grid */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none',
            backgroundImage: `radial-gradient(circle, rgba(0,255,163,0.065) 1px, transparent 1px)`,
            backgroundSize: '26px 26px',
          }} />
          {/* Corner squares */}
          {[
            { top: -8, right: -8, size: 58 },
            { top: 42, right: 42, size: 34 },
          ].map((s, i) => (
            <div key={i} style={{
              position: 'absolute', zIndex: 0,
              width: s.size, height: s.size,
              background: 'rgba(0,255,163,0.05)',
              border: '1px solid rgba(0,255,163,0.1)',
              borderRadius: 5,
              top: s.top, right: s.right,
            }} />
          ))}

          {/* Zone 1: Alert Feed */}
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.65 }}
            style={{ position: 'relative', zIndex: 1 }}
          >
            <AlertFeed />
          </motion.div>

          {/* Zone 2: Metric Bars */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.65 }}
            style={{ position: 'relative', zIndex: 1 }}
          >
            <MetricBars />
          </motion.div>

          {/* Zone 3: KPI + Tagline */}
          <div style={{ position: 'relative', zIndex: 1, marginTop: 'auto' }}>
            <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.border}, transparent)`, marginBottom: 12 }} />

            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.6 }}
              style={{ display: 'flex', gap: 8, marginBottom: 14 }}
            >
              <KpiChip icon={<AlertCircle size={11} />} label="Suspicious" value="247"   color={C.danger}  />
              <KpiChip icon={<FileText    size={11} />} label="SARs Filed" value="38"    color={C.warning} />
              <KpiChip icon={<Flag        size={11} />} label="Monitored"  value="1,204" color={C.blue}    />
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75, duration: 0.6 }}
              style={{ fontSize: '1.4rem', fontWeight: 900, color: C.text, margin: '0 0 5px', lineHeight: 1.3, letterSpacing: '-0.01em' }}
            >
              See threats before{' '}
              <span style={{ color: C.accent, textShadow: `0 0 16px ${C.accent}50` }}>
                they become losses.
              </span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.88, duration: 0.6 }}
              style={{ fontSize: '0.76rem', color: C.muted, margin: 0, lineHeight: 1.6 }}
            >
              AI-powered anomaly detection, real-time SHAP scoring, and automated SAR reporting.
            </motion.p>

            <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
              {[true, false, false].map((a, i) => (
                <div key={i} style={{
                  width: a ? 18 : 5, height: 5, borderRadius: 3,
                  background: a ? C.accent : C.borderW,
                  boxShadow: a ? `0 0 6px ${C.accent}80` : 'none',
                }} />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
