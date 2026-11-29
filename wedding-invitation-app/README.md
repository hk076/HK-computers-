# HK Wedding Invitation Studio (Standalone Project)

This folder is a complete, standalone copy of the **Digital & Print Wedding Invitation Builder** extracted cleanly from the HK Computers website — with zero agency CMS or billing dependencies.

## What's Included
- **35+ Wedding Invitation Templates**: 5 Royal 3D Interactive Website templates, 10 Traditional Indian/Local Printed Card templates, 5 Indian Heritage Patrika Booklets, and Classic/Modern templates.
- **Background Wedding Music System**: All 8 studio MP3 audio tracks with smooth 3-second auto-fade and equalizer player.
- **Interactive Builder & Live Preview**: Bilingual (English / Hindi), custom colors, 3D text effects, multi-page editor, photo upload, and template customization locks.
- **Exact-Match PNG, JPG & Multi-Page PDF Export**.
- **Customer Accounts, Dashboard, Orders, UPI / Razorpay Checkout, RSVP, Blessings & Guest Manager**.
- **Public Shareable Links**: `/invite/:slug` and `/w/:slug`.
- **Standalone Wedding Admin Panel (`/admin`)** including the full **Template Code Studio** (HTML/CSS/JS/JSON/SVG IDE, sandboxed multi-device preview, asset uploads, automatic backups, version diffs, and one-click rollback).

## Run Locally or Deploy as a Separate New Project

```bash
cd wedding-invitation-app
npm install
npm run dev
```

Open `http://localhost:3000`:
- `/` — Wedding Invitation Marketplace & Showcase
- `/wedding-invitations/builder` (or `/builder`) — Interactive Invitation Builder
- `/wedding-invitations/dashboard` (or `/dashboard`) — Customer Dashboard
- `/invite/:slug` — Public Guest Invitation Page
- `/admin` — Wedding Admin Panel & Template Code Studio (First-run admin account setup on first visit)

## Production Build & Start

```bash
npm run build
npm start
```
