// import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative', zIndex: 0 }}>
      {/* <Sidebar /> */}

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
    </div>
  );
}
