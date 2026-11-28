import type { BillingDatabase } from './billing.ts';
import type { WeddingDatabase } from './wedding.ts';

export type Lang = 'en' | 'hi';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface BilingualList {
  en: string[];
  hi: string[];
}

export interface ServiceFaq {
  question: BilingualText;
  answer: BilingualText;
}

export interface ServiceItem {
  id: string;
  slug: string;
  category: string;
  title: BilingualText;
  shortDesc: BilingualText;
  intro: BilingualText;
  problems: BilingualList;
  solutions: BilingualList;
  features: BilingualList;
  benefits: BilingualList;
  process: { step: string; title: BilingualText; desc: BilingualText }[];
  faqs: ServiceFaq[];
  image: string;
  banner: string;
  gallery: string[];
  ctaText: BilingualText;
  seoTitle: BilingualText;
  seoDesc: BilingualText;
  status: 'published' | 'draft';
  featured: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  slug: string;
  category:
    | 'Business Websites'
    | 'E-Commerce'
    | 'Hotel'
    | 'Agriculture'
    | 'Education'
    | 'Software'
    | 'Mobile Apps';
  title: BilingualText;
  shortDesc: BilingualText;
  description: BilingualText;
  features: BilingualList;
  technologies: string[];
  projectUrl: string;
  image: string;
  gallery: string[];
  caseStudy: {
    challenge: BilingualText;
    solution: BilingualText;
    deliverables: BilingualList;
  };
  seoTitle: BilingualText;
  seoDesc: BilingualText;
  status: 'published' | 'draft';
  featured: boolean;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  category:
    | 'Computer Tips'
    | 'Laptop Tips'
    | 'Website Development'
    | 'WordPress'
    | 'SEO'
    | 'Digital Marketing'
    | 'AI & Technology'
    | 'Data Recovery'
    | 'Business Technology';
  title: BilingualText;
  excerpt: BilingualText;
  sections: {
    id: string;
    heading: BilingualText;
    body: BilingualText;
  }[];
  featuredImage: string;
  tags: string[];
  author: string;
  status: 'published' | 'draft' | 'scheduled';
  publishedAt: string;
  scheduledFor?: string;
  seoTitle: BilingualText;
  seoDesc: BilingualText;
  readMinutes: number;
}

export interface FaqItem {
  id: string;
  category: string;
  question: BilingualText;
  answer: BilingualText;
  status: 'published' | 'draft';
  sortOrder: number;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  role: string;
  organization: string;
  service: string;
  quote: BilingualText;
  status: 'pending' | 'published' | 'rejected';
  featured: boolean;
  createdAt: string;
}

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'In Progress'
  | 'Quote Sent'
  | 'Won'
  | 'Closed'
  | 'Spam';

export interface EnquiryItem {
  id: string;
  enquiryCode: string;
  type: 'contact' | 'quote';
  name: string;
  phone: string;
  email: string;
  business: string;
  service: string;
  message: string;
  budget: string;
  timeline: string;
  referenceUrl: string;
  source: string;
  sourcePage: string;
  status: EnquiryStatus;
  notes: string;
  followUpDate: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProposalLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface ProposalItem {
  id: string;
  proposalNumber: string;
  customerName: string;
  customerBusiness: string;
  customerPhone: string;
  customerEmail: string;
  projectName: string;
  scope: string;
  services: string[];
  items: ProposalLineItem[];
  taxPercent: number;
  terms: string;
  validityDays: number;
  notes: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';
  createdAt: string;
  updatedAt: string;
}

export type MediaCategory =
  | 'Logo'
  | 'Founder'
  | 'Services'
  | 'Portfolio'
  | 'Blog'
  | 'Banner'
  | 'General';

export interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  category: MediaCategory;
  folder: string;
  altText: string;
  caption: string;
  description: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  uploadedAt: string;
  isBuiltin?: boolean;
}

export interface PageSectionConfig {
  id: string;
  key: string;
  label: string;
  heading: BilingualText;
  description: BilingualText;
  image: string;
  ctaText: BilingualText;
  ctaLink: string;
  secondaryCtaText?: BilingualText;
  secondaryCtaLink?: string;
  enabled: boolean;
  sortOrder: number;
}

export interface ManagedPage {
  id: string;
  slug: string;
  title: BilingualText;
  seoTitle: BilingualText;
  seoDesc: BilingualText;
  status: 'published' | 'draft';
  sections: PageSectionConfig[];
  updatedAt: string;
}

export interface FounderProfile {
  name: BilingualText;
  role: BilingualText;
  photo: string;
  headline: BilingualText;
  bio: BilingualText;
  vision: BilingualText;
  mission: BilingualText;
  values: BilingualList;
  phone: string;
  email: string;
  location: BilingualText;
  updatedAt: string;
}

export interface RedirectRule {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  active: boolean;
  createdAt: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  address: BilingualText;
  businessHours: BilingualText;
  socialLinks: {
    facebook: string;
    instagram: string;
    linkedin: string;
    youtube: string;
    x: string;
  };
  colors: {
    primary: string;
    secondary: string;
    background: string;
    soft: string;
  };
  headerCtaText: BilingualText;
  headerCtaLink: string;
  footerAbout: BilingualText;
  defaultLang: Lang;
  seoDefaults: {
    titleSuffix: string;
    defaultDescription: BilingualText;
    ogImage: string;
    robotsTxt: string;
  };
  analytics: {
    ga4MeasurementId: string;
    gscVerificationCode: string;
  };
  security: {
    sessionTimeoutMinutes: number;
  };
  metrics?: {
    foundingYear: number;
    completedProjectsBaseline: number;
    happyClientsBaseline: number;
  };
}

export interface PublicMetricsResponse {
  completedProjects: number;
  happyClients: number;
  yearsOfExperience: number;
  publishedServices: number;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  type: 'enquiry' | 'quote' | 'testimonial' | 'security' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  actor: string;
  action: string;
  entity: string;
  details: string;
  ip: string;
  createdAt: string;
}

export interface PageViewRecord {
  id: string;
  path: string;
  device: 'desktop' | 'mobile' | 'tablet';
  referrer: string;
  lang: Lang;
  timestamp: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  sourcePage: string;
  lang: Lang;
  subscribedAt: string;
}

export interface CmsDatabase {
  admin: {
    username: string;
    passwordHash: string;
    salt: string;
    setupComplete: boolean;
    updatedAt: string;
  };
  settings: SiteSettings;
  founder: FounderProfile;
  pages: ManagedPage[];
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  blog: BlogPost[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  enquiries: EnquiryItem[];
  proposals: ProposalItem[];
  media: MediaItem[];
  redirects: RedirectRule[];
  notifications: NotificationItem[];
  activityLogs: ActivityLogItem[];
  pageViews: PageViewRecord[];
  newsletterSubscribers?: NewsletterSubscriber[];
  billing?: BillingDatabase;
  wedding?: WeddingDatabase;
}
