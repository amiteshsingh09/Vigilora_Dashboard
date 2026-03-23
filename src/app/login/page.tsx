import LoginForm from '@/components/login/LoginForm';

export default function LoginPage() {
  return (
    <main style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#050e14',
      fontFamily: "'Outfit', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      <style>{`
        @keyframes vg-float {
          0%   { transform: translateY(0);    opacity: 0; }
          10%  { opacity: 0.7; }
          90%  { opacity: 0.4; }
          100% { transform: translateY(-100vh); opacity: 0; }
        }
        @keyframes vg-scan {
          0%   { top: -2px;   opacity: 0; }
          5%   { opacity: 1; }
          95%  { opacity: 0.5; }
          100% { top: 100vh;  opacity: 0; }
        }
        .vg-particle {
          position: fixed;
          width: 2px; height: 2px;
          border-radius: 50%;
          background: #00FFA3;
          pointer-events: none;
          will-change: transform, opacity;
          animation: vg-float linear infinite;
        }
      `}</style>

      {/* Dot-grid */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(circle, rgba(0,255,163,0.055) 1px, transparent 1px)',
        backgroundSize: '30px 30px',
      }} />

      {/* Top glow */}
      <div style={{
        position: 'fixed', top: '-15vh', left: '50%', zIndex: 0,
        transform: 'translateX(-50%)',
        width: '70vw', height: '50vh',
        background: 'radial-gradient(ellipse, rgba(0,255,163,0.045) 0%, transparent 65%)',
        pointerEvents: 'none',
      }} />

      {/* 5 particles — CSS-only, GPU composited */}
      {[
        { left: '12%', delay: '0s',   dur: '16s' },
        { left: '32%', delay: '4s',   dur: '20s' },
        { left: '55%', delay: '8s',   dur: '14s' },
        { left: '72%', delay: '2s',   dur: '18s' },
        { left: '88%', delay: '11s',  dur: '22s' },
      ].map((p, i) => (
        <div key={i} className="vg-particle" style={{
          left: p.left, bottom: '-4px',
          opacity: 0,
          animationDelay: p.delay,
          animationDuration: p.dur,
          boxShadow: '0 0 4px rgba(0,255,163,0.5)',
        }} />
      ))}

      {/* Scan-line — CSS-only */}
      <div style={{
        position: 'fixed', left: 0, width: '100%', height: '1px',
        background: 'linear-gradient(90deg, transparent, rgba(0,255,163,0.4) 30%, rgba(0,255,163,0.65) 50%, rgba(0,255,163,0.4) 70%, transparent)',
        zIndex: 0, pointerEvents: 'none',
        animation: 'vg-scan 7s ease-in-out infinite',
        animationDelay: '1.5s',
        boxShadow: '0 0 6px rgba(0,255,163,0.25)',
      }} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', display: 'flex', justifyContent: 'center', padding: '16px' }}>
        <LoginForm />
      </div>
    </main>
  );
}
