import React from 'react';
import { motion } from 'motion/react';
import { ToastProvider } from './components/DesignSystem.tsx';
import { SiteProvider, useSite } from './context/SiteContext.tsx';
import { PublicLayout } from './components/PublicLayout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { ServiceDetailPage } from './pages/ServiceDetailPage.tsx';
import { PortfolioPage, PortfolioDetailPage, CaseStudiesPage } from './pages/PortfolioPages.tsx';
import { BlogListPage, BlogDetailPage } from './pages/BlogPages.tsx';
import { AboutPage, FounderPage, FaqPage, TestimonialsPage } from './pages/CompanyPages.tsx';
import { ContactPage, QuotePage } from './pages/ContactQuotePages.tsx';
import {
  PrivacyPolicyPage,
  TermsConditionsPage,
  DisclaimerPage,
  NotFoundPage,
} from './pages/LegalAndNotFoundPages.tsx';
import { AdminPanel } from './admin/AdminPanel.tsx';
import { PublicInvoicePage } from './pages/PublicInvoicePage.tsx';
import { WeddingAuthProvider } from './context/WeddingAuthContext.tsx';
import { WeddingLandingPage } from './pages/WeddingLandingPage.tsx';
import { WeddingBuilderPage } from './pages/WeddingBuilderPage.tsx';
import { WeddingCustomerDashboardPage } from './pages/WeddingCustomerDashboardPage.tsx';
import { PublicWeddingInvitePage } from './pages/PublicWeddingInvitePage.tsx';

function RouterView() {
  const { path } = useSite();
  const cleanPath = path.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

  if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
    return <AdminPanel />;
  }

  if (cleanPath === '/wedding-admin' || cleanPath.startsWith('/wedding-admin/')) {
    return <AdminPanel initialTab="wedding-admin" />;
  }

  if (cleanPath.startsWith('/invoice/')) {
    return <PublicInvoicePage token={decodeURIComponent(cleanPath.slice('/invoice/'.length))} />;
  }

  if (cleanPath.startsWith('/invite/')) {
    return (
      <PublicWeddingInvitePage slug={decodeURIComponent(cleanPath.slice('/invite/'.length))} />
    );
  }

  if (cleanPath.startsWith('/w/')) {
    return <PublicWeddingInvitePage slug={decodeURIComponent(cleanPath.slice('/w/'.length))} />;
  }

  let pageNode: React.ReactNode = <NotFoundPage />;

  if (cleanPath === '/') {
    pageNode = <HomePage />;
  } else if (cleanPath === '/wedding-invitations') {
    pageNode = <WeddingLandingPage />;
  } else if (cleanPath === '/wedding-invitations/builder') {
    pageNode = <WeddingBuilderPage />;
  } else if (cleanPath === '/wedding-invitations/dashboard') {
    pageNode = <WeddingCustomerDashboardPage />;
  } else if (cleanPath === '/about') {
    pageNode = <AboutPage />;
  } else if (cleanPath === '/founder') {
    pageNode = <FounderPage />;
  } else if (cleanPath === '/services') {
    pageNode = <ServicesPage />;
  } else if (cleanPath.startsWith('/services/')) {
    pageNode = (
      <ServiceDetailPage slug={decodeURIComponent(cleanPath.slice('/services/'.length))} />
    );
  } else if (cleanPath === '/portfolio') {
    pageNode = <PortfolioPage />;
  } else if (cleanPath.startsWith('/portfolio/')) {
    pageNode = (
      <PortfolioDetailPage slug={decodeURIComponent(cleanPath.slice('/portfolio/'.length))} />
    );
  } else if (cleanPath === '/case-studies') {
    pageNode = <CaseStudiesPage />;
  } else if (cleanPath === '/blog') {
    pageNode = <BlogListPage />;
  } else if (cleanPath.startsWith('/blog/')) {
    pageNode = <BlogDetailPage slug={decodeURIComponent(cleanPath.slice('/blog/'.length))} />;
  } else if (cleanPath === '/faq') {
    pageNode = <FaqPage />;
  } else if (cleanPath === '/testimonials') {
    pageNode = <TestimonialsPage />;
  } else if (cleanPath === '/contact') {
    pageNode = <ContactPage />;
  } else if (cleanPath === '/quote') {
    pageNode = <QuotePage />;
  } else if (cleanPath === '/privacy-policy') {
    pageNode = <PrivacyPolicyPage />;
  } else if (cleanPath === '/terms-conditions') {
    pageNode = <TermsConditionsPage />;
  } else if (cleanPath === '/disclaimer') {
    pageNode = <DisclaimerPage />;
  }

  return (
    <PublicLayout>
      <motion.div
        key={cleanPath}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      >
        {pageNode}
      </motion.div>
    </PublicLayout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <SiteProvider>
        <WeddingAuthProvider>
          <RouterView />
        </WeddingAuthProvider>
      </SiteProvider>
    </ToastProvider>
  );
}
