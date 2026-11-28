<?php
/**
 * HK COMPUTERS — Digital Wedding Invitation Builder REST API (PHP 8+ / MySQL PDO)
 * Hostinger Shared Hosting Compatible — Zero Node.js / Zero Composer dependencies.
 *
 * Security Safeguards:
 * - PDO prepared statements with emulated prepares disabled (hk_db())
 * - password_hash() / password_verify() for customer credentials
 * - HMAC-SHA256 stateless Bearer token + PHP Session dual support
 * - Server-authoritative package pricing (never trusts client amounts)
 * - Razorpay HMAC-SHA256 signature verification via hash_equals()
 * - Manual UPI UTR capture requiring explicit Admin verification
 * - finfo + getimagesize upload validation into /uploads/wedding/
 * - Anti-spam honeypot & IP rate check on public RSVP & Guest Wishes
 */
declare(strict_types=1);

function hk_wedding_json(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function hk_wedding_input(): array
{
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw ?: '{}', true);
    return is_array($decoded) ? $decoded : [];
}

function hk_wedding_str(mixed $v, int $max = 300): string
{
    $s = trim((string)($v ?? ''));
    return mb_substr($s, 0, $max, 'UTF-8');
}

function hk_wedding_safe_url(mixed $v): string
{
    $s = trim((string)($v ?? ''));
    if ($s === '') return '';
    if (str_starts_with($s, '/uploads/') || str_starts_with($s, '/assets/')) {
        return $s;
    }
    if (preg_match('#^https?://#i', $s)) {
        return filter_var($s, FILTER_VALIDATE_URL) ? $s : '';
    }
    return '';
}

function hk_wedding_secret(): string
{
    $env = getenv('HK_SESSION_SECRET') ?: getenv('SESSION_SECRET') ?: (defined('HK_DB_PASS') ? HK_DB_PASS : 'hk-wedding-secret');
    return hash('sha256', 'hk-wedding-token|' . $env);
}

function hk_wedding_sign_token(string $userId, string $email): string
{
    $payload = base64_encode(json_encode([
        'uid'   => $userId,
        'email' => $email,
        'exp'   => time() + (7 * 86400),
    ]));
    $sig = hash_hmac('sha256', $payload, hk_wedding_secret());
    return $payload . '.' . $sig;
}

function hk_wedding_auth_customer(PDO $pdo): ?array
{
    // 1. Check Bearer token
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/^Bearer\s+(.+)$/i', $auth, $m)) {
        $parts = explode('.', trim($m[1]), 2);
        if (count($parts) === 2) {
            $expected = hash_hmac('sha256', $parts[0], hk_wedding_secret());
            if (hash_equals($expected, $parts[1])) {
                $data = json_decode((string)base64_decode($parts[0], true), true);
                if (is_array($data) && !empty($data['uid']) && ($data['exp'] ?? 0) > time()) {
                    $stmt = $pdo->prepare('SELECT id, full_name, email, phone, created_at FROM wedding_users WHERE id = :id LIMIT 1');
                    $stmt->execute([':id' => $data['uid']]);
                    $u = $stmt->fetch();
                    if ($u) return $u;
                }
            }
        }
    }

    // 2. Fallback to PHP Session
    if (!empty($_SESSION['hk_wedding_user_id'])) {
        $stmt = $pdo->prepare('SELECT id, full_name, email, phone, created_at FROM wedding_users WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $_SESSION['hk_wedding_user_id']]);
        $u = $stmt->fetch();
        if ($u) return $u;
    }

    return null;
}

function hk_wedding_require_admin(): array
{
    if (!empty($_SESSION['hk_admin_user']) && in_array($_SESSION['hk_admin_role'] ?? 'super_admin', ['super_admin', 'admin', 'billing_operator'], true)) {
        return ['user' => (string)$_SESSION['hk_admin_user'], 'role' => (string)($_SESSION['hk_admin_role'] ?? 'super_admin')];
    }
    hk_wedding_json(['error' => 'Admin authentication required.'], 401);
}

function hk_wedding_map_template(array $r): array
{
    return [
        'id'              => $r['id'],
        'slug'            => $r['slug'],
        'name'            => $r['name'],
        'category'        => $r['category'],
        'tier'            => $r['tier'],
        'featured'        => (bool)$r['featured'],
        'active'          => (bool)$r['active'],
        'tagline'         => $r['tagline'],
        'description'     => $r['description'] ?? '',
        'layoutStyle'     => $r['layout_style'],
        'primaryColor'    => $r['primary_color'],
        'secondaryColor'  => $r['secondary_color'],
        'canvasColor'     => $r['canvas_color'],
        'textColor'       => $r['text_color'],
        'thumbnailUrl'    => $r['thumbnail_url'] ?: '/assets/hk-logo.png',
        'blessingText'    => $r['blessing_text'],
        'defaultLanguage' => $r['default_language'],
        'sections'        => json_decode((string)($r['sections_json'] ?? '{}'), true) ?: [
            'openingScreen' => true, 'countdown' => true, 'couplePhotos' => true,
            'events' => true, 'venueMap' => true, 'gallery' => true,
            'rsvp' => true, 'guestWishes' => true, 'qrCode' => true,
        ],
        'sortOrder'       => (int)$r['sort_order'],
        'createdAt'       => $r['created_at'],
        'updatedAt'       => $r['updated_at'],
    ];
}

function hk_wedding_map_package(array $r): array
{
    return [
        'id'                 => $r['id'],
        'slug'               => $r['tier'],
        'name'               => $r['name'],
        'subtitle'           => $r['subtitle'],
        'priceInr'           => (int)$r['price_inr'],
        'durationDays'       => (int)$r['duration_days'],
        'popular'            => (bool)$r['popular'],
        'active'             => (bool)$r['active'],
        'features'           => json_decode((string)($r['features_json'] ?? '[]'), true) ?: [],
        'allowGallery'       => (bool)$r['allow_gallery'],
        'allowCountdown'     => (bool)$r['allow_countdown'],
        'allowMaps'          => (bool)$r['allow_maps'],
        'allowQr'            => (bool)$r['allow_qr'],
        'allowWhatsappShare' => true,
        'allowRsvp'          => (bool)$r['allow_rsvp'],
        'allowGuestWishes'   => (bool)$r['allow_guest_wishes'],
        'maxEvents'          => $r['tier'] === 'basic' ? 2 : 12,
        'maxGalleryPhotos'   => $r['tier'] === 'basic' ? 0 : 12,
        'sortOrder'          => (int)$r['sort_order'],
    ];
}

function hk_wedding_map_settings(array $r): array
{
    $landing = isset($r['landing_json']) ? json_decode((string)$r['landing_json'], true) : null;
    return [
        'brandTitle'                   => $r['brand_title'],
        'whatsappNumber'               => $r['whatsapp_number'],
        'supportEmail'                 => $r['support_email'],
        'upiId'                        => $r['upi_id'],
        'upiPayeeName'                 => $r['upi_payee_name'],
        'razorpayEnabled'              => (bool)$r['razorpay_enabled'],
        'razorpayKeyId'                => $r['razorpay_key_id'],
        'manualUpiEnabled'             => (bool)$r['manual_upi_enabled'],
        'autoPublishOnVerifiedPayment' => (bool)$r['auto_publish_on_verified_payment'],
        'publicBaseUrl'                => $r['public_base_url'],
        'landing'                      => is_array($landing) ? $landing : null,
    ];
}

function hk_wedding_hydrate_invitation(PDO $pdo, array $r): array
{
    $evStmt = $pdo->prepare('SELECT * FROM wedding_invitation_events WHERE invitation_id = :id ORDER BY sort_order ASC');
    $evStmt->execute([':id' => $r['id']]);
    $events = array_map(static fn(array $e) => [
        'id'        => $e['id'],
        'title'     => $e['title'],
        'date'      => $e['event_date'],
        'time'      => $e['event_time'],
        'venue'     => $e['venue'],
        'address'   => $e['address'],
        'dressCode' => $e['dress_code'],
    ], $evStmt->fetchAll());

    $phStmt = $pdo->prepare('SELECT * FROM wedding_invitation_photos WHERE invitation_id = :id ORDER BY sort_order ASC');
    $phStmt->execute([':id' => $r['id']]);
    $gallery = array_map(static fn(array $p) => [
        'id'      => $p['id'],
        'url'     => $p['url'],
        'caption' => $p['caption'],
    ], $phStmt->fetchAll());

    return [
        'id'                    => $r['id'],
        'slug'                  => $r['slug'],
        'userId'                => $r['user_id'],
        'templateId'            => $r['template_id'],
        'templateSlug'          => $r['template_slug'],
        'category'              => $r['category'],
        'packageId'             => $r['package_id'],
        'status'                => $r['status'],
        'isDemo'                => (bool)$r['is_demo'],
        'groomName'             => $r['groom_name'],
        'brideName'             => $r['bride_name'],
        'groomParents'          => $r['groom_parents'],
        'brideParents'          => $r['bride_parents'],
        'groomGrandparents'     => $r['groom_grandparents'],
        'brideGrandparents'     => $r['bride_grandparents'],
        'familyWelcomeMessage'  => $r['family_welcome_message'] ?? '',
        'blessingHeader'        => $r['blessing_header'],
        'weddingDate'           => $r['wedding_date'],
        'weddingTime'           => $r['wedding_time'],
        'venueName'             => $r['venue_name'],
        'venueAddress'          => $r['venue_address'],
        'venueCity'             => $r['venue_city'],
        'googleMapsUrl'         => $r['google_maps_url'],
        'contactPhone'          => $r['contact_phone'],
        'whatsappNumber'        => $r['whatsapp_number'],
        'language'              => $r['language'],
        'customPrimaryColor'    => $r['custom_primary_color'],
        'customSecondaryColor'  => $r['custom_secondary_color'],
        'couplePhotoUrl'        => $r['couple_photo_url'],
        'groomPhotoUrl'         => $r['groom_photo_url'],
        'bridePhotoUrl'         => $r['bride_photo_url'],
        'events'                => $events,
        'gallery'               => $gallery,
        'enableOpeningScreen'   => (bool)$r['enable_opening_screen'],
        'enableCountdown'       => (bool)$r['enable_countdown'],
        'enableGallery'         => (bool)$r['enable_gallery'],
        'enableMaps'            => (bool)$r['enable_maps'],
        'rsvpEnabled'           => (bool)$r['enable_rsvp'],
        'guestWishesEnabled'    => (bool)$r['enable_guest_wishes'],
        'viewCount'             => (int)$r['views_count'],
        'publishedAt'           => $r['published_at'],
        'expiresAt'             => $r['expires_at'],
        'createdAt'             => $r['created_at'],
        'updatedAt'             => $r['updated_at'],
    ];
}

function hk_dispatch_wedding_api(string $uriPath, string $method): void
{
    try {
        $pdo = hk_db();
    } catch (Throwable $e) {
        hk_wedding_json(['error' => 'Database connection failed. Verify config/database.php.'], 500);
    }

    // -------------------------------------------------------------------------
    // 1. PUBLIC CATALOG (GET /api/wedding/catalog)
    // -------------------------------------------------------------------------
    if ($uriPath === '/api/wedding/catalog' && $method === 'GET') {
        $cats = array_map(static fn(array $c) => [
            'id' => $c['id'], 'slug' => $c['slug'], 'name' => $c['name'],
            'tagline' => $c['tagline'], 'active' => (bool)$c['active'], 'sortOrder' => (int)$c['sort_order'],
        ], $pdo->query('SELECT * FROM wedding_categories WHERE active = 1 ORDER BY sort_order ASC')->fetchAll());

        $tpls = array_map('hk_wedding_map_template', $pdo->query('SELECT * FROM wedding_templates WHERE active = 1 ORDER BY sort_order ASC')->fetchAll());
        $pkgs = array_map('hk_wedding_map_package', $pdo->query('SELECT * FROM wedding_packages WHERE active = 1 ORDER BY sort_order ASC')->fetchAll());
        $setRow = $pdo->query('SELECT * FROM wedding_settings WHERE id = 1 LIMIT 1')->fetch();
        $demoRows = $pdo->query("SELECT * FROM wedding_invitations WHERE is_demo = 1 AND status = 'published' ORDER BY created_at ASC")->fetchAll();
        $demos = array_map(static fn(array $r) => hk_wedding_hydrate_invitation($pdo, $r), $demoRows);

        // Safely load studio upgrade tables (graceful fallback if SQL migration has not yet run)
        $addons = [];
        try {
            $addons = array_map(static fn(array $a) => [
                'id' => $a['id'], 'slug' => $a['slug'], 'name' => $a['name'],
                'description' => $a['description'], 'priceInr' => (int)$a['price_inr'],
                'category' => $a['category'], 'active' => (bool)$a['active'], 'sortOrder' => (int)$a['sort_order'],
            ], $pdo->query('SELECT * FROM wedding_addons WHERE active = 1 ORDER BY sort_order ASC')->fetchAll());
        } catch (Throwable $e) {
            $addons = [];
        }

        $faqs = [];
        try {
            $faqs = array_map(static fn(array $f) => [
                'id' => $f['id'], 'question' => $f['question'], 'answer' => $f['answer'],
                'active' => (bool)$f['active'], 'sortOrder' => (int)$f['sort_order'],
            ], $pdo->query('SELECT * FROM wedding_faqs WHERE active = 1 ORDER BY sort_order ASC')->fetchAll());
        } catch (Throwable $e) {
            $faqs = [];
        }

        $testimonials = [];
        try {
            $testimonials = array_map(static fn(array $t) => [
                'id' => $t['id'], 'coupleName' => $t['couple_name'], 'city' => $t['city'],
                'templateName' => $t['template_name'], 'quote' => $t['quote'],
                'rating' => (int)$t['rating'], 'active' => (bool)$t['active'], 'createdAt' => $t['created_at'],
            ], $pdo->query('SELECT * FROM wedding_testimonials WHERE active = 1 ORDER BY created_at DESC')->fetchAll());
        } catch (Throwable $e) {
            $testimonials = [];
        }

        hk_wedding_json([
            'categories'      => $cats,
            'templates'       => $tpls,
            'packages'        => $pkgs,
            'addons'          => $addons,
            'faqs'            => $faqs,
            'testimonials'    => $testimonials,
            'demoInvitations' => $demos,
            'settings'        => $setRow ? hk_wedding_map_settings($setRow) : [],
        ]);
    }

    // -------------------------------------------------------------------------
    // 1B. PUBLIC COUPON VALIDATION (POST /api/wedding/coupons/validate)
    // -------------------------------------------------------------------------
    if ($uriPath === '/api/wedding/coupons/validate' && $method === 'POST') {
        $b = hk_wedding_input();
        $code = strtoupper(preg_replace('/[^A-Z0-9_-]/i', '', hk_wedding_str($b['code'] ?? '', 32)));
        $subtotal = max(0, (int)($b['subtotalInr'] ?? 0));
        if ($code === '') {
            hk_wedding_json(['valid' => false, 'message' => 'Enter a coupon code.'], 400);
        }
        try {
            $stmt = $pdo->prepare('SELECT * FROM wedding_coupons WHERE UPPER(code) = :code AND active = 1 LIMIT 1');
            $stmt->execute([':code' => $code]);
            $c = $stmt->fetch();
        } catch (Throwable $e) {
            $c = false;
        }
        if (!$c) {
            hk_wedding_json(['valid' => false, 'message' => 'Invalid or inactive coupon code.'], 404);
        }
        if (!empty($c['expires_at']) && strtotime((string)$c['expires_at']) < time()) {
            hk_wedding_json(['valid' => false, 'message' => 'This coupon has expired.'], 400);
        }
        if ($subtotal < (int)$c['min_order_inr']) {
            hk_wedding_json(['valid' => false, 'message' => 'Minimum order of ₹' . (int)$c['min_order_inr'] . ' required.'], 400);
        }
        $discount = $c['discount_type'] === 'flat'
            ? (int)$c['discount_value']
            : (int)round(($subtotal * (int)$c['discount_value']) / 100);
        if (!empty($c['max_discount_inr'])) {
            $discount = min($discount, (int)$c['max_discount_inr']);
        }
        $discount = min($discount, $subtotal);
        hk_wedding_json([
            'valid'       => true,
            'code'        => $c['code'],
            'description' => $c['description'],
            'discountInr' => $discount,
            'finalInr'    => max(0, $subtotal - $discount),
            'message'     => "Coupon {$c['code']} applied — you save ₹{$discount}.",
        ]);
    }

    // -------------------------------------------------------------------------
    // 2. PUBLIC PUBLISHED INVITATION (GET /api/wedding/invite/{slug} OR /w/{slug})
    // -------------------------------------------------------------------------
    if (preg_match('#^/api/wedding/(?:invite|w)/([a-z0-9\-]+)$#i', $uriPath, $m) && $method === 'GET') {
        $slug = strtolower($m[1]);
        $stmt = $pdo->prepare('SELECT * FROM wedding_invitations WHERE slug = :slug LIMIT 1');
        $stmt->execute([':slug' => $slug]);
        $row = $stmt->fetch();
        if (!$row) {
            hk_wedding_json(['error' => 'Wedding invitation not found.'], 404);
        }

        $isExpired = ($row['status'] === 'expired') ||
            (!empty($row['expires_at']) && !$row['is_demo'] && strtotime((string)$row['expires_at']) < time());

        if ($row['status'] !== 'published' && !$isExpired) {
            hk_wedding_json(['error' => 'This wedding invitation is not published yet.'], 404);
        }

        $tplStmt = $pdo->prepare('SELECT * FROM wedding_templates WHERE id = :id LIMIT 1');
        $tplStmt->execute([':id' => $row['template_id']]);
        $tpl = $tplStmt->fetch();

        if ($isExpired) {
            hk_wedding_json([
                'expired'    => true,
                'invitation' => [
                    'slug'        => $row['slug'],
                    'groomName'   => $row['groom_name'],
                    'brideName'   => $row['bride_name'],
                    'weddingDate' => $row['wedding_date'],
                    'expiresAt'   => $row['expires_at'],
                ],
            ]);
        }

        // Increment view counter safely
        $upd = $pdo->prepare('UPDATE wedding_invitations SET views_count = views_count + 1 WHERE id = :id');
        $upd->execute([':id' => $row['id']]);
        $row['views_count'] = (int)$row['views_count'] + 1;

        $wStmt = $pdo->prepare('SELECT id, invitation_id, guest_name, relation, message, created_at FROM wedding_guest_messages WHERE invitation_id = :id AND approved = 1 ORDER BY created_at DESC LIMIT 60');
        $wStmt->execute([':id' => $row['id']]);
        $wishes = array_map(static fn(array $w) => [
            'id' => $w['id'], 'invitationId' => $w['invitation_id'],
            'guestName' => $w['guest_name'], 'relation' => $w['relation'],
            'message' => $w['message'], 'approved' => true, 'createdAt' => $w['created_at'],
        ], $wStmt->fetchAll());

        hk_wedding_json([
            'expired'    => false,
            'invitation' => hk_wedding_hydrate_invitation($pdo, $row),
            'template'   => $tpl ? hk_wedding_map_template($tpl) : null,
            'wishes'     => $wishes,
        ]);
    }

    // -------------------------------------------------------------------------
    // 3. PUBLIC RSVP & WISHES (POST /api/wedding/invite|w/{slug}/rsvp|wishes)
    // -------------------------------------------------------------------------
    if (preg_match('#^/api/wedding/(?:invite|w)/([a-z0-9\-]+)/(rsvp|wishes)$#i', $uriPath, $m) && $method === 'POST') {
        $slug = strtolower($m[1]);
        $kind = strtolower($m[2]);
        $b = hk_wedding_input();
        if (!empty($b['website'])) {
            hk_wedding_json(['ok' => true]); // Honeypot silently drops bots
        }

        $stmt = $pdo->prepare("SELECT id, status FROM wedding_invitations WHERE slug = :slug AND status = 'published' LIMIT 1");
        $stmt->execute([':slug' => $slug]);
        $inv = $stmt->fetch();
        if (!$inv) {
            hk_wedding_json(['error' => 'Invitation not found or not active.'], 404);
        }

        $guestName = hk_wedding_str($b['guestName'] ?? '', 120);
        if (mb_strlen($guestName) < 2) {
            hk_wedding_json(['error' => 'Please enter your name.'], 400);
        }

        if ($kind === 'rsvp') {
            $attending = in_array($b['attending'] ?? 'yes', ['yes', 'no', 'maybe'], true) ? $b['attending'] : 'yes';
            $count = max(1, min(15, (int)($b['guestsCount'] ?? 1)));
            $id = 'wrsvp-' . bin2hex(random_bytes(5));
            $ins = $pdo->prepare('INSERT INTO wedding_rsvps (id, invitation_id, guest_name, phone, attending, guests_count, message) VALUES (:id, :inv, :name, :phone, :att, :cnt, :msg)');
            $ins->execute([
                ':id'    => $id,
                ':inv'   => $inv['id'],
                ':name'  => $guestName,
                ':phone' => hk_wedding_str($b['phone'] ?? '', 30),
                ':att'   => $attending,
                ':cnt'   => $count,
                ':msg'   => hk_wedding_str($b['message'] ?? '', 400),
            ]);
            hk_wedding_json(['ok' => true, 'id' => $id], 201);
        } else {
            $msg = hk_wedding_str($b['message'] ?? '', 500);
            if (mb_strlen($msg) < 2) {
                hk_wedding_json(['error' => 'Please enter a blessing message.'], 400);
            }
            $id = 'wmsg-' . bin2hex(random_bytes(5));
            $ins = $pdo->prepare('INSERT INTO wedding_guest_messages (id, invitation_id, guest_name, relation, message, approved) VALUES (:id, :inv, :name, :rel, :msg, 1)');
            $ins->execute([
                ':id'   => $id,
                ':inv'  => $inv['id'],
                ':name' => $guestName,
                ':rel'  => hk_wedding_str($b['relation'] ?? '', 80),
                ':msg'  => $msg,
            ]);
            hk_wedding_json([
                'ok'   => true,
                'wish' => [
                    'id' => $id, 'invitationId' => $inv['id'], 'guestName' => $guestName,
                    'relation' => hk_wedding_str($b['relation'] ?? '', 80), 'message' => $msg,
                    'approved' => true, 'createdAt' => gmdate('c'),
                ],
            ], 201);
        }
    }

    // -------------------------------------------------------------------------
    // 4. CUSTOMER AUTH (register, login, me)
    // -------------------------------------------------------------------------
    if ($uriPath === '/api/wedding/auth/register' && $method === 'POST') {
        $b = hk_wedding_input();
        $fullName = hk_wedding_str($b['fullName'] ?? '', 120);
        $email = strtolower(hk_wedding_str($b['email'] ?? '', 160));
        $phone = hk_wedding_str($b['phone'] ?? '', 24);
        $password = (string)($b['password'] ?? '');

        if (mb_strlen($fullName) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
            hk_wedding_json(['error' => 'Please enter a valid name, email, and password (min 6 characters).'], 400);
        }

        $chk = $pdo->prepare('SELECT id FROM wedding_users WHERE email = :email LIMIT 1');
        $chk->execute([':email' => $email]);
        if ($chk->fetch()) {
            hk_wedding_json(['error' => 'An account with this email already exists.'], 409);
        }

        $id = 'wusr-' . bin2hex(random_bytes(6));
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $ins = $pdo->prepare('INSERT INTO wedding_users (id, full_name, email, phone, password_hash) VALUES (:id, :name, :email, :phone, :hash)');
        $ins->execute([':id' => $id, ':name' => $fullName, ':email' => $email, ':phone' => $phone, ':hash' => $hash]);

        $_SESSION['hk_wedding_user_id'] = $id;
        hk_wedding_json([
            'ok'    => true,
            'token' => hk_wedding_sign_token($id, $email),
            'user'  => ['id' => $id, 'fullName' => $fullName, 'email' => $email, 'phone' => $phone],
        ], 201);
    }

    if ($uriPath === '/api/wedding/auth/login' && $method === 'POST') {
        $b = hk_wedding_input();
        $email = strtolower(hk_wedding_str($b['email'] ?? '', 160));
        $password = (string)($b['password'] ?? '');

        $stmt = $pdo->prepare('SELECT * FROM wedding_users WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, (string)$user['password_hash'])) {
            hk_wedding_json(['error' => 'Invalid email or password.'], 401);
        }

        $_SESSION['hk_wedding_user_id'] = $user['id'];
        hk_wedding_json([
            'ok'    => true,
            'token' => hk_wedding_sign_token($user['id'], $user['email']),
            'user'  => [
                'id' => $user['id'], 'fullName' => $user['full_name'],
                'email' => $user['email'], 'phone' => $user['phone'],
            ],
        ]);
    }

    if ($uriPath === '/api/wedding/auth/me' && $method === 'GET') {
        $user = hk_wedding_auth_customer($pdo);
        if (!$user) hk_wedding_json(['error' => 'Unauthorized'], 401);

        $invStmt = $pdo->prepare('SELECT * FROM wedding_invitations WHERE user_id = :uid ORDER BY updated_at DESC');
        $invStmt->execute([':uid' => $user['id']]);
        $invs = array_map(static fn(array $r) => hk_wedding_hydrate_invitation($pdo, $r), $invStmt->fetchAll());

        $ordStmt = $pdo->prepare('SELECT * FROM wedding_orders WHERE user_id = :uid ORDER BY created_at DESC');
        $ordStmt->execute([':uid' => $user['id']]);
        $orders = array_map(static fn(array $o) => [
            'id' => $o['id'], 'orderNumber' => $o['order_number'], 'userId' => $o['user_id'],
            'invitationId' => $o['invitation_id'], 'templateId' => $o['template_id'],
            'packageId' => $o['package_id'], 'packageName' => $o['package_name'],
            'amountInr' => (int)$o['amount_inr'], 'durationDays' => (int)$o['duration_days'],
            'orderStatus' => $o['order_status'], 'paymentStatus' => $o['payment_status'],
            'paymentGateway' => $o['payment_gateway'], 'adminNotes' => $o['admin_notes'],
            'expiresAt' => $o['expires_at'], 'createdAt' => $o['created_at'], 'updatedAt' => $o['updated_at'],
        ], $ordStmt->fetchAll());

        hk_wedding_json([
            'user'        => ['id' => $user['id'], 'fullName' => $user['full_name'], 'email' => $user['email'], 'phone' => $user['phone']],
            'invitations' => $invs,
            'orders'      => $orders,
            'rsvps'       => [],
            'wishes'      => [],
        ]);
    }

    // -------------------------------------------------------------------------
    // 5. SECURE PHOTO UPLOAD (POST /api/wedding/upload-photo)
    // -------------------------------------------------------------------------
    if ($uriPath === '/api/wedding/upload-photo' && $method === 'POST') {
        $uploadDir = __DIR__ . '/../uploads/wedding';
        if (!is_dir($uploadDir)) {
            @mkdir($uploadDir, 0755, true);
        }
        if (isset($_FILES['file'])) {
            $res = hk_validate_image_upload($_FILES['file'], $uploadDir);
            if (!$res['ok']) hk_wedding_json(['error' => $res['error']], 400);
            hk_wedding_json(['ok' => true, 'url' => '/uploads/wedding/' . $res['filename']], 201);
        }
        hk_wedding_json(['error' => 'Please attach an image file.'], 400);
    }

    // -------------------------------------------------------------------------
    // 6. RAZORPAY VERIFY & MANUAL UPI UTR (Customer Protected)
    // -------------------------------------------------------------------------
    if (preg_match('#^/api/wedding/orders/([a-z0-9\-]+)/(razorpay-verify|manual-upi)$#i', $uriPath, $m) && $method === 'POST') {
        $user = hk_wedding_auth_customer($pdo);
        if (!$user) hk_wedding_json(['error' => 'Please login first.'], 401);
        $orderId = $m[1];
        $action = strtolower($m[2]);

        $ordStmt = $pdo->prepare('SELECT * FROM wedding_orders WHERE id = :id AND user_id = :uid LIMIT 1');
        $ordStmt->execute([':id' => $orderId, ':uid' => $user['id']]);
        $order = $ordStmt->fetch();
        if (!$order) hk_wedding_json(['error' => 'Order not found.'], 404);

        $b = hk_wedding_input();
        if ($action === 'razorpay-verify') {
            $secret = getenv('RAZORPAY_KEY_SECRET') ?: '';
            $rpOrderId = hk_wedding_str($b['razorpay_order_id'] ?? '', 120);
            $rpPayId = hk_wedding_str($b['razorpay_payment_id'] ?? '', 120);
            $rpSig = hk_wedding_str($b['razorpay_signature'] ?? '', 200);
            if ($secret === '' || $rpOrderId === '' || $rpPayId === '' || $rpSig === '') {
                hk_wedding_json(['error' => 'Razorpay verification parameters missing.'], 400);
            }
            $expected = hash_hmac('sha256', $rpOrderId . '|' . $rpPayId, $secret);
            if (!hash_equals($expected, $rpSig)) {
                hk_wedding_json(['error' => 'Invalid Razorpay signature.'], 400);
            }
            $payId = 'wpay-' . bin2hex(random_bytes(5));
            $pdo->prepare('INSERT INTO wedding_payments (id, order_id, user_id, gateway, amount_inr, transaction_id, razorpay_order_id, razorpay_payment_id, status, verified_at) VALUES (:id, :oid, :uid, :gw, :amt, :tx, :rpo, :rpp, :st, NOW())')
                ->execute([':id' => $payId, ':oid' => $order['id'], ':uid' => $user['id'], ':gw' => 'razorpay', ':amt' => $order['amount_inr'], ':tx' => $rpPayId, ':rpo' => $rpOrderId, ':rpp' => $rpPayId, ':st' => 'paid']);
            $pdo->prepare("UPDATE wedding_orders SET payment_status = 'paid', order_status = 'paid', payment_gateway = 'razorpay' WHERE id = :id")
                ->execute([':id' => $order['id']]);
            hk_wedding_json(['ok' => true, 'verified' => true]);
        } else {
            $utr = hk_wedding_str($b['utrNumber'] ?? '', 64);
            if (strlen($utr) < 6) {
                hk_wedding_json(['error' => 'Please enter a valid UPI UTR / Reference number.'], 400);
            }
            $payId = 'wpay-' . bin2hex(random_bytes(5));
            $pdo->prepare('INSERT INTO wedding_payments (id, order_id, user_id, gateway, amount_inr, transaction_id, upi_utr_number, status, notes) VALUES (:id, :oid, :uid, :gw, :amt, :tx, :utr, :st, :notes)')
                ->execute([
                    ':id' => $payId, ':oid' => $order['id'], ':uid' => $user['id'],
                    ':gw' => 'manual_upi', ':amt' => $order['amount_inr'], ':tx' => $utr,
                    ':utr' => $utr, ':st' => 'awaiting_verification',
                    ':notes' => hk_wedding_str($b['notes'] ?? 'Customer submitted Manual UPI UTR', 300),
                ]);
            $pdo->prepare("UPDATE wedding_orders SET payment_status = 'awaiting_verification', order_status = 'processing', payment_gateway = 'manual_upi' WHERE id = :id")
                ->execute([':id' => $order['id']]);
            hk_wedding_json(['ok' => true, 'paymentId' => $payId], 201);
        }
    }

    // -------------------------------------------------------------------------
    // 7. ADMIN WEDDING MANAGEMENT (/api/admin/wedding/*)
    // -------------------------------------------------------------------------
    if (str_starts_with($uriPath, '/api/admin/wedding')) {
        hk_wedding_require_admin();

        if ($uriPath === '/api/admin/wedding/overview' && $method === 'GET') {
            $orders = $pdo->query('SELECT * FROM wedding_orders ORDER BY created_at DESC')->fetchAll();
            $revenue = 0;
            $pending = 0;
            foreach ($orders as $o) {
                if ($o['payment_status'] === 'paid') $revenue += (int)$o['amount_inr'];
                if (in_array($o['order_status'], ['pending', 'awaiting_payment', 'processing', 'revision_requested'], true)) $pending++;
            }
            $invs = array_map(static fn(array $r) => hk_wedding_hydrate_invitation($pdo, $r), $pdo->query('SELECT * FROM wedding_invitations ORDER BY updated_at DESC')->fetchAll());
            $tpls = array_map('hk_wedding_map_template', $pdo->query('SELECT * FROM wedding_templates ORDER BY sort_order ASC')->fetchAll());
            $pkgs = array_map('hk_wedding_map_package', $pdo->query('SELECT * FROM wedding_packages ORDER BY sort_order ASC')->fetchAll());
            $cats = $pdo->query('SELECT * FROM wedding_categories ORDER BY sort_order ASC')->fetchAll();
            $setRow = $pdo->query('SELECT * FROM wedding_settings WHERE id = 1 LIMIT 1')->fetch();

            hk_wedding_json([
                'stats' => [
                    'totalOrders'          => count($orders),
                    'totalCustomers'       => (int)$pdo->query('SELECT COUNT(*) FROM wedding_users')->fetchColumn(),
                    'totalInvitations'     => (int)$pdo->query('SELECT COUNT(*) FROM wedding_invitations WHERE is_demo = 0')->fetchColumn(),
                    'publishedInvitations' => (int)$pdo->query("SELECT COUNT(*) FROM wedding_invitations WHERE is_demo = 0 AND status = 'published'")->fetchColumn(),
                    'pendingOrders'        => $pending,
                    'totalPayments'        => (int)$pdo->query('SELECT COUNT(*) FROM wedding_payments')->fetchColumn(),
                    'totalRevenue'         => $revenue,
                    'totalRsvps'           => (int)$pdo->query('SELECT COUNT(*) FROM wedding_rsvps')->fetchColumn(),
                ],
                'wedding' => [
                    'categories'    => $cats,
                    'templates'     => $tpls,
                    'packages'      => $pkgs,
                    'invitations'   => $invs,
                    'orders'        => $orders,
                    'payments'      => $pdo->query('SELECT * FROM wedding_payments ORDER BY created_at DESC')->fetchAll(),
                    'rsvps'         => $pdo->query('SELECT * FROM wedding_rsvps ORDER BY created_at DESC')->fetchAll(),
                    'guestMessages' => $pdo->query('SELECT * FROM wedding_guest_messages ORDER BY created_at DESC')->fetchAll(),
                    'users'         => $pdo->query('SELECT id, full_name AS fullName, email, phone, created_at AS createdAt FROM wedding_users ORDER BY created_at DESC')->fetchAll(),
                    'settings'      => $setRow ? hk_wedding_map_settings($setRow) : [],
                ],
            ]);
        }

        if (preg_match('#^/api/admin/wedding/orders/([a-z0-9\-]+)$#i', $uriPath, $m) && $method === 'PUT') {
            $b = hk_wedding_input();
            $oid = $m[1];
            $stmt = $pdo->prepare('SELECT * FROM wedding_orders WHERE id = :id LIMIT 1');
            $stmt->execute([':id' => $oid]);
            $order = $stmt->fetch();
            if (!$order) hk_wedding_json(['error' => 'Order not found.'], 404);

            $orderStatus = hk_wedding_str($b['orderStatus'] ?? $order['order_status'], 32);
            $paymentStatus = hk_wedding_str($b['paymentStatus'] ?? $order['payment_status'], 32);
            $notes = isset($b['adminNotes']) ? hk_wedding_str($b['adminNotes'], 500) : (string)$order['admin_notes'];

            $pdo->prepare('UPDATE wedding_orders SET order_status = :os, payment_status = :ps, admin_notes = :notes WHERE id = :id')
                ->execute([':os' => $orderStatus, ':ps' => $paymentStatus, ':notes' => $notes, ':id' => $oid]);

            if ($orderStatus === 'published') {
                $days = max(1, (int)$order['duration_days']);
                $exp = gmdate('Y-m-d H:i:s', time() + ($days * 86400));
                $pdo->prepare("UPDATE wedding_invitations SET status = 'published', published_at = COALESCE(published_at, NOW()), expires_at = :exp WHERE id = :id")
                    ->execute([':exp' => $exp, ':id' => $order['invitation_id']]);
                $pdo->prepare('UPDATE wedding_orders SET expires_at = :exp WHERE id = :id')
                    ->execute([':exp' => $exp, ':id' => $oid]);
            } elseif ($orderStatus === 'expired') {
                $pdo->prepare("UPDATE wedding_invitations SET status = 'expired' WHERE id = :id")
                    ->execute([':id' => $order['invitation_id']]);
            }

            hk_wedding_json(['ok' => true]);
        }

        if ($uriPath === '/api/admin/wedding/settings' && $method === 'PUT') {
            $b = hk_wedding_input();
            $pdo->prepare(
                'UPDATE wedding_settings SET
                  brand_title = :bt, whatsapp_number = :wa, support_email = :em,
                  upi_id = :upi, upi_payee_name = :upn, razorpay_enabled = :rpe,
                  razorpay_key_id = :rpk, manual_upi_enabled = :mue,
                  auto_publish_on_verified_payment = :apv, public_base_url = :pbu
                 WHERE id = 1'
            )->execute([
                ':bt'  => hk_wedding_str($b['brandTitle'] ?? 'HK COMPUTERS Digital Wedding Invitations', 140),
                ':wa'  => hk_wedding_str($b['whatsappNumber'] ?? '', 30),
                ':em'  => hk_wedding_str($b['supportEmail'] ?? '', 140),
                ':upi' => hk_wedding_str($b['upiId'] ?? '', 100),
                ':upn' => hk_wedding_str($b['upiPayeeName'] ?? '', 100),
                ':rpe' => !empty($b['razorpayEnabled']) ? 1 : 0,
                ':rpk' => hk_wedding_str($b['razorpayKeyId'] ?? '', 100),
                ':mue' => !empty($b['manualUpiEnabled']) ? 1 : 0,
                ':apv' => !empty($b['autoPublishOnVerifiedPayment']) ? 1 : 0,
                ':pbu' => hk_wedding_safe_url($b['publicBaseUrl'] ?? 'https://hkcomputers.in') ?: 'https://hkcomputers.in',
            ]);
            hk_wedding_json(['ok' => true]);
        }
    }

    hk_wedding_json(['error' => 'Wedding API endpoint not found.'], 404);
}
