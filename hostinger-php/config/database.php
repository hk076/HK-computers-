<?php
/**
 * HK COMPUTERS — Hostinger MySQL PDO Database Connector
 * Configure credentials from Hostinger hPanel -> Databases.
 * Do NOT commit real production passwords to public repositories.
 */
declare(strict_types=1);

define('HK_DB_HOST', getenv('HK_DB_HOST') ?: 'localhost');
define('HK_DB_NAME', getenv('HK_DB_NAME') ?: 'u000000000_hkcomputers');
define('HK_DB_USER', getenv('HK_DB_USER') ?: 'u000000000_hkadmin');
define('HK_DB_PASS', getenv('HK_DB_PASS') ?: 'REPLACE_WITH_STRONG_DB_PASSWORD');
define('HK_APP_URL', getenv('HK_APP_URL') ?: 'https://www.hkcomputers.in');

function hk_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', HK_DB_HOST, HK_DB_NAME);
    $pdo = new PDO($dsn, HK_DB_USER, HK_DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    return $pdo;
}
