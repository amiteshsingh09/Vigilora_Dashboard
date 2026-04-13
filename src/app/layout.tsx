import type { Metadata } from 'next';
import './globals.css';
import ClientThemeWrapper from '@/components/ClientThemeWrapper';
import { CopilotProvider } from '@/context/CopilotContext';
import Copilot from '@/components/Copilot';

export const metadata: Metadata = {
  title: 'Falcon — AML Risk Dashboard',
  description: 'Falcon Enterprise Anti-Money Laundering Intelligence Dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Outfit:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, padding: 0, background: 'var(--bg)', color: 'var(--text)' }}>
        <CopilotProvider>
          <ClientThemeWrapper>
            {children}
          </ClientThemeWrapper>
          <Copilot />
        </CopilotProvider>
      </body>
    </html>
  );
}
