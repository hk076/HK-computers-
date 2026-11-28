<?php
/**
 * HK COMPUTERS — PHP 8+ PDO Billing & ERP Calculation / Transaction Engine
 * Compatible with Hostinger Shared Hosting (PHP 8.0+, MySQL 8+/MariaDB, PDO).
 * Zero Composer, Node.js, or external library dependencies.
 */
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/security.php';

function hk_json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function hk_read_json_body(): array
{
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw ?: '{}', true);
    if (!is_array($decoded)) {
        hk_json_response(['error' => 'Invalid JSON request payload.'], 400);
    }
    return $decoded;
}

function hk_billing_uid(string $prefix): string
{
    return $prefix . '-' . bin2hex(random_bytes(8));
}

function hk_generate_share_token(): string
{
    return bin2hex(random_bytes(20));
}

function hk_round2(float $value): float
{
    return round($value, 2);
}

/**
 * Verify authenticated admin session (session cookie or X-CSRF-Token on writes).
 */
function hk_require_admin_auth(): array
{
    hk_start_secure_session(60);

    if (empty($_SESSION['hk_admin_id']) || empty($_SESSION['hk_admin_username'])) {
        hk_json_response(['error' => 'Unauthorized. Please log in to the Admin Panel.'], 401);
    }

    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
        $csrfHeader = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? null;
        if (!hk_verify_csrf(is_string($csrfHeader) ? $csrfHeader : null)) {
            hk_json_response(['error' => 'Missing or invalid CSRF token.'], 403);
        }
    }

    $rawRole = (string)($_SESSION['hk_admin_role'] ?? 'super_admin');
    $normalizedRole = $rawRole === 'editor' ? 'admin' : $rawRole;

    return [
        'id'       => (int)$_SESSION['hk_admin_id'],
        'username' => (string)$_SESSION['hk_admin_username'],
        'role'     => $normalizedRole,
    ];
}

function hk_require_billing_role(array $admin, array $allowedRoles): void
{
    $role = (string)($admin['role'] ?? 'super_admin');
    if ($role === 'super_admin') {
        return;
    }
    if (!in_array($role, $allowedRoles, true)) {
        hk_json_response(['error' => 'Your staff role does not have permission for this billing action.'], 403);
    }
}

function hk_log_billing_activity(PDO $pdo, string $actor, string $action, string $entity, string $details): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO activity_logs (actor, action, entity, details, ip_address)
         VALUES (:actor, :action, :entity, :details, :ip)'
    );
    $stmt->execute([
        ':actor'   => $actor,
        ':action'  => $action,
        ':entity'  => $entity,
        ':details' => mb_substr($details, 0, 1000),
        ':ip'      => (string)($_SERVER['REMOTE_ADDR'] ?? ''),
    ]);
}

function hk_record_billing_audit(
    PDO $pdo,
    array $admin,
    string $action,
    string $entityType,
    string $entityId,
    string $entityRef,
    string $summary
): void {
    $actor = (string)($admin['username'] ?? 'admin');
    $role = (string)($admin['role'] ?? 'super_admin');
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    try {
        $stmt = $pdo->prepare(
            'INSERT INTO billing_audit_logs (id, actor_username, actor_role, action, entity_type, entity_id, entity_ref, summary, ip_address)
             VALUES (:id, :actor, :role, :action, :etype, :eid, :eref, :summary, :ip)'
        );
        $stmt->execute([
            ':id'      => hk_billing_uid('aud'),
            ':actor'   => $actor,
            ':role'    => $role,
            ':action'  => mb_substr($action, 0, 80),
            ':etype'   => mb_substr($entityType, 0, 40),
            ':eid'     => mb_substr($entityId, 0, 64),
            ':eref'    => mb_substr($entityRef, 0, 80),
            ':summary' => mb_substr($summary, 0, 320),
            ':ip'      => mb_substr($ip, 0, 64),
        ]);
    } catch (Throwable) {
        // Fallback gracefully if table not yet migrated on older DBs
    }
    hk_log_billing_activity($pdo, $actor, $action, ucfirst($entityType), $summary);
}

/**
 * Normalize React or PHP invoice type aliases into canonical MySQL ENUM values.
 */
function hk_normalize_invoice_type(string $rawType): string
{
    return match ($rawType) {
        'gst', 'gst_invoice'               => 'gst',
        'non_gst', 'non_gst_invoice'       => 'non_gst',
        'cash_memo'                        => 'cash_memo',
        'credit_note'                      => 'credit_note',
        'delivery_challan'                 => 'delivery_challan',
        'service', 'service_invoice'       => 'service',
        'product', 'product_invoice'       => 'product',
        'laptop_sales'                     => 'laptop_sales',
        'computer_sales'                   => 'computer_sales',
        'repair', 'repair_invoice'         => 'repair',
        'proforma', 'proforma_invoice'     => 'proforma',
        'payment_receipt'                  => 'payment_receipt',
        default                            => 'gst',
    };
}

function hk_sanitize_media_url(string $raw): string
{
    $url = trim($raw);
    if ($url === '' || strlen($url) > 255) {
        return '';
    }
    if (preg_match('/[\r\n\t\x00-\x1f]/', $url)) {
        return '';
    }
    if (str_starts_with($url, '/uploads/') && !str_contains($url, '..')) {
        return $url;
    }
    if (preg_match('#^https?://#i', $url) && filter_var($url, FILTER_VALIDATE_URL)) {
        return $url;
    }
    return '';
}

function hk_parse_serial_list(mixed $raw): array
{
    $list = [];
    if (is_array($raw)) {
        $list = array_map(static fn($v): string => trim((string)$v), $raw);
    } elseif (is_string($raw)) {
        $list = array_map('trim', preg_split('/[\r\n,;]+/', $raw) ?: []);
    }
    $clean = [];
    $seen = [];
    foreach ($list as $sn) {
        $sn = mb_substr($sn, 0, 120);
        if ($sn === '') {
            continue;
        }
        $key = strtolower($sn);
        if (!isset($seen[$key])) {
            $seen[$key] = true;
            $clean[] = $sn;
        }
        if (count($clean) >= 200) {
            break;
        }
    }
    return $clean;
}

/**
 * Authoritative Server-Side GST / Non-GST Calculation Engine.
 * Supports pre-GST invoice-level discount (amount or percent) proportionally allocated
 * across line items so GST and HSN-wise summaries match identically across Express & PHP.
 */
function hk_calculate_document_totals(
    array $rawItems,
    string $taxMode,
    bool $enableRoundOff = true,
    string $invoiceDiscountType = 'amount',
    float $invoiceDiscountValue = 0.0,
    string $pricingMode = 'tax_exclusive'
): array {
    $allowedTaxModes = ['intra_state', 'inter_state', 'non_gst'];
    $mode = in_array($taxMode, $allowedTaxModes, true) ? $taxMode : 'intra_state';
    $pMode = $pricingMode === 'tax_inclusive' ? 'tax_inclusive' : 'tax_exclusive';
    $invDiscType = $invoiceDiscountType === 'percent' ? 'percent' : 'amount';
    $invDiscVal = max(0.0, $invDiscType === 'percent' ? min(100.0, $invoiceDiscountValue) : $invoiceDiscountValue);

    $prelim = [];
    $subtotal = 0.0;
    $lineDiscountTotal = 0.0;
    $netBeforeInvDisc = 0.0;

    foreach ($rawItems as $idx => $item) {
        if (!is_array($item)) {
            continue;
        }
        $name = trim((string)($item['name'] ?? ''));
        if ($name === '') {
            continue;
        }
        $qty = max(0.01, min(100000.0, (float)($item['quantity'] ?? 1)));
        $unitPrice = max(0.0, (float)($item['unitPrice'] ?? 0));
        $discountType = ($item['discountType'] ?? 'percent') === 'fixed' ? 'fixed' : 'percent';
        $discountValue = max(0.0, (float)($item['discountValue'] ?? ($item['discountPercent'] ?? 0)));
        $taxRate = $mode === 'non_gst' ? 0.0 : min(100.0, max(0.0, (float)($item['taxRate'] ?? 0)));

        $lineSub = hk_round2($qty * $unitPrice);
        $lineDisc = $discountType === 'percent'
            ? hk_round2($lineSub * (min(100.0, $discountValue) / 100.0))
            : hk_round2(min($lineSub, $discountValue));
        $netAfterLine = hk_round2(max(0.0, $lineSub - $lineDisc));

        $subtotal += $lineSub;
        $lineDiscountTotal += $lineDisc;
        $netBeforeInvDisc += $netAfterLine;

        $prelim[] = [
            'item'         => $item,
            'idx'          => $idx,
            'name'         => $name,
            'qty'          => hk_round2($qty),
            'unitPrice'    => hk_round2($unitPrice),
            'discountType' => $discountType,
            'discountVal'  => hk_round2($discountValue),
            'taxRate'      => hk_round2($taxRate),
            'lineSub'      => $lineSub,
            'lineDisc'     => $lineDisc,
            'netAfterLine' => $netAfterLine,
        ];
    }

    $subtotal = hk_round2($subtotal);
    $lineDiscountTotal = hk_round2($lineDiscountTotal);
    $netBeforeInvDisc = hk_round2($netBeforeInvDisc);

    $invoiceDiscountAmount = 0.0;
    if ($netBeforeInvDisc > 0.0 && $invDiscVal > 0.0) {
        $invoiceDiscountAmount = $invDiscType === 'percent'
            ? hk_round2(($netBeforeInvDisc * $invDiscVal) / 100.0)
            : hk_round2(min($netBeforeInvDisc, $invDiscVal));
    }

    $items = [];
    $taxableValue = 0.0;
    $cgstAmount = 0.0;
    $sgstAmount = 0.0;
    $igstAmount = 0.0;
    $remainingInvDisc = $invoiceDiscountAmount;
    $count = count($prelim);

    foreach ($prelim as $pos => $p) {
        $allocatedInvDisc = 0.0;
        if ($invoiceDiscountAmount > 0.0 && $netBeforeInvDisc > 0.0) {
            if ($pos === $count - 1) {
                $allocatedInvDisc = hk_round2(min($p['netAfterLine'], $remainingInvDisc));
            } else {
                $allocatedInvDisc = hk_round2(($p['netAfterLine'] / $netBeforeInvDisc) * $invoiceDiscountAmount);
                $allocatedInvDisc = min($p['netAfterLine'], $allocatedInvDisc);
                $remainingInvDisc = hk_round2(max(0.0, $remainingInvDisc - $allocatedInvDisc));
            }
        }

        $netAfterInvDisc = hk_round2(max(0.0, $p['netAfterLine'] - $allocatedInvDisc));
        $lineTaxable = $netAfterInvDisc;
        $lineCgst = 0.0;
        $lineSgst = 0.0;
        $lineIgst = 0.0;
        if ($mode !== 'non_gst' && $p['taxRate'] > 0.0) {
            if ($pMode === 'tax_inclusive') {
                $lineTaxable = hk_round2($netAfterInvDisc / (1.0 + ($p['taxRate'] / 100.0)));
                $extractedTax = hk_round2(max(0.0, $netAfterInvDisc - $lineTaxable));
                if ($mode === 'intra_state') {
                    $lineCgst = hk_round2($extractedTax / 2.0);
                    $lineSgst = hk_round2($extractedTax - $lineCgst);
                } else {
                    $lineIgst = $extractedTax;
                }
            } elseif ($mode === 'intra_state') {
                $halfRate = $p['taxRate'] / 2.0;
                $lineCgst = hk_round2(($lineTaxable * $halfRate) / 100.0);
                $lineSgst = hk_round2(($lineTaxable * $halfRate) / 100.0);
            } else {
                $lineIgst = hk_round2(($lineTaxable * $p['taxRate']) / 100.0);
            }
        }
        $lineTax = hk_round2($lineCgst + $lineSgst + $lineIgst);
        $lineTotal = $pMode === 'tax_inclusive' && $mode !== 'non_gst'
            ? $netAfterInvDisc
            : hk_round2($lineTaxable + $lineTax);

        $taxableValue += $lineTaxable;
        $cgstAmount += $lineCgst;
        $sgstAmount += $lineSgst;
        $igstAmount += $lineIgst;

        $raw = $p['item'];
        $catalogId = !empty($raw['catalogId'])
            ? (string)$raw['catalogId']
            : (!empty($raw['refId']) ? (string)$raw['refId'] : null);
        $serialNo = trim((string)($raw['serialNumber'] ?? ($raw['serialOrImei'] ?? '')));

        $items[] = [
            'id'              => !empty($raw['id']) ? (string)$raw['id'] : hk_billing_uid('itm'),
            'itemType'        => in_array(($raw['itemType'] ?? 'product'), ['product', 'service', 'custom'], true)
                ? (string)$raw['itemType']
                : 'product',
            'catalogId'       => $catalogId,
            'name'            => mb_substr($p['name'], 0, 220),
            'description'     => mb_substr(trim((string)($raw['description'] ?? '')), 0, 400),
            'hsnSac'          => mb_substr(trim((string)($raw['hsnSac'] ?? '')), 0, 30),
            'unit'            => trim((string)($raw['unit'] ?? 'Nos')) ?: 'Nos',
            'quantity'        => $p['qty'],
            'unitPrice'       => $p['unitPrice'],
            'discountType'    => $p['discountType'],
            'discountValue'   => $p['discountVal'],
            'discountPercent' => $p['discountType'] === 'percent' ? $p['discountVal'] : 0.0,
            'taxRate'         => $p['taxRate'],
            'serialNumber'    => mb_substr($serialNo, 0, 120),
            'warranty'        => mb_substr(trim((string)($raw['warranty'] ?? '')), 0, 80),
            'imageUrl'        => hk_sanitize_media_url((string)($raw['imageUrl'] ?? '')),
            'lineSubtotal'    => $p['lineSub'],
            'lineDiscount'    => $p['lineDisc'],
            'taxableValue'    => $lineTaxable,
            'cgstAmount'      => $lineCgst,
            'sgstAmount'      => $lineSgst,
            'igstAmount'      => $lineIgst,
            'taxAmount'       => $lineTax,
            'lineTotal'       => $lineTotal,
            'sortOrder'       => $pos + 1,
        ];
    }

    $totalDiscount = hk_round2($lineDiscountTotal + $invoiceDiscountAmount);
    $taxableValue = hk_round2($taxableValue);
    $cgstAmount = hk_round2($cgstAmount);
    $sgstAmount = hk_round2($sgstAmount);
    $igstAmount = hk_round2($igstAmount);
    $totalTax = hk_round2($cgstAmount + $sgstAmount + $igstAmount);
    $rawGrand = hk_round2($taxableValue + $totalTax);
    $grandTotal = $enableRoundOff ? (float)round($rawGrand) : $rawGrand;
    $roundOff = hk_round2($grandTotal - $rawGrand);

    return [
        'items'                 => $items,
        'subtotal'              => $subtotal,
        'lineDiscountTotal'     => $lineDiscountTotal,
        'invoiceDiscountType'   => $invDiscType,
        'invoiceDiscountValue'  => hk_round2($invDiscVal),
        'invoiceDiscountAmount' => $invoiceDiscountAmount,
        'totalDiscount'         => $totalDiscount,
        'taxableValue'          => $taxableValue,
        'cgstAmount'            => $cgstAmount,
        'sgstAmount'            => $sgstAmount,
        'igstAmount'            => $igstAmount,
        'totalTax'              => $totalTax,
        'roundOff'              => $roundOff,
        'grandTotal'            => $grandTotal,
    ];
}

function hk_invoice_prefix(string $invoiceType, array $numbering): string
{
    $norm = hk_normalize_invoice_type($invoiceType);
    return match ($norm) {
        'non_gst'          => (string)($numbering['nonGstPrefix'] ?? 'HK-BILL'),
        'cash_memo'        => (string)($numbering['cashMemoPrefix'] ?? 'HK-CM'),
        'credit_note'      => (string)($numbering['creditNotePrefix'] ?? 'HK-CN'),
        'delivery_challan' => (string)($numbering['deliveryChallanPrefix'] ?? 'HK-DC'),
        'service'          => (string)($numbering['servicePrefix'] ?? 'HK-SRV'),
        'product'          => (string)($numbering['productPrefix'] ?? 'HK-PRD'),
        'laptop_sales'     => (string)($numbering['laptopPrefix'] ?? 'HK-LTP'),
        'computer_sales'   => (string)($numbering['computerPrefix'] ?? 'HK-CMP'),
        'repair'           => (string)($numbering['repairPrefix'] ?? 'HK-REP'),
        'proforma'         => (string)($numbering['proformaPrefix'] ?? 'HK-PI'),
        'payment_receipt'  => (string)($numbering['receiptPrefix'] ?? 'HK-RCP'),
        default            => (string)($numbering['gstPrefix'] ?? 'HK-INV'),
    };
}

function hk_format_doc_number(string $prefix, int $seq, int $padding = 4): string
{
    $clean = trim($prefix) !== '' ? trim($prefix) : 'HK-INV';
    return $clean . '-' . str_pad((string)$seq, max(3, $padding), '0', STR_PAD_LEFT);
}

function hk_get_business_settings(PDO $pdo): array
{
    $row = $pdo->query('SELECT * FROM billing_business_settings WHERE id = 1')->fetch();
    if (!$row) {
        return [
            'businessName' => 'HK COMPUTERS',
            'tagline'      => 'WE DESIGN | WE DEVELOP | WE DELIVER',
            'address'      => 'Runija, Badnagar, Ujjain, Madhya Pradesh, India',
            'phone'        => '+91 7400740765',
            'email'        => 'info@hkcomputers.in',
            'website'      => 'https://www.hkcomputers.in',
            'enableRoundOff' => true,
            'numbering'    => [
                'gstPrefix' => 'HK-INV', 'nonGstPrefix' => 'HK-BILL', 'servicePrefix' => 'HK-SRV',
                'repairPrefix' => 'HK-REP', 'proformaPrefix' => 'HK-PI', 'quotationPrefix' => 'HK-QTN',
                'receiptPrefix' => 'HK-RCP', 'purchasePrefix' => 'HK-PO',
                'nextInvoiceNumber' => 1001, 'nextQuotationNumber' => 201,
                'nextReceiptNumber' => 501, 'nextPurchaseNumber' => 301, 'padding' => 4,
            ],
        ];
    }

    $numbering = json_decode((string)$row['numbering_json'], true);
    if (!is_array($numbering)) {
        $numbering = ['gstPrefix' => 'HK-INV', 'nextInvoiceNumber' => 1001, 'padding' => 4];
    }

    return [
        'businessName'       => (string)$row['business_name'],
        'tagline'            => (string)$row['tagline'],
        'logoUrl'            => (string)($row['logo_url'] ?? ''),
        'address'            => (string)$row['address'],
        'stateName'          => (string)$row['state_name'],
        'stateCode'          => (string)$row['state_code'],
        'phone'              => (string)$row['phone'],
        'whatsapp'           => (string)$row['whatsapp'],
        'email'              => (string)$row['email'],
        'website'            => (string)$row['website'],
        'gstin'              => (string)($row['gstin'] ?? ''),
        'pan'                => (string)($row['pan'] ?? ''),
        'gstEnabled'         => (bool)$row['gst_enabled'],
        'defaultGstRate'     => (float)$row['default_gst_rate'],
        'defaultTaxMode'     => (string)$row['default_tax_mode'],
        'enableRoundOff'     => (bool)$row['enable_round_off'],
        'defaultTemplate'    => (string)$row['default_template'],
        'defaultPaperSize'   => (string)$row['default_paper_size'],
        'primaryColor'       => (string)$row['primary_color'],
        'accentColor'        => (string)$row['accent_color'],
        'signatureUrl'       => (string)($row['signature_url'] ?? ''),
        'stampUrl'           => (string)($row['stamp_url'] ?? ''),
        'signatoryName'      => (string)$row['signatory_name'],
        'signatoryTitle'     => (string)$row['signatory_title'],
        'upiId'              => (string)($row['upi_id'] ?? ''),
        'upiPayeeName'       => (string)$row['upi_payee_name'],
        'upiQrUrl'           => (string)($row['upi_qr_url'] ?? ''),
        'upiInstructions'    => (string)($row['upi_instructions'] ?? ''),
        'bankName'           => (string)($row['bank_name'] ?? ''),
        'bankAccountName'    => (string)($row['bank_account_name'] ?? ''),
        'bankAccountNumber'  => (string)($row['bank_account_number'] ?? ''),
        'bankIfsc'           => (string)($row['bank_ifsc'] ?? ''),
        'bankBranch'         => (string)($row['bank_branch'] ?? ''),
        'numbering'          => $numbering,
        'footerNote'         => (string)($row['footer_note'] ?? ''),
        'termsAndConditions' => (string)($row['terms_and_conditions'] ?? ''),
        'thankYouMessage'    => (string)($row['thank_you_message'] ?? ''),
    ];
}

/**
 * Delta-Safe Inventory Reconciliation inside an active PDO transaction.
 * Prevents duplicate stock deduction when an invoice is edited or cancelled.
 */
function hk_reconcile_invoice_stock(
    PDO $pdo,
    string $invoiceId,
    string $invoiceNumber,
    array $prevDeducted,
    array $desiredDeducted,
    string $actor,
    string $reasonType = 'invoice_sale'
): array {
    $allIds = array_unique(array_merge(array_keys($prevDeducted), array_keys($desiredDeducted)));
    $nextDeducted = [];

    $selectProd = $pdo->prepare('SELECT id, name, sku, stock, min_stock FROM billing_products WHERE id = :id FOR UPDATE');
    $updateProd = $pdo->prepare('UPDATE billing_products SET stock = :stock WHERE id = :id');
    $insertMove = $pdo->prepare(
        'INSERT INTO billing_stock_movements
         (id, product_id, product_name, sku, movement_type, quantity_change, previous_stock, new_stock, reference_type, reference_id, reference_number, notes, actor)
         VALUES (:id, :pid, :pname, :sku, :mtype, :qchg, :pstock, :nstock, :rtype, :rid, :rnum, :notes, :actor)'
    );

    foreach ($allIds as $productId) {
        $prevQty = (int)round((float)($prevDeducted[$productId] ?? 0));
        $nextQty = (int)round((float)($desiredDeducted[$productId] ?? 0));
        if ($nextQty !== 0) {
            $nextDeducted[$productId] = $nextQty;
        }
        $delta = $nextQty - $prevQty;
        if ($delta === 0) {
            continue;
        }

        $selectProd->execute([':id' => $productId]);
        $prod = $selectProd->fetch();
        if (!$prod) {
            continue;
        }

        $prevStock = (int)$prod['stock'];
        $newStock = max(0, $prevStock - $delta);
        $updateProd->execute([':stock' => $newStock, ':id' => $productId]);

        $movementType = $delta > 0
            ? $reasonType
            : ($reasonType === 'sales_return' ? 'sales_return' : 'invoice_cancel');
        $insertMove->execute([
            ':id'     => hk_billing_uid('stk'),
            ':pid'    => $productId,
            ':pname'  => (string)$prod['name'],
            ':sku'    => (string)$prod['sku'],
            ':mtype'  => $movementType,
            ':qchg'   => -$delta,
            ':pstock' => $prevStock,
            ':nstock' => $newStock,
            ':rtype'  => 'invoice',
            ':rid'    => $invoiceId,
            ':rnum'   => $invoiceNumber,
            ':notes'  => $delta > 0
                ? "Auto stock deduction for {$invoiceNumber}"
                : "Stock restored from {$invoiceNumber}",
            ':actor'  => $actor,
        ]);
    }

    return $nextDeducted;
}

function hk_recompute_invoice_payment_status(PDO $pdo, string $invoiceId): void
{
    $stmt = $pdo->prepare('SELECT grand_total, due_date, payment_status FROM billing_invoices WHERE id = :id FOR UPDATE');
    $stmt->execute([':id' => $invoiceId]);
    $inv = $stmt->fetch();
    if (!$inv || $inv['payment_status'] === 'cancelled') {
        return;
    }

    $sumStmt = $pdo->prepare(
        'SELECT COALESCE(SUM(amount), 0) AS total_paid,
                COALESCE(SUM(CASE WHEN is_advance = 1 THEN amount ELSE 0 END), 0) AS total_adv
         FROM billing_payments WHERE invoice_id = :id'
    );
    $sumStmt->execute([':id' => $invoiceId]);
    $sums = $sumStmt->fetch();

    $grand = (float)$inv['grand_total'];
    $paid = hk_round2((float)($sums['total_paid'] ?? 0));
    $adv = hk_round2((float)($sums['total_adv'] ?? 0));
    $balance = hk_round2(max(0.0, $grand - $paid));

    $status = 'unpaid';
    if ($grand > 0 && $paid >= $grand) {
        $status = 'paid';
    } elseif ($paid > 0) {
        $status = 'partial';
    } elseif (!empty($inv['due_date']) && (string)$inv['due_date'] < date('Y-m-d')) {
        $status = 'overdue';
    }

    $upd = $pdo->prepare(
        'UPDATE billing_invoices
         SET paid_amount = :paid, advance_paid = :adv, balance_due = :bal, payment_status = :st
         WHERE id = :id'
    );
    $upd->execute([
        ':paid' => $paid,
        ':adv'  => $adv,
        ':bal'  => $balance,
        ':st'   => $status,
        ':id'   => $invoiceId,
    ]);
}
