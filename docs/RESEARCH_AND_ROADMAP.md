# HK COMPUTERS — Research, Architecture & Development Roadmap

## 1. Competitor & Market Research Summary
Analysis of high-converting digital technology agencies, regional IT service providers, and CMS-backed service platforms highlights five critical differentiators:
- **Clarity Over Clutter**: Leading agencies present a single clear value proposition, numbered capability breakdown, and immediate consultation/quote paths without visual noise or fake badges.
- **Regional + Bilingual Accessibility**: Businesses in Madhya Pradesh (Ujjain, Badnagar, Runija) and across India evaluate service credibility both in English (corporate/institutional stakeholders) and Hindi (local business owners, agriculture traders, schools, and retail shops). Clean `Plus Jakarta Sans` + `Noto Sans Devanagari` typography removes friction.
- **Dedicated Service Landing Pages**: Grouping 15 services into one thin bullet list hurts both SEO and conversion. Individual service pages with Problems, Solutions, Features, Benefits, Process, FAQs, and WhatsApp/Quote CTAs capture high-intent search traffic.
- **Trust & Honesty**: Discerning buyers immediately spot fabricated testimonials, invented awards, or generic stock photos. Publishing only verified projects and genuine client reviews establishes durable authority.
- **Integrated Operations (CMS + CRM + Proposals)**: Combining website editing, media library, enquiry pipeline CRM, and branded PDF proposal generation eliminates scattered spreadsheets.

## 2. Design Direction
- **Brand Palette**: Primary Navy (`#0B1F4D`), Secondary Orange (`#FF7A00`), Pure White (`#FFFFFF`), Soft Architectural Surface (`#F3F6FA`).
- **60-30-10 Ratio**: 60% white/soft canvas, 30% structural borders and navy typography, 10% orange strictly reserved for primary actions and section indices.
- **Typography**: `Plus Jakarta Sans` (English), `Noto Sans Devanagari` (Hindi), `JetBrains Mono` (`tabular-nums` for enquiry IDs, proposal numbers, pricing, and metrics).
- **Layout Discipline**: 3-zone sticky header, crisp hairline borders (`1px`), zero decorative pills or pulsing status dots, balanced 2-column hero split, and mobile touch targets ≥ 44px.

## 3. Complete Sitemap (18 Public Routes + `/admin`)
1. `/` — Home (9 CMS-managed sections)
2. `/about` — Agency Overview, Vision, Mission, Working Principles
3. `/founder` — Founder Profile & Leadership Message
4. `/services` — Filterable & Searchable 15-Service Directory
5. `/services/:slug` — 15 Dedicated Bilingual Service Pages
6. `/portfolio` — Category-Filtered Verified Project Showcase
7. `/portfolio/:slug` — Project Detail & Case Study Breakdown
8. `/case-studies` — In-Depth Technical Case Studies
9. `/blog` — Bilingual Blog CMS with Search, Categories & Pagination
10. `/blog/:slug` — Article Detail with Auto Table of Contents & Social Share
11. `/faq` — Bilingual Accordion FAQ
12. `/testimonials` — Verified Reviews + Client Review Submission Form
13. `/contact` — Direct Call/WhatsApp/Email + Validated Contact Form
14. `/quote` — 5-Step Multi-Step Project Quote Wizard (`HKC-YYYYMMDD-XXXX`)
15. `/privacy-policy` — Bilingual Privacy Policy
16. `/terms-conditions` — Bilingual Terms & Conditions
17. `/disclaimer` — Bilingual Disclaimer
18. `/*` — Custom Branded 404 Page
19. `/admin` — Secured CMS + CRM + Proposal Admin Panel

## 4. Admin Panel Architecture (19 Modules)
Navy sidebar (`#0B1F4D`), White workspace (`#FFFFFF`), Orange accents (`#FF7A00`):
- Dashboard (real KPI cards, live enquiry status chart, activity log, quick actions)
- Pages (predefined safe section templates, reorder, visibility toggle, EN/HI editing, preview)
- Services (full bilingual CRUD for all 15+ services)
- Portfolio & Case Studies (full CRUD, technologies, featured toggle)
- Blog CMS (structured sections for auto-TOC, draft/publish/schedule, bilingual SEO)
- Media Library (validated multi-upload, categories, metadata, replace, delete, 1-click official logo)
- Enquiries CRM & Quote Requests (status workflow, notes, follow-up dates, Call/WhatsApp/Email, CSV export)
- Branded Proposal Builder (itemized pricing, GST/tax, print-to-PDF)
- Testimonials, FAQ, Founder, SEO (Sitemap, Robots, Redirects), Analytics (real visits only + GA4/GSC), Language Audit, Notifications, Settings, Security & Activity Logs.

## 5. Database Architecture
Normalized UTF-8 (`utf8mb4_unicode_ci`) relational schema provided in `/hostinger-php/database/schema.sql` covering all 18 entities with primary keys, unique slugs, foreign keys, and query indexes.

## 6. Security Plan
- No public admin registration; first-run owner setup locks permanently once completed.
- Salted password hashing (`scrypt` in Node preview / `password_hash(PASSWORD_BCRYPT)` in PHP 8+).
- Prepared statements (`PDO` with `ATTR_EMULATE_PREPARES => false`) preventing SQL injection.
- CSRF token verification, login & form IP rate limiting, magic-byte image upload verification (`finfo` + `getimagesize`), strict directory confinement, and output escaping preventing XSS.

## 7. Graphics & SEO Plan
- Custom-generated cohesive studio visuals matching `#0B1F4D` + `#FF7A00` + `#FFFFFF`.
- Owner can upload the official HK COMPUTERS logo directly via **Admin -> Media Library (Logo)** and click **Use as Official Site Logo**.
- Dynamic `<title>`, `<meta description>`, OpenGraph, Twitter Cards, canonical URLs, JSON-LD Schema (`Organization`, `WebSite`, `LocalBusiness`), `/sitemap.xml`, `/robots.txt`, and 301/302 Redirect Manager.

## 8. Deployment Plan
- Live interactive preview runs directly via Node.js/Express + Vite on port 3000.
- Hostinger Shared Hosting PHP 8+ / MySQL deployment artifacts live in `/hostinger-php/` accompanied by `/HOSTINGER_SETUP_HINDI.md`.
