<?php
/**
 * HK COMPUTERS — Hostinger Shared Hosting Billing & ERP REST API Router
 * Pure PHP 8+ / MySQL / PDO (Zero Node.js / Composer / Firebase / Supabase).
 *
 * Endpoints handled:
 *   GET  /api/public/invoice/{token}             (Read-only secure customer portal; never auto-marks paid)
 *   GET  /api/admin/billing/summary              (Full Billing ERP bootstrap snapshot)
 *   POST/PUT/DELETE /api/admin/billing/invoices  (+ /cancel, /rotate-token, /delivery-status, /payments)
 *   POST/PUT/DELETE /api/admin/billing/quotations (+ /status, /convert)
 *   POST/PUT/DELETE /api/admin/billing/products  (+ /duplicate)
 *   POST/PUT/DELETE /api/admin/billing/services
 *   POST /api/admin/billing/inventory/adjust
 *   POST/PATCH/DELETE /api/admin/billing/purchase-orders (+ /status)
 *   POST/DELETE /api/admin/billing/purchases     (Auto stock-in + laptop/PC serial capture)
 *   POST/DELETE /api/admin/billing/purchase-returns (Debit Notes + stock-out)
 *   POST/DELETE /api/admin/billing/supplier-payments (Supplier ledger settlements)
 *   POST/PUT/DELETE /api/admin/billing/customers
 *   POST/PUT/DELETE /api/admin/billing/suppliers
 *   POST/PUT/DELETE /api/admin/billing/expenses  (With GST & bill photo attachment)
 *   POST/PUT/DELETE /api/admin/billing/custom-fields
 *   PUT  /api/admin/billing/settings
 *   GET  /api/admin/billing/backup/export
 */
declare(strict_types=1);

require_once __DIR__ . '/../includes/billing_engine.php';

function hk_dispatch_billing_api(string $uriPath, string $method): void
{
    $pdo = hk_db();

    // =========================================================================
    // 1. PUBLIC READ-ONLY SECURE INVOICE / QUOTATION LINK (/api/public/invoice/{token})
    //    Never exposes internal admin fields or auto-marks payment as paid.
    // =========================================================================
    if (preg_match('#^/api/public/invoice/([a-f0-9]{20,80})$#i', $uriPath, $m) && $method === 'GET') {
        $token = $m[1];
        $business = hk_get_business_settings($pdo);
        $fields = $pdo->query('SELECT * FROM billing_custom_fields WHERE is_active = 1 AND show_on_invoice = 1 ORDER BY sort_order ASC')->fetchAll();

        $invStmt = $pdo->prepare('SELECT * FROM billing_invoices WHERE share_token = :token LIMIT 1');
        $invStmt->execute([':token' => $token]);
        $inv = $invStmt->fetch();

        if ($inv) {
            $itemStmt = $pdo->prepare('SELECT * FROM billing_invoice_items WHERE invoice_id = :id ORDER BY sort_order ASC');
            $itemStmt->execute([':id' => $inv['id']]);
            $items = $itemStmt->fetchAll();

            $payStmt = $pdo->prepare('SELECT id, receipt_number, amount, method, payment_date, reference_no, is_advance FROM billing_payments WHERE invoice_id = :id ORDER BY payment_date DESC');
            $payStmt->execute([':id' => $inv['id']]);
            $payments = $payStmt->fetchAll();

            hk_json_response([
                'kind'          => 'invoice',
                'business'      => $business,
                'customFields'  => $fields,
                'invoice'       => [
                    'id'               => $inv['id'],
                    'invoiceNumber'    => $inv['invoice_number'],
                    'invoiceType'      => $inv['invoice_type'],
                    'taxMode'          => $inv['tax_mode'],
                    'pricingMode'      => (string)($inv['pricing_mode'] ?? 'tax_exclusive'),
                    'templateId'       => $inv['template_id'],
                    'paperSize'        => $inv['paper_size'],
                    'issueDate'        => $inv['issue_date'],
                    'dueDate'          => $inv['due_date'],
                    'customerSnapshot' => json_decode((string)$inv['customer_snapshot_json'], true) ?: [],
                    'items'            => $items,
                    'subtotal'              => (float)$inv['subtotal'],
                    'invoiceDiscountType'   => (string)($inv['invoice_discount_type'] ?? 'amount'),
                    'invoiceDiscountValue'  => (float)($inv['invoice_discount_value'] ?? 0),
                    'invoiceDiscountAmount' => (float)($inv['invoice_discount_amount'] ?? 0),
                    'totalDiscount'         => (float)$inv['total_discount'],
                    'taxableValue'     => (float)$inv['taxable_value'],
                    'cgstAmount'       => (float)$inv['cgst_amount'],
                    'sgstAmount'       => (float)$inv['sgst_amount'],
                    'igstAmount'       => (float)$inv['igst_amount'],
                    'totalTax'         => (float)$inv['total_tax'],
                    'roundOff'         => (float)$inv['round_off'],
                    'grandTotal'       => (float)$inv['grand_total'],
                    'paidAmount'       => (float)$inv['paid_amount'],
                    'balanceDue'       => (float)$inv['balance_due'],
                    'paymentStatus'          => $inv['payment_status'],
                    'referenceInvoiceNumber' => (string)($inv['reference_invoice_number'] ?? ''),
                    'deliveryStatus'         => $inv['delivery_status'] ?? null,
                    'repairStatus'           => $inv['repair_status'] ?? null,
                    'warrantySummary'        => (string)($inv['warranty_summary'] ?? ''),
                    'paymentModeLabel'       => (string)($inv['payment_mode_label'] ?? ''),
                    'customFields'           => json_decode((string)($inv['custom_fields_json'] ?? '{}'), true) ?: [],
                    'notes'                  => (string)($inv['notes'] ?? ''),
                    'terms'                  => (string)($inv['terms'] ?? ''),
                    'shareToken'             => $inv['share_token'],
                ],
                'payments'      => $payments,
            ]);
        }

        $qStmt = $pdo->prepare('SELECT * FROM billing_quotations WHERE share_token = :token LIMIT 1');
        $qStmt->execute([':token' => $token]);
        $quot = $qStmt->fetch();
        if ($quot) {
            $qItemsStmt = $pdo->prepare('SELECT * FROM billing_quotation_items WHERE quotation_id = :id ORDER BY sort_order ASC');
            $qItemsStmt->execute([':id' => $quot['id']]);
            hk_json_response([
                'kind'         => 'quotation',
                'business'     => $business,
                'customFields' => $fields,
                'quotation'    => [
                    'id'               => $quot['id'],
                    'quotationNumber'  => $quot['quotation_number'],
                    'issueDate'        => $quot['issue_date'],
                    'validUntil'       => $quot['valid_until'],
                    'taxMode'          => $quot['tax_mode'],
                    'customerSnapshot' => json_decode((string)$quot['customer_snapshot_json'], true) ?: [],
                    'items'            => $qItemsStmt->fetchAll(),
                    'subtotal'              => (float)$quot['subtotal'],
                    'invoiceDiscountType'   => (string)($quot['invoice_discount_type'] ?? 'amount'),
                    'invoiceDiscountValue'  => (float)($quot['invoice_discount_value'] ?? 0),
                    'invoiceDiscountAmount' => (float)($quot['invoice_discount_amount'] ?? 0),
                    'totalDiscount'         => (float)$quot['total_discount'],
                    'taxableValue'     => (float)$quot['taxable_value'],
                    'cgstAmount'       => (float)$quot['cgst_amount'],
                    'sgstAmount'       => (float)$quot['sgst_amount'],
                    'igstAmount'       => (float)$quot['igst_amount'],
                    'totalTax'         => (float)$quot['total_tax'],
                    'roundOff'         => (float)$quot['round_off'],
                    'grandTotal'       => (float)$quot['grand_total'],
                    'status'           => $quot['status'],
                    'customFields'     => json_decode((string)($quot['custom_fields_json'] ?? '{}'), true) ?: [],
                    'notes'            => (string)($quot['notes'] ?? ''),
                    'terms'            => (string)($quot['terms'] ?? ''),
                    'shareToken'       => $quot['share_token'],
                ],
                'payments'     => [],
            ]);
        }

        hk_json_response(['error' => 'Invoice link is invalid or has been rotated.'], 404);
    }

    // =========================================================================
    // 2. ADMIN AUTHENTICATION GATE FOR ALL /api/admin/billing/* ROUTES
    // =========================================================================
    $admin = hk_require_admin_auth();
    $actor = $admin['username'];

    // --- SUMMARY SNAPSHOT ---
    if ($uriPath === '/api/admin/billing/summary' && $method === 'GET') {
        $invoices = $pdo->query('SELECT * FROM billing_invoices ORDER BY created_at DESC LIMIT 500')->fetchAll();
        $invItems = $pdo->query('SELECT * FROM billing_invoice_items ORDER BY sort_order ASC')->fetchAll();
        $itemsByInv = [];
        foreach ($invItems as $it) {
            $itemsByInv[$it['invoice_id']][] = $it;
        }
        foreach ($invoices as &$inv) {
            $inv['items'] = $itemsByInv[$inv['id']] ?? [];
        }
        unset($inv);

        $staffUsers = [];
        if ($admin['role'] === 'super_admin') {
            $staffUsers = $pdo->query(
                'SELECT id, username, display_name, email, phone, role, is_active, last_login_at, created_at FROM admins ORDER BY created_at DESC'
            )->fetchAll();
        }
        $auditLogs = [];
        if (in_array($admin['role'], ['super_admin', 'admin', 'accountant'], true)) {
            try {
                $auditLogs = $pdo->query('SELECT * FROM billing_audit_logs ORDER BY created_at DESC LIMIT 200')->fetchAll();
            } catch (Throwable) {
                $auditLogs = [];
            }
        }

        hk_json_response([
            'sessionUser'      => $admin,
            'businessSettings' => hk_get_business_settings($pdo),
            'templates'        => $pdo->query('SELECT * FROM billing_invoice_templates')->fetchAll(),
            'customFields'     => $pdo->query('SELECT * FROM billing_custom_fields ORDER BY sort_order ASC')->fetchAll(),
            'customers'        => $pdo->query('SELECT * FROM billing_customers ORDER BY created_at DESC')->fetchAll(),
            'suppliers'        => $pdo->query('SELECT * FROM billing_suppliers ORDER BY created_at DESC')->fetchAll(),
            'products'         => $pdo->query('SELECT * FROM billing_products ORDER BY created_at DESC')->fetchAll(),
            'services'         => $pdo->query('SELECT * FROM billing_services ORDER BY created_at DESC')->fetchAll(),
            'invoices'         => $invoices,
            'payments'         => $pdo->query('SELECT * FROM billing_payments ORDER BY created_at DESC LIMIT 500')->fetchAll(),
            'quotations'       => $pdo->query('SELECT * FROM billing_quotations ORDER BY created_at DESC LIMIT 300')->fetchAll(),
            'purchaseOrders'   => $pdo->query('SELECT * FROM billing_purchase_orders ORDER BY created_at DESC LIMIT 300')->fetchAll(),
            'purchases'        => $pdo->query('SELECT * FROM billing_purchases ORDER BY created_at DESC LIMIT 300')->fetchAll(),
            'purchaseReturns'  => $pdo->query('SELECT * FROM billing_purchase_returns ORDER BY created_at DESC LIMIT 300')->fetchAll(),
            'supplierPayments' => $pdo->query('SELECT * FROM billing_supplier_payments ORDER BY created_at DESC LIMIT 500')->fetchAll(),
            'productSerials'   => $pdo->query('SELECT * FROM billing_product_serials ORDER BY created_at DESC LIMIT 1000')->fetchAll(),
            'stockMovements'   => $pdo->query('SELECT * FROM billing_stock_movements ORDER BY created_at DESC LIMIT 500')->fetchAll(),
            'expenses'         => $pdo->query('SELECT * FROM billing_expenses ORDER BY expense_date DESC LIMIT 500')->fetchAll(),
            'staffUsers'       => $staffUsers,
            'auditLogs'        => $auditLogs,
        ]);
    }

    // --- CREATE INVOICE (TRANSACTIONAL + DELTA-SAFE STOCK DEDUCTION + RBAC + REPAIR FIELDS) ---
    if ($uriPath === '/api/admin/billing/invoices' && $method === 'POST') {
        hk_require_billing_role($admin, ['super_admin', 'admin', 'billing_operator']);
        $body = hk_read_json_body();
        $rawItems = is_array($body['items'] ?? null) ? $body['items'] : [];
        if (count($rawItems) === 0) {
            hk_json_response(['error' => 'Add at least one line item to create an invoice.'], 400);
        }

        $settings = hk_get_business_settings($pdo);
        $invoiceType = hk_normalize_invoice_type((string)($body['invoiceType'] ?? 'gst'));
        $taxMode = $invoiceType === 'non_gst' ? 'non_gst' : (string)($body['taxMode'] ?? $settings['defaultTaxMode']);
        $pricingMode = ($body['pricingMode'] ?? 'tax_exclusive') === 'tax_inclusive' ? 'tax_inclusive' : 'tax_exclusive';
        $invDiscType = ($body['invoiceDiscountType'] ?? 'amount') === 'percent' ? 'percent' : 'amount';
        $invDiscVal = max(0.0, (float)($body['invoiceDiscountValue'] ?? 0));
        $calc = hk_calculate_document_totals($rawItems, $taxMode, (bool)$settings['enableRoundOff'], $invDiscType, $invDiscVal, $pricingMode);

        $customerSnap = is_array($body['customerSnapshot'] ?? null) ? $body['customerSnapshot'] : ['name' => 'Walk-in Customer'];
        if (trim((string)($customerSnap['name'] ?? '')) === '') {
            hk_json_response(['error' => 'Customer name is required.'], 400);
        }

        $manualNoRaw = trim((string)($body['manualInvoiceNumber'] ?? ($body['invoiceNumber'] ?? '')));
        $manualOverride = false;
        if ($manualNoRaw !== '') {
            if (!in_array($admin['role'], ['super_admin', 'admin'], true)) {
                hk_json_response(['error' => 'Only Super Admin or Admin can manually override invoice numbers.'], 403);
            }
            $dupStmt = $pdo->prepare('SELECT id FROM billing_invoices WHERE LOWER(invoice_number) = LOWER(:num) LIMIT 1');
            $dupStmt->execute([':num' => $manualNoRaw]);
            if ($dupStmt->fetch()) {
                hk_json_response(['error' => "Invoice number {$manualNoRaw} already exists. Duplicate invoice numbers are blocked."], 409);
            }
            $manualOverride = true;
        }

        $validTemplates = ['premium_gst_a4', 'minimal_a4_a5', 'thermal_receipt', 'repair_service_a4'];
        $reqTpl = (string)($body['templateId'] ?? ($invoiceType === 'repair' ? 'repair_service_a4' : $settings['defaultTemplate']));
        $templateId = in_array($reqTpl, $validTemplates, true) ? $reqTpl : $settings['defaultTemplate'];

        $validRepairStatuses = ['received', 'diagnosing', 'in_progress', 'waiting_parts', 'ready_for_delivery', 'delivered'];
        $repairStatus = null;
        if ($invoiceType === 'repair' || $templateId === 'repair_service_a4') {
            $rawRep = (string)($body['repairStatus'] ?? 'ready_for_delivery');
            $repairStatus = in_array($rawRep, $validRepairStatuses, true) ? $rawRep : 'ready_for_delivery';
        }
        $warrantySummary = mb_substr(trim((string)($body['warrantySummary'] ?? '')), 0, 160);
        $paymentModeLabel = mb_substr(strtoupper(trim((string)($body['paymentModeLabel'] ?? ''))), 0, 40);

        $pdo->beginTransaction();
        try {
            $numbering = $settings['numbering'];
            $nextNum = (int)($numbering['nextInvoiceNumber'] ?? 1001);
            $invoiceNumber = $manualOverride
                ? mb_substr($manualNoRaw, 0, 50)
                : hk_format_doc_number(hk_invoice_prefix($invoiceType, $numbering), $nextNum, (int)($numbering['padding'] ?? 4));

            if (!$manualOverride) {
                $numbering['nextInvoiceNumber'] = $nextNum + 1;
                $updNum = $pdo->prepare('UPDATE billing_business_settings SET numbering_json = :nj WHERE id = 1');
                $updNum->execute([':nj' => json_encode($numbering)]);
            }

            $invoiceId = hk_billing_uid('inv');
            $shareToken = hk_generate_share_token();
            $issueDate = !empty($body['issueDate']) ? (string)$body['issueDate'] : date('Y-m-d');
            $dueDate = !empty($body['dueDate']) ? (string)$body['dueDate'] : $issueDate;

            $validDeliveryStatuses = ['pending', 'dispatched', 'in_transit', 'delivered', 'returned'];
            $deliveryStatus = null;
            if ($invoiceType === 'delivery_challan') {
                $rawDel = (string)($body['deliveryStatus'] ?? 'pending');
                $deliveryStatus = in_array($rawDel, $validDeliveryStatuses, true) ? $rawDel : 'pending';
            }
            $refInvoiceId = !empty($body['referenceInvoiceId']) ? trim((string)$body['referenceInvoiceId']) : null;
            $refInvoiceNo = trim((string)($body['referenceInvoiceNumber'] ?? ''));

            $desiredDeducted = [];
            $stockDirection = $invoiceType === 'credit_note' ? -1 : 1;
            if (!in_array($invoiceType, ['proforma', 'payment_receipt'], true)) {
                foreach ($calc['items'] as $it) {
                    if ($it['itemType'] === 'product' && !empty($it['catalogId'])) {
                        $pid = $it['catalogId'];
                        $desiredDeducted[$pid] = ($desiredDeducted[$pid] ?? 0) + ($stockDirection * (int)round($it['quantity']));
                    }
                }
            }

            $stockReason = $invoiceType === 'credit_note' ? 'sales_return' : 'invoice_sale';
            $deducted = hk_reconcile_invoice_stock($pdo, $invoiceId, $invoiceNumber, [], $desiredDeducted, $actor, $stockReason);

            $isNonReceivable = in_array($invoiceType, ['credit_note', 'delivery_challan'], true);
            $initialStatus = $isNonReceivable ? 'paid' : 'unpaid';
            $initialBalance = $isNonReceivable ? 0.0 : $calc['grandTotal'];

            $insInv = $pdo->prepare(
                'INSERT INTO billing_invoices (
                    id, invoice_number, invoice_type, tax_mode, pricing_mode, template_id, paper_size,
                    issue_date, due_date, customer_id, customer_snapshot_json,
                    subtotal, invoice_discount_type, invoice_discount_value, invoice_discount_amount,
                    total_discount, taxable_value, cgst_amount, sgst_amount, igst_amount, total_tax, round_off, grand_total,
                    advance_paid, paid_amount, balance_due, payment_status,
                    reference_invoice_id, reference_invoice_number, delivery_status,
                    repair_status, warranty_summary, payment_mode_label, manual_number_override,
                    custom_fields_json, notes, terms, share_token, deducted_quantities_json, created_by
                ) VALUES (
                    :id, :num, :itype, :tmode, :pmode, :tpl, :psz,
                    :idate, :ddate, :cid, :csnap,
                    :sub, :idtype, :idval, :idamt,
                    :disc, :taxable, :cgst, :sgst, :igst, :ttax, :roff, :gtot,
                    0, 0, :bal, :pst,
                    :refid, :refno, :dstat,
                    :rstat, :wsumm, :pmlbl, :manov,
                    :cf, :notes, :terms, :token, :deducted, :actor
                )'
            );
            $insInv->execute([
                ':id'       => $invoiceId,
                ':num'      => $invoiceNumber,
                ':itype'    => $invoiceType,
                ':tmode'    => $taxMode,
                ':pmode'    => $pricingMode,
                ':tpl'      => $templateId,
                ':psz'      => (string)($body['paperSize'] ?? $settings['defaultPaperSize']),
                ':idate'    => $issueDate,
                ':ddate'    => $dueDate,
                ':cid'      => !empty($body['customerId']) ? (string)$body['customerId'] : null,
                ':csnap'    => json_encode($customerSnap, JSON_UNESCAPED_UNICODE),
                ':sub'      => $calc['subtotal'],
                ':idtype'   => $calc['invoiceDiscountType'],
                ':idval'    => $calc['invoiceDiscountValue'],
                ':idamt'    => $calc['invoiceDiscountAmount'],
                ':disc'     => $calc['totalDiscount'],
                ':taxable'  => $calc['taxableValue'],
                ':cgst'     => $calc['cgstAmount'],
                ':sgst'     => $calc['sgstAmount'],
                ':igst'     => $calc['igstAmount'],
                ':ttax'     => $calc['totalTax'],
                ':roff'     => $calc['roundOff'],
                ':gtot'     => $calc['grandTotal'],
                ':bal'      => $initialBalance,
                ':pst'      => $initialStatus,
                ':refid'    => $refInvoiceId,
                ':refno'    => $refInvoiceNo,
                ':dstat'    => $deliveryStatus,
                ':rstat'    => $repairStatus,
                ':wsumm'    => $warrantySummary,
                ':pmlbl'    => $paymentModeLabel,
                ':manov'    => $manualOverride ? 1 : 0,
                ':cf'       => json_encode($body['customFields'] ?? new stdClass(), JSON_UNESCAPED_UNICODE),
                ':notes'    => (string)($body['notes'] ?? ''),
                ':terms'    => (string)($body['terms'] ?? $settings['termsAndConditions']),
                ':token'    => $shareToken,
                ':deducted' => json_encode($deducted),
                ':actor'    => $actor,
            ]);

            $insItem = $pdo->prepare(
                'INSERT INTO billing_invoice_items (
                    id, invoice_id, item_type, catalog_id, name, description, hsn_sac, unit,
                    quantity, unit_price, discount_type, discount_value, tax_rate, serial_number, warranty, image_url,
                    line_subtotal, line_discount, taxable_value, cgst_amount, sgst_amount, igst_amount, tax_amount, line_total, sort_order
                ) VALUES (
                    :id, :iid, :itype, :cid, :name, :desc, :hsn, :unit,
                    :qty, :uprice, :dtype, :dval, :trate, :sn, :war, :img,
                    :lsub, :ldisc, :ltaxable, :cgst, :sgst, :igst, :ltax, :ltot, :ord
                )'
            );
            foreach ($calc['items'] as $it) {
                $insItem->execute([
                    ':id'       => $it['id'],
                    ':iid'      => $invoiceId,
                    ':itype'    => $it['itemType'],
                    ':cid'      => $it['catalogId'],
                    ':name'     => $it['name'],
                    ':desc'     => $it['description'],
                    ':hsn'      => $it['hsnSac'],
                    ':unit'     => $it['unit'],
                    ':qty'      => $it['quantity'],
                    ':uprice'   => $it['unitPrice'],
                    ':dtype'    => $it['discountType'],
                    ':dval'     => $it['discountValue'],
                    ':trate'    => $it['taxRate'],
                    ':sn'       => $it['serialNumber'],
                    ':war'      => $it['warranty'],
                    ':img'      => $it['imageUrl'],
                    ':lsub'     => $it['lineSubtotal'],
                    ':ldisc'    => $it['lineDiscount'],
                    ':ltaxable' => $it['taxableValue'],
                    ':cgst'     => $it['cgstAmount'],
                    ':sgst'     => $it['sgstAmount'],
                    ':igst'     => $it['igstAmount'],
                    ':ltax'     => $it['taxAmount'],
                    ':ltot'     => $it['lineTotal'],
                    ':ord'      => $it['sortOrder'],
                ]);

                // Sync device serial registry on sale or sales return (Credit Note)
                if (!empty($it['serialNumber']) && !empty($it['catalogId'])) {
                    $itemSerials = hk_parse_serial_list($it['serialNumber']);
                    foreach ($itemSerials as $snVal) {
                        if ($invoiceType === 'credit_note') {
                            $pdo->prepare(
                                'UPDATE billing_product_serials SET status = "in_stock", invoice_id = NULL, invoice_number = "" WHERE product_id = :pid AND LOWER(serial_number) = LOWER(:sn)'
                            )->execute([':pid' => $it['catalogId'], ':sn' => $snVal]);
                        } elseif (!in_array($invoiceType, ['proforma', 'payment_receipt'], true)) {
                            $pdo->prepare(
                                'UPDATE billing_product_serials SET status = "sold", invoice_id = :iid, invoice_number = :inum WHERE product_id = :pid AND LOWER(serial_number) = LOWER(:sn) AND status = "in_stock"'
                            )->execute([':iid' => $invoiceId, ':inum' => $invoiceNumber, ':pid' => $it['catalogId'], ':sn' => $snVal]);
                        }
                    }
                }
            }

            // Optional initial / advance payment (skipped for Credit Note & Delivery Challan)
            $initPay = $isNonReceivable ? 0.0 : (float)($body['initialPaymentAmount'] ?? 0);
            if ($initPay > 0) {
                $nextRcp = (int)($numbering['nextReceiptNumber'] ?? 501);
                $rcpNo = hk_format_doc_number((string)($numbering['receiptPrefix'] ?? 'HK-RCP'), $nextRcp, (int)($numbering['padding'] ?? 4));
                $numbering['nextReceiptNumber'] = $nextRcp + 1;
                $pdo->prepare('UPDATE billing_business_settings SET numbering_json = :nj WHERE id = 1')
                    ->execute([':nj' => json_encode($numbering)]);

                $pdo->prepare(
                    'INSERT INTO billing_payments (id, receipt_number, invoice_id, invoice_number, customer_id, customer_name, amount, method, payment_date, reference_no, is_advance, notes, recorded_by)
                     VALUES (:id, :rcp, :iid, :inum, :cid, :cname, :amt, :method, :pdate, :ref, :adv, :notes, :actor)'
                )->execute([
                    ':id'     => hk_billing_uid('pay'),
                    ':rcp'    => $rcpNo,
                    ':iid'    => $invoiceId,
                    ':inum'   => $invoiceNumber,
                    ':cid'    => !empty($body['customerId']) ? (string)$body['customerId'] : null,
                    ':cname'  => (string)$customerSnap['name'],
                    ':amt'    => hk_round2(min($initPay, $calc['grandTotal'])),
                    ':method' => (string)($body['initialPaymentMethod'] ?? 'UPI'),
                    ':pdate'  => $issueDate,
                    ':ref'    => trim((string)($body['initialPaymentReference'] ?? '')),
                    ':adv'    => $initPay < $calc['grandTotal'] ? 1 : 0,
                    ':notes'  => 'Initial payment recorded with invoice',
                    ':actor'  => $actor,
                ]);
                hk_recompute_invoice_payment_status($pdo, $invoiceId);
            }

            hk_record_billing_audit($pdo, $admin, 'invoice.create', 'invoice', $invoiceId, $invoiceNumber, "Created {$invoiceNumber} ({$templateId}) for {$customerSnap['name']} — INR {$calc['grandTotal']}");
            $pdo->commit();

            hk_json_response(['ok' => true, 'id' => $invoiceId, 'invoiceNumber' => $invoiceNumber, 'shareToken' => $shareToken], 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to create invoice. ' . $e->getMessage()], 500);
        }
    }

    // --- DELETE INVOICE (SUPER ADMIN / ADMIN ONLY + STOCK RESTORATION + AUDIT) ---
    if (preg_match('#^/api/admin/billing/invoices/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'DELETE') {
        hk_require_billing_role($admin, ['super_admin', 'admin']);
        $invoiceId = $m[1];
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_invoices WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $invoiceId]);
            $inv = $stmt->fetch();
            if (!$inv) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Invoice not found.'], 404);
            }
            $prevDeducted = json_decode((string)($inv['deducted_quantities_json'] ?? '{}'), true) ?: [];
            if (!empty($prevDeducted)) {
                hk_reconcile_invoice_stock($pdo, $invoiceId, (string)$inv['invoice_number'], $prevDeducted, [], $actor, 'invoice_cancel');
            }
            $pdo->prepare('UPDATE billing_product_serials SET status = "in_stock", invoice_id = NULL, invoice_number = "" WHERE invoice_id = :id AND status = "sold"')
                ->execute([':id' => $invoiceId]);
            $pdo->prepare('DELETE FROM billing_invoices WHERE id = :id')->execute([':id' => $invoiceId]);
            hk_record_billing_audit($pdo, $admin, 'invoice.delete', 'invoice', $invoiceId, (string)$inv['invoice_number'], "Permanently deleted invoice {$inv['invoice_number']}");
            $pdo->commit();
            hk_json_response(['ok' => true]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to delete invoice.'], 500);
        }
    }

    // --- CANCEL INVOICE (RESTORES STOCK ATOMICALLY) ---
    if (preg_match('#^/api/admin/billing/invoices/([a-zA-Z0-9_-]+)/cancel$#', $uriPath, $m) && $method === 'POST') {
        $invoiceId = $m[1];
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_invoices WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $invoiceId]);
            $inv = $stmt->fetch();
            if (!$inv) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Invoice not found.'], 404);
            }
            $prevDeducted = json_decode((string)($inv['deducted_quantities_json'] ?? '{}'), true) ?: [];
            hk_reconcile_invoice_stock($pdo, $invoiceId, (string)$inv['invoice_number'], $prevDeducted, [], $actor, 'invoice_cancel');

            $pdo->prepare('UPDATE billing_product_serials SET status = "in_stock", invoice_id = NULL, invoice_number = "" WHERE invoice_id = :id AND status = "sold"')
                ->execute([':id' => $invoiceId]);

            $pdo->prepare('UPDATE billing_invoices SET payment_status = "cancelled", balance_due = 0, deducted_quantities_json = "{}" WHERE id = :id')
                ->execute([':id' => $invoiceId]);
            hk_log_billing_activity($pdo, $actor, 'Cancel Invoice', 'Billing', "Cancelled {$inv['invoice_number']} and restored stock");
            $pdo->commit();
            hk_json_response(['ok' => true]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to cancel invoice.'], 500);
        }
    }

    // --- UPDATE DELIVERY CHALLAN STATUS ---
    if (preg_match('#^/api/admin/billing/invoices/([a-zA-Z0-9_-]+)/delivery-status$#', $uriPath, $m) && $method === 'PATCH') {
        $invoiceId = $m[1];
        $body = hk_read_json_body();
        $nextStatus = (string)($body['deliveryStatus'] ?? '');
        $allowed = ['pending', 'dispatched', 'in_transit', 'delivered', 'returned'];
        if (!in_array($nextStatus, $allowed, true)) {
            hk_json_response(['error' => 'Invalid delivery status.'], 400);
        }
        $stmt = $pdo->prepare('SELECT invoice_number FROM billing_invoices WHERE id = :id');
        $stmt->execute([':id' => $invoiceId]);
        $inv = $stmt->fetch();
        if (!$inv) {
            hk_json_response(['error' => 'Delivery Challan not found.'], 404);
        }
        $pdo->prepare('UPDATE billing_invoices SET delivery_status = :st WHERE id = :id')
            ->execute([':st' => $nextStatus, ':id' => $invoiceId]);
        hk_log_billing_activity($pdo, $actor, 'Update Delivery Status', 'Billing', "Updated {$inv['invoice_number']} -> {$nextStatus}");
        hk_json_response(['ok' => true, 'deliveryStatus' => $nextStatus]);
    }

    // --- ROTATE SECURE SHARE TOKEN ---
    if (preg_match('#^/api/admin/billing/invoices/([a-zA-Z0-9_-]+)/rotate-token$#', $uriPath, $m) && $method === 'POST') {
        $invoiceId = $m[1];
        $nextToken = hk_generate_share_token();
        $stmt = $pdo->prepare('UPDATE billing_invoices SET share_token = :tok WHERE id = :id');
        $stmt->execute([':tok' => $nextToken, ':id' => $invoiceId]);
        hk_log_billing_activity($pdo, $actor, 'Rotate Share Link', 'Billing', "Rotated secure token for invoice {$invoiceId}");
        hk_json_response(['ok' => true, 'shareToken' => $nextToken]);
    }

    // --- RECORD PAYMENT AGAINST INVOICE (MULTI-PAYMENT TRANSACTION) ---
    if (preg_match('#^/api/admin/billing/invoices/([a-zA-Z0-9_-]+)/payments$#', $uriPath, $m) && $method === 'POST') {
        $invoiceId = $m[1];
        $body = hk_read_json_body();
        $amount = hk_round2((float)($body['amount'] ?? 0));
        if ($amount <= 0) {
            hk_json_response(['error' => 'Payment amount must be greater than zero.'], 400);
        }

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_invoices WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $invoiceId]);
            $inv = $stmt->fetch();
            if (!$inv) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Invoice not found.'], 404);
            }
            if ($inv['payment_status'] === 'cancelled') {
                $pdo->rollBack();
                hk_json_response(['error' => 'Cannot record payment on a cancelled invoice.'], 400);
            }

            $settings = hk_get_business_settings($pdo);
            $numbering = $settings['numbering'];
            $nextRcp = (int)($numbering['nextReceiptNumber'] ?? 501);
            $rcpNo = hk_format_doc_number((string)($numbering['receiptPrefix'] ?? 'HK-RCP'), $nextRcp, (int)($numbering['padding'] ?? 4));
            $numbering['nextReceiptNumber'] = $nextRcp + 1;
            $pdo->prepare('UPDATE billing_business_settings SET numbering_json = :nj WHERE id = 1')
                ->execute([':nj' => json_encode($numbering)]);

            $snap = json_decode((string)$inv['customer_snapshot_json'], true) ?: [];
            $payId = hk_billing_uid('pay');
            $pdo->prepare(
                'INSERT INTO billing_payments (id, receipt_number, invoice_id, invoice_number, customer_id, customer_name, amount, method, payment_date, reference_no, is_advance, notes, recorded_by)
                 VALUES (:id, :rcp, :iid, :inum, :cid, :cname, :amt, :method, :pdate, :ref, :adv, :notes, :actor)'
            )->execute([
                ':id'     => $payId,
                ':rcp'    => $rcpNo,
                ':iid'    => $invoiceId,
                ':inum'   => (string)$inv['invoice_number'],
                ':cid'    => $inv['customer_id'],
                ':cname'  => (string)($snap['name'] ?? 'Customer'),
                ':amt'    => $amount,
                ':method' => (string)($body['method'] ?? 'UPI'),
                ':pdate'  => !empty($body['paymentDate']) ? (string)$body['paymentDate'] : date('Y-m-d'),
                ':ref'    => trim((string)($body['referenceNo'] ?? '')),
                ':adv'    => !empty($body['isAdvance']) ? 1 : 0,
                ':notes'  => trim((string)($body['notes'] ?? '')),
                ':actor'  => $actor,
            ]);

            hk_recompute_invoice_payment_status($pdo, $invoiceId);
            hk_log_billing_activity($pdo, $actor, 'Record Payment', 'Payments', "{$rcpNo}: INR {$amount} on {$inv['invoice_number']}");
            $pdo->commit();
            hk_json_response(['ok' => true, 'id' => $payId, 'receiptNumber' => $rcpNo], 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to record payment.'], 500);
        }
    }

    // --- INVENTORY ADJUSTMENT (TRANSACTIONAL) ---
    if ($uriPath === '/api/admin/billing/inventory/adjust' && $method === 'POST') {
        $body = hk_read_json_body();
        $productId = trim((string)($body['productId'] ?? ''));
        $type = (string)($body['type'] ?? 'stock_in');
        $qty = max(1, (int)round((float)($body['quantity'] ?? 0)));

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_products WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $productId]);
            $prod = $stmt->fetch();
            if (!$prod) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Product not found.'], 404);
            }
            $prevStock = (int)$prod['stock'];
            $delta = in_array($type, ['stock_in', 'return'], true) ? $qty : -$qty;
            if ($type === 'adjustment') {
                $delta = (int)round((float)($body['quantity'] ?? 0));
            }
            $newStock = max(0, $prevStock + $delta);

            $pdo->prepare('UPDATE billing_products SET stock = :st WHERE id = :id')->execute([':st' => $newStock, ':id' => $productId]);
            $pdo->prepare(
                'INSERT INTO billing_stock_movements (id, product_id, product_name, sku, movement_type, quantity_change, previous_stock, new_stock, reference_type, notes, actor)
                 VALUES (:id, :pid, :pname, :sku, :mtype, :qchg, :pstock, :nstock, "manual", :notes, :actor)'
            )->execute([
                ':id'     => hk_billing_uid('stk'),
                ':pid'    => $productId,
                ':pname'  => (string)$prod['name'],
                ':sku'    => (string)$prod['sku'],
                ':mtype'  => $type,
                ':qchg'   => $delta,
                ':pstock' => $prevStock,
                ':nstock' => $newStock,
                ':notes'  => trim((string)($body['notes'] ?? 'Manual stock adjustment')),
                ':actor'  => $actor,
            ]);

            hk_log_billing_activity($pdo, $actor, 'Stock Adjust', 'Inventory', "{$prod['name']}: {$prevStock} -> {$newStock}");
            $pdo->commit();
            hk_json_response(['ok' => true, 'newStock' => $newStock]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Stock adjustment failed.'], 500);
        }
    }

    // --- BACKUP EXPORT ---
    if ($uriPath === '/api/admin/billing/backup/export' && $method === 'GET') {
        $tables = [
            'billing_business_settings', 'billing_invoice_templates', 'billing_custom_fields',
            'billing_customers', 'billing_suppliers', 'billing_products', 'billing_services',
            'billing_invoices', 'billing_invoice_items', 'billing_payments',
            'billing_quotations', 'billing_quotation_items',
            'billing_purchase_orders', 'billing_purchases', 'billing_purchase_returns',
            'billing_supplier_payments', 'billing_product_serials',
            'billing_stock_movements', 'billing_expenses',
        ];
        $dump = ['exportedAt' => gmdate('c'), 'app' => 'HK COMPUTERS Billing ERP (PHP/MySQL)', 'tables' => []];
        foreach ($tables as $tbl) {
            $dump['tables'][$tbl] = $pdo->query("SELECT * FROM `{$tbl}`")->fetchAll();
        }
        hk_log_billing_activity($pdo, $actor, 'Export Backup', 'Security', 'Exported full billing JSON backup');
        hk_json_response($dump);
    }

    // --- SETTINGS UPDATE ---
    if ($uriPath === '/api/admin/billing/settings' && $method === 'PUT') {
        hk_require_billing_role($admin, ['super_admin', 'admin']);
        $body = hk_read_json_body();
        $validTemplates = ['premium_gst_a4', 'minimal_a4_a5', 'thermal_receipt', 'repair_service_a4'];
        $defaultTpl = in_array((string)($body['defaultTemplate'] ?? ''), $validTemplates, true)
            ? (string)$body['defaultTemplate']
            : 'premium_gst_a4';
        $stmt = $pdo->prepare(
            'UPDATE billing_business_settings SET
             business_name = :bname, tagline = :tag, logo_url = :logo, address = :addr,
             state_name = :sname, state_code = :scode, phone = :phone, whatsapp = :wa,
             email = :email, website = :web, gstin = :gstin, pan = :pan,
             gst_enabled = :gsten, default_gst_rate = :gstrate, default_tax_mode = :tmode,
             enable_round_off = :roff, default_template = :dtpl, default_paper_size = :dpsz,
             primary_color = :pcol, accent_color = :acol, signature_url = :sig, stamp_url = :stamp,
             signatory_name = :signame, signatory_title = :sigtitle,
             upi_id = :upiid, upi_payee_name = :upipayee, upi_qr_url = :upiqr, upi_instructions = :upiinst,
             bank_name = :bkname, bank_account_name = :bkaccname, bank_account_number = :bkaccno,
             bank_ifsc = :bkifsc, bank_branch = :bkbranch,
             numbering_json = :numjson, footer_note = :footer, terms_and_conditions = :terms, thank_you_message = :thanks
             WHERE id = 1'
        );
        $stmt->execute([
            ':bname'     => trim((string)($body['businessName'] ?? 'HK COMPUTERS')),
            ':tag'       => trim((string)($body['tagline'] ?? '')),
            ':logo'      => trim((string)($body['logoUrl'] ?? '')),
            ':addr'      => trim((string)($body['address'] ?? '')),
            ':sname'     => trim((string)($body['stateName'] ?? 'Madhya Pradesh')),
            ':scode'     => trim((string)($body['stateCode'] ?? '23')),
            ':phone'     => trim((string)($body['phone'] ?? '')),
            ':wa'        => trim((string)($body['whatsapp'] ?? '')),
            ':email'     => trim((string)($body['email'] ?? '')),
            ':web'       => trim((string)($body['website'] ?? '')),
            ':gstin'     => trim((string)($body['gstin'] ?? '')),
            ':pan'       => trim((string)($body['pan'] ?? '')),
            ':gsten'     => !empty($body['gstEnabled']) ? 1 : 0,
            ':gstrate'   => (float)($body['defaultGstRate'] ?? 18),
            ':tmode'     => (string)($body['defaultTaxMode'] ?? 'intra_state'),
            ':roff'      => !empty($body['enableRoundOff']) ? 1 : 0,
            ':dtpl'      => $defaultTpl,
            ':dpsz'      => (string)($body['defaultPaperSize'] ?? 'A4'),
            ':pcol'      => trim((string)($body['primaryColor'] ?? '#0B1F4D')),
            ':acol'      => trim((string)($body['accentColor'] ?? '#FF7A00')),
            ':sig'       => trim((string)($body['signatureUrl'] ?? '')),
            ':stamp'     => trim((string)($body['stampUrl'] ?? '')),
            ':signame'   => trim((string)($body['signatoryName'] ?? 'Hariom Kushwah')),
            ':sigtitle'  => trim((string)($body['signatoryTitle'] ?? 'Founder & Authorized Signatory')),
            ':upiid'     => trim((string)($body['upiId'] ?? '')),
            ':upipayee'  => trim((string)($body['upiPayeeName'] ?? 'HK COMPUTERS')),
            ':upiqr'     => trim((string)($body['upiQrUrl'] ?? '')),
            ':upiinst'   => trim((string)($body['upiInstructions'] ?? '')),
            ':bkname'    => trim((string)($body['bankName'] ?? '')),
            ':bkaccname' => trim((string)($body['bankAccountName'] ?? '')),
            ':bkaccno'   => trim((string)($body['bankAccountNumber'] ?? '')),
            ':bkifsc'    => trim((string)($body['bankIfsc'] ?? '')),
            ':bkbranch'  => trim((string)($body['bankBranch'] ?? '')),
            ':numjson'   => json_encode($body['numbering'] ?? [], JSON_UNESCAPED_UNICODE),
            ':footer'    => trim((string)($body['footerNote'] ?? '')),
            ':terms'     => trim((string)($body['termsAndConditions'] ?? '')),
            ':thanks'    => trim((string)($body['thankYouMessage'] ?? '')),
        ]);
        hk_log_billing_activity($pdo, $actor, 'Update Settings', 'Billing Settings', 'Updated GST, branding, UPI QR, and numbering configuration');
        hk_json_response(['ok' => true]);
    }

    // --- GENERIC CRUD ENDPOINTS (CUSTOMERS, SUPPLIERS, PRODUCTS, SERVICES, EXPENSES, CUSTOM FIELDS) ---
    if ($uriPath === '/api/admin/billing/customers' && $method === 'POST') {
        $b = hk_read_json_body();
        $id = hk_billing_uid('cust');
        $pdo->prepare(
            'INSERT INTO billing_customers (id, name, company_name, phone, whatsapp, email, gstin, address, city, state_name, state_code, notes, devices_json)
             VALUES (:id, :name, :comp, :phone, :wa, :email, :gstin, :addr, :city, :sname, :scode, :notes, :dev)'
        )->execute([
            ':id'    => $id,
            ':name'  => trim((string)($b['name'] ?? '')),
            ':comp'  => trim((string)($b['companyName'] ?? '')),
            ':phone' => trim((string)($b['phone'] ?? '')),
            ':wa'    => trim((string)($b['whatsapp'] ?? '')),
            ':email' => trim((string)($b['email'] ?? '')),
            ':gstin' => trim((string)($b['gstin'] ?? '')),
            ':addr'  => trim((string)($b['address'] ?? '')),
            ':city'  => trim((string)($b['city'] ?? '')),
            ':sname' => trim((string)($b['stateName'] ?? 'Madhya Pradesh')),
            ':scode' => trim((string)($b['stateCode'] ?? '23')),
            ':notes' => trim((string)($b['notes'] ?? '')),
            ':dev'   => json_encode($b['devices'] ?? [], JSON_UNESCAPED_UNICODE),
        ]);
        hk_log_billing_activity($pdo, $actor, 'Create Customer', 'Customer CRM', (string)($b['name'] ?? $id));
        hk_json_response(['ok' => true, 'id' => $id], 201);
    }

    if ($uriPath === '/api/admin/billing/products' && $method === 'POST') {
        $b = hk_read_json_body();
        $id = hk_billing_uid('prd');
        $pdo->prepare(
            'INSERT INTO billing_products (id, name, sku, barcode, brand, category, model, image_url, purchase_price, selling_price, mrp, discount_percent, tax_rate, hsn_code, stock, min_stock, unit, warranty, serial_number, supplier_id, specs_json, status)
             VALUES (:id, :name, :sku, :bar, :brand, :cat, :model, :img, :pp, :sp, :mrp, :disc, :tax, :hsn, :stk, :mstk, :unit, :war, :sn, :sup, :specs, :st)'
        )->execute([
            ':id'    => $id,
            ':name'  => trim((string)($b['name'] ?? '')),
            ':sku'   => trim((string)($b['sku'] ?? strtoupper(bin2hex(random_bytes(4))))),
            ':bar'   => trim((string)($b['barcode'] ?? '')),
            ':brand' => trim((string)($b['brand'] ?? '')),
            ':cat'   => trim((string)($b['category'] ?? 'Hardware')),
            ':model' => trim((string)($b['model'] ?? '')),
            ':img'   => trim((string)($b['imageUrl'] ?? '')),
            ':pp'    => (float)($b['purchasePrice'] ?? 0),
            ':sp'    => (float)($b['sellingPrice'] ?? 0),
            ':mrp'   => (float)($b['mrp'] ?? 0),
            ':disc'  => (float)($b['discountPercent'] ?? 0),
            ':tax'   => (float)($b['taxRate'] ?? 18),
            ':hsn'   => trim((string)($b['hsnCode'] ?? '')),
            ':stk'   => (int)($b['stock'] ?? 0),
            ':mstk'  => (int)($b['minStock'] ?? 2),
            ':unit'  => trim((string)($b['unit'] ?? 'Nos')),
            ':war'   => trim((string)($b['warranty'] ?? '')),
            ':sn'    => trim((string)($b['serialNumber'] ?? '')),
            ':sup'   => !empty($b['supplierId']) ? (string)$b['supplierId'] : null,
            ':specs' => json_encode($b['specs'] ?? new stdClass(), JSON_UNESCAPED_UNICODE),
            ':st'    => ($b['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active',
        ]);
        hk_log_billing_activity($pdo, $actor, 'Create Product', 'Product Catalog', (string)($b['name'] ?? $id));
        hk_json_response(['ok' => true, 'id' => $id], 201);
    }

    if ($uriPath === '/api/admin/billing/services' && $method === 'POST') {
        $b = hk_read_json_body();
        $id = hk_billing_uid('srv');
        $pdo->prepare(
            'INSERT INTO billing_services (id, name, category, description, price, tax_rate, sac_code, warranty, allow_custom_pricing, status)
             VALUES (:id, :name, :cat, :desc, :price, :tax, :sac, :war, :cust, :st)'
        )->execute([
            ':id'    => $id,
            ':name'  => trim((string)($b['name'] ?? '')),
            ':cat'   => trim((string)($b['category'] ?? 'IT Services')),
            ':desc'  => trim((string)($b['description'] ?? '')),
            ':price' => (float)($b['price'] ?? 0),
            ':tax'   => (float)($b['taxRate'] ?? 18),
            ':sac'   => trim((string)($b['sacCode'] ?? '998314')),
            ':war'   => trim((string)($b['warranty'] ?? '')),
            ':cust'  => !empty($b['allowCustomPricing']) ? 1 : 0,
            ':st'    => ($b['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active',
        ]);
        hk_log_billing_activity($pdo, $actor, 'Create Service', 'Service Catalog', (string)($b['name'] ?? $id));
        hk_json_response(['ok' => true, 'id' => $id], 201);
    }

    if ($uriPath === '/api/admin/billing/expenses' && $method === 'POST') {
        $b = hk_read_json_body();
        $id = hk_billing_uid('exp');
        $title = trim((string)($b['title'] ?? ''));
        $gstApplicable = !empty($b['gstApplicable']);
        $gstRate = $gstApplicable ? hk_round2(max(0.0, min(28.0, (float)($b['gstRate'] ?? 0)))) : 0.0;
        $baseAmount = hk_round2(max(0.0, (float)($b['baseAmount'] ?? ($b['amount'] ?? 0))));
        $gstAmount = ($gstApplicable && $gstRate > 0.0) ? hk_round2(($baseAmount * $gstRate) / 100.0) : 0.0;
        $totalAmount = hk_round2($baseAmount + $gstAmount);
        if ($title === '' || $totalAmount <= 0.0) {
            hk_json_response(['error' => 'Expense title and amount (> 0) are required.'], 400);
        }
        $billPhotoUrl = hk_sanitize_media_url((string)($b['billPhotoUrl'] ?? ''));
        $expDate = !empty($b['expenseDate']) ? (string)$b['expenseDate'] : (!empty($b['date']) ? (string)$b['date'] : date('Y-m-d'));

        $pdo->prepare(
            'INSERT INTO billing_expenses (
                id, expense_date, category, title, gst_applicable, base_amount, gst_rate, gst_amount,
                amount, payment_method, vendor, vendor_gstin, reference_no, bill_photo_url, notes
             ) VALUES (
                :id, :edate, :cat, :title, :gsta, :bamt, :grate, :gamt,
                :amt, :method, :vendor, :vgstin, :ref, :photo, :notes
             )'
        )->execute([
            ':id'     => $id,
            ':edate'  => $expDate,
            ':cat'    => trim((string)($b['category'] ?? 'Rent')),
            ':title'  => $title,
            ':gsta'   => $gstApplicable ? 1 : 0,
            ':bamt'   => $baseAmount,
            ':grate'  => $gstRate,
            ':gamt'   => $gstAmount,
            ':amt'    => $totalAmount,
            ':method' => trim((string)($b['paymentMethod'] ?? 'upi')),
            ':vendor' => trim((string)($b['vendor'] ?? '')),
            ':vgstin' => strtoupper(trim((string)($b['vendorGstin'] ?? ''))),
            ':ref'    => trim((string)($b['referenceNo'] ?? '')),
            ':photo'  => $billPhotoUrl,
            ':notes'  => trim((string)($b['notes'] ?? '')),
        ]);
        hk_log_billing_activity($pdo, $actor, 'Add Expense', 'Expenses', "{$title} (INR {$totalAmount})");
        hk_json_response(['ok' => true, 'id' => $id, 'amount' => $totalAmount, 'gstAmount' => $gstAmount], 201);
    }

    if (preg_match('#^/api/admin/billing/expenses/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'PUT') {
        $expId = $m[1];
        $stmt = $pdo->prepare('SELECT * FROM billing_expenses WHERE id = :id');
        $stmt->execute([':id' => $expId]);
        $existing = $stmt->fetch();
        if (!$existing) {
            hk_json_response(['error' => 'Expense not found.'], 404);
        }
        $b = hk_read_json_body();
        $gstApplicable = array_key_exists('gstApplicable', $b) ? !empty($b['gstApplicable']) : (bool)$existing['gst_applicable'];
        $gstRate = $gstApplicable ? hk_round2(max(0.0, min(28.0, (float)($b['gstRate'] ?? $existing['gst_rate'])))) : 0.0;
        $baseAmount = hk_round2(max(0.01, (float)($b['baseAmount'] ?? ($b['amount'] ?? ($existing['base_amount'] ?: $existing['amount'])))));
        $gstAmount = ($gstApplicable && $gstRate > 0.0) ? hk_round2(($baseAmount * $gstRate) / 100.0) : 0.0;
        $totalAmount = hk_round2($baseAmount + $gstAmount);
        $billPhotoUrl = array_key_exists('billPhotoUrl', $b)
            ? hk_sanitize_media_url((string)$b['billPhotoUrl'])
            : (string)($existing['bill_photo_url'] ?? '');

        $pdo->prepare(
            'UPDATE billing_expenses SET
                expense_date = :edate, category = :cat, title = :title,
                gst_applicable = :gsta, base_amount = :bamt, gst_rate = :grate, gst_amount = :gamt,
                amount = :amt, payment_method = :method, vendor = :vendor, vendor_gstin = :vgstin,
                reference_no = :ref, bill_photo_url = :photo, notes = :notes
             WHERE id = :id'
        )->execute([
            ':edate'  => !empty($b['expenseDate']) ? (string)$b['expenseDate'] : (!empty($b['date']) ? (string)$b['date'] : (string)$existing['expense_date']),
            ':cat'    => trim((string)($b['category'] ?? $existing['category'])),
            ':title'  => trim((string)($b['title'] ?? $existing['title'])),
            ':gsta'   => $gstApplicable ? 1 : 0,
            ':bamt'   => $baseAmount,
            ':grate'  => $gstRate,
            ':gamt'   => $gstAmount,
            ':amt'    => $totalAmount,
            ':method' => trim((string)($b['paymentMethod'] ?? $existing['payment_method'])),
            ':vendor' => array_key_exists('vendor', $b) ? trim((string)$b['vendor']) : (string)$existing['vendor'],
            ':vgstin' => array_key_exists('vendorGstin', $b) ? strtoupper(trim((string)$b['vendorGstin'])) : (string)($existing['vendor_gstin'] ?? ''),
            ':ref'    => array_key_exists('referenceNo', $b) ? trim((string)$b['referenceNo']) : (string)$existing['reference_no'],
            ':photo'  => $billPhotoUrl,
            ':notes'  => array_key_exists('notes', $b) ? trim((string)$b['notes']) : (string)($existing['notes'] ?? ''),
            ':id'     => $expId,
        ]);
        hk_log_billing_activity($pdo, $actor, 'Update Expense', 'Expenses', "Updated {$expId}");
        hk_json_response(['ok' => true]);
    }

    if ($uriPath === '/api/admin/billing/suppliers' && $method === 'POST') {
        $b = hk_read_json_body();
        $id = hk_billing_uid('sup');
        $pdo->prepare(
            'INSERT INTO billing_suppliers (id, name, contact_person, phone, email, gstin, address, payment_terms, opening_balance, notes)
             VALUES (:id, :name, :cp, :phone, :email, :gstin, :addr, :terms, :obal, :notes)'
        )->execute([
            ':id'    => $id,
            ':name'  => trim((string)($b['name'] ?? '')),
            ':cp'    => trim((string)($b['contactPerson'] ?? '')),
            ':phone' => trim((string)($b['phone'] ?? '')),
            ':email' => trim((string)($b['email'] ?? '')),
            ':gstin' => strtoupper(trim((string)($b['gstin'] ?? ''))),
            ':addr'  => trim((string)($b['address'] ?? '')),
            ':terms' => trim((string)($b['paymentTerms'] ?? 'Net 15 Days')),
            ':obal'  => hk_round2((float)($b['openingBalance'] ?? 0)),
            ':notes' => trim((string)($b['notes'] ?? '')),
        ]);
        hk_log_billing_activity($pdo, $actor, 'Add Supplier', 'Suppliers', (string)($b['name'] ?? $id));
        hk_json_response(['ok' => true, 'id' => $id], 201);
    }

    if (preg_match('#^/api/admin/billing/suppliers/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'PUT') {
        $supId = $m[1];
        $stmt = $pdo->prepare('SELECT * FROM billing_suppliers WHERE id = :id');
        $stmt->execute([':id' => $supId]);
        $existing = $stmt->fetch();
        if (!$existing) {
            hk_json_response(['error' => 'Supplier not found.'], 404);
        }
        $b = hk_read_json_body();
        $pdo->prepare(
            'UPDATE billing_suppliers SET
                name = :name, contact_person = :cp, phone = :phone, email = :email,
                gstin = :gstin, address = :addr, payment_terms = :terms, opening_balance = :obal, notes = :notes
             WHERE id = :id'
        )->execute([
            ':name'  => trim((string)($b['name'] ?? $existing['name'])),
            ':cp'    => array_key_exists('contactPerson', $b) ? trim((string)$b['contactPerson']) : (string)$existing['contact_person'],
            ':phone' => array_key_exists('phone', $b) ? trim((string)$b['phone']) : (string)$existing['phone'],
            ':email' => array_key_exists('email', $b) ? trim((string)$b['email']) : (string)$existing['email'],
            ':gstin' => array_key_exists('gstin', $b) ? strtoupper(trim((string)$b['gstin'])) : (string)$existing['gstin'],
            ':addr'  => array_key_exists('address', $b) ? trim((string)$b['address']) : (string)$existing['address'],
            ':terms' => array_key_exists('paymentTerms', $b) ? trim((string)$b['paymentTerms']) : (string)$existing['payment_terms'],
            ':obal'  => array_key_exists('openingBalance', $b) ? hk_round2((float)$b['openingBalance']) : (float)($existing['opening_balance'] ?? 0),
            ':notes' => array_key_exists('notes', $b) ? trim((string)$b['notes']) : (string)($existing['notes'] ?? ''),
            ':id'    => $supId,
        ]);
        hk_log_billing_activity($pdo, $actor, 'Update Supplier', 'Suppliers', (string)($b['name'] ?? $supId));
        hk_json_response(['ok' => true]);
    }

    // --- UPDATE / DELETE INVOICE (WITH DELTA-SAFE STOCK RECONCILIATION) ---
    if (preg_match('#^/api/admin/billing/invoices/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'PUT') {
        $invoiceId = $m[1];
        $body = hk_read_json_body();
        $rawItems = is_array($body['items'] ?? null) ? $body['items'] : [];
        if (count($rawItems) === 0) {
            hk_json_response(['error' => 'Invoice must contain at least one item.'], 400);
        }

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_invoices WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $invoiceId]);
            $existing = $stmt->fetch();
            if (!$existing) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Invoice not found.'], 404);
            }

            $settings = hk_get_business_settings($pdo);
            $invoiceType = hk_normalize_invoice_type((string)($body['invoiceType'] ?? $existing['invoice_type']));
            $taxMode = $invoiceType === 'non_gst' ? 'non_gst' : (string)($body['taxMode'] ?? $existing['tax_mode']);
            $invDiscType = array_key_exists('invoiceDiscountType', $body)
                ? (($body['invoiceDiscountType'] ?? 'amount') === 'percent' ? 'percent' : 'amount')
                : (string)($existing['invoice_discount_type'] ?? 'amount');
            $invDiscVal = array_key_exists('invoiceDiscountValue', $body)
                ? max(0.0, (float)$body['invoiceDiscountValue'])
                : (float)($existing['invoice_discount_value'] ?? 0);
            $calc = hk_calculate_document_totals($rawItems, $taxMode, (bool)$settings['enableRoundOff'], $invDiscType, $invDiscVal);

            $prevDeducted = json_decode((string)($existing['deducted_quantities_json'] ?? '{}'), true) ?: [];
            $desiredDeducted = [];
            $stockDirection = $invoiceType === 'credit_note' ? -1 : 1;
            if ($existing['payment_status'] !== 'cancelled' && !in_array($invoiceType, ['proforma', 'payment_receipt'], true)) {
                foreach ($calc['items'] as $it) {
                    if ($it['itemType'] === 'product' && !empty($it['catalogId'])) {
                        $pid = $it['catalogId'];
                        $desiredDeducted[$pid] = ($desiredDeducted[$pid] ?? 0) + ($stockDirection * (int)round($it['quantity']));
                    }
                }
            }
            $stockReason = $invoiceType === 'credit_note' ? 'sales_return' : 'invoice_sale';
            $nextDeducted = hk_reconcile_invoice_stock(
                $pdo,
                $invoiceId,
                (string)$existing['invoice_number'],
                $prevDeducted,
                $desiredDeducted,
                $actor,
                $stockReason
            );

            $validDeliveryStatuses = ['pending', 'dispatched', 'in_transit', 'delivered', 'returned'];
            $deliveryStatus = $existing['delivery_status'] ?? null;
            if ($invoiceType === 'delivery_challan') {
                $rawDel = (string)($body['deliveryStatus'] ?? ($deliveryStatus ?: 'pending'));
                $deliveryStatus = in_array($rawDel, $validDeliveryStatuses, true) ? $rawDel : 'pending';
            } else {
                $deliveryStatus = null;
            }
            $refInvoiceId = array_key_exists('referenceInvoiceId', $body)
                ? (!empty($body['referenceInvoiceId']) ? trim((string)$body['referenceInvoiceId']) : null)
                : ($existing['reference_invoice_id'] ?? null);
            $refInvoiceNo = array_key_exists('referenceInvoiceNumber', $body)
                ? trim((string)$body['referenceInvoiceNumber'])
                : (string)($existing['reference_invoice_number'] ?? '');

            $pdo->prepare(
                'UPDATE billing_invoices SET
                 invoice_type = :itype, tax_mode = :tmode, template_id = :tpl, paper_size = :psz,
                 issue_date = :idate, due_date = :ddate, customer_id = :cid, customer_snapshot_json = :csnap,
                 subtotal = :sub, invoice_discount_type = :idtype, invoice_discount_value = :idval, invoice_discount_amount = :idamt,
                 total_discount = :disc, taxable_value = :taxable,
                 cgst_amount = :cgst, sgst_amount = :sgst, igst_amount = :igst, total_tax = :ttax,
                 round_off = :roff, grand_total = :gtot,
                 reference_invoice_id = :refid, reference_invoice_number = :refno, delivery_status = :dstat,
                 custom_fields_json = :cf,
                 notes = :notes, terms = :terms, deducted_quantities_json = :deducted
                 WHERE id = :id'
            )->execute([
                ':itype'    => $invoiceType,
                ':tmode'    => $taxMode,
                ':tpl'      => (string)($body['templateId'] ?? $existing['template_id']),
                ':psz'      => (string)($body['paperSize'] ?? $existing['paper_size']),
                ':idate'    => !empty($body['issueDate']) ? (string)$body['issueDate'] : (string)$existing['issue_date'],
                ':ddate'    => !empty($body['dueDate']) ? (string)$body['dueDate'] : (string)$existing['due_date'],
                ':cid'      => array_key_exists('customerId', $body) ? ($body['customerId'] ?: null) : $existing['customer_id'],
                ':csnap'    => json_encode($body['customerSnapshot'] ?? (json_decode((string)$existing['customer_snapshot_json'], true) ?: []), JSON_UNESCAPED_UNICODE),
                ':sub'      => $calc['subtotal'],
                ':idtype'   => $calc['invoiceDiscountType'],
                ':idval'    => $calc['invoiceDiscountValue'],
                ':idamt'    => $calc['invoiceDiscountAmount'],
                ':disc'     => $calc['totalDiscount'],
                ':taxable'  => $calc['taxableValue'],
                ':cgst'     => $calc['cgstAmount'],
                ':sgst'     => $calc['sgstAmount'],
                ':igst'     => $calc['igstAmount'],
                ':ttax'     => $calc['totalTax'],
                ':roff'     => $calc['roundOff'],
                ':gtot'     => $calc['grandTotal'],
                ':refid'    => $refInvoiceId,
                ':refno'    => $refInvoiceNo,
                ':dstat'    => $deliveryStatus,
                ':cf'       => json_encode($body['customFields'] ?? new stdClass(), JSON_UNESCAPED_UNICODE),
                ':notes'    => (string)($body['notes'] ?? ''),
                ':terms'    => (string)($body['terms'] ?? ''),
                ':deducted' => json_encode($nextDeducted),
                ':id'       => $invoiceId,
            ]);

            $pdo->prepare('DELETE FROM billing_invoice_items WHERE invoice_id = :id')->execute([':id' => $invoiceId]);
            $insItem = $pdo->prepare(
                'INSERT INTO billing_invoice_items (
                    id, invoice_id, item_type, catalog_id, name, description, hsn_sac, unit,
                    quantity, unit_price, discount_type, discount_value, tax_rate, serial_number, warranty,
                    line_subtotal, line_discount, taxable_value, cgst_amount, sgst_amount, igst_amount, tax_amount, line_total, sort_order
                ) VALUES (
                    :id, :iid, :itype, :cid, :name, :desc, :hsn, :unit,
                    :qty, :uprice, :dtype, :dval, :trate, :sn, :war,
                    :lsub, :ldisc, :ltaxable, :cgst, :sgst, :igst, :ltax, :ltot, :ord
                )'
            );
            foreach ($calc['items'] as $it) {
                $insItem->execute([
                    ':id' => $it['id'], ':iid' => $invoiceId, ':itype' => $it['itemType'], ':cid' => $it['catalogId'],
                    ':name' => $it['name'], ':desc' => $it['description'], ':hsn' => $it['hsnSac'], ':unit' => $it['unit'],
                    ':qty' => $it['quantity'], ':uprice' => $it['unitPrice'], ':dtype' => $it['discountType'], ':dval' => $it['discountValue'],
                    ':trate' => $it['taxRate'], ':sn' => $it['serialNumber'], ':war' => $it['warranty'],
                    ':lsub' => $it['lineSubtotal'], ':ldisc' => $it['lineDiscount'], ':ltaxable' => $it['taxableValue'],
                    ':cgst' => $it['cgstAmount'], ':sgst' => $it['sgstAmount'], ':igst' => $it['igstAmount'],
                    ':ltax' => $it['taxAmount'], ':ltot' => $it['lineTotal'], ':ord' => $it['sortOrder'],
                ]);
            }

            if (in_array($invoiceType, ['credit_note', 'delivery_challan'], true)) {
                $pdo->prepare('UPDATE billing_invoices SET balance_due = 0, payment_status = CASE WHEN payment_status = "cancelled" THEN "cancelled" ELSE "paid" END WHERE id = :id')
                    ->execute([':id' => $invoiceId]);
            } else {
                hk_recompute_invoice_payment_status($pdo, $invoiceId);
            }
            $prevTotal = number_format((float)$existing['grand_total'], 2, '.', '');
            $nextTotal = number_format((float)$calc['grandTotal'], 2, '.', '');
            $itemCnt = count($calc['items']);
            hk_log_billing_activity($pdo, $actor, 'Update Invoice', 'Billing', "Edited {$existing['invoice_number']}: INR {$prevTotal} -> INR {$nextTotal} ({$itemCnt} items)");
            $pdo->commit();
            hk_json_response(['ok' => true]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to update invoice.'], 500);
        }
    }

    if (preg_match('#^/api/admin/billing/invoices/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'DELETE') {
        $invoiceId = $m[1];
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_invoices WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $invoiceId]);
            $inv = $stmt->fetch();
            if (!$inv) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Invoice not found.'], 404);
            }
            $prevDeducted = json_decode((string)($inv['deducted_quantities_json'] ?? '{}'), true) ?: [];
            hk_reconcile_invoice_stock($pdo, $invoiceId, (string)$inv['invoice_number'], $prevDeducted, [], $actor, 'invoice_cancel');
            $pdo->prepare('UPDATE billing_product_serials SET status = "in_stock", invoice_id = NULL, invoice_number = "" WHERE invoice_id = :id AND status = "sold"')
                ->execute([':id' => $invoiceId]);
            $pdo->prepare('DELETE FROM billing_invoices WHERE id = :id')->execute([':id' => $invoiceId]);
            hk_log_billing_activity($pdo, $actor, 'Delete Invoice', 'Billing', "Deleted {$inv['invoice_number']} and restored stock");
            $pdo->commit();
            hk_json_response(['ok' => true]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to delete invoice.'], 500);
        }
    }

    // --- DELETE PAYMENT (RECOMPUTES INVOICE BALANCE) ---
    if (preg_match('#^/api/admin/billing/payments/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'DELETE') {
        $payId = $m[1];
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_payments WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $payId]);
            $pay = $stmt->fetch();
            if (!$pay) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Payment not found.'], 404);
            }
            $pdo->prepare('DELETE FROM billing_payments WHERE id = :id')->execute([':id' => $payId]);
            hk_recompute_invoice_payment_status($pdo, (string)$pay['invoice_id']);
            hk_log_billing_activity($pdo, $actor, 'Delete Payment', 'Payments', "Removed {$pay['receipt_number']} from {$pay['invoice_number']}");
            $pdo->commit();
            hk_json_response(['ok' => true]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to delete payment.'], 500);
        }
    }

    // --- QUOTATIONS CREATE / STATUS / CONVERT TO INVOICE / DELETE ---
    if ($uriPath === '/api/admin/billing/quotations' && $method === 'POST') {
        $body = hk_read_json_body();
        $rawItems = is_array($body['items'] ?? null) ? $body['items'] : [];
        if (count($rawItems) === 0) {
            hk_json_response(['error' => 'Add at least one item to create a quotation.'], 400);
        }
        $settings = hk_get_business_settings($pdo);
        $taxMode = (string)($body['taxMode'] ?? $settings['defaultTaxMode']);
        $invDiscType = ($body['invoiceDiscountType'] ?? 'amount') === 'percent' ? 'percent' : 'amount';
        $invDiscVal = max(0.0, (float)($body['invoiceDiscountValue'] ?? 0));
        $calc = hk_calculate_document_totals($rawItems, $taxMode, (bool)$settings['enableRoundOff'], $invDiscType, $invDiscVal);

        $pdo->beginTransaction();
        try {
            $numbering = $settings['numbering'];
            $nextQ = (int)($numbering['nextQuotationNumber'] ?? 201);
            $qNo = hk_format_doc_number((string)($numbering['quotationPrefix'] ?? 'HK-QTN'), $nextQ, (int)($numbering['padding'] ?? 4));
            $numbering['nextQuotationNumber'] = $nextQ + 1;
            $pdo->prepare('UPDATE billing_business_settings SET numbering_json = :nj WHERE id = 1')
                ->execute([':nj' => json_encode($numbering)]);

            $qId = hk_billing_uid('qtn');
            $token = hk_generate_share_token();
            $pdo->prepare(
                'INSERT INTO billing_quotations (
                    id, quotation_number, issue_date, valid_until, tax_mode, customer_id, customer_snapshot_json,
                    subtotal, invoice_discount_type, invoice_discount_value, invoice_discount_amount,
                    total_discount, taxable_value, cgst_amount, sgst_amount, igst_amount, total_tax, round_off, grand_total,
                    status, custom_fields_json, notes, terms, share_token
                ) VALUES (
                    :id, :qno, :idate, :vuntil, :tmode, :cid, :csnap,
                    :sub, :idtype, :idval, :idamt,
                    :disc, :taxable, :cgst, :sgst, :igst, :ttax, :roff, :gtot,
                    :st, :cf, :notes, :terms, :tok
                )'
            )->execute([
                ':id'      => $qId,
                ':qno'     => $qNo,
                ':idate'   => !empty($body['issueDate']) ? (string)$body['issueDate'] : date('Y-m-d'),
                ':vuntil'  => !empty($body['validUntil']) ? (string)$body['validUntil'] : date('Y-m-d', strtotime('+15 days')),
                ':tmode'   => $taxMode,
                ':cid'     => !empty($body['customerId']) ? (string)$body['customerId'] : null,
                ':csnap'   => json_encode($body['customerSnapshot'] ?? ['name' => 'Customer'], JSON_UNESCAPED_UNICODE),
                ':sub'     => $calc['subtotal'],
                ':idtype'  => $calc['invoiceDiscountType'],
                ':idval'   => $calc['invoiceDiscountValue'],
                ':idamt'   => $calc['invoiceDiscountAmount'],
                ':disc'    => $calc['totalDiscount'],
                ':taxable' => $calc['taxableValue'],
                ':cgst'    => $calc['cgstAmount'],
                ':sgst'    => $calc['sgstAmount'],
                ':igst'    => $calc['igstAmount'],
                ':ttax'    => $calc['totalTax'],
                ':roff'    => $calc['roundOff'],
                ':gtot'    => $calc['grandTotal'],
                ':st'      => (string)($body['status'] ?? 'draft'),
                ':cf'      => json_encode($body['customFields'] ?? new stdClass(), JSON_UNESCAPED_UNICODE),
                ':notes'   => (string)($body['notes'] ?? ''),
                ':terms'   => (string)($body['terms'] ?? $settings['termsAndConditions']),
                ':tok'     => $token,
            ]);

            $insItem = $pdo->prepare(
                'INSERT INTO billing_quotation_items (id, quotation_id, item_type, catalog_id, name, description, hsn_sac, unit, quantity, unit_price, discount_type, discount_value, tax_rate, line_total, sort_order)
                 VALUES (:id, :qid, :itype, :cid, :name, :desc, :hsn, :unit, :qty, :uprice, :dtype, :dval, :trate, :ltot, :ord)'
            );
            foreach ($calc['items'] as $it) {
                $insItem->execute([
                    ':id' => $it['id'], ':qid' => $qId, ':itype' => $it['itemType'], ':cid' => $it['catalogId'],
                    ':name' => $it['name'], ':desc' => $it['description'], ':hsn' => $it['hsnSac'], ':unit' => $it['unit'],
                    ':qty' => $it['quantity'], ':uprice' => $it['unitPrice'], ':dtype' => $it['discountType'], ':dval' => $it['discountValue'],
                    ':trate' => $it['taxRate'], ':ltot' => $it['lineTotal'], ':ord' => $it['sortOrder'],
                ]);
            }
            hk_log_billing_activity($pdo, $actor, 'Create Quotation', 'Quotations', "Created {$qNo}");
            $pdo->commit();
            hk_json_response(['ok' => true, 'id' => $qId, 'quotationNumber' => $qNo, 'shareToken' => $token], 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to create quotation.'], 500);
        }
    }

    if (preg_match('#^/api/admin/billing/quotations/([a-zA-Z0-9_-]+)/status$#', $uriPath, $m) && $method === 'PATCH') {
        $qId = $m[1];
        $body = hk_read_json_body();
        $st = (string)($body['status'] ?? 'sent');
        $allowed = ['draft', 'sent', 'approved', 'rejected', 'converted', 'expired'];
        if (!in_array($st, $allowed, true)) {
            hk_json_response(['error' => 'Invalid quotation status.'], 400);
        }
        $pdo->prepare('UPDATE billing_quotations SET status = :st WHERE id = :id')->execute([':st' => $st, ':id' => $qId]);
        hk_log_billing_activity($pdo, $actor, 'Update Quotation Status', 'Quotations', "{$qId} -> {$st}");
        hk_json_response(['ok' => true]);
    }

    if (preg_match('#^/api/admin/billing/quotations/([a-zA-Z0-9_-]+)/convert$#', $uriPath, $m) && $method === 'POST') {
        $qId = $m[1];
        $body = hk_read_json_body();
        $pdo->beginTransaction();
        try {
            $qStmt = $pdo->prepare('SELECT * FROM billing_quotations WHERE id = :id FOR UPDATE');
            $qStmt->execute([':id' => $qId]);
            $quot = $qStmt->fetch();
            if (!$quot) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Quotation not found.'], 404);
            }
            $qiStmt = $pdo->prepare('SELECT * FROM billing_quotation_items WHERE quotation_id = :id ORDER BY sort_order ASC');
            $qiStmt->execute([':id' => $qId]);
            $qItems = $qiStmt->fetchAll();

            $rawItems = array_map(static fn(array $r): array => [
                'itemType'      => $r['item_type'],
                'catalogId'     => $r['catalog_id'],
                'name'          => $r['name'],
                'description'   => $r['description'],
                'hsnSac'        => $r['hsn_sac'],
                'unit'          => $r['unit'],
                'quantity'      => (float)$r['quantity'],
                'unitPrice'     => (float)$r['unit_price'],
                'discountType'  => $r['discount_type'],
                'discountValue' => (float)$r['discount_value'],
                'taxRate'       => (float)$r['tax_rate'],
            ], $qItems);

            $settings = hk_get_business_settings($pdo);
            $invoiceType = hk_normalize_invoice_type((string)($body['invoiceType'] ?? ($quot['tax_mode'] === 'non_gst' ? 'non_gst' : 'gst')));
            $taxMode = $invoiceType === 'non_gst' ? 'non_gst' : (string)$quot['tax_mode'];
            $calc = hk_calculate_document_totals(
                $rawItems,
                $taxMode,
                (bool)$settings['enableRoundOff'],
                (string)($quot['invoice_discount_type'] ?? 'amount'),
                (float)($quot['invoice_discount_value'] ?? 0)
            );

            $numbering = $settings['numbering'];
            $nextNum = (int)($numbering['nextInvoiceNumber'] ?? 1001);
            $invNo = hk_format_doc_number(hk_invoice_prefix($invoiceType, $numbering), $nextNum, (int)($numbering['padding'] ?? 4));
            $numbering['nextInvoiceNumber'] = $nextNum + 1;
            $pdo->prepare('UPDATE billing_business_settings SET numbering_json = :nj WHERE id = 1')
                ->execute([':nj' => json_encode($numbering)]);

            $invId = hk_billing_uid('inv');
            $token = hk_generate_share_token();
            $today = date('Y-m-d');
            $desiredDeducted = [];
            foreach ($calc['items'] as $it) {
                if ($it['itemType'] === 'product' && !empty($it['catalogId'])) {
                    $pid = $it['catalogId'];
                    $desiredDeducted[$pid] = ($desiredDeducted[$pid] ?? 0) + (int)round($it['quantity']);
                }
            }
            $deducted = hk_reconcile_invoice_stock($pdo, $invId, $invNo, [], $desiredDeducted, $actor, 'invoice_sale');

            $pdo->prepare(
                'INSERT INTO billing_invoices (
                    id, invoice_number, invoice_type, tax_mode, template_id, paper_size,
                    issue_date, due_date, customer_id, customer_snapshot_json,
                    subtotal, invoice_discount_type, invoice_discount_value, invoice_discount_amount,
                    total_discount, taxable_value, cgst_amount, sgst_amount, igst_amount, total_tax, round_off, grand_total,
                    advance_paid, paid_amount, balance_due, payment_status,
                    custom_fields_json, notes, terms, share_token, deducted_quantities_json, source_quotation_id, created_by
                ) VALUES (
                    :id, :num, :itype, :tmode, :tpl, :psz,
                    :idate, :ddate, :cid, :csnap,
                    :sub, :idtype, :idval, :idamt,
                    :disc, :taxable, :cgst, :sgst, :igst, :ttax, :roff, :gtot,
                    0, 0, :gtot2, "unpaid",
                    :cf, :notes, :terms, :token, :deducted, :sqid, :actor
                )'
            )->execute([
                ':id' => $invId, ':num' => $invNo, ':itype' => $invoiceType, ':tmode' => $taxMode,
                ':tpl' => (string)$settings['defaultTemplate'], ':psz' => (string)$settings['defaultPaperSize'],
                ':idate' => $today, ':ddate' => date('Y-m-d', strtotime('+7 days')),
                ':cid' => $quot['customer_id'], ':csnap' => $quot['customer_snapshot_json'],
                ':sub' => $calc['subtotal'],
                ':idtype' => $calc['invoiceDiscountType'], ':idval' => $calc['invoiceDiscountValue'], ':idamt' => $calc['invoiceDiscountAmount'],
                ':disc' => $calc['totalDiscount'], ':taxable' => $calc['taxableValue'],
                ':cgst' => $calc['cgstAmount'], ':sgst' => $calc['sgstAmount'], ':igst' => $calc['igstAmount'],
                ':ttax' => $calc['totalTax'], ':roff' => $calc['roundOff'], ':gtot' => $calc['grandTotal'], ':gtot2' => $calc['grandTotal'],
                ':cf' => $quot['custom_fields_json'] ?: '{}', ':notes' => $quot['notes'], ':terms' => $quot['terms'],
                ':token' => $token, ':deducted' => json_encode($deducted), ':sqid' => $qId, ':actor' => $actor,
            ]);

            $insItem = $pdo->prepare(
                'INSERT INTO billing_invoice_items (
                    id, invoice_id, item_type, catalog_id, name, description, hsn_sac, unit,
                    quantity, unit_price, discount_type, discount_value, tax_rate, serial_number, warranty,
                    line_subtotal, line_discount, taxable_value, cgst_amount, sgst_amount, igst_amount, tax_amount, line_total, sort_order
                ) VALUES (
                    :id, :iid, :itype, :cid, :name, :desc, :hsn, :unit,
                    :qty, :uprice, :dtype, :dval, :trate, :sn, :war,
                    :lsub, :ldisc, :ltaxable, :cgst, :sgst, :igst, :ltax, :ltot, :ord
                )'
            );
            foreach ($calc['items'] as $it) {
                $insItem->execute([
                    ':id' => $it['id'], ':iid' => $invId, ':itype' => $it['itemType'], ':cid' => $it['catalogId'],
                    ':name' => $it['name'], ':desc' => $it['description'], ':hsn' => $it['hsnSac'], ':unit' => $it['unit'],
                    ':qty' => $it['quantity'], ':uprice' => $it['unitPrice'], ':dtype' => $it['discountType'], ':dval' => $it['discountValue'],
                    ':trate' => $it['taxRate'], ':sn' => $it['serialNumber'], ':war' => $it['warranty'],
                    ':lsub' => $it['lineSubtotal'], ':ldisc' => $it['lineDiscount'], ':ltaxable' => $it['taxableValue'],
                    ':cgst' => $it['cgstAmount'], ':sgst' => $it['sgstAmount'], ':igst' => $it['igstAmount'],
                    ':ltax' => $it['taxAmount'], ':ltot' => $it['lineTotal'], ':ord' => $it['sortOrder'],
                ]);
            }

            $pdo->prepare('UPDATE billing_quotations SET status = "converted", converted_invoice_id = :iid WHERE id = :qid')
                ->execute([':iid' => $invId, ':qid' => $qId]);
            hk_log_billing_activity($pdo, $actor, 'Convert Quotation', 'Quotations', "Converted {$quot['quotation_number']} -> {$invNo}");
            $pdo->commit();
            hk_json_response(['ok' => true, 'invoiceId' => $invId, 'invoiceNumber' => $invNo], 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to convert quotation.'], 500);
        }
    }

    // --- PURCHASE ORDERS (CREATE / STATUS / DELETE) ---
    if ($uriPath === '/api/admin/billing/purchase-orders' && $method === 'POST') {
        $b = hk_read_json_body();
        $rawItems = is_array($b['items'] ?? null) ? $b['items'] : [];
        if (count($rawItems) === 0) {
            hk_json_response(['error' => 'Add at least one item to create a Purchase Order.'], 400);
        }

        $pdo->beginTransaction();
        try {
            $supId = !empty($b['supplierId']) ? trim((string)$b['supplierId']) : null;
            $supName = trim((string)($b['supplierName'] ?? '')) ?: 'Direct Supplier';
            if ($supId !== null) {
                $supStmt = $pdo->prepare('SELECT id, name FROM billing_suppliers WHERE id = :id');
                $supStmt->execute([':id' => $supId]);
                $sup = $supStmt->fetch();
                if ($sup) {
                    $supName = (string)$sup['name'];
                } else {
                    $supId = null;
                }
            }

            $settings = hk_get_business_settings($pdo);
            $numbering = $settings['numbering'];
            $nextPo = (int)($numbering['nextPurchaseOrderSeq'] ?? 201);
            $poNo = hk_format_doc_number((string)($numbering['purchaseOrderPrefix'] ?? 'HK-PO'), $nextPo, (int)($numbering['padding'] ?? 4));
            $numbering['nextPurchaseOrderSeq'] = $nextPo + 1;
            $pdo->prepare('UPDATE billing_business_settings SET numbering_json = :nj WHERE id = 1')
                ->execute([':nj' => json_encode($numbering)]);

            $subtotal = 0.0;
            $taxTotal = 0.0;
            $cleanItems = [];
            $selProd = $pdo->prepare('SELECT id, name, purchase_price FROM billing_products WHERE id = :id');
            foreach ($rawItems as $it) {
                $pid = trim((string)($it['productId'] ?? ''));
                $prod = null;
                if ($pid !== '') {
                    $selProd->execute([':id' => $pid]);
                    $prod = $selProd->fetch() ?: null;
                }
                $qty = max(1.0, hk_round2((float)($it['quantity'] ?? 1)));
                $unitCost = max(0.0, hk_round2((float)($it['unitCost'] ?? ($prod['purchase_price'] ?? 0))));
                $taxRate = max(0.0, min(100.0, hk_round2((float)($it['taxRate'] ?? 0))));
                $base = hk_round2($qty * $unitCost);
                $tax = hk_round2(($base * $taxRate) / 100.0);
                $subtotal = hk_round2($subtotal + $base);
                $taxTotal = hk_round2($taxTotal + $tax);
                $cleanItems[] = [
                    'productId'   => $pid,
                    'productName' => $prod ? (string)$prod['name'] : (trim((string)($it['productName'] ?? '')) ?: 'Item'),
                    'quantity'    => $qty,
                    'unitCost'    => $unitCost,
                    'taxRate'     => $taxRate,
                    'lineTotal'   => hk_round2($base + $tax),
                ];
            }

            $grandTotal = hk_round2($subtotal + $taxTotal);
            $status = in_array(($b['status'] ?? 'sent'), ['draft', 'sent', 'received', 'cancelled'], true)
                ? (string)$b['status']
                : 'sent';
            $poId = hk_billing_uid('pord');
            $today = date('Y-m-d');

            $pdo->prepare(
                'INSERT INTO billing_purchase_orders (id, po_number, supplier_id, supplier_name, order_date, expected_date, items_json, subtotal, tax_total, grand_total, status, notes)
                 VALUES (:id, :pno, :sid, :sname, :odate, :edate, :items, :sub, :tax, :gtot, :st, :notes)'
            )->execute([
                ':id'    => $poId,
                ':pno'   => $poNo,
                ':sid'   => $supId,
                ':sname' => $supName,
                ':odate' => !empty($b['orderDate']) ? (string)$b['orderDate'] : $today,
                ':edate' => !empty($b['expectedDate']) ? (string)$b['expectedDate'] : $today,
                ':items' => json_encode($cleanItems, JSON_UNESCAPED_UNICODE),
                ':sub'   => $subtotal,
                ':tax'   => $taxTotal,
                ':gtot'  => $grandTotal,
                ':st'    => $status,
                ':notes' => trim((string)($b['notes'] ?? '')),
            ]);

            hk_log_billing_activity($pdo, $actor, 'Create Purchase Order', 'Purchases', "{$poNo} for {$supName} (INR {$grandTotal})");
            $pdo->commit();
            hk_json_response(['ok' => true, 'id' => $poId, 'poNumber' => $poNo], 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to create Purchase Order.'], 500);
        }
    }

    if (preg_match('#^/api/admin/billing/purchase-orders/([a-zA-Z0-9_-]+)/status$#', $uriPath, $m) && $method === 'PATCH') {
        $poId = $m[1];
        $b = hk_read_json_body();
        $st = (string)($b['status'] ?? '');
        if (!in_array($st, ['draft', 'sent', 'received', 'cancelled'], true)) {
            hk_json_response(['error' => 'Invalid purchase order status.'], 400);
        }
        $pdo->prepare('UPDATE billing_purchase_orders SET status = :st WHERE id = :id')
            ->execute([':st' => $st, ':id' => $poId]);
        hk_log_billing_activity($pdo, $actor, 'Update PO Status', 'Purchases', "{$poId} -> {$st}");
        hk_json_response(['ok' => true, 'status' => $st]);
    }

    if (preg_match('#^/api/admin/billing/purchase-orders/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'DELETE') {
        $pdo->prepare('DELETE FROM billing_purchase_orders WHERE id = :id')->execute([':id' => $m[1]]);
        hk_log_billing_activity($pdo, $actor, 'Delete Purchase Order', 'Purchases', "Deleted {$m[1]}");
        hk_json_response(['ok' => true]);
    }

    // --- SUPPLIER PURCHASE BILLS (AUTO STOCK-IN + SERIAL CAPTURE + PO CONVERSION + SUPPLIER PAYMENT) ---
    if ($uriPath === '/api/admin/billing/purchases' && $method === 'POST') {
        $b = hk_read_json_body();
        $rawItems = is_array($b['items'] ?? null) ? $b['items'] : [];
        if (count($rawItems) === 0) {
            hk_json_response(['error' => 'Add at least one purchased product item.'], 400);
        }

        $pdo->beginTransaction();
        try {
            $supId = !empty($b['supplierId']) ? trim((string)$b['supplierId']) : null;
            $supName = trim((string)($b['supplierName'] ?? '')) ?: 'Direct Supplier';
            if ($supId !== null) {
                $supStmt = $pdo->prepare('SELECT id, name FROM billing_suppliers WHERE id = :id');
                $supStmt->execute([':id' => $supId]);
                $sup = $supStmt->fetch();
                if ($sup) {
                    $supName = (string)$sup['name'];
                } else {
                    $supId = null;
                }
            }

            $settings = hk_get_business_settings($pdo);
            $numbering = $settings['numbering'];
            $nextPb = (int)($numbering['nextPurchaseBillSeq'] ?? ($numbering['nextPurchaseNumber'] ?? 301));
            $pbNo = hk_format_doc_number((string)($numbering['purchaseBillPrefix'] ?? 'HK-PB'), $nextPb, (int)($numbering['padding'] ?? 4));
            $numbering['nextPurchaseBillSeq'] = $nextPb + 1;
            $numbering['nextPurchaseNumber'] = $nextPb + 1;
            $pdo->prepare('UPDATE billing_business_settings SET numbering_json = :nj WHERE id = 1')
                ->execute([':nj' => json_encode($numbering)]);

            $purchaseId = hk_billing_uid('pur');
            $taxMode = in_array(($b['taxMode'] ?? 'intra_state'), ['intra_state', 'inter_state', 'non_gst'], true)
                ? (string)$b['taxMode']
                : 'intra_state';
            $billRef = trim((string)($b['billNumber'] ?? ($b['billReference'] ?? '')));
            $purchaseDate = !empty($b['purchaseDate']) ? (string)$b['purchaseDate'] : date('Y-m-d');

            $subtotal = 0.0;
            $taxTotal = 0.0;
            $savedSerials = 0;
            $cleanItems = [];

            $selProd = $pdo->prepare('SELECT id, name, sku, stock, serial_number FROM billing_products WHERE id = :id FOR UPDATE');
            $updProd = $pdo->prepare('UPDATE billing_products SET stock = :st, purchase_price = :pp, serial_number = :sn WHERE id = :id');
            $insMove = $pdo->prepare(
                'INSERT INTO billing_stock_movements (id, product_id, product_name, sku, movement_type, quantity_change, previous_stock, new_stock, reference_type, reference_id, reference_number, notes, actor)
                 VALUES (:id, :pid, :pname, :sku, "purchase", :qchg, :pstock, :nstock, "purchase", :rid, :rnum, :notes, :actor)'
            );
            $insSerial = $pdo->prepare(
                'INSERT IGNORE INTO billing_product_serials (id, serial_number, product_id, product_name, sku, purchase_id, purchase_number, supplier_id, supplier_name, status, notes)
                 VALUES (:id, :sn, :pid, :pname, :sku, :purid, :purno, :sid, :sname, "in_stock", :notes)'
            );

            foreach ($rawItems as $it) {
                $pid = trim((string)($it['productId'] ?? ''));
                $qty = max(1, (int)round((float)($it['quantity'] ?? 1)));
                $unitCost = max(0.0, hk_round2((float)($it['unitCost'] ?? 0)));
                $taxRate = $taxMode === 'non_gst' ? 0.0 : max(0.0, min(100.0, hk_round2((float)($it['taxRate'] ?? 0))));
                $base = hk_round2($qty * $unitCost);
                $tax = hk_round2(($base * $taxRate) / 100.0);
                $serials = hk_parse_serial_list($it['serialNumbers'] ?? []);
                $subtotal = hk_round2($subtotal + $base);
                $taxTotal = hk_round2($taxTotal + $tax);

                $prodName = trim((string)($it['productName'] ?? '')) ?: 'Item';
                if ($pid !== '') {
                    $selProd->execute([':id' => $pid]);
                    $prod = $selProd->fetch();
                    if ($prod) {
                        $prodName = (string)$prod['name'];
                        $prevStock = (int)$prod['stock'];
                        $newStock = $prevStock + $qty;
                        $firstSn = !empty($prod['serial_number'])
                            ? (string)$prod['serial_number']
                            : ($serials[0] ?? '');
                        $updProd->execute([':st' => $newStock, ':pp' => $unitCost, ':sn' => $firstSn, ':id' => $pid]);

                        $moveNote = count($serials) > 0
                            ? "Purchase Bill {$pbNo} ({$supName}, " . count($serials) . " serials saved)"
                            : "Purchase Bill {$pbNo} ({$supName})";
                        $insMove->execute([
                            ':id' => hk_billing_uid('stk'), ':pid' => $pid, ':pname' => $prod['name'], ':sku' => $prod['sku'],
                            ':qchg' => $qty, ':pstock' => $prevStock, ':nstock' => $newStock,
                            ':rid' => $purchaseId, ':rnum' => $pbNo, ':notes' => $moveNote, ':actor' => $actor,
                        ]);

                        foreach ($serials as $snVal) {
                            $insSerial->execute([
                                ':id'    => hk_billing_uid('sn'),
                                ':sn'    => $snVal,
                                ':pid'   => $pid,
                                ':pname' => $prod['name'],
                                ':sku'   => $prod['sku'],
                                ':purid' => $purchaseId,
                                ':purno' => $pbNo,
                                ':sid'   => $supId,
                                ':sname' => $supName,
                                ':notes' => "Auto-captured from {$pbNo}" . ($billRef !== '' ? " (Bill {$billRef})" : ''),
                            ]);
                            if ($insSerial->rowCount() > 0) {
                                $savedSerials++;
                            }
                        }
                    }
                }

                $cleanItems[] = [
                    'productId'     => $pid,
                    'productName'   => $prodName,
                    'quantity'      => $qty,
                    'unitCost'      => $unitCost,
                    'taxRate'       => $taxRate,
                    'lineTotal'     => hk_round2($base + $tax),
                    'serialNumbers' => $serials,
                ];
            }

            $grandTotal = hk_round2($subtotal + $taxTotal);
            $paymentStatus = in_array(($b['paymentStatus'] ?? 'unpaid'), ['paid', 'partial', 'unpaid'], true)
                ? (string)$b['paymentStatus']
                : 'unpaid';
            $paidAmount = $paymentStatus === 'paid'
                ? $grandTotal
                : ($paymentStatus === 'partial' ? hk_round2(min($grandTotal, max(0.0, (float)($b['paidAmount'] ?? 0)))) : 0.0);
            $sourcePoId = !empty($b['sourcePoId']) ? trim((string)$b['sourcePoId']) : null;

            $pdo->prepare(
                'INSERT INTO billing_purchases (
                    id, purchase_number, supplier_id, supplier_name, purchase_date, bill_reference, tax_mode,
                    items_json, subtotal, tax_total, total_amount, paid_amount, payment_status, source_po_id, notes
                 ) VALUES (
                    :id, :pno, :sid, :sname, :pdate, :bref, :tmode,
                    :items, :sub, :tax, :tot, :paid, :pst, :spoid, :notes
                 )'
            )->execute([
                ':id'    => $purchaseId,
                ':pno'   => $pbNo,
                ':sid'   => $supId,
                ':sname' => $supName,
                ':pdate' => $purchaseDate,
                ':bref'  => $billRef,
                ':tmode' => $taxMode,
                ':items' => json_encode($cleanItems, JSON_UNESCAPED_UNICODE),
                ':sub'   => $subtotal,
                ':tax'   => $taxTotal,
                ':tot'   => $grandTotal,
                ':paid'  => $paidAmount,
                ':pst'   => $paymentStatus,
                ':spoid' => $sourcePoId,
                ':notes' => trim((string)($b['notes'] ?? '')),
            ]);

            if ($sourcePoId !== null) {
                $pdo->prepare('UPDATE billing_purchase_orders SET status = "received", converted_purchase_id = :pid WHERE id = :poid')
                    ->execute([':pid' => $purchaseId, ':poid' => $sourcePoId]);
            }

            if ($paidAmount > 0.0 && $supId !== null) {
                $pdo->prepare(
                    'INSERT INTO billing_supplier_payments (id, supplier_id, supplier_name, purchase_id, purchase_number, amount, method, payment_date, reference_no, notes)
                     VALUES (:id, :sid, :sname, :purid, :purno, :amt, :method, :pdate, :ref, :notes)'
                )->execute([
                    ':id'     => hk_billing_uid('spay'),
                    ':sid'    => $supId,
                    ':sname'  => $supName,
                    ':purid'  => $purchaseId,
                    ':purno'  => $pbNo,
                    ':amt'    => $paidAmount,
                    ':method' => trim((string)($b['paymentMethod'] ?? 'bank_transfer')),
                    ':pdate'  => $purchaseDate,
                    ':ref'    => $billRef !== '' ? $billRef : $pbNo,
                    ':notes'  => "Auto payment recorded with Purchase Bill {$pbNo}",
                ]);
            }

            hk_log_billing_activity($pdo, $actor, 'Record Purchase Bill', 'Purchases', "{$pbNo} from {$supName} (INR {$grandTotal}, {$savedSerials} serials saved)");
            $pdo->commit();
            hk_json_response(['ok' => true, 'id' => $purchaseId, 'purchaseNumber' => $pbNo, 'serialsSaved' => $savedSerials], 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to save purchase bill.'], 500);
        }
    }

    if (preg_match('#^/api/admin/billing/purchases/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'DELETE') {
        $purId = $m[1];
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_purchases WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $purId]);
            $pur = $stmt->fetch();
            if (!$pur) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Purchase bill not found.'], 404);
            }
            $items = json_decode((string)$pur['items_json'], true) ?: [];
            $selProd = $pdo->prepare('SELECT id, name, sku, stock FROM billing_products WHERE id = :id FOR UPDATE');
            $updProd = $pdo->prepare('UPDATE billing_products SET stock = :st WHERE id = :id');
            $insMove = $pdo->prepare(
                'INSERT INTO billing_stock_movements (id, product_id, product_name, sku, movement_type, quantity_change, previous_stock, new_stock, reference_type, reference_id, reference_number, notes, actor)
                 VALUES (:id, :pid, :pname, :sku, "adjustment", :qchg, :pstock, :nstock, "purchase_reversal", :rid, :rnum, :notes, :actor)'
            );
            foreach ($items as $it) {
                $pid = (string)($it['productId'] ?? '');
                $qty = (int)round((float)($it['quantity'] ?? 0));
                if ($pid === '' || $qty <= 0) {
                    continue;
                }
                $selProd->execute([':id' => $pid]);
                $prod = $selProd->fetch();
                if ($prod) {
                    $prevStock = (int)$prod['stock'];
                    $newStock = max(0, $prevStock - $qty);
                    $updProd->execute([':st' => $newStock, ':id' => $pid]);
                    $insMove->execute([
                        ':id' => hk_billing_uid('stk'), ':pid' => $pid, ':pname' => $prod['name'], ':sku' => $prod['sku'],
                        ':qchg' => -$qty, ':pstock' => $prevStock, ':nstock' => $newStock,
                        ':rid' => $purId, ':rnum' => $pur['purchase_number'], ':notes' => "Reversed stock upon deleting {$pur['purchase_number']}", ':actor' => $actor,
                    ]);
                }
            }
            $pdo->prepare('DELETE FROM billing_product_serials WHERE purchase_id = :id AND status = "in_stock"')->execute([':id' => $purId]);
            $pdo->prepare('DELETE FROM billing_supplier_payments WHERE purchase_id = :id')->execute([':id' => $purId]);
            $pdo->prepare('DELETE FROM billing_purchases WHERE id = :id')->execute([':id' => $purId]);
            hk_log_billing_activity($pdo, $actor, 'Delete Purchase Bill', 'Purchases', "Deleted {$pur['purchase_number']}");
            $pdo->commit();
            hk_json_response(['ok' => true]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to delete purchase bill.'], 500);
        }
    }

    // --- PURCHASE RETURNS / DEBIT NOTES (AUTO STOCK-OUT + SERIAL RETURN) ---
    if ($uriPath === '/api/admin/billing/purchase-returns' && $method === 'POST') {
        $b = hk_read_json_body();
        $rawItems = is_array($b['items'] ?? null) ? $b['items'] : [];
        if (count($rawItems) === 0) {
            hk_json_response(['error' => 'Add at least one returned item for the Debit Note.'], 400);
        }

        $pdo->beginTransaction();
        try {
            $supId = !empty($b['supplierId']) ? trim((string)$b['supplierId']) : null;
            $supName = trim((string)($b['supplierName'] ?? '')) ?: 'Direct Supplier';
            if ($supId !== null) {
                $supStmt = $pdo->prepare('SELECT id, name FROM billing_suppliers WHERE id = :id');
                $supStmt->execute([':id' => $supId]);
                $sup = $supStmt->fetch();
                if ($sup) {
                    $supName = (string)$sup['name'];
                } else {
                    $supId = null;
                }
            }

            $linkedPurId = !empty($b['purchaseId']) ? trim((string)$b['purchaseId']) : null;
            $linkedPurNo = trim((string)($b['purchaseNumber'] ?? ''));
            if ($linkedPurId !== null) {
                $pStmt = $pdo->prepare('SELECT id, purchase_number, supplier_id FROM billing_purchases WHERE id = :id');
                $pStmt->execute([':id' => $linkedPurId]);
                $pRow = $pStmt->fetch();
                if ($pRow) {
                    $linkedPurNo = (string)$pRow['purchase_number'];
                    if ($supId === null && !empty($pRow['supplier_id'])) {
                        $supId = (string)$pRow['supplier_id'];
                    }
                } else {
                    $linkedPurId = null;
                }
            }

            $settings = hk_get_business_settings($pdo);
            $numbering = $settings['numbering'];
            $nextDn = (int)($numbering['nextDebitNoteSeq'] ?? 101);
            $dnNo = hk_format_doc_number((string)($numbering['debitNotePrefix'] ?? 'HK-DN'), $nextDn, (int)($numbering['padding'] ?? 4));
            $numbering['nextDebitNoteSeq'] = $nextDn + 1;
            $pdo->prepare('UPDATE billing_business_settings SET numbering_json = :nj WHERE id = 1')
                ->execute([':nj' => json_encode($numbering)]);

            $dnId = hk_billing_uid('dn');
            $subtotal = 0.0;
            $taxTotal = 0.0;
            $cleanItems = [];

            $selProd = $pdo->prepare('SELECT id, name, sku, stock FROM billing_products WHERE id = :id FOR UPDATE');
            $updProd = $pdo->prepare('UPDATE billing_products SET stock = :st WHERE id = :id');
            $insMove = $pdo->prepare(
                'INSERT INTO billing_stock_movements (id, product_id, product_name, sku, movement_type, quantity_change, previous_stock, new_stock, reference_type, reference_id, reference_number, notes, actor)
                 VALUES (:id, :pid, :pname, :sku, "purchase_return", :qchg, :pstock, :nstock, "debit_note", :rid, :rnum, :notes, :actor)'
            );
            $updSerial = $pdo->prepare(
                'UPDATE billing_product_serials SET status = "returned", notes = :notes WHERE product_id = :pid AND LOWER(serial_number) = LOWER(:sn)'
            );

            foreach ($rawItems as $it) {
                $pid = trim((string)($it['productId'] ?? ''));
                $qty = max(1, (int)round((float)($it['quantity'] ?? 1)));
                $unitCost = max(0.0, hk_round2((float)($it['unitCost'] ?? 0)));
                $taxRate = max(0.0, min(100.0, hk_round2((float)($it['taxRate'] ?? 0))));
                $base = hk_round2($qty * $unitCost);
                $tax = hk_round2(($base * $taxRate) / 100.0);
                $serials = hk_parse_serial_list($it['serialNumbers'] ?? []);
                $subtotal = hk_round2($subtotal + $base);
                $taxTotal = hk_round2($taxTotal + $tax);

                $prodName = trim((string)($it['productName'] ?? '')) ?: 'Item';
                if ($pid !== '') {
                    $selProd->execute([':id' => $pid]);
                    $prod = $selProd->fetch();
                    if ($prod) {
                        $prodName = (string)$prod['name'];
                        $prevStock = (int)$prod['stock'];
                        $newStock = max(0, $prevStock - $qty);
                        $updProd->execute([':st' => $newStock, ':id' => $pid]);
                        $insMove->execute([
                            ':id' => hk_billing_uid('stk'), ':pid' => $pid, ':pname' => $prod['name'], ':sku' => $prod['sku'],
                            ':qchg' => -$qty, ':pstock' => $prevStock, ':nstock' => $newStock,
                            ':rid' => $dnId, ':rnum' => $dnNo, ':notes' => "Returned to {$supName} via {$dnNo}", ':actor' => $actor,
                        ]);
                        foreach ($serials as $snVal) {
                            $updSerial->execute([':notes' => "Returned via Debit Note {$dnNo}", ':pid' => $pid, ':sn' => $snVal]);
                        }
                    }
                }

                $cleanItems[] = [
                    'productId'     => $pid,
                    'productName'   => $prodName,
                    'quantity'      => $qty,
                    'unitCost'      => $unitCost,
                    'taxRate'       => $taxRate,
                    'lineTotal'     => hk_round2($base + $tax),
                    'serialNumbers' => $serials,
                ];
            }

            $grandTotal = hk_round2($subtotal + $taxTotal);
            $pdo->prepare(
                'INSERT INTO billing_purchase_returns (
                    id, debit_note_number, supplier_id, supplier_name, purchase_id, purchase_number,
                    return_date, items_json, subtotal, tax_total, grand_total, reason, notes
                 ) VALUES (
                    :id, :dnno, :sid, :sname, :purid, :purno,
                    :rdate, :items, :sub, :tax, :gtot, :reason, :notes
                 )'
            )->execute([
                ':id'     => $dnId,
                ':dnno'   => $dnNo,
                ':sid'    => $supId,
                ':sname'  => $supName,
                ':purid'  => $linkedPurId,
                ':purno'  => $linkedPurNo,
                ':rdate'  => !empty($b['returnDate']) ? (string)$b['returnDate'] : date('Y-m-d'),
                ':items'  => json_encode($cleanItems, JSON_UNESCAPED_UNICODE),
                ':sub'    => $subtotal,
                ':tax'    => $taxTotal,
                ':gtot'   => $grandTotal,
                ':reason' => trim((string)($b['reason'] ?? 'Defective / Returned Stock')) ?: 'Defective / Returned Stock',
                ':notes'  => trim((string)($b['notes'] ?? '')),
            ]);

            hk_log_billing_activity($pdo, $actor, 'Create Debit Note', 'Purchases', "{$dnNo} for {$supName} (INR {$grandTotal})");
            $pdo->commit();
            hk_json_response(['ok' => true, 'id' => $dnId, 'debitNoteNumber' => $dnNo], 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to create Debit Note.'], 500);
        }
    }

    if (preg_match('#^/api/admin/billing/purchase-returns/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'DELETE') {
        $dnId = $m[1];
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_purchase_returns WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $dnId]);
            $dn = $stmt->fetch();
            if (!$dn) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Debit Note not found.'], 404);
            }
            $items = json_decode((string)$dn['items_json'], true) ?: [];
            $selProd = $pdo->prepare('SELECT id, name, sku, stock FROM billing_products WHERE id = :id FOR UPDATE');
            $updProd = $pdo->prepare('UPDATE billing_products SET stock = :st WHERE id = :id');
            $insMove = $pdo->prepare(
                'INSERT INTO billing_stock_movements (id, product_id, product_name, sku, movement_type, quantity_change, previous_stock, new_stock, reference_type, reference_id, reference_number, notes, actor)
                 VALUES (:id, :pid, :pname, :sku, "adjustment", :qchg, :pstock, :nstock, "debit_note_reversal", :rid, :rnum, :notes, :actor)'
            );
            foreach ($items as $it) {
                $pid = (string)($it['productId'] ?? '');
                $qty = (int)round((float)($it['quantity'] ?? 0));
                if ($pid === '' || $qty <= 0) {
                    continue;
                }
                $selProd->execute([':id' => $pid]);
                $prod = $selProd->fetch();
                if ($prod) {
                    $prevStock = (int)$prod['stock'];
                    $newStock = $prevStock + $qty;
                    $updProd->execute([':st' => $newStock, ':id' => $pid]);
                    $insMove->execute([
                        ':id' => hk_billing_uid('stk'), ':pid' => $pid, ':pname' => $prod['name'], ':sku' => $prod['sku'],
                        ':qchg' => $qty, ':pstock' => $prevStock, ':nstock' => $newStock,
                        ':rid' => $dnId, ':rnum' => $dn['debit_note_number'], ':notes' => "Restored stock after deleting {$dn['debit_note_number']}", ':actor' => $actor,
                    ]);
                }
            }
            $pdo->prepare('DELETE FROM billing_purchase_returns WHERE id = :id')->execute([':id' => $dnId]);
            hk_log_billing_activity($pdo, $actor, 'Delete Debit Note', 'Purchases', "Deleted {$dn['debit_note_number']}");
            $pdo->commit();
            hk_json_response(['ok' => true]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to delete Debit Note.'], 500);
        }
    }

    // --- SUPPLIER LEDGER PAYMENTS (CREATE / DELETE + RECOMPUTE PURCHASE BILL PAID STATUS) ---
    if ($uriPath === '/api/admin/billing/supplier-payments' && $method === 'POST') {
        $b = hk_read_json_body();
        $supId = trim((string)($b['supplierId'] ?? ''));
        $amount = hk_round2((float)($b['amount'] ?? 0));
        if ($supId === '' || $amount <= 0.0) {
            hk_json_response(['error' => 'Supplier and payment amount (> 0) are required.'], 400);
        }

        $pdo->beginTransaction();
        try {
            $supStmt = $pdo->prepare('SELECT id, name FROM billing_suppliers WHERE id = :id');
            $supStmt->execute([':id' => $supId]);
            $sup = $supStmt->fetch();
            if (!$sup) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Supplier not found.'], 404);
            }

            $purId = !empty($b['purchaseId']) ? trim((string)$b['purchaseId']) : null;
            $purNo = '';
            if ($purId !== null) {
                $pStmt = $pdo->prepare('SELECT id, purchase_number, total_amount FROM billing_purchases WHERE id = :id FOR UPDATE');
                $pStmt->execute([':id' => $purId]);
                $pRow = $pStmt->fetch();
                if ($pRow) {
                    $purNo = (string)$pRow['purchase_number'];
                } else {
                    $purId = null;
                }
            }

            $spayId = hk_billing_uid('spay');
            $pdo->prepare(
                'INSERT INTO billing_supplier_payments (id, supplier_id, supplier_name, purchase_id, purchase_number, amount, method, payment_date, reference_no, notes)
                 VALUES (:id, :sid, :sname, :purid, :purno, :amt, :method, :pdate, :ref, :notes)'
            )->execute([
                ':id'     => $spayId,
                ':sid'    => $sup['id'],
                ':sname'  => $sup['name'],
                ':purid'  => $purId,
                ':purno'  => $purNo,
                ':amt'    => $amount,
                ':method' => trim((string)($b['method'] ?? 'bank_transfer')),
                ':pdate'  => !empty($b['paymentDate']) ? (string)$b['paymentDate'] : date('Y-m-d'),
                ':ref'    => trim((string)($b['referenceNo'] ?? '')),
                ':notes'  => trim((string)($b['notes'] ?? '')),
            ]);

            if ($purId !== null) {
                $sumStmt = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) FROM billing_supplier_payments WHERE purchase_id = :pid');
                $sumStmt->execute([':pid' => $purId]);
                $totalPaid = hk_round2((float)$sumStmt->fetchColumn());
                $billTot = (float)$pRow['total_amount'];
                $billStatus = $totalPaid >= $billTot - 0.01 ? 'paid' : ($totalPaid > 0.0 ? 'partial' : 'unpaid');
                $pdo->prepare('UPDATE billing_purchases SET paid_amount = :paid, payment_status = :st WHERE id = :pid')
                    ->execute([':paid' => $totalPaid, ':st' => $billStatus, ':pid' => $purId]);
            }

            hk_log_billing_activity($pdo, $actor, 'Record Supplier Payment', 'Suppliers', "Paid INR {$amount} to {$sup['name']}");
            $pdo->commit();
            hk_json_response(['ok' => true, 'id' => $spayId], 201);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to record supplier payment.'], 500);
        }
    }

    if (preg_match('#^/api/admin/billing/supplier-payments/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'DELETE') {
        $spayId = $m[1];
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM billing_supplier_payments WHERE id = :id FOR UPDATE');
            $stmt->execute([':id' => $spayId]);
            $spay = $stmt->fetch();
            if (!$spay) {
                $pdo->rollBack();
                hk_json_response(['error' => 'Supplier payment not found.'], 404);
            }
            $pdo->prepare('DELETE FROM billing_supplier_payments WHERE id = :id')->execute([':id' => $spayId]);
            if (!empty($spay['purchase_id'])) {
                $purId = (string)$spay['purchase_id'];
                $pStmt = $pdo->prepare('SELECT total_amount FROM billing_purchases WHERE id = :pid FOR UPDATE');
                $pStmt->execute([':pid' => $purId]);
                $pRow = $pStmt->fetch();
                if ($pRow) {
                    $sumStmt = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) FROM billing_supplier_payments WHERE purchase_id = :pid');
                    $sumStmt->execute([':pid' => $purId]);
                    $totalPaid = hk_round2((float)$sumStmt->fetchColumn());
                    $billTot = (float)$pRow['total_amount'];
                    $billStatus = $totalPaid >= $billTot - 0.01 ? 'paid' : ($totalPaid > 0.0 ? 'partial' : 'unpaid');
                    $pdo->prepare('UPDATE billing_purchases SET paid_amount = :paid, payment_status = :st WHERE id = :pid')
                        ->execute([':paid' => $totalPaid, ':st' => $billStatus, ':pid' => $purId]);
                }
            }
            hk_log_billing_activity($pdo, $actor, 'Delete Supplier Payment', 'Suppliers', "Removed supplier payment {$spayId}");
            $pdo->commit();
            hk_json_response(['ok' => true]);
        } catch (Throwable $e) {
            $pdo->rollBack();
            hk_json_response(['error' => 'Failed to delete supplier payment.'], 500);
        }
    }

    // --- PRODUCT DUPLICATE ---
    if (preg_match('#^/api/admin/billing/products/([a-zA-Z0-9_-]+)/duplicate$#', $uriPath, $m) && $method === 'POST') {
        $stmt = $pdo->prepare('SELECT * FROM billing_products WHERE id = :id');
        $stmt->execute([':id' => $m[1]]);
        $orig = $stmt->fetch();
        if (!$orig) {
            hk_json_response(['error' => 'Product not found.'], 404);
        }
        $newId = hk_billing_uid('prd');
        $newSku = $orig['sku'] . '-COPY-' . strtoupper(bin2hex(random_bytes(2)));
        $pdo->prepare(
            'INSERT INTO billing_products (id, name, sku, barcode, brand, category, model, image_url, purchase_price, selling_price, mrp, discount_percent, tax_rate, hsn_code, stock, min_stock, unit, warranty, serial_number, supplier_id, specs_json, status)
             VALUES (:id, :name, :sku, :bar, :brand, :cat, :model, :img, :pp, :sp, :mrp, :disc, :tax, :hsn, 0, :mstk, :unit, :war, "", :sup, :specs, :st)'
        )->execute([
            ':id' => $newId, ':name' => $orig['name'] . ' (Copy)', ':sku' => $newSku, ':bar' => '',
            ':brand' => $orig['brand'], ':cat' => $orig['category'], ':model' => $orig['model'], ':img' => $orig['image_url'],
            ':pp' => $orig['purchase_price'], ':sp' => $orig['selling_price'], ':mrp' => $orig['mrp'], ':disc' => $orig['discount_percent'],
            ':tax' => $orig['tax_rate'], ':hsn' => $orig['hsn_code'], ':mstk' => $orig['min_stock'], ':unit' => $orig['unit'],
            ':war' => $orig['warranty'], ':sup' => $orig['supplier_id'], ':specs' => $orig['specs_json'], ':st' => $orig['status'],
        ]);
        hk_log_billing_activity($pdo, $actor, 'Duplicate Product', 'Product Catalog', "Duplicated {$orig['name']}");
        hk_json_response(['ok' => true, 'id' => $newId], 201);
    }

    // --- CUSTOM FIELDS CREATE / DELETE ---
    if ($uriPath === '/api/admin/billing/custom-fields' && $method === 'POST') {
        $b = hk_read_json_body();
        $id = hk_billing_uid('cf');
        $key = preg_replace('/[^a-z0-9_]+/', '_', strtolower(trim((string)($b['fieldKey'] ?? $b['label'] ?? $id))));
        $pdo->prepare(
            'INSERT INTO billing_custom_fields (id, field_key, label, field_type, options_json, is_required, show_on_invoice, is_active, applies_to_json, placeholder, sort_order)
             VALUES (:id, :fkey, :lbl, :ftype, :opts, :req, :show, :act, :app, :ph, :ord)'
        )->execute([
            ':id' => $id, ':fkey' => $key, ':lbl' => trim((string)($b['label'] ?? 'Custom Field')),
            ':ftype' => (string)($b['fieldType'] ?? 'text'),
            ':opts' => json_encode($b['options'] ?? [], JSON_UNESCAPED_UNICODE),
            ':req' => !empty($b['required']) ? 1 : 0,
            ':show' => ($b['showOnInvoice'] ?? true) ? 1 : 0,
            ':act' => ($b['active'] ?? true) ? 1 : 0,
            ':app' => json_encode($b['appliesTo'] ?? ['all'], JSON_UNESCAPED_UNICODE),
            ':ph' => trim((string)($b['placeholder'] ?? '')),
            ':ord' => (int)($b['sortOrder'] ?? 10),
        ]);
        hk_log_billing_activity($pdo, $actor, 'Add Custom Field', 'Custom Fields', (string)($b['label'] ?? $key));
        hk_json_response(['ok' => true, 'id' => $id], 201);
    }

    // --- SAFE DELETE BY ID FOR CATALOG, CRM, SUPPLIERS, EXPENSES, QUOTATIONS, CUSTOM FIELDS ---
    $deletableMap = [
        'customers'     => ['billing_customers', 'Customer CRM'],
        'suppliers'     => ['billing_suppliers', 'Suppliers'],
        'products'      => ['billing_products', 'Product Catalog'],
        'services'      => ['billing_services', 'Service Catalog'],
        'expenses'      => ['billing_expenses', 'Expenses'],
        'quotations'    => ['billing_quotations', 'Quotations'],
        'custom-fields' => ['billing_custom_fields', 'Custom Fields'],
    ];
    if (preg_match('#^/api/admin/billing/([a-z-]+)/([a-zA-Z0-9_-]+)$#', $uriPath, $m) && $method === 'DELETE') {
        $resource = $m[1];
        $entityId = $m[2];
        if (isset($deletableMap[$resource])) {
            [$table, $label] = $deletableMap[$resource];
            $pdo->prepare("DELETE FROM `{$table}` WHERE id = :id")->execute([':id' => $entityId]);
            hk_log_billing_activity($pdo, $actor, 'Delete Record', $label, "Deleted {$entityId}");
            hk_json_response(['ok' => true]);
        }
    }

    // --- STAFF & ROLES (5-ROLE RBAC) — SUPER ADMIN ONLY ---
    $validStaffRoles = ['super_admin', 'admin', 'billing_operator', 'inventory_manager', 'accountant'];

    if ($uriPath === '/api/admin/billing/staff' && $method === 'GET') {
        hk_require_billing_role($admin, ['super_admin']);
        $rows = $pdo->query(
            'SELECT id, username, display_name, email, phone, role, is_active, last_login_at, created_at FROM admins ORDER BY created_at DESC'
        )->fetchAll();
        hk_json_response(['staff' => $rows]);
    }

    if ($uriPath === '/api/admin/billing/staff' && $method === 'POST') {
        hk_require_billing_role($admin, ['super_admin']);
        $b = hk_read_json_body();
        $username = strtolower(preg_replace('/[^a-zA-Z0-9._-]/', '', trim((string)($b['username'] ?? ''))));
        $displayName = trim((string)($b['displayName'] ?? ''));
        $email = trim((string)($b['email'] ?? '')) ?: ($username . '@hkcomputers.local');
        $phone = trim((string)($b['phone'] ?? ''));
        $role = in_array((string)($b['role'] ?? ''), $validStaffRoles, true) ? (string)$b['role'] : 'billing_operator';
        $password = (string)($b['password'] ?? '');

        if (strlen($username) < 3 || $displayName === '' || strlen($password) < 8) {
            hk_json_response(['error' => 'Username (3+ chars), Full Name, and Password (8+ chars) are required.'], 400);
        }

        $dup = $pdo->prepare('SELECT id FROM admins WHERE LOWER(username) = LOWER(:u) OR LOWER(email) = LOWER(:e) LIMIT 1');
        $dup->execute([':u' => $username, ':e' => $email]);
        if ($dup->fetch()) {
            hk_json_response(['error' => 'Username or email is already in use.'], 409);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);
        $pdo->prepare(
            'INSERT INTO admins (username, display_name, email, phone, password_hash, role, is_active)
             VALUES (:u, :dname, :email, :phone, :phash, :role, :active)'
        )->execute([
            ':u'      => $username,
            ':dname'  => mb_substr($displayName, 0, 140),
            ':email'  => mb_substr($email, 0, 160),
            ':phone'  => mb_substr($phone, 0, 40),
            ':phash'  => $hash,
            ':role'   => $role,
            ':active' => array_key_exists('active', $b) ? (!empty($b['active']) ? 1 : 0) : (($b['isActive'] ?? true) ? 1 : 0),
        ]);
        $newId = (string)$pdo->lastInsertId();
        hk_record_billing_audit($pdo, $admin, 'staff.create', 'staff', $newId, $username, "Created staff user {$username} ({$role})");
        hk_json_response(['ok' => true, 'id' => $newId, 'username' => $username, 'role' => $role], 201);
    }

    if (preg_match('#^/api/admin/billing/staff/([0-9]+)$#', $uriPath, $m) && $method === 'PUT') {
        hk_require_billing_role($admin, ['super_admin']);
        $staffId = (int)$m[1];
        $b = hk_read_json_body();

        $sel = $pdo->prepare('SELECT id, username, role, is_active FROM admins WHERE id = :id');
        $sel->execute([':id' => $staffId]);
        $existing = $sel->fetch();
        if (!$existing) {
            hk_json_response(['error' => 'Staff account not found.'], 404);
        }

        $nextRole = isset($b['role']) && in_array((string)$b['role'], $validStaffRoles, true)
            ? (string)$b['role']
            : (string)$existing['role'];
        $nextActive = array_key_exists('active', $b)
            ? (!empty($b['active']) ? 1 : 0)
            : (array_key_exists('isActive', $b) ? (!empty($b['isActive']) ? 1 : 0) : (int)$existing['is_active']);

        if ($staffId === (int)$admin['id'] && $nextActive === 0) {
            hk_json_response(['error' => 'You cannot disable your own active Super Admin account.'], 400);
        }

        if (!empty($b['password'])) {
            $pw = (string)$b['password'];
            if (strlen($pw) < 8) {
                hk_json_response(['error' => 'New password must be at least 8 characters.'], 400);
            }
            $pdo->prepare('UPDATE admins SET role = :role, is_active = :act, password_hash = :phash WHERE id = :id')
                ->execute([':role' => $nextRole, ':act' => $nextActive, ':phash' => password_hash($pw, PASSWORD_DEFAULT), ':id' => $staffId]);
        } else {
            $pdo->prepare('UPDATE admins SET role = :role, is_active = :act WHERE id = :id')
                ->execute([':role' => $nextRole, ':act' => $nextActive, ':id' => $staffId]);
        }

        hk_record_billing_audit($pdo, $admin, 'staff.update', 'staff', (string)$staffId, (string)$existing['username'], "Updated staff {$existing['username']} -> role={$nextRole}, active={$nextActive}");
        hk_json_response(['ok' => true]);
    }

    if (preg_match('#^/api/admin/billing/staff/([0-9]+)$#', $uriPath, $m) && $method === 'DELETE') {
        hk_require_billing_role($admin, ['super_admin']);
        $staffId = (int)$m[1];
        if ($staffId === (int)$admin['id']) {
            hk_json_response(['error' => 'You cannot delete your own active Super Admin account.'], 400);
        }
        $sel = $pdo->prepare('SELECT username FROM admins WHERE id = :id');
        $sel->execute([':id' => $staffId]);
        $existing = $sel->fetch();
        if (!$existing) {
            hk_json_response(['error' => 'Staff account not found.'], 404);
        }
        $pdo->prepare('DELETE FROM admins WHERE id = :id')->execute([':id' => $staffId]);
        hk_record_billing_audit($pdo, $admin, 'staff.delete', 'staff', (string)$staffId, (string)$existing['username'], "Removed staff user {$existing['username']}");
        hk_json_response(['ok' => true]);
    }

    // --- BILLING AUDIT TRAIL ---
    if ($uriPath === '/api/admin/billing/audit-logs' && $method === 'GET') {
        hk_require_billing_role($admin, ['super_admin', 'admin', 'accountant']);
        try {
            $logs = $pdo->query('SELECT * FROM billing_audit_logs ORDER BY created_at DESC LIMIT 300')->fetchAll();
            hk_json_response(['auditLogs' => $logs]);
        } catch (Throwable) {
            hk_json_response(['auditLogs' => []]);
        }
    }

    hk_json_response(['error' => 'Billing endpoint not found.'], 404);
}
