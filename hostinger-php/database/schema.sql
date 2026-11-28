-- ============================================================
-- HK COMPUTERS — PRODUCTION MYSQL 8+ / MARIADB DATABASE SCHEMA
-- Charset: utf8mb4_unicode_ci (Full English + Hindi Devanagari)
-- Compatible with Hostinger Shared Hosting (PHP 8+ & PDO)
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  display_name VARCHAR(140) NOT NULL DEFAULT 'Administrator',
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(40) DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'admin', 'billing_operator', 'inventory_manager', 'accountant', 'editor') NOT NULL DEFAULT 'super_admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(80) PRIMARY KEY,
  setting_value LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS founder_profile (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  name_en VARCHAR(160) NOT NULL,
  name_hi VARCHAR(160) NOT NULL,
  role_en VARCHAR(160) NOT NULL,
  role_hi VARCHAR(160) NOT NULL,
  photo_url VARCHAR(255) DEFAULT '',
  headline_en VARCHAR(255) NOT NULL,
  headline_hi VARCHAR(255) NOT NULL,
  bio_en TEXT NOT NULL,
  bio_hi TEXT NOT NULL,
  vision_en TEXT NOT NULL,
  vision_hi TEXT NOT NULL,
  mission_en TEXT NOT NULL,
  mission_hi TEXT NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(160) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  title_en VARCHAR(180) NOT NULL,
  title_hi VARCHAR(180) NOT NULL,
  seo_title_en VARCHAR(200) DEFAULT '',
  seo_title_hi VARCHAR(200) DEFAULT '',
  seo_desc_en VARCHAR(320) DEFAULT '',
  seo_desc_hi VARCHAR(320) DEFAULT '',
  status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS page_sections (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  page_id INT UNSIGNED NOT NULL,
  section_key VARCHAR(60) NOT NULL,
  label VARCHAR(120) NOT NULL,
  heading_en VARCHAR(255) NOT NULL,
  heading_hi VARCHAR(255) NOT NULL,
  description_en TEXT,
  description_hi TEXT,
  image_url VARCHAR(255) DEFAULT '',
  cta_text_en VARCHAR(120) DEFAULT '',
  cta_text_hi VARCHAR(120) DEFAULT '',
  cta_link VARCHAR(255) DEFAULT '',
  secondary_cta_en VARCHAR(120) DEFAULT '',
  secondary_cta_hi VARCHAR(120) DEFAULT '',
  secondary_cta_link VARCHAR(255) DEFAULT '',
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  CONSTRAINT fk_page_sections_page FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE,
  INDEX idx_page_sort (page_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  title_en VARCHAR(180) NOT NULL,
  title_hi VARCHAR(180) NOT NULL,
  short_desc_en TEXT NOT NULL,
  short_desc_hi TEXT NOT NULL,
  intro_en TEXT NOT NULL,
  intro_hi TEXT NOT NULL,
  problems_json JSON NOT NULL,
  solutions_json JSON NOT NULL,
  features_json JSON NOT NULL,
  benefits_json JSON NOT NULL,
  process_json JSON NOT NULL,
  faqs_json JSON NOT NULL,
  image_url VARCHAR(255) DEFAULT '',
  banner_url VARCHAR(255) DEFAULT '',
  gallery_json JSON NULL,
  cta_text_en VARCHAR(120) DEFAULT 'Get Quote',
  cta_text_hi VARCHAR(120) DEFAULT 'कोटेशन लें',
  seo_title_en VARCHAR(200) DEFAULT '',
  seo_title_hi VARCHAR(200) DEFAULT '',
  seo_desc_en VARCHAR(320) DEFAULT '',
  seo_desc_hi VARCHAR(320) DEFAULT '',
  status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_services_status_sort (status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS portfolio_projects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(140) NOT NULL UNIQUE,
  category ENUM('Business Websites','E-Commerce','Hotel','Agriculture','Education','Software','Mobile Apps') NOT NULL,
  title_en VARCHAR(200) NOT NULL,
  title_hi VARCHAR(200) NOT NULL,
  short_desc_en TEXT NOT NULL,
  short_desc_hi TEXT NOT NULL,
  description_en LONGTEXT NOT NULL,
  description_hi LONGTEXT NOT NULL,
  features_json JSON NULL,
  technologies_json JSON NULL,
  project_url VARCHAR(255) DEFAULT '',
  image_url VARCHAR(255) DEFAULT '',
  gallery_json JSON NULL,
  case_study_json JSON NULL,
  seo_title_en VARCHAR(200) DEFAULT '',
  seo_title_hi VARCHAR(200) DEFAULT '',
  seo_desc_en VARCHAR(320) DEFAULT '',
  seo_desc_hi VARCHAR(320) DEFAULT '',
  status ENUM('published', 'draft') NOT NULL DEFAULT 'draft',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_portfolio_cat_status (category, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blog_posts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(160) NOT NULL UNIQUE,
  category ENUM('Computer Tips','Laptop Tips','Website Development','WordPress','SEO','Digital Marketing','AI & Technology','Data Recovery','Business Technology') NOT NULL,
  title_en VARCHAR(220) NOT NULL,
  title_hi VARCHAR(220) NOT NULL,
  excerpt_en TEXT NOT NULL,
  excerpt_hi TEXT NOT NULL,
  sections_json JSON NOT NULL,
  featured_image VARCHAR(255) DEFAULT '',
  tags_json JSON NULL,
  author_name VARCHAR(120) NOT NULL DEFAULT 'HK COMPUTERS Editorial Team',
  status ENUM('published', 'draft', 'scheduled') NOT NULL DEFAULT 'draft',
  published_at DATETIME NULL,
  scheduled_for DATETIME NULL,
  read_minutes TINYINT UNSIGNED NOT NULL DEFAULT 4,
  seo_title_en VARCHAR(200) DEFAULT '',
  seo_title_hi VARCHAR(200) DEFAULT '',
  seo_desc_en VARCHAR(320) DEFAULT '',
  seo_desc_hi VARCHAR(320) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_blog_status_pub (status, published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS faqs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(80) NOT NULL DEFAULT 'General',
  question_en VARCHAR(300) NOT NULL,
  question_hi VARCHAR(300) NOT NULL,
  answer_en TEXT NOT NULL,
  answer_hi TEXT NOT NULL,
  status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS testimonials (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_name VARCHAR(140) NOT NULL,
  client_role VARCHAR(140) DEFAULT '',
  organization VARCHAR(180) DEFAULT '',
  service_name VARCHAR(160) DEFAULT '',
  quote_en TEXT NOT NULL,
  quote_hi TEXT NOT NULL,
  status ENUM('pending', 'published', 'rejected') NOT NULL DEFAULT 'pending',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  enquiry_code VARCHAR(32) NOT NULL UNIQUE,
  enquiry_type ENUM('contact', 'quote') NOT NULL DEFAULT 'contact',
  full_name VARCHAR(140) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  business_name VARCHAR(180) DEFAULT '',
  service_name VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  budget VARCHAR(120) DEFAULT '',
  timeline VARCHAR(120) DEFAULT '',
  reference_url VARCHAR(255) DEFAULT '',
  source VARCHAR(100) NOT NULL DEFAULT 'Website',
  source_page VARCHAR(200) NOT NULL DEFAULT '/contact',
  status ENUM('New','Contacted','In Progress','Quote Sent','Won','Closed','Spam') NOT NULL DEFAULT 'New',
  internal_notes TEXT NULL,
  follow_up_date DATE NULL,
  is_archived TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_enquiries_status_date (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS proposals (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  proposal_number VARCHAR(40) NOT NULL UNIQUE,
  customer_name VARCHAR(160) NOT NULL,
  customer_business VARCHAR(180) DEFAULT '',
  customer_phone VARCHAR(40) DEFAULT '',
  customer_email VARCHAR(160) DEFAULT '',
  project_name VARCHAR(200) NOT NULL,
  scope TEXT,
  tax_percent DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  validity_days SMALLINT UNSIGNED NOT NULL DEFAULT 15,
  terms TEXT,
  notes TEXT,
  status ENUM('Draft','Sent','Accepted','Rejected','Expired') NOT NULL DEFAULT 'Draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS proposal_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  proposal_id INT UNSIGNED NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  unit_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT fk_proposal_items FOREIGN KEY (proposal_id) REFERENCES proposals(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS media_files (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  filename VARCHAR(200) NOT NULL,
  original_name VARCHAR(200) NOT NULL,
  file_url VARCHAR(255) NOT NULL,
  category ENUM('Logo','Founder','Services','Portfolio','Blog','Banner','General') NOT NULL DEFAULT 'General',
  folder VARCHAR(80) NOT NULL DEFAULT 'general',
  alt_text VARCHAR(255) DEFAULT '',
  caption VARCHAR(255) DEFAULT '',
  description TEXT NULL,
  mime_type VARCHAR(80) NOT NULL,
  size_bytes INT UNSIGNED NOT NULL DEFAULT 0,
  width INT UNSIGNED NOT NULL DEFAULT 0,
  height INT UNSIGNED NOT NULL DEFAULT 0,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seo_redirects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  from_path VARCHAR(200) NOT NULL UNIQUE,
  to_path VARCHAR(200) NOT NULL,
  status_code SMALLINT UNSIGNED NOT NULL DEFAULT 301,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type ENUM('enquiry','quote','testimonial','security','system') NOT NULL DEFAULT 'system',
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor VARCHAR(80) NOT NULL,
  action VARCHAR(80) NOT NULL,
  entity VARCHAR(80) NOT NULL,
  details TEXT,
  ip_address VARCHAR(64) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activity_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS page_views (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  page_path VARCHAR(200) NOT NULL,
  device_type ENUM('desktop','mobile','tablet') NOT NULL DEFAULT 'desktop',
  referrer VARCHAR(255) DEFAULT 'Direct',
  lang ENUM('en','hi') NOT NULL DEFAULT 'en',
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pv_path_date (page_path, viewed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Core Brand Settings (Zero Fake Reviews/Projects/Analytics)
INSERT INTO site_settings (setting_key, setting_value) VALUES
('site_name', 'HK COMPUTERS'),
('tagline', 'WE DESIGN | WE DEVELOP | WE DELIVER'),
('phone', '+91 7400740765'),
('whatsapp', '917400740765'),
('email', 'info@hkcomputers.in'),
('website', 'https://www.hkcomputers.in'),
('address_en', 'Runija, Badnagar, Ujjain, Madhya Pradesh, India'),
('address_hi', 'रूणिजा, बड़नगर, उज्जैन, मध्य प्रदेश, भारत'),
('primary_color', '#0B1F4D'),
('secondary_color', '#FF7A00')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- ============================================================
-- HK COMPUTERS — ADVANCED BILLING & BUSINESS MANAGEMENT TABLES
-- 19 Normalized InnoDB Tables (DECIMAL(12,2), UTF8MB4, FKs)
-- ============================================================

CREATE TABLE IF NOT EXISTS billing_business_settings (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  business_name VARCHAR(180) NOT NULL DEFAULT 'HK COMPUTERS',
  tagline VARCHAR(200) NOT NULL DEFAULT 'WE DESIGN | WE DEVELOP | WE DELIVER',
  logo_url VARCHAR(255) DEFAULT '',
  address VARCHAR(300) NOT NULL DEFAULT 'Runija, Badnagar, Ujjain, Madhya Pradesh, India',
  state_name VARCHAR(80) NOT NULL DEFAULT 'Madhya Pradesh',
  state_code VARCHAR(8) NOT NULL DEFAULT '23',
  phone VARCHAR(40) NOT NULL DEFAULT '+91 7400740765',
  whatsapp VARCHAR(30) NOT NULL DEFAULT '917400740765',
  email VARCHAR(160) NOT NULL DEFAULT 'info@hkcomputers.in',
  website VARCHAR(180) NOT NULL DEFAULT 'https://www.hkcomputers.in',
  gstin VARCHAR(24) DEFAULT '',
  pan VARCHAR(20) DEFAULT '',
  gst_enabled TINYINT(1) NOT NULL DEFAULT 1,
  default_gst_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  default_tax_mode ENUM('intra_state','inter_state','non_gst') NOT NULL DEFAULT 'intra_state',
  enable_round_off TINYINT(1) NOT NULL DEFAULT 1,
  default_template ENUM('premium_gst_a4','minimal_a4_a5','thermal_receipt','repair_service_a4') NOT NULL DEFAULT 'premium_gst_a4',
  default_paper_size ENUM('A4','A5','80mm','58mm') NOT NULL DEFAULT 'A4',
  primary_color VARCHAR(16) NOT NULL DEFAULT '#0B1F4D',
  accent_color VARCHAR(16) NOT NULL DEFAULT '#FF7A00',
  signature_url VARCHAR(255) DEFAULT '',
  stamp_url VARCHAR(255) DEFAULT '',
  signatory_name VARCHAR(140) NOT NULL DEFAULT 'Hariom Kushwah',
  signatory_title VARCHAR(140) NOT NULL DEFAULT 'Founder & Authorized Signatory',
  upi_id VARCHAR(120) DEFAULT '',
  upi_payee_name VARCHAR(160) NOT NULL DEFAULT 'HK COMPUTERS',
  upi_qr_url VARCHAR(255) DEFAULT '',
  upi_instructions TEXT NULL,
  bank_name VARCHAR(160) DEFAULT '',
  bank_account_name VARCHAR(160) DEFAULT 'HK COMPUTERS',
  bank_account_number VARCHAR(64) DEFAULT '',
  bank_ifsc VARCHAR(24) DEFAULT '',
  bank_branch VARCHAR(160) DEFAULT '',
  numbering_json JSON NOT NULL,
  footer_note TEXT NULL,
  terms_and_conditions TEXT NULL,
  thank_you_message VARCHAR(255) DEFAULT 'Thank you for choosing HK COMPUTERS!',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_invoice_templates (
  id VARCHAR(40) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NOT NULL,
  paper_sizes_json JSON NOT NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  show_logo TINYINT(1) NOT NULL DEFAULT 1,
  show_gst_breakdown TINYINT(1) NOT NULL DEFAULT 1,
  show_hsn TINYINT(1) NOT NULL DEFAULT 1,
  show_upi_qr TINYINT(1) NOT NULL DEFAULT 1,
  show_bank_details TINYINT(1) NOT NULL DEFAULT 1,
  show_signature TINYINT(1) NOT NULL DEFAULT 1,
  show_stamp TINYINT(1) NOT NULL DEFAULT 1,
  show_terms TINYINT(1) NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_custom_fields (
  id VARCHAR(64) PRIMARY KEY,
  field_key VARCHAR(64) NOT NULL UNIQUE,
  label VARCHAR(120) NOT NULL,
  field_type ENUM('text','number','dropdown','date','checkbox') NOT NULL DEFAULT 'text',
  options_json JSON NULL,
  is_required TINYINT(1) NOT NULL DEFAULT 0,
  show_on_invoice TINYINT(1) NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  applies_to_json JSON NULL,
  placeholder VARCHAR(160) DEFAULT '',
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_customers (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  company_name VARCHAR(180) DEFAULT '',
  phone VARCHAR(40) NOT NULL,
  whatsapp VARCHAR(40) DEFAULT '',
  email VARCHAR(160) DEFAULT '',
  gstin VARCHAR(24) DEFAULT '',
  address VARCHAR(300) DEFAULT '',
  city VARCHAR(80) DEFAULT '',
  state_name VARCHAR(80) DEFAULT 'Madhya Pradesh',
  state_code VARCHAR(8) DEFAULT '23',
  notes TEXT NULL,
  devices_json JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_billing_customers_phone (phone),
  INDEX idx_billing_customers_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_suppliers (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  contact_person VARCHAR(140) DEFAULT '',
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  gstin VARCHAR(24) DEFAULT '',
  address VARCHAR(300) DEFAULT '',
  payment_terms VARCHAR(120) DEFAULT '',
  opening_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_billing_suppliers_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_products (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  sku VARCHAR(80) NOT NULL UNIQUE,
  barcode VARCHAR(80) DEFAULT '',
  brand VARCHAR(80) DEFAULT '',
  category VARCHAR(80) NOT NULL DEFAULT 'Hardware',
  model VARCHAR(120) DEFAULT '',
  image_url VARCHAR(255) DEFAULT '',
  purchase_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  selling_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  mrp DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  hsn_code VARCHAR(24) DEFAULT '',
  stock INT NOT NULL DEFAULT 0,
  min_stock INT NOT NULL DEFAULT 2,
  unit VARCHAR(24) NOT NULL DEFAULT 'Nos',
  warranty VARCHAR(80) DEFAULT '',
  serial_number VARCHAR(120) DEFAULT '',
  supplier_id VARCHAR(64) NULL,
  specs_json JSON NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_supplier FOREIGN KEY (supplier_id) REFERENCES billing_suppliers(id) ON DELETE SET NULL,
  INDEX idx_products_category_status (category, status),
  INDEX idx_products_stock (stock, min_stock)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_services (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'IT Services',
  description TEXT NULL,
  price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  sac_code VARCHAR(24) DEFAULT '998314',
  warranty VARCHAR(80) DEFAULT '',
  allow_custom_pricing TINYINT(1) NOT NULL DEFAULT 1,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_billing_services_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_invoices (
  id VARCHAR(64) PRIMARY KEY,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  invoice_type ENUM('gst','non_gst','cash_memo','credit_note','delivery_challan','service','product','laptop_sales','computer_sales','repair','proforma','payment_receipt') NOT NULL DEFAULT 'gst',
  tax_mode ENUM('intra_state','inter_state','non_gst') NOT NULL DEFAULT 'intra_state',
  pricing_mode ENUM('tax_exclusive','tax_inclusive') NOT NULL DEFAULT 'tax_exclusive',
  template_id ENUM('premium_gst_a4','minimal_a4_a5','thermal_receipt','repair_service_a4') NOT NULL DEFAULT 'premium_gst_a4',
  paper_size ENUM('A4','A5','80mm','58mm') NOT NULL DEFAULT 'A4',
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  customer_id VARCHAR(64) NULL,
  customer_snapshot_json JSON NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  invoice_discount_type ENUM('amount','percent') NOT NULL DEFAULT 'amount',
  invoice_discount_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  invoice_discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_discount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  taxable_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  cgst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  sgst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  igst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_tax DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  round_off DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  advance_paid DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  balance_due DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  payment_status ENUM('unpaid','partial','paid','overdue','cancelled') NOT NULL DEFAULT 'unpaid',
  reference_invoice_id VARCHAR(64) NULL,
  reference_invoice_number VARCHAR(50) DEFAULT '',
  delivery_status ENUM('pending','dispatched','in_transit','delivered','returned') NULL,
  repair_status ENUM('received','diagnosing','in_progress','waiting_parts','ready_for_delivery','delivered') NULL,
  warranty_summary VARCHAR(160) DEFAULT '',
  payment_mode_label VARCHAR(40) DEFAULT '',
  manual_number_override TINYINT(1) NOT NULL DEFAULT 0,
  custom_fields_json JSON NULL,
  notes TEXT NULL,
  terms TEXT NULL,
  share_token VARCHAR(80) NOT NULL UNIQUE,
  deducted_quantities_json JSON NULL,
  source_quotation_id VARCHAR(64) NULL,
  created_by VARCHAR(80) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_invoices_customer FOREIGN KEY (customer_id) REFERENCES billing_customers(id) ON DELETE SET NULL,
  INDEX idx_invoices_date_status (issue_date, payment_status),
  INDEX idx_invoices_customer (customer_id),
  INDEX idx_invoices_type (invoice_type),
  INDEX idx_invoices_delivery_status (delivery_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_invoice_items (
  id VARCHAR(64) PRIMARY KEY,
  invoice_id VARCHAR(64) NOT NULL,
  item_type ENUM('product','service','custom') NOT NULL DEFAULT 'product',
  catalog_id VARCHAR(64) NULL,
  name VARCHAR(220) NOT NULL,
  description VARCHAR(300) DEFAULT '',
  hsn_sac VARCHAR(24) DEFAULT '',
  unit VARCHAR(24) DEFAULT 'Nos',
  quantity DECIMAL(10,2) NOT NULL DEFAULT 1.00,
  unit_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  discount_type ENUM('percent','fixed') NOT NULL DEFAULT 'percent',
  discount_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  serial_number VARCHAR(120) DEFAULT '',
  warranty VARCHAR(80) DEFAULT '',
  image_url VARCHAR(255) DEFAULT '',
  line_subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  line_discount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  taxable_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  cgst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  sgst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  igst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  line_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  CONSTRAINT fk_invoice_items_invoice FOREIGN KEY (invoice_id) REFERENCES billing_invoices(id) ON DELETE CASCADE,
  INDEX idx_invoice_items_invoice (invoice_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_payments (
  id VARCHAR(64) PRIMARY KEY,
  receipt_number VARCHAR(50) NOT NULL UNIQUE,
  invoice_id VARCHAR(64) NOT NULL,
  invoice_number VARCHAR(50) NOT NULL,
  customer_id VARCHAR(64) NULL,
  customer_name VARCHAR(160) NOT NULL,
  amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  method ENUM('Cash','UPI','Bank Transfer','Card','Credit') NOT NULL DEFAULT 'UPI',
  payment_date DATE NOT NULL,
  reference_no VARCHAR(120) DEFAULT '',
  is_advance TINYINT(1) NOT NULL DEFAULT 0,
  notes VARCHAR(255) DEFAULT '',
  recorded_by VARCHAR(80) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES billing_invoices(id) ON DELETE CASCADE,
  CONSTRAINT fk_payments_customer FOREIGN KEY (customer_id) REFERENCES billing_customers(id) ON DELETE SET NULL,
  INDEX idx_payments_invoice (invoice_id),
  INDEX idx_payments_date (payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_quotations (
  id VARCHAR(64) PRIMARY KEY,
  quotation_number VARCHAR(50) NOT NULL UNIQUE,
  issue_date DATE NOT NULL,
  valid_until DATE NOT NULL,
  tax_mode ENUM('intra_state','inter_state','non_gst') NOT NULL DEFAULT 'intra_state',
  customer_id VARCHAR(64) NULL,
  customer_snapshot_json JSON NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  invoice_discount_type ENUM('amount','percent') NOT NULL DEFAULT 'amount',
  invoice_discount_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  invoice_discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_discount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  taxable_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  cgst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  sgst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  igst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_tax DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  round_off DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status ENUM('draft','sent','approved','rejected','converted','expired') NOT NULL DEFAULT 'draft',
  custom_fields_json JSON NULL,
  notes TEXT NULL,
  terms TEXT NULL,
  share_token VARCHAR(80) NOT NULL UNIQUE,
  converted_invoice_id VARCHAR(64) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_quotations_customer FOREIGN KEY (customer_id) REFERENCES billing_customers(id) ON DELETE SET NULL,
  INDEX idx_quotations_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_quotation_items (
  id VARCHAR(64) PRIMARY KEY,
  quotation_id VARCHAR(64) NOT NULL,
  item_type ENUM('product','service','custom') NOT NULL DEFAULT 'product',
  catalog_id VARCHAR(64) NULL,
  name VARCHAR(220) NOT NULL,
  description VARCHAR(300) DEFAULT '',
  hsn_sac VARCHAR(24) DEFAULT '',
  unit VARCHAR(24) DEFAULT 'Nos',
  quantity DECIMAL(10,2) NOT NULL DEFAULT 1.00,
  unit_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  discount_type ENUM('percent','fixed') NOT NULL DEFAULT 'percent',
  discount_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  line_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  CONSTRAINT fk_quotation_items_q FOREIGN KEY (quotation_id) REFERENCES billing_quotations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_purchase_orders (
  id VARCHAR(64) PRIMARY KEY,
  po_number VARCHAR(50) NOT NULL UNIQUE,
  supplier_id VARCHAR(64) NULL,
  supplier_name VARCHAR(180) NOT NULL,
  order_date DATE NOT NULL,
  expected_date DATE NOT NULL,
  items_json JSON NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status ENUM('draft','sent','received','cancelled') NOT NULL DEFAULT 'sent',
  converted_purchase_id VARCHAR(64) NULL,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_po_supplier FOREIGN KEY (supplier_id) REFERENCES billing_suppliers(id) ON DELETE SET NULL,
  INDEX idx_po_date_status (order_date, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_purchases (
  id VARCHAR(64) PRIMARY KEY,
  purchase_number VARCHAR(50) NOT NULL UNIQUE,
  supplier_id VARCHAR(64) NULL,
  supplier_name VARCHAR(180) NOT NULL,
  purchase_date DATE NOT NULL,
  bill_reference VARCHAR(120) DEFAULT '',
  tax_mode ENUM('intra_state','inter_state','non_gst') NOT NULL DEFAULT 'intra_state',
  items_json JSON NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  payment_status ENUM('paid','partial','unpaid') NOT NULL DEFAULT 'unpaid',
  source_po_id VARCHAR(64) NULL,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_purchases_supplier FOREIGN KEY (supplier_id) REFERENCES billing_suppliers(id) ON DELETE SET NULL,
  INDEX idx_purchases_date (purchase_date),
  INDEX idx_purchases_supplier (supplier_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_purchase_returns (
  id VARCHAR(64) PRIMARY KEY,
  debit_note_number VARCHAR(50) NOT NULL UNIQUE,
  supplier_id VARCHAR(64) NULL,
  supplier_name VARCHAR(180) NOT NULL,
  purchase_id VARCHAR(64) NULL,
  purchase_number VARCHAR(50) DEFAULT '',
  return_date DATE NOT NULL,
  items_json JSON NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  reason VARCHAR(240) DEFAULT 'Defective / Returned Stock',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_preturns_supplier FOREIGN KEY (supplier_id) REFERENCES billing_suppliers(id) ON DELETE SET NULL,
  CONSTRAINT fk_preturns_purchase FOREIGN KEY (purchase_id) REFERENCES billing_purchases(id) ON DELETE SET NULL,
  INDEX idx_preturns_date (return_date),
  INDEX idx_preturns_supplier (supplier_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_supplier_payments (
  id VARCHAR(64) PRIMARY KEY,
  supplier_id VARCHAR(64) NOT NULL,
  supplier_name VARCHAR(180) NOT NULL,
  purchase_id VARCHAR(64) NULL,
  purchase_number VARCHAR(50) DEFAULT '',
  amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  method VARCHAR(32) NOT NULL DEFAULT 'bank_transfer',
  payment_date DATE NOT NULL,
  reference_no VARCHAR(120) DEFAULT '',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_spay_supplier FOREIGN KEY (supplier_id) REFERENCES billing_suppliers(id) ON DELETE CASCADE,
  CONSTRAINT fk_spay_purchase FOREIGN KEY (purchase_id) REFERENCES billing_purchases(id) ON DELETE SET NULL,
  INDEX idx_spay_supplier_date (supplier_id, payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_product_serials (
  id VARCHAR(64) PRIMARY KEY,
  serial_number VARCHAR(120) NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  product_name VARCHAR(200) NOT NULL,
  sku VARCHAR(80) NOT NULL,
  purchase_id VARCHAR(64) NULL,
  purchase_number VARCHAR(50) DEFAULT '',
  supplier_id VARCHAR(64) NULL,
  supplier_name VARCHAR(180) DEFAULT '',
  invoice_id VARCHAR(64) NULL,
  invoice_number VARCHAR(50) DEFAULT '',
  status ENUM('in_stock','sold','returned','service') NOT NULL DEFAULT 'in_stock',
  notes VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_serials_product FOREIGN KEY (product_id) REFERENCES billing_products(id) ON DELETE CASCADE,
  CONSTRAINT fk_serials_purchase FOREIGN KEY (purchase_id) REFERENCES billing_purchases(id) ON DELETE SET NULL,
  UNIQUE KEY uq_product_serial (product_id, serial_number),
  INDEX idx_serial_lookup (serial_number),
  INDEX idx_serial_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_stock_movements (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL,
  product_name VARCHAR(200) NOT NULL,
  sku VARCHAR(80) NOT NULL,
  movement_type ENUM('stock_in','stock_out','invoice_sale','invoice_cancel','return','adjustment','purchase','purchase_return','sales_return') NOT NULL,
  quantity_change INT NOT NULL,
  previous_stock INT NOT NULL,
  new_stock INT NOT NULL,
  reference_type VARCHAR(40) DEFAULT '',
  reference_id VARCHAR(64) DEFAULT '',
  reference_number VARCHAR(64) DEFAULT '',
  notes VARCHAR(255) DEFAULT '',
  actor VARCHAR(80) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_product FOREIGN KEY (product_id) REFERENCES billing_products(id) ON DELETE CASCADE,
  INDEX idx_stock_product_date (product_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_expenses (
  id VARCHAR(64) PRIMARY KEY,
  expense_date DATE NOT NULL,
  category VARCHAR(80) NOT NULL,
  title VARCHAR(200) NOT NULL,
  gst_applicable TINYINT(1) NOT NULL DEFAULT 0,
  base_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  gst_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  gst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  payment_method VARCHAR(32) NOT NULL DEFAULT 'upi',
  vendor VARCHAR(160) DEFAULT '',
  vendor_gstin VARCHAR(24) DEFAULT '',
  reference_no VARCHAR(120) DEFAULT '',
  bill_photo_url VARCHAR(255) DEFAULT '',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_expenses_date_cat (expense_date, category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS billing_audit_logs (
  id VARCHAR(64) PRIMARY KEY,
  actor_username VARCHAR(80) NOT NULL,
  actor_role VARCHAR(32) NOT NULL DEFAULT 'super_admin',
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id VARCHAR(64) DEFAULT '',
  entity_ref VARCHAR(80) DEFAULT '',
  summary VARCHAR(320) NOT NULL,
  ip_address VARCHAR(64) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_created (created_at),
  INDEX idx_audit_actor (actor_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Billing Business Settings, 4 Premium Templates (incl. Repair Invoice), and Default Custom Fields
INSERT INTO billing_business_settings (
  id, business_name, tagline, address, state_name, state_code, phone, whatsapp, email, website,
  numbering_json, footer_note, terms_and_conditions, thank_you_message, upi_instructions
) VALUES (
  1,
  'HK COMPUTERS',
  'WE DESIGN | WE DEVELOP | WE DELIVER',
  'Runija, Badnagar, Ujjain, Madhya Pradesh, India',
  'Madhya Pradesh',
  '23',
  '+91 7400740765',
  '917400740765',
  'info@hkcomputers.in',
  'https://www.hkcomputers.in',
  '{"gstPrefix":"HK-INV","nonGstPrefix":"HK-BILL","cashMemoPrefix":"HK-CM","creditNotePrefix":"HK-CN","deliveryChallanPrefix":"HK-DC","servicePrefix":"HK-SRV","repairPrefix":"HK-REP","proformaPrefix":"HK-PI","quotationPrefix":"HK-QTN","receiptPrefix":"HK-RCP","purchaseOrderPrefix":"HK-PO","purchaseBillPrefix":"HK-PB","debitNotePrefix":"HK-DN","purchasePrefix":"HK-PB","nextInvoiceNumber":1001,"nextQuotationNumber":201,"nextReceiptNumber":501,"nextPurchaseOrderSeq":201,"nextPurchaseBillSeq":301,"nextDebitNoteSeq":101,"nextPurchaseNumber":301,"padding":4}',
  'This is a computer-generated document issued by HK COMPUTERS.',
  '1. Goods once sold will not be returned unless covered by manufacturer DOA policy.\n2. Warranty is applicable strictly as per brand / HK COMPUTERS service policy.\n3. All disputes are subject to Ujjain (M.P.) jurisdiction.',
  'Thank you for choosing HK COMPUTERS!',
  'Scan QR with GPay, PhonePe, Paytm or BHIM and share UTR/payment screenshot on WhatsApp (+91 7400740765).'
) ON DUPLICATE KEY UPDATE business_name = VALUES(business_name);

INSERT INTO billing_invoice_templates (id, name, description, paper_sizes_json, is_default) VALUES
('premium_gst_a4', 'Premium GST Invoice — A4', 'Enterprise navy & orange branded GST tax invoice with HSN/SAC, CGST/SGST/IGST table, UPI QR, bank details, and authorized signature.', '["A4"]', 1),
('repair_service_a4', 'Repair & Service Invoice — A4', 'Signature HK COMPUTERS Repair Invoice with curved bench header, Repair Status & Warranty strip, item thumbnails, UPI QR, and Our Services showcase.', '["A4"]', 0),
('minimal_a4_a5', 'Minimal Professional Invoice — A4 / A5', 'Clean, toner-friendly modern invoice designed for fast A4 and compact A5 half-sheet printing.', '["A4","A5"]', 0),
('thermal_receipt', 'Thermal POS Receipt — 58mm / 80mm', 'High-contrast monochrome thermal counter receipt optimized for 58mm and 80mm ESC/POS roll printers.', '["80mm","58mm"]', 0)
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);

INSERT INTO billing_custom_fields (id, field_key, label, field_type, options_json, is_required, show_on_invoice, is_active, applies_to_json, placeholder, sort_order) VALUES
('cf-serial', 'serial_number', 'Serial Number', 'text', '[]', 0, 1, 1, '["all"]', 'e.g. SN-DL7390-8821', 1),
('cf-imei', 'imei_number', 'IMEI / Asset Tag', 'text', '[]', 0, 1, 1, '["laptop_sales","computer_sales","repair"]', 'Optional IMEI / Asset ID', 2),
('cf-model', 'laptop_model', 'Laptop / PC Model', 'text', '[]', 0, 1, 1, '["laptop_sales","computer_sales","repair"]', 'e.g. Dell Latitude 7390', 3),
('cf-warranty', 'warranty_terms', 'Warranty Coverage', 'dropdown', '["No Warranty","3 Months","6 Months","1 Year","2 Years","3 Years Brand Warranty"]', 0, 1, 1, '["all"]', '', 4),
('cf-tech', 'technician_name', 'Assigned Technician', 'text', '[]', 0, 1, 1, '["repair","service"]', 'e.g. HK Service Desk', 5),
('cf-repstatus', 'repair_status', 'Repair Status', 'dropdown', '["Diagnosing","In Progress","Parts Ordered","Ready for Pickup","Delivered"]', 0, 1, 1, '["repair"]', '', 6),
('cf-delivery', 'delivery_date', 'Delivery Date', 'date', '[]', 0, 1, 1, '["all"]', '', 7)
ON DUPLICATE KEY UPDATE label = VALUES(label);

-- ============================================================
-- UPGRADE MIGRATION SNIPPET (Run ONLY if upgrading an existing
-- Hostinger MySQL database from Billing Step 1 to Part 2A):
--
-- ALTER TABLE billing_suppliers ADD COLUMN IF NOT EXISTS opening_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER payment_terms;
-- ALTER TABLE billing_invoices MODIFY COLUMN invoice_type ENUM('gst','non_gst','cash_memo','credit_note','delivery_challan','service','product','laptop_sales','computer_sales','repair','proforma','payment_receipt') NOT NULL DEFAULT 'gst';
-- ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS reference_invoice_id VARCHAR(64) NULL AFTER payment_status;
-- ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS reference_invoice_number VARCHAR(50) DEFAULT '' AFTER reference_invoice_id;
-- ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS delivery_status ENUM('pending','dispatched','in_transit','delivered','returned') NULL AFTER reference_invoice_number;
-- ALTER TABLE billing_purchases MODIFY COLUMN supplier_id VARCHAR(64) NULL;
-- ALTER TABLE billing_purchases ADD COLUMN IF NOT EXISTS tax_mode ENUM('intra_state','inter_state','non_gst') NOT NULL DEFAULT 'intra_state' AFTER bill_reference;
-- ALTER TABLE billing_purchases ADD COLUMN IF NOT EXISTS subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER items_json;
-- ALTER TABLE billing_purchases ADD COLUMN IF NOT EXISTS tax_total DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER subtotal;
-- ALTER TABLE billing_purchases ADD COLUMN IF NOT EXISTS paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER total_amount;
-- ALTER TABLE billing_purchases ADD COLUMN IF NOT EXISTS source_po_id VARCHAR(64) NULL AFTER payment_status;
-- ALTER TABLE billing_stock_movements MODIFY COLUMN movement_type ENUM('stock_in','stock_out','invoice_sale','invoice_cancel','return','adjustment','purchase','purchase_return','sales_return') NOT NULL;
-- ALTER TABLE billing_expenses ADD COLUMN IF NOT EXISTS gst_applicable TINYINT(1) NOT NULL DEFAULT 0 AFTER title;
-- ALTER TABLE billing_expenses ADD COLUMN IF NOT EXISTS base_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER gst_applicable;
-- ALTER TABLE billing_expenses ADD COLUMN IF NOT EXISTS gst_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00 AFTER base_amount;
-- ALTER TABLE billing_expenses ADD COLUMN IF NOT EXISTS gst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER gst_rate;
-- ALTER TABLE billing_expenses MODIFY COLUMN payment_method VARCHAR(32) NOT NULL DEFAULT 'upi';
-- ALTER TABLE billing_expenses ADD COLUMN IF NOT EXISTS vendor_gstin VARCHAR(24) DEFAULT '' AFTER vendor;
-- ALTER TABLE billing_expenses ADD COLUMN IF NOT EXISTS bill_photo_url VARCHAR(255) DEFAULT '' AFTER reference_no;
-- ALTER TABLE billing_expenses ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;
--
-- UPGRADE MIGRATION SNIPPET (Part 2B: Repair Invoice + 5-Role RBAC + Audit Trail):
-- ALTER TABLE admins ADD COLUMN IF NOT EXISTS display_name VARCHAR(140) NOT NULL DEFAULT 'Administrator' AFTER username;
-- ALTER TABLE admins ADD COLUMN IF NOT EXISTS phone VARCHAR(40) DEFAULT '' AFTER email;
-- ALTER TABLE admins MODIFY COLUMN role ENUM('super_admin', 'admin', 'billing_operator', 'inventory_manager', 'accountant', 'editor') NOT NULL DEFAULT 'super_admin';
-- ALTER TABLE admins ADD COLUMN IF NOT EXISTS is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER role;
-- ALTER TABLE billing_business_settings MODIFY COLUMN default_template ENUM('premium_gst_a4','minimal_a4_a5','thermal_receipt','repair_service_a4') NOT NULL DEFAULT 'premium_gst_a4';
-- ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS pricing_mode ENUM('tax_exclusive','tax_inclusive') NOT NULL DEFAULT 'tax_exclusive' AFTER tax_mode;
-- ALTER TABLE billing_invoices MODIFY COLUMN template_id ENUM('premium_gst_a4','minimal_a4_a5','thermal_receipt','repair_service_a4') NOT NULL DEFAULT 'premium_gst_a4';
-- ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS repair_status ENUM('received','diagnosing','in_progress','waiting_parts','ready_for_delivery','delivered') NULL AFTER delivery_status;
-- ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS warranty_summary VARCHAR(160) DEFAULT '' AFTER repair_status;
-- ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS payment_mode_label VARCHAR(40) DEFAULT '' AFTER warranty_summary;
-- ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS manual_number_override TINYINT(1) NOT NULL DEFAULT 0 AFTER payment_mode_label;
-- ALTER TABLE billing_invoice_items ADD COLUMN IF NOT EXISTS image_url VARCHAR(255) DEFAULT '' AFTER warranty;
-- ============================================================

SET FOREIGN_KEY_CHECKS = 1;

