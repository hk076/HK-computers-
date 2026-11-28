-- =============================================================================
-- HK COMPUTERS — Digital Wedding Invitation Builder MySQL Schema (InnoDB)
-- Additive migration for Hostinger Shared Hosting (PHP 8+ / MySQL 8 / MariaDB)
-- Safe to run on existing HK COMPUTERS database (CREATE TABLE IF NOT EXISTS)
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Customer Accounts (Separate from Admin Users)
CREATE TABLE IF NOT EXISTS wedding_users (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(24) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_wedding_users_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Invitation Categories
CREATE TABLE IF NOT EXISTS wedding_categories (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  slug VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL,
  tagline VARCHAR(200) NOT NULL DEFAULT '',
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Wedding Templates (15+ Culturally Distinct Templates)
CREATE TABLE IF NOT EXISTS wedding_templates (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL,
  tier VARCHAR(24) NOT NULL DEFAULT 'premium',
  featured TINYINT(1) NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  tagline VARCHAR(200) NOT NULL DEFAULT '',
  description TEXT NULL,
  layout_style VARCHAR(120) NOT NULL DEFAULT 'Editorial Layout',
  primary_color VARCHAR(16) NOT NULL DEFAULT '#7F1D1D',
  secondary_color VARCHAR(16) NOT NULL DEFAULT '#D4AF37',
  canvas_color VARCHAR(16) NOT NULL DEFAULT '#FFF9F2',
  text_color VARCHAR(16) NOT NULL DEFAULT '#2B0D0D',
  thumbnail_url VARCHAR(500) NOT NULL DEFAULT '',
  blessing_text VARCHAR(180) NOT NULL DEFAULT '',
  default_language VARCHAR(32) NOT NULL DEFAULT 'English',
  sections_json JSON NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_wedding_tpl_cat_active (category, active),
  INDEX idx_wedding_tpl_featured (featured)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Template Section Definitions (Extensible per template)
CREATE TABLE IF NOT EXISTS wedding_template_sections (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  template_id VARCHAR(40) NOT NULL,
  section_key VARCHAR(48) NOT NULL,
  label VARCHAR(80) NOT NULL,
  enabled_by_default TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_wtpl_sec_tpl FOREIGN KEY (template_id) REFERENCES wedding_templates(id) ON DELETE CASCADE,
  UNIQUE KEY uq_tpl_section (template_id, section_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Configurable Pricing Packages & Hosting Durations
CREATE TABLE IF NOT EXISTS wedding_packages (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  tier VARCHAR(24) NOT NULL UNIQUE,
  name VARCHAR(60) NOT NULL,
  subtitle VARCHAR(180) NOT NULL DEFAULT '',
  price_inr INT UNSIGNED NOT NULL DEFAULT 499,
  duration_days INT UNSIGNED NOT NULL DEFAULT 30,
  popular TINYINT(1) NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  features_json JSON NOT NULL,
  allow_gallery TINYINT(1) NOT NULL DEFAULT 1,
  allow_countdown TINYINT(1) NOT NULL DEFAULT 1,
  allow_maps TINYINT(1) NOT NULL DEFAULT 1,
  allow_qr TINYINT(1) NOT NULL DEFAULT 1,
  allow_rsvp TINYINT(1) NOT NULL DEFAULT 0,
  allow_guest_wishes TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Customer & Demo Wedding Invitations
CREATE TABLE IF NOT EXISTS wedding_invitations (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  user_id VARCHAR(40) NULL,
  template_id VARCHAR(40) NOT NULL,
  template_slug VARCHAR(80) NOT NULL,
  category VARCHAR(40) NOT NULL DEFAULT 'hindu',
  package_id VARCHAR(40) NOT NULL DEFAULT 'wpkg-premium',
  status VARCHAR(24) NOT NULL DEFAULT 'draft',
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  groom_name VARCHAR(120) NOT NULL,
  bride_name VARCHAR(120) NOT NULL,
  groom_parents VARCHAR(180) NOT NULL DEFAULT '',
  bride_parents VARCHAR(180) NOT NULL DEFAULT '',
  groom_grandparents VARCHAR(180) NOT NULL DEFAULT '',
  bride_grandparents VARCHAR(180) NOT NULL DEFAULT '',
  family_welcome_message TEXT NULL,
  blessing_header VARCHAR(180) NOT NULL DEFAULT '',
  wedding_date DATE NOT NULL,
  wedding_time VARCHAR(32) NOT NULL DEFAULT '19:00',
  venue_name VARCHAR(180) NOT NULL DEFAULT '',
  venue_address VARCHAR(300) NOT NULL DEFAULT '',
  venue_city VARCHAR(80) NOT NULL DEFAULT '',
  google_maps_url VARCHAR(500) NOT NULL DEFAULT '',
  contact_phone VARCHAR(30) NOT NULL DEFAULT '',
  whatsapp_number VARCHAR(30) NOT NULL DEFAULT '',
  language VARCHAR(32) NOT NULL DEFAULT 'English',
  custom_primary_color VARCHAR(16) NULL,
  custom_secondary_color VARCHAR(16) NULL,
  couple_photo_url VARCHAR(500) NOT NULL DEFAULT '',
  groom_photo_url VARCHAR(500) NOT NULL DEFAULT '',
  bride_photo_url VARCHAR(500) NOT NULL DEFAULT '',
  enable_opening_screen TINYINT(1) NOT NULL DEFAULT 1,
  enable_countdown TINYINT(1) NOT NULL DEFAULT 1,
  enable_gallery TINYINT(1) NOT NULL DEFAULT 1,
  enable_maps TINYINT(1) NOT NULL DEFAULT 1,
  enable_rsvp TINYINT(1) NOT NULL DEFAULT 1,
  enable_guest_wishes TINYINT(1) NOT NULL DEFAULT 1,
  enable_qr TINYINT(1) NOT NULL DEFAULT 1,
  views_count INT UNSIGNED NOT NULL DEFAULT 0,
  published_at DATETIME NULL,
  expires_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_winv_user (user_id),
  INDEX idx_winv_status_exp (status, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Dynamic Wedding Events (Haldi, Mehendi, Sangeet, Nikah, Walima, Ceremony, Reception)
CREATE TABLE IF NOT EXISTS wedding_invitation_events (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  invitation_id VARCHAR(40) NOT NULL,
  title VARCHAR(120) NOT NULL,
  event_date VARCHAR(32) NOT NULL DEFAULT '',
  event_time VARCHAR(32) NOT NULL DEFAULT '',
  venue VARCHAR(180) NOT NULL DEFAULT '',
  address VARCHAR(280) NOT NULL DEFAULT '',
  dress_code VARCHAR(120) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_wevt_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  INDEX idx_wevt_inv (invitation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Wedding Photo Gallery Items
CREATE TABLE IF NOT EXISTS wedding_invitation_photos (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  invitation_id VARCHAR(40) NOT NULL,
  url VARCHAR(500) NOT NULL,
  caption VARCHAR(180) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_wpho_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  INDEX idx_wpho_inv (invitation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Wedding Orders (9-State Lifecycle)
CREATE TABLE IF NOT EXISTS wedding_orders (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  user_id VARCHAR(40) NOT NULL,
  invitation_id VARCHAR(40) NOT NULL,
  template_id VARCHAR(40) NOT NULL,
  package_id VARCHAR(40) NOT NULL,
  package_name VARCHAR(60) NOT NULL,
  amount_inr INT UNSIGNED NOT NULL,
  duration_days INT UNSIGNED NOT NULL DEFAULT 90,
  order_status VARCHAR(32) NOT NULL DEFAULT 'awaiting_payment',
  payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
  payment_gateway VARCHAR(24) NOT NULL DEFAULT 'manual_upi',
  admin_notes VARCHAR(500) NOT NULL DEFAULT '',
  expires_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_word_user FOREIGN KEY (user_id) REFERENCES wedding_users(id) ON DELETE CASCADE,
  CONSTRAINT fk_word_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  INDEX idx_word_status (order_status, payment_status),
  INDEX idx_word_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Payment Transactions (Razorpay Verified + Manual UPI UTR)
CREATE TABLE IF NOT EXISTS wedding_payments (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  order_id VARCHAR(40) NOT NULL,
  user_id VARCHAR(40) NOT NULL,
  gateway VARCHAR(24) NOT NULL,
  amount_inr INT UNSIGNED NOT NULL,
  currency VARCHAR(8) NOT NULL DEFAULT 'INR',
  transaction_id VARCHAR(120) NOT NULL DEFAULT '',
  razorpay_order_id VARCHAR(120) NULL,
  razorpay_payment_id VARCHAR(120) NULL,
  upi_utr_number VARCHAR(64) NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'awaiting_verification',
  notes VARCHAR(400) NOT NULL DEFAULT '',
  verified_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_wpay_order FOREIGN KEY (order_id) REFERENCES wedding_orders(id) ON DELETE CASCADE,
  INDEX idx_wpay_order (order_id),
  INDEX idx_wpay_utr (upi_utr_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Guest RSVPs
CREATE TABLE IF NOT EXISTS wedding_rsvps (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  invitation_id VARCHAR(40) NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL DEFAULT '',
  attending VARCHAR(16) NOT NULL DEFAULT 'yes',
  guests_count TINYINT UNSIGNED NOT NULL DEFAULT 1,
  message VARCHAR(400) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_wrsvp_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  INDEX idx_wrsvp_inv (invitation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Guest Wishes / Blessings Wall
CREATE TABLE IF NOT EXISTS wedding_guest_messages (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  invitation_id VARCHAR(40) NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  relation VARCHAR(80) NOT NULL DEFAULT '',
  message VARCHAR(500) NOT NULL,
  approved TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_wmsg_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  INDEX idx_wmsg_inv (invitation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Wedding Module Settings (Single Row Config)
CREATE TABLE IF NOT EXISTS wedding_settings (
  id TINYINT UNSIGNED NOT NULL PRIMARY KEY DEFAULT 1,
  brand_title VARCHAR(140) NOT NULL DEFAULT 'HK COMPUTERS Digital Wedding Invitations',
  whatsapp_number VARCHAR(30) NOT NULL DEFAULT '917400740765',
  support_email VARCHAR(140) NOT NULL DEFAULT 'info@hkcomputers.in',
  upi_id VARCHAR(100) NOT NULL DEFAULT 'hkcomputers@upi',
  upi_payee_name VARCHAR(100) NOT NULL DEFAULT 'HK COMPUTERS',
  razorpay_enabled TINYINT(1) NOT NULL DEFAULT 0,
  razorpay_key_id VARCHAR(100) NOT NULL DEFAULT '',
  manual_upi_enabled TINYINT(1) NOT NULL DEFAULT 1,
  auto_publish_on_verified_payment TINYINT(1) NOT NULL DEFAULT 0,
  public_base_url VARCHAR(240) NOT NULL DEFAULT 'https://hkcomputers.in',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- IDEMPOTENT SEED DATA
-- =============================================================================

INSERT IGNORE INTO wedding_settings (id) VALUES (1);

INSERT IGNORE INTO wedding_categories (id, slug, name, tagline, active, sort_order) VALUES
('wcat-hindu', 'hindu', 'Hindu Wedding Invitations', 'Sacred Vedic motifs, royal mandap arches, and auspicious red & gold palettes.', 1, 1),
('wcat-muslim', 'muslim', 'Muslim Wedding Invitations', 'Mughal emerald arches, crescent gold filigree, and graceful Bismillah calligraphy.', 1, 2),
('wcat-christian', 'christian', 'Christian Wedding Invitations', 'Ivory botanical conservatories, cathedral alabaster, and romantic vow typography.', 1, 3),
('wcat-other', 'other', 'Modern & Custom Celebrations', 'Editorial minimal & destination wedding invitations tailored for any ceremony.', 1, 4);

INSERT IGNORE INTO wedding_packages (id, tier, name, subtitle, price_inr, duration_days, popular, active, features_json, allow_gallery, allow_countdown, allow_maps, allow_qr, allow_rsvp, allow_guest_wishes, sort_order) VALUES
('wpkg-basic', 'basic', 'Basic', 'Clean digital invitation card for intimate celebrations.', 499, 30, 0, 1, '["1 Premium Wedding Template","30 Days Live Hosting","Mobile-First Design","Couple Details & Up to 2 Events","Venue & Google Maps Link","WhatsApp Share & QR Code"]', 0, 1, 1, 1, 0, 0, 1),
('wpkg-premium', 'premium', 'Premium', 'Most popular choice for Indian family weddings with RSVP & gallery.', 999, 90, 1, 1, '["Access to All 15 Culturally Crafted Templates","90 Days Live Hosting","Interactive Opening Curtain Screen","Unlimited Ceremony Events & Photo Gallery","Real-Time Countdown + Google Maps","Guest RSVP Form & Blessings Wall","Downloadable High-Res QR Code"]', 1, 1, 1, 1, 1, 1, 2),
('wpkg-royal', 'royal', 'Royal', 'Extended hosting, bilingual setup, and priority HK Computers assistance.', 1499, 180, 0, 1, '["Everything in Premium Plan","180 Days Live Hosting","Custom Brand Color & Language Setup","Priority WhatsApp Design Assistance","Up to 2 Free Content Revisions","Dedicated Custom Slug URL"]', 1, 1, 1, 1, 1, 1, 3),
('wpkg-luxury', 'luxury', 'Luxury', 'Full-year wedding keepsake microsite with concierge customization.', 2499, 365, 0, 1, '["Everything in Royal Plan","365 Days Full-Year Keepsake Hosting","Dedicated Concierge Photo & Layout Polish","Unlimited Revisions Before Wedding Day","VIP Admin Publishing & RSVP Export Support"]', 1, 1, 1, 1, 1, 1, 4);

INSERT IGNORE INTO wedding_templates (id, slug, name, category, tier, featured, active, tagline, description, layout_style, primary_color, secondary_color, canvas_color, text_color, blessing_text, default_language, sort_order) VALUES
('wtpl-1', 'royal-red-gold', 'Rajwada Royale', 'hindu', 'royal', 1, 1, 'Imperial sindoor crimson, sculpted palace arch & 24k zari filigree', 'Traditional royal Indian wedding invitation featuring an ornate scalloped mandap arch, deep sindoor crimson, and luminous gold borders.', 'Palace Arch Frame', '#7F1D1D', '#C6A15B', '#FAF7F2', '#241B19', '॥ श्री गणेशाय नमः ॥', 'Hinglish', 1),
('wtpl-2', 'traditional-ganesh-blessings', 'Ganesh Blessings', 'hindu', 'basic', 1, 1, 'Sacred Shree Ganesh mandala crest & warm vermilion parchment', 'Sacred saffron and maroon heritage card opening with Shri Ganeshaya Namah, temple kalash borders, and warm parchment surfaces.', 'Sacred Mandala Crest', '#9A3412', '#C6A15B', '#FFFBF2', '#2E160B', 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ', 'Hindi', 2),
('wtpl-3', 'floral-elegance', 'Floral Romance', 'hindu', 'premium', 1, 1, 'Blush English roses, ivory jasmine & sunlit asymmetric editorial', 'Asymmetric watercolor rose and lotus blooms layered over alabaster silk with refined serif typography.', 'Asymmetric Botanical', '#9D174D', '#C6A15B', '#FCF6F5', '#361823', 'शुभ विवाह निमंत्रण', 'English', 3),
('wtpl-4', 'minimal-modern', 'Modern Minimal', 'hindu', 'premium', 0, 1, 'Architectural warm ivory, fine hairlines & quiet luxury grid', 'Ultra-clean modern Indian wedding layout with generous whitespace, delicate gold hairline rules, and editorial date display.', 'Minimalist Editorial Grid', '#241B19', '#C6A15B', '#FAF7F2', '#241B19', 'With the blessings of our elders', 'English', 4),
('wtpl-5', 'rajwada-royal-wedding', 'Maharaja Palace', 'hindu', 'luxury', 1, 1, 'Udaipur jharokha twilight suite in dark royal plum & burnished gold', 'Opulent Rajasthan royal invitation framed inside a carved jharokha arch with jewel-toned plum and antique gold accents.', 'Rajwada Jharokha Arch', '#3D0F24', '#DFB664', '#1B0B14', '#FBF3E4', '॥ पधारो म्हारे देश · शुभ विवाह ॥', 'Hinglish', 5),
('wtpl-6', 'emerald-nikah', 'Emerald Nikah', 'muslim', 'royal', 1, 1, 'Deep Mughal emerald arch & antique gold Bismillah calligraphy', 'Regal Islamic Nikah invitation featuring a pointed Mughal arch, geometric jali lattice, and warm antique gold framing.', 'Mughal Pointed Arch', '#153B34', '#C6A15B', '#0C2621', '#F5F0E3', 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'Urdu + English', 6),
('wtpl-7', 'crescent-gold', 'Crescent Royale', 'muslim', 'luxury', 1, 1, 'Celestial obsidian night, golden crescent moon & glowing fanoos', 'Enchanting evening Nikah & Walima design with glowing golden crescent, hanging Moroccan fanoos lanterns, and starlight accents.', 'Starlit Crescent Canopy', '#131D33', '#E6BD63', '#0A0F1D', '#F8F4E8', 'In the name of Allah, the Most Gracious, the Most Merciful', 'English', 7),
('wtpl-8', 'floral-nikah', 'Floral Nikah', 'muslim', 'premium', 0, 1, 'Ivory jasmine botanicals, soft sage & delicate gold wreath', 'Soft garden Nikah invitation combining pastel sage arches, delicate rose sprigs, and peaceful poetic typography.', 'Botanical Medallion', '#1E4D38', '#C6A15B', '#F8FAF6', '#1B2B21', 'Bismillah-ir-Rahman-ir-Rahim', 'English', 8),
('wtpl-9', 'arabesque-elegance', 'Arabesque Luxury', 'muslim', 'premium', 0, 1, 'Geometric Islamic star lattice & royal teal-ivory dual schedule', 'Timeless royal teal and burnished gold arabesque medallion frame celebrating heritage and sacred union.', 'Arabesque Star Medallion', '#134652', '#C6A15B', '#F6F8F7', '#12292E', 'And We created you in pairs — Surah An-Naba 78:8', 'English', 9),
('wtpl-10', 'noor', 'Noor', 'muslim', 'basic', 0, 1, 'Sunlit pearl parchment, champagne arch & serene luminous minimalism', 'Radiant luxury Nikah website bathed in pearl-white light, soft champagne sunrays, and poetic minimal grace.', 'Luminous Noor Frame', '#8B622C', '#C6A15B', '#FAF7F2', '#2B2118', 'نُور · Nikah Ceremony', 'Urdu + English', 10),
('wtpl-11', 'ivory-garden', 'Ivory Garden', 'christian', 'premium', 1, 1, 'Sunlit conservatory altar, olive sprigs & warm linen editorial', 'Romantic sunlit garden wedding invitation framed in delicate olive leaves, warm ivory linen, and classic serif script.', 'Botanical Conservatory', '#3B5228', '#B38E4D', '#FAF8F3', '#22271D', 'Two souls, one heart · 1 Corinthians 13:4–7', 'English', 11),
('wtpl-12', 'midnight-elegance', 'Midnight Elegance', 'christian', 'luxury', 1, 1, 'Black-tie midnight navy, crystal candlelight & champagne monogram', 'Formal evening church & ballroom wedding invite with deep midnight velvet canvas, crest monogram, and champagne lines.', 'Midnight Crest Monogram', '#111D38', '#D6B97B', '#091124', '#F3F4F6', 'Together with their families, invite you to celebrate their Holy Matrimony', 'English', 12),
('wtpl-13', 'white-roses', 'White Roses', 'christian', 'royal', 0, 1, 'Alabaster cathedral arch, soft dove-gray & delicate white rose garland', 'Graceful traditional church wedding design featuring fine cross emblem, white rose corners, and timeless dove-grey typography.', 'Cathedral Alabaster', '#57504A', '#C6A15B', '#FFFFFF', '#292524', 'Therefore what God has joined together, let no one separate', 'English', 13),
('wtpl-14', 'beach-wedding', 'Beach Wedding', 'christian', 'basic', 0, 1, 'Goa sunset azure horizon, champagne linen & breezy destination cards', 'Breezy destination beach wedding invitation inspired by Goa coastlines with ocean teal, warm sand, and wave dividers.', 'Coastal Horizon Arch', '#0E5B7D', '#C98A3A', '#F6F9FB', '#122B3B', 'Love by the shore · Destination Wedding', 'English', 14),
('wtpl-15', 'modern-vows', 'Modern Vows', 'christian', 'premium', 1, 1, 'Vogue-inspired full-bleed cover, bold editorial serif & monochrome luxury', 'Contemporary magazine-cover wedding microsite with bold display serif headline, monochrome contrast, and editorial timeline.', 'Editorial Magazine Cover', '#1C1917', '#C6A15B', '#FAF7F2', '#1C1917', 'I have found the one whom my soul loves', 'English', 15);

-- =============================================================================
-- STUDIO UPGRADE ADDITIVE TABLES & MIGRATION (Non-Destructive)
-- =============================================================================

-- 14. Configurable Wedding Add-ons
CREATE TABLE IF NOT EXISTS wedding_addons (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(280) NOT NULL DEFAULT '',
  price_inr INT UNSIGNED NOT NULL DEFAULT 199,
  category VARCHAR(32) NOT NULL DEFAULT 'design',
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Discount & Promo Coupons
CREATE TABLE IF NOT EXISTS wedding_coupons (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  description VARCHAR(180) NOT NULL DEFAULT '',
  discount_type VARCHAR(16) NOT NULL DEFAULT 'percent',
  discount_value INT UNSIGNED NOT NULL DEFAULT 10,
  min_order_inr INT UNSIGNED NOT NULL DEFAULT 0,
  max_discount_inr INT UNSIGNED NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  expires_at DATETIME NULL,
  usage_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Admin-Verified Genuine Testimonials (Strictly empty by default)
CREATE TABLE IF NOT EXISTS wedding_testimonials (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  couple_name VARCHAR(120) NOT NULL,
  city VARCHAR(80) NOT NULL DEFAULT '',
  template_name VARCHAR(80) NOT NULL DEFAULT '',
  quote VARCHAR(440) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Dynamic Landing Page FAQs
CREATE TABLE IF NOT EXISTS wedding_faqs (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  question VARCHAR(220) NOT NULL,
  answer TEXT NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Additive column upgrades (MariaDB 10.3+ / MySQL 8 compatible via IF NOT EXISTS on Hostinger MariaDB)
ALTER TABLE wedding_templates
  ADD COLUMN IF NOT EXISTS badge VARCHAR(32) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS default_opening VARCHAR(32) NOT NULL DEFAULT 'envelope';

ALTER TABLE wedding_invitations
  ADD COLUMN IF NOT EXISTS wedding_title VARCHAR(160) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS secondary_photo_url VARCHAR(500) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS opening_style VARCHAR(32) NOT NULL DEFAULT 'envelope',
  ADD COLUMN IF NOT EXISTS typography_style VARCHAR(32) NOT NULL DEFAULT 'editorial',
  ADD COLUMN IF NOT EXISTS background_style VARCHAR(32) NOT NULL DEFAULT 'silk',
  ADD COLUMN IF NOT EXISTS venue_directions VARCHAR(320) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS music_enabled TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS music_track VARCHAR(80) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS rsvp_questions_json JSON NULL;

ALTER TABLE wedding_orders
  ADD COLUMN IF NOT EXISTS addons_json JSON NULL,
  ADD COLUMN IF NOT EXISTS subtotal_inr INT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(32) NULL,
  ADD COLUMN IF NOT EXISTS discount_inr INT UNSIGNED NOT NULL DEFAULT 0;

ALTER TABLE wedding_rsvps
  ADD COLUMN IF NOT EXISTS selected_events_json JSON NULL,
  ADD COLUMN IF NOT EXISTS custom_answers_json JSON NULL;

ALTER TABLE wedding_settings
  ADD COLUMN IF NOT EXISTS landing_json JSON NULL;

-- Idempotent Add-ons & FAQ Seeds (Zero fake testimonials seeded)
INSERT IGNORE INTO wedding_addons (id, slug, name, description, price_inr, category, active, sort_order) VALUES
('wadd-custom-domain', 'custom-domain-setup', 'Custom Domain Setup', 'Connect your own wedding domain (e.g. aaravwedsananya.in) with SSL.', 799, 'hosting', 1, 1),
('wadd-photo-retouch', 'professional-photo-retouch', 'Couple Portrait Retouching', 'Color grading and editorial framing for up to 6 couple & family photos.', 349, 'media', 1, 2),
('wadd-bilingual', 'extra-language-edition', 'Extra Regional Language Copy', 'Add Hindi, Marathi, Gujarati, or Urdu ceremonial phrasing alongside English.', 299, 'content', 1, 3),
('wadd-video-invite', 'whatsapp-video-teaser', 'WhatsApp Teaser Video Card', 'Matching 25-second vertical 9:16 save-the-date video for WhatsApp Status.', 599, 'media', 1, 4),
('wadd-extended-hosting', 'extended-hosting-180', 'Extended +180 Days Hosting', 'Keep your wedding memories and guest wishes online 6 extra months.', 399, 'hosting', 1, 5),
('wadd-custom-monogram', 'bespoke-couple-monogram', 'Bespoke Gold Crest Monogram', 'Custom hand-crafted initials crest displayed on your envelope seal & cover.', 249, 'design', 1, 6),
('wadd-concierge-setup', 'express-concierge-setup', 'Express 6-Hour Concierge Setup', 'Our design team enters all ceremonies, maps, and photos for you via WhatsApp.', 499, 'content', 1, 7),
('wadd-print-qr-standee', 'printable-qr-table-card', 'Printable Venue QR Standee (PDF)', 'High-resolution print-ready gold foil QR card for reception welcome tables.', 199, 'design', 1, 8);

INSERT IGNORE INTO wedding_faqs (id, question, answer, active, sort_order) VALUES
('wfaq-1', 'How quickly will my digital wedding invitation go live?', 'Once your payment is verified, your custom /w/your-names invitation link is reviewed and published within 2 to 12 hours (instant auto-publish when enabled for verified Razorpay payments).', 1, 1),
('wfaq-2', 'Can I edit ceremony timings, venue details, or photos after ordering?', 'Yes. You can update couple names, ceremony schedule, Google Maps link, and photos directly from your Customer Dashboard anytime before your wedding.', 1, 2),
('wfaq-3', 'Do my guests need to install any app to view the invitation or RSVP?', 'No app is required. Your invitation opens smoothly in any mobile or desktop browser directly from WhatsApp, SMS, or scanning the QR code.', 1, 3),
('wfaq-4', 'How long does the wedding invitation stay online?', 'Hosting validity depends on your selected package (30 to 365 days), and you can add +180 days extended hosting or renew anytime from your dashboard.', 1, 4),
('wfaq-5', 'What payment methods are supported?', 'We support Razorpay (UPI, Cards, NetBanking) when enabled, plus Manual UPI QR with UTR verification checked by our HK Computers team.', 1, 5);

-- =============================================================================
-- PERSONALIZED GUEST INVITATION, SECURE TOKENS & REMINDERS MIGRATION (SAFE ADDITIVE)
-- Preserves all existing customer data; uses InnoDB + Foreign Keys + utf8mb4
-- =============================================================================

ALTER TABLE wedding_packages
  ADD COLUMN IF NOT EXISTS allow_personalized_guests TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS allow_guest_reminders TINYINT(1) NOT NULL DEFAULT 0;

UPDATE wedding_packages
  SET allow_personalized_guests = 1, allow_guest_reminders = 1
  WHERE tier IN ('royal', 'luxury');

ALTER TABLE wedding_invitations
  ADD COLUMN IF NOT EXISTS bilingual_enabled TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS invitation_message_en VARCHAR(450) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS invitation_message_hi VARCHAR(450) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS greeting_style VARCHAR(32) NOT NULL DEFAULT 'warm_english';

ALTER TABLE wedding_settings
  ADD COLUMN IF NOT EXISTS guest_management_json JSON NULL;

-- 18. Personalized Invitation Guests (Customer-Owned Private Guest List)
CREATE TABLE IF NOT EXISTS invitation_guests (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  invitation_id VARCHAR(40) NOT NULL,
  user_id VARCHAR(40) NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  family_name VARCHAR(120) NOT NULL DEFAULT '',
  whatsapp_number VARCHAR(24) NOT NULL,
  address VARCHAR(280) NULL,
  category VARCHAR(24) NOT NULL DEFAULT 'family',
  notes VARCHAR(360) NULL,
  language VARCHAR(32) NOT NULL DEFAULT 'Hindi',
  greeting_style VARCHAR(32) NOT NULL DEFAULT 'royal_hindi',
  invitation_status VARCHAR(24) NOT NULL DEFAULT 'ready',
  manual_delivered TINYINT(1) NOT NULL DEFAULT 0,
  sent_at DATETIME NULL,
  rsvp_status VARCHAR(24) NOT NULL DEFAULT 'pending',
  rsvp_guest_count TINYINT UNSIGNED NULL,
  rsvp_at DATETIME NULL,
  reminder_date DATE NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_iguest_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  CONSTRAINT fk_iguest_user FOREIGN KEY (user_id) REFERENCES wedding_users(id) ON DELETE CASCADE,
  INDEX idx_iguest_inv (invitation_id, invitation_status),
  INDEX idx_iguest_rsvp (invitation_id, rsvp_status),
  INDEX idx_iguest_cat (invitation_id, category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. Opaque Cryptographic Guest Invitation Tokens (Never Exposes Sequential IDs)
CREATE TABLE IF NOT EXISTS invitation_guest_tokens (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  guest_id VARCHAR(40) NOT NULL,
  invitation_id VARCHAR(40) NOT NULL,
  token VARCHAR(64) NOT NULL UNIQUE,
  revoked TINYINT(1) NOT NULL DEFAULT 0,
  open_count INT UNSIGNED NOT NULL DEFAULT 0,
  last_opened_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at DATETIME NULL,
  CONSTRAINT fk_igtok_guest FOREIGN KEY (guest_id) REFERENCES invitation_guests(id) ON DELETE CASCADE,
  CONSTRAINT fk_igtok_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  INDEX idx_igtok_lookup (invitation_id, token, revoked)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. Guest-to-Event Mapping (Selective Ceremony Invitations)
CREATE TABLE IF NOT EXISTS invitation_guest_events (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  guest_id VARCHAR(40) NOT NULL,
  event_id VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_igevt_guest FOREIGN KEY (guest_id) REFERENCES invitation_guests(id) ON DELETE CASCADE,
  CONSTRAINT fk_igevt_event FOREIGN KEY (event_id) REFERENCES wedding_invitation_events(id) ON DELETE CASCADE,
  UNIQUE KEY uq_guest_event (guest_id, event_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. Token-Linked Guest RSVPs (Backwards-compatible with wedding_rsvps)
CREATE TABLE IF NOT EXISTS invitation_rsvps (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  invitation_id VARCHAR(40) NOT NULL,
  guest_id VARCHAR(40) NULL,
  guest_token_id VARCHAR(40) NULL,
  guest_name VARCHAR(120) NOT NULL,
  guest_phone VARCHAR(24) NOT NULL DEFAULT '',
  attendance VARCHAR(24) NOT NULL DEFAULT 'attending',
  guest_count TINYINT UNSIGNED NOT NULL DEFAULT 1,
  selected_events_json JSON NULL,
  custom_answers_json JSON NULL,
  message VARCHAR(400) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_irsvp_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  CONSTRAINT fk_irsvp_guest FOREIGN KEY (guest_id) REFERENCES invitation_guests(id) ON DELETE SET NULL,
  INDEX idx_irsvp_inv (invitation_id, attendance),
  INDEX idx_irsvp_guest (guest_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 22. Guest Follow-Up & Event Reminders
CREATE TABLE IF NOT EXISTS invitation_reminders (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  invitation_id VARCHAR(40) NOT NULL,
  guest_id VARCHAR(40) NOT NULL,
  user_id VARCHAR(40) NOT NULL,
  reminder_type VARCHAR(32) NOT NULL DEFAULT 'rsvp_followup',
  reminder_date DATE NOT NULL,
  reminder_time VARCHAR(16) NOT NULL DEFAULT '10:00',
  notes VARCHAR(320) NULL,
  message TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending',
  completed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_irem_inv FOREIGN KEY (invitation_id) REFERENCES wedding_invitations(id) ON DELETE CASCADE,
  CONSTRAINT fk_irem_guest FOREIGN KEY (guest_id) REFERENCES invitation_guests(id) ON DELETE CASCADE,
  CONSTRAINT fk_irem_user FOREIGN KEY (user_id) REFERENCES wedding_users(id) ON DELETE CASCADE,
  INDEX idx_irem_due (user_id, status, reminder_date),
  INDEX idx_irem_inv (invitation_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 23. Safe Additive Migration — Real Indian Wedding Card Booklet & Heritage Patrika Fields
ALTER TABLE wedding_invitations
  ADD COLUMN IF NOT EXISTS booklet_mode TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS traditional_motif VARCHAR(40) NULL,
  ADD COLUMN IF NOT EXISTS ganesh_vandana TEXT NULL,
  ADD COLUMN IF NOT EXISTS closing_blessing TEXT NULL,
  ADD COLUMN IF NOT EXISTS guest_address_line VARCHAR(200) NULL,
  ADD COLUMN IF NOT EXISTS hindi_writing_style VARCHAR(40) NULL,
  ADD COLUMN IF NOT EXISTS family_details_json JSON NULL;

ALTER TABLE wedding_templates
  ADD COLUMN IF NOT EXISTS hindi_name VARCHAR(160) NULL,
  ADD COLUMN IF NOT EXISTS collection_slug VARCHAR(40) NOT NULL DEFAULT 'classic',
  ADD COLUMN IF NOT EXISTS default_motif VARCHAR(40) NULL,
  ADD COLUMN IF NOT EXISTS default_booklet_mode TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS artwork_url VARCHAR(500) NULL;

-- Seed 5 Real Indian Printed Wedding Card Inspired Templates (Idempotent)
INSERT IGNORE INTO wedding_templates
  (id, slug, name, hindi_name, collection_slug, category_slug, tier, featured, active, tagline, description, layout_style, primary_color, secondary_color, canvas_color, text_color, blessing_text, default_language, default_motif, default_booklet_mode, sort_order)
VALUES
  ('wtpl-shubh-vivah-patrika', 'shubh-vivah-patrika', 'Shubh Vivah Patrika', 'शुभ विवाह पत्रिका', 'indian_heritage', 'hindu', 'premium', 1, 1, 'Royal sindoor maroon velvet, 24k gold Shree Ganesh medallion & printed booklet craft', 'Authentic digital tribute to classic Indian printed Vivah Patrika booklets with Ganesh Vandana cover, zari borders, 8 Hindi ceremonies, and family pages.', 'Printed Patrika Booklet · Red & Gold Zari', '#7B1120', '#D4A84B', '#FDF7EC', '#2B1316', '॥ श्री गणेशाय नमः ॥', 'Hindi', 'ganesh', 1, 51),
  ('wtpl-rajwadi-kankotri', 'rajwadi-kankotri', 'Rajwadi Royal Kankotri', 'रजवाड़ी शाही कंकु पत्रिका', 'indian_heritage', 'hindu', 'royal', 1, 1, 'Hand-painted Rajasthani mandap miniature, peacock border & imperial gold parchment', 'Heirloom Marwari and Udaipur printed Kankotri folder with traditional bride & groom mandap illustration, family tree, and Rajasthani wording.', 'Miniature Kankotri · Heritage Folder', '#8B1E24', '#C89B3C', '#FBF4E4', '#2D1610', '॥ श्री गणेशाय नमः · पधारो म्हारे देश ॥', 'Hindi', 'couple_illustration', 1, 52),
  ('wtpl-malwi-mangal-patrika', 'malwi-mangal-patrika', 'Malwi Mangal Patrika', 'मालवी मंगल पत्रिका', 'indian_heritage', 'hindu', 'basic', 1, 1, 'Handmade cotton paper, auspicious Swastik Kalash, temple bells & kumkum lotus border', 'Crafted for Ujjain, Badnagar, Indore, and Malwa families with Mangal Kalash artwork, Darshanabhilashi & Vineet family listing, and Malwi wording.', 'Handmade Kankotri · Kalash & Kumkum', '#A32018', '#C98A2C', '#FBF6EA', '#2E160D', '॥ श्री महाकालेश्वराय नमः · श्री गणेशाय नमः ॥', 'Hindi', 'kalash', 1, 53),
  ('wtpl-mayur-shehnai-booklet', 'mayur-shehnai-booklet', 'Mayur & Shehnai Utsav', 'मयूर एवं शहनाई उत्सव', 'indian_heritage', 'hindu', 'royal', 1, 1, 'Royal peacock teal & wine silk with embossed golden shehnai & mor pankh artistry', 'Regal Indian wedding booklet dressed in jewel-toned peacock teal, deep burgundy velvet, and 24k gold paisley borders.', 'Jewel Silk Booklet · Peacock & Shehnai', '#5B112B', '#E1B75A', '#132A2E', '#FDF6E7', '॥ श्री गणेशाय नमः · शुभ परिणयोत्सव ॥', 'Hindi', 'peacock', 1, 54),
  ('wtpl-swarna-mandala-parinay', 'swarna-mandala-parinay', 'Swarna Mandala Parinay', 'स्वर्ण मंडल परिणय पत्रिका', 'indian_heritage', 'hindu', 'luxury', 1, 1, 'Textured cream parchment with embossed 24k gold mandala & festive marigold toran', 'Embossed golden sunburst mandala, ruby-gold corner vines, mango-leaf bandanwar toran, and complete Hindi/English bilingual support.', 'Embossed Mandala Parchment · Toran Frame', '#8A1C24', '#C59A3D', '#FAF5EA', '#2A1812', '॥ श्री गणेशाय नमः · मंगल परिणय ॥', 'Hinglish', 'mandala', 1, 55);

-- 24. Safe Additive Migration — 5 Premium Interactive Wedding Website Templates
ALTER TABLE wedding_invitations
  ADD COLUMN IF NOT EXISTS music_url VARCHAR(500) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS show_ganesh_vandana TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS story_milestones_json JSON NULL;

-- Seed 5 Interactive Wedding Website Templates (Idempotent)
INSERT IGNORE INTO wedding_templates
  (id, slug, name, hindi_name, collection_slug, category_slug, tier, featured, active, tagline, description, layout_style, primary_color, secondary_color, canvas_color, text_color, blessing_text, default_language, default_motif, default_booklet_mode, sort_order)
VALUES
  ('wtpl-royal-maroon-envelope', 'royal-maroon-envelope', 'Royal Maroon Envelope', 'शाही मैरून लिफाफा वेबसाइट', 'interactive_website', 'royal', 'luxury', 1, 1, 'Velvet burgundy envelope, antique gold & pearl seal, falling rose petals & vinyl player', 'Full-screen interactive velvet maroon envelope that opens with a golden wax seal animation into a multi-section royal wedding website with scalloped medallions, vinyl music player, countdown, RSVP, and polaroid gallery.', 'Interactive Velvet Envelope · Scalloped Royal', '#6D1122', '#D4A84B', '#FAF5EC', '#2A1318', '॥ श्री गणेशाय नमः · Together With Their Families ॥', 'Hinglish', 'ganesh', 0, 1),
  ('wtpl-floral-ivory-luxury', 'floral-ivory-luxury', 'Floral Ivory Luxury', 'फ्लोरल आइवरी लक्ज़री वेबसाइट', 'interactive_website', 'modern', 'premium', 1, 1, 'Warm ivory parchment, champagne gold typography & soft blush watercolor peonies', 'Botanical fine-art wedding website opening through a parting blush-peony veil into eight refined editorial sections with soft watercolor corners, timeline, maps, countdown, RSVP, and gallery.', 'Watercolor Botanical · Warm Ivory Luxury', '#9E5B6B', '#C9A25B', '#FCF9F4', '#2C2224', 'With Love & Blessings · सपरिवार सादर आमंत्रण', 'Hinglish', 'lotus', 0, 2),
  ('wtpl-royal-palace-wedding', 'royal-palace-wedding', 'Royal Palace Wedding', 'रॉयल पैलेस राजसी विवाह वेबसाइट', 'interactive_website', 'royal', 'royal', 1, 1, 'Dark emerald & antique gold carved palace gates with optional Ganesh Vandana banner', 'Grand Udaipur heritage palace experience with 3D swing-open carved emerald-and-gold darbar gates, optional Ganesh Vandana header, royal ceremonies, venue directions, RSVP, and gallery.', 'Carved Palace Gates · Emerald & Antique Gold', '#0B352D', '#E0B95B', '#081F1B', '#F8F0DE', '॥ श्री गणेशाय नमः · पधारो म्हारे देश ॥', 'Hinglish', 'ganesh', 0, 3),
  ('wtpl-modern-minimal-wedding', 'modern-minimal-wedding', 'Modern Minimal Wedding', 'मॉडर्न मिनिमल एलीगेंट वेबसाइट', 'interactive_website', 'modern', 'premium', 1, 1, 'Crisp editorial white, warm sand linen & architectural Swiss-inspired wedding grid', 'Gallery-grade modern minimal wedding website featuring a blind-debossed linen envelope reveal, crisp editorial schedule, live countdown, architectural RSVP form, and monochrome-gold gallery.', 'Editorial Minimalist · Crisp White & Warm Linen', '#3E3832', '#B59B74', '#FAF8F5', '#1C1917', 'Together With Their Families · सादर आमंत्रण', 'English', 'floral_arch', 0, 4),
  ('wtpl-cinematic-story-wedding', 'cinematic-story-wedding', 'Cinematic Story Wedding', 'सिनेमैटिक लव स्टोरी वेबसाइट', 'interactive_website', 'modern', 'luxury', 1, 1, 'Obsidian black & liquid champagne gold film opening with interactive Our Story chapters', 'Nine-chapter luxury wedding film website with cinematic curtain reveal, editable Our Story milestone timeline, couple showcase, events, countdown, venue directions, RSVP, gallery, and Thank You finale.', 'Cinematic Dark Gold · 9-Chapter Film Story', '#111114', '#DFB664', '#0B0B0E', '#F8F2E6', 'A Film By Two Hearts · दो दिलों की पावन कथा', 'Hinglish', 'mandala', 0, 5);




