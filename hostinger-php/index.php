<?php
/**
 * HK COMPUTERS — Hostinger Shared Hosting Front Controller (PHP 8+ / PDO)
 * Serves dynamic sitemap.xml, robots.txt, secure PDO enquiry endpoint,
 * and clean-URL public pages / built frontend bundle with zero Node.js dependency.
 */
declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/security.php';

hk_start_secure_session(60);

$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$method  = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// 1. Dynamic Robots.txt
if ($uriPath === '/robots.txt') {
    header('Content-Type: text/plain; charset=UTF-8');
    echo "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /config/\n\nSitemap: " . HK_APP_URL . "/sitemap.xml\n";
    exit;
}

// 2. Dynamic Sitemap.xml via PDO
if ($uriPath === '/sitemap.xml') {
    header('Content-Type: application/xml; charset=UTF-8');
    $urls = ['/', '/wedding-invitations', '/about', '/founder', '/services', '/portfolio', '/case-studies', '/blog', '/faq', '/testimonials', '/contact', '/quote'];
    try {
        $pdo = hk_db();
        foreach ($pdo->query("SELECT slug FROM services WHERE status = 'published'") as $row) {
            $urls[] = '/services/' . $row['slug'];
        }
        foreach ($pdo->query("SELECT slug FROM portfolio_projects WHERE status = 'published'") as $row) {
            $urls[] = '/portfolio/' . $row['slug'];
        }
        foreach ($pdo->query("SELECT slug FROM blog_posts WHERE status = 'published'") as $row) {
            $urls[] = '/blog/' . $row['slug'];
        }
        try {
            foreach ($pdo->query("SELECT slug FROM wedding_invitations WHERE status = 'published'") as $row) {
                $urls[] = '/invite/' . $row['slug'];
            }
        } catch (Throwable $e) {
            // Optional wedding table not yet migrated
        }
    } catch (Throwable $e) {
        // Fallback to core static routes if DB not yet initialized
    }
    echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
    foreach ($urls as $u) {
        echo '  <url><loc>' . hk_e(rtrim(HK_APP_URL, '/') . $u) . "</loc></url>\n";
    }
    echo "</urlset>";
    exit;
}

// 3. Public Enquiry Submission API (Prepared Statements + Input Validation)
if ($uriPath === '/api/public/enquiry' && $method === 'POST') {
    header('Content-Type: application/json; charset=UTF-8');
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '{}', true);
    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON payload.']);
        exit;
    }

    $name    = trim((string)($data['name'] ?? ''));
    $phone   = trim((string)($data['phone'] ?? ''));
    $email   = trim((string)($data['email'] ?? ''));
    $service = trim((string)($data['service'] ?? 'General Consultation'));
    $message = trim((string)($data['message'] ?? ''));
    $type    = ($data['type'] ?? 'contact') === 'quote' ? 'quote' : 'contact';

    if (mb_strlen($name) < 2 || strlen(preg_replace('/\D+/', '', $phone)) < 10) {
        http_response_code(400);
        echo json_encode(['error' => 'Please enter a valid name and 10-digit phone number.']);
        exit;
    }

    $code = 'HKC-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
    try {
        $pdo = hk_db();
        $stmt = $pdo->prepare(
            'INSERT INTO enquiries (enquiry_code, enquiry_type, full_name, phone, email, business_name, service_name, message, budget, timeline, reference_url, source, source_page)
             VALUES (:code, :type, :name, :phone, :email, :business, :service, :message, :budget, :timeline, :ref, :source, :page)'
        );
        $stmt->execute([
            ':code'     => $code,
            ':type'     => $type,
            ':name'     => $name,
            ':phone'    => $phone,
            ':email'    => $email,
            ':business' => trim((string)($data['business'] ?? '')),
            ':service'  => $service,
            ':message'  => $message,
            ':budget'   => trim((string)($data['budget'] ?? '')),
            ':timeline' => trim((string)($data['timeline'] ?? '')),
            ':ref'      => trim((string)($data['referenceUrl'] ?? '')),
            ':source'   => $type === 'quote' ? 'Website Quote Wizard' : 'Website Contact Form',
            ':page'     => trim((string)($data['sourcePage'] ?? '/contact')),
        ]);
        http_response_code(201);
        echo json_encode(['ok' => true, 'enquiryCode' => $code]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Unable to save enquiry. Verify MySQL configuration.']);
    }
    exit;
}

// 3a. Public Newsletter Subscription API (Prepared Statements + Email Validation)
if ($uriPath === '/api/public/newsletter' && $method === 'POST') {
    header('Content-Type: application/json; charset=UTF-8');
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '{}', true);
    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON payload.']);
        exit;
    }

    $email = strtolower(trim((string)($data['email'] ?? '')));
    $sourcePage = substr(trim((string)($data['sourcePage'] ?? '/')), 0, 200) ?: '/';
    $lang = ($data['lang'] ?? 'en') === 'hi' ? 'hi' : 'en';

    if (!$email || strlen($email) > 160 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Please enter a valid email address.']);
        exit;
    }

    try {
        $pdo = hk_db();
        $pdo->exec(
            'CREATE TABLE IF NOT EXISTS newsletter_subscribers (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(160) NOT NULL UNIQUE,
                source_page VARCHAR(200) NOT NULL DEFAULT \'/\',
                lang VARCHAR(8) NOT NULL DEFAULT \'en\',
                subscribed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
        );

        $check = $pdo->prepare('SELECT id FROM newsletter_subscribers WHERE email = :email LIMIT 1');
        $check->execute([':email' => $email]);
        if ($check->fetch()) {
            http_response_code(200);
            echo json_encode(['ok' => true, 'alreadySubscribed' => true]);
            exit;
        }

        $stmt = $pdo->prepare(
            'INSERT INTO newsletter_subscribers (email, source_page, lang) VALUES (:email, :source_page, :lang)'
        );
        $stmt->execute([
            ':email'       => $email,
            ':source_page' => $sourcePage,
            ':lang'        => $lang,
        ]);

        http_response_code(201);
        echo json_encode([
            'ok'                => true,
            'id'                => 'sub-' . $pdo->lastInsertId(),
            'alreadySubscribed' => false,
        ]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Unable to save subscription. Please try again shortly.']);
    }
    exit;
}

// 3b. Billing & Business Management Module API (PHP 8+ / MySQL / PDO)
if (
    str_starts_with($uriPath, '/api/admin/billing') ||
    str_starts_with($uriPath, '/api/public/invoice/')
) {
    require_once __DIR__ . '/api/billing.php';
    hk_dispatch_billing_api($uriPath, $method);
    exit;
}

// 3c. Digital Wedding Invitation Builder API (PHP 8+ / MySQL / PDO)
if (
    str_starts_with($uriPath, '/api/wedding') ||
    str_starts_with($uriPath, '/api/admin/wedding')
) {
    require_once __DIR__ . '/api/wedding.php';
    hk_dispatch_wedding_api($uriPath, $method);
    exit;
}

// 4. Serve Built Static Frontend Entry if present
$spaEntry = __DIR__ . '/dist/index.html';
if (is_file($spaEntry)) {
    header('Content-Type: text/html; charset=UTF-8');
    readfile($spaEntry);
    exit;
}

http_response_code(200);
header('Content-Type: text/html; charset=UTF-8');
echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="theme-color" content="#0B1F4D"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><title>HK COMPUTERS — Setup Complete</title></head><body><h1>HK COMPUTERS PHP 8+ Hostinger Backend Ready</h1><p>Upload the compiled dist/ folder next to index.php as documented in HOSTINGER_SETUP_HINDI.md.</p></body></html>';
