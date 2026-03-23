'use client';

import React from 'react';

export default function LoginBackground() {
  return (
    <div 
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100vw', 
        height: '100vh', 
        zIndex: -1, 
        background: '#050E14',
        overflow: 'hidden'
      }}
    >
      {/* High-fidelity generated landscape */}
      <div 
        style={{
          width: '100%',
          height: '100%',
          backgroundImage: 'url("/login_bg.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.85) contrast(1.1)',
          transform: 'scale(1.02)', // Avoid white edges on blur or parallax
        }} 
      />
      
      {/* Atmospheric overlays */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'linear-gradient(to bottom, rgba(5, 14, 20, 0.2) 0%, rgba(5, 14, 20, 0.6) 100%)',
        pointerEvents: 'none'
      }} />
    </div>
  );
}
