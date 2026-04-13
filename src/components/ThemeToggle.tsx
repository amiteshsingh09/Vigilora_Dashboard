'use client';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const { isDark, toggle } = useTheme();

  const accentColor  = isDark ? '#00FFA3' : '#2563EB';
  const accentBg     = isDark ? 'rgba(0,255,163,0.12)' : 'rgba(37,99,235,0.1)';
  const accentBorder = isDark ? 'rgba(0,255,163,0.25)' : 'rgba(37,99,235,0.25)';
  const accentGlow   = isDark ? '0 0 6px rgba(0,255,163,0.5)' : '0 0 6px rgba(37,99,235,0.4)';

  return (
    <button
      onClick={toggle}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 14px',
        borderRadius: 40,
        border: '1px solid var(--border)',
        background: 'var(--card)',
        color: 'var(--muted)',
        cursor: 'pointer',
        fontSize: '0.72rem',
        fontWeight: 700,
        letterSpacing: '0.03em',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        flexShrink: 0,
        userSelect: 'none',
        boxShadow: isDark
          ? '0 1px 4px rgba(0,0,0,0.3)'
          : '0 1px 4px rgba(15,23,42,0.08)',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.borderColor = accentColor;
        (e.currentTarget as HTMLButtonElement).style.color = accentColor;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLButtonElement).style.color = 'var(--muted)';
      }}
    >
      {/* Track */}
      <span
        style={{
          position: 'relative',
          width: 36,
          height: 20,
          borderRadius: 99,
          background: accentBg,
          border: `1px solid ${accentBorder}`,
          display: 'flex',
          alignItems: 'center',
          transition: 'all 0.3s ease',
          flexShrink: 0,
        }}
      >
        {/* Thumb */}
        <span
          style={{
            position: 'absolute',
            left: isDark ? 2 : 18,
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: accentColor,
            transition: 'left 0.3s cubic-bezier(0.22, 1, 0.36, 1), background 0.3s, box-shadow 0.3s',
            boxShadow: accentGlow,
          }}
        />
      </span>

      <span style={{ display: 'flex', alignItems: 'center', gap: 5, transition: 'color 0.25s' }}>
        {isDark ? (
          <><Moon size={13} /> Dark</>
        ) : (
          <><Sun size={13} /> Light</>
        )}
      </span>
    </button>
  );
}
