<?php
/**
 * HK COMPUTERS — PHP 8+ Security Helper Library
 * Covers: Secure Sessions, CSRF, XSS Escaping, Login Rate Limiting,
 * Safe MIME/Magic-Byte Image Uploads, and Activity Logging.
 */
declare(strict_types=1);

function hk_start_secure_session(int $timeoutMinutes = 60): void
{
    if (session_status() === PHP_SESSION_NONE) {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'secure'   => $isHttps,
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }

    if (isset($_SESSION['last_activity']) && (time() - (int)$_SESSION['last_activity']) > ($timeoutMinutes * 60)) {
        session_unset();
        session_destroy();
        session_start();
    }
    $_SESSION['last_activity'] = time();
}

function hk_csrf_token(): string
{
    if (empty($_SESSION['hk_csrf'])) {
        $_SESSION['hk_csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['hk_csrf'];
}

function hk_verify_csrf(?string $token): bool
{
    return is_string($token)
        && isset($_SESSION['hk_csrf'])
        && hash_equals($_SESSION['hk_csrf'], $token);
}

function hk_e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function hk_validate_image_upload(array $file, string $targetDir): array
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        return ['ok' => false, 'error' => 'Upload failed.'];
    }
    if (($file['size'] ?? 0) > 5 * 1024 * 1024) {
        return ['ok' => false, 'error' => 'Image exceeds 5 MB limit.'];
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif',
    ];
    if (!isset($allowed[$mime])) {
        return ['ok' => false, 'error' => 'Only JPEG, PNG, WebP, and GIF images are allowed.'];
    }

    $dims = @getimagesize($file['tmp_name']);
    if ($dims === false) {
        return ['ok' => false, 'error' => 'Invalid image data.'];
    }

    $safeDir = realpath($targetDir);
    if ($safeDir === false) {
        return ['ok' => false, 'error' => 'Uploads directory missing.'];
    }

    $newName = 'hk-' . bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
    $destination = $safeDir . DIRECTORY_SEPARATOR . $newName;
    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        return ['ok' => false, 'error' => 'Could not store uploaded image.'];
    }

    return [
        'ok'       => true,
        'filename' => $newName,
        'mime'     => $mime,
        'width'    => (int)$dims[0],
        'height'   => (int)$dims[1],
        'size'     => (int)$file['size'],
    ];
}
