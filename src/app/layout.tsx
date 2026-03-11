import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';

export const metadata: Metadata = {
  title: 'Vigilora — AML Risk Dashboard',
  description: 'AI-powered Anti-Money Laundering transaction monitoring and risk scoring platform.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      {/* Full viewport split: sidebar | (topbar + main) */}
      <body style={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative', zIndex: 0 }}>
        <Sidebar />

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, height: '100vh', overflow: 'hidden' }}>
          <Topbar />

          {/* Scrollable main content */}
          <main
            style={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'hidden',
              position: 'relative',
              zIndex: 1,
              /* Slight inset shadow to separate from sidebar */
              boxShadow: 'inset 1px 0 0 rgba(0,255,163,0.04)',
            }}
          >
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
