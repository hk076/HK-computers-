import React from 'react';
import { motion } from 'motion/react';
import { ToastProvider } from './components/DesignSystem.tsx';
import { SiteProvider, useSite } from './context/SiteContext.tsx';
import { WeddingAuthProvider } from './context/WeddingAuthContext.tsx';
import { WeddingAppShell } from './components/WeddingAppShell.tsx';
import { WeddingLandingPage } from './pages/WeddingLandingPage.tsx';
import { WeddingBuilderPage } from './pages/WeddingBuilderPage.tsx';
import { WeddingCustomerDashboardPage } from './pages/WeddingCustomerDashboardPage.tsx';
import { PublicWeddingInvitePage } from './pages/PublicWeddingInvitePage.tsx';
import { StandaloneWeddingAdmin } from './admin/StandaloneWeddingAdmin.tsx';

function WeddingRouter() {
  const { path } = useSite();
  const cleanPath = path.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

  if (
    cleanPath === '/admin' ||
    cleanPath.startsWith('/admin/') ||
    cleanPath === '/wedding-admin' ||
    cleanPath.startsWith('/wedding-admin/')
  ) {
    return <StandaloneWeddingAdmin />;
  }

  if (cleanPath.startsWith('/invite/')) {
    return (
      <PublicWeddingInvitePage slug={decodeURIComponent(cleanPath.slice('/invite/'.length))} />
    );
  }

  if (cleanPath.startsWith('/w/')) {
    return <PublicWeddingInvitePage slug={decodeURIComponent(cleanPath.slice('/w/'.length))} />;
  }

  let pageNode: React.ReactNode = <WeddingLandingPage />;

  if (cleanPath === '/wedding-invitations/builder' || cleanPath === '/builder') {
    pageNode = <WeddingBuilderPage />;
  } else if (cleanPath === '/wedding-invitations/dashboard' || cleanPath === '/dashboard') {
    pageNode = <WeddingCustomerDashboardPage />;
  } else {
    pageNode = <WeddingLandingPage />;
  }

  return (
    <WeddingAppShell>
      <motion.div
        key={cleanPath}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      >
        {pageNode}
      </motion.div>
    </WeddingAppShell>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <SiteProvider>
        <WeddingAuthProvider>
          <WeddingRouter />
        </WeddingAuthProvider>
      </SiteProvider>
    </ToastProvider>
  );
}
