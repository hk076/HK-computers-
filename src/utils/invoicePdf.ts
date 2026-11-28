import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type {
  BillingBusinessSettings,
  BillingCustomField,
  BillingPayment,
  InvoiceCopyLabel,
  InvoicePaperSize,
  InvoiceTemplateId,
} from '../types/billing.ts';
import type { InvoiceRenderDoc } from '../components/InvoiceTemplates.tsx';
import {
  DELIVERY_STATUS_LABELS,
  REPAIR_STATUS_LABELS,
  amountToWordsINR,
  buildUpiPaymentUri,
  computeHsnSummary,
} from './billingCalc.ts';

function fmtRs(val: number): string {
  const num = Number.isFinite(val) ? val : 0;
  return `Rs. ${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:image/')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith('image/') || blob.type === 'image/svg+xml') {
      return null;
    }
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export interface DownloadPdfOptions {
  doc: InvoiceRenderDoc;
  business: BillingBusinessSettings;
  customFieldsDef: BillingCustomField[];
  payments?: BillingPayment[];
  templateId: InvoiceTemplateId;
  paperSize: InvoicePaperSize;
  copyLabel?: InvoiceCopyLabel;
}

/**
 * Generates and downloads a real vector PDF file cleanly on both mobile phone browsers
 * (Android Chrome, iOS Safari, in-app browsers) and desktop without html2canvas/oklch issues.
 */
export async function downloadInvoicePdf({
  doc,
  business,
  customFieldsDef,
  payments = [],
  templateId,
  paperSize,
  copyLabel = '',
}: DownloadPdfOptions): Promise<void> {
  const isThermal = templateId === 'thermal_receipt' || paperSize === '80mm' || paperSize === '58mm';
  const isRepairTemplate = templateId === 'repair_service_a4';
  const is58 = paperSize === '58mm';
  const isA5 = paperSize === 'A5';

  // Generate real scannable UPI QR PNG if UPI ID is configured
  const payableAmt = doc.kind === 'invoice' ? doc.balanceDue : doc.grandTotal;
  const upiUri =
    business.upiId?.trim()
      ? buildUpiPaymentUri(
          business.upiId,
          business.upiPayeeName || business.businessName,
          payableAmt > 0 ? payableAmt : doc.grandTotal,
          `${doc.number} ${doc.customer.name}`
        )
      : '';

  let qrDataUrl: string | null = null;
  if (upiUri) {
    try {
      qrDataUrl = await QRCode.toDataURL(upiUri, {
        width: 240,
        margin: 1,
        color: { dark: '#0B1F4D', light: '#FFFFFF' },
      });
    } catch {
      qrDataUrl = null;
    }
  }

  const isGst = doc.taxMode !== 'non_gst';
  const hasLineDiscount = doc.items.some(
    (it) => Number(it.discountPercent) > 0 || Number(it.discountAmount) > 0
  );
  const hsnRows = computeHsnSummary(doc.items, doc.taxMode);

  // =========================================================================
  // THERMAL RECEIPT PDF (58mm / 80mm)
  // =========================================================================
  if (isThermal) {
    const pageW = is58 ? 58 : 80;
    const estHeight = Math.max(145, 95 + doc.items.length * 12 + (qrDataUrl ? 34 : 0));
    const pdf = new jsPDF({ unit: 'mm', format: [pageW, estHeight], orientation: 'portrait' });
    const m = 3;
    const contentW = pageW - m * 2;
    let y = 6;

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(is58 ? 9 : 11);
    pdf.text(business.businessName.toUpperCase(), pageW / 2, y, { align: 'center' });
    y += 4;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(is58 ? 6.5 : 7.5);
    const addrLines = pdf.splitTextToSize(business.address, contentW);
    pdf.text(addrLines, pageW / 2, y, { align: 'center' });
    y += addrLines.length * 3 + 1;
    pdf.text(`Ph: ${business.phone}`, pageW / 2, y, { align: 'center' });
    y += 3.2;
    if (business.gstin) {
      pdf.setFont('helvetica', 'bold');
      pdf.text(`GSTIN: ${business.gstin}`, pageW / 2, y, { align: 'center' });
      y += 3.2;
    }
    if (business.pan) {
      pdf.setFont('helvetica', 'normal');
      pdf.text(`PAN: ${business.pan}`, pageW / 2, y, { align: 'center' });
      y += 3.2;
    }

    pdf.setDrawColor(120);
    pdf.setLineDashPattern([1, 1], 0);
    pdf.line(m, y, pageW - m, y);
    y += 4;

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(is58 ? 8 : 9);
    pdf.text(doc.badge, pageW / 2, y, { align: 'center' });
    y += 3.5;
    if (copyLabel) {
      pdf.setFontSize(6.5);
      pdf.text(copyLabel, pageW / 2, y, { align: 'center' });
      y += 3.2;
    }

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(is58 ? 6.5 : 7.5);
    pdf.text(`No: ${doc.number}`, m, y);
    pdf.text(doc.issueDate, pageW - m, y, { align: 'right' });
    y += 3.4;
    pdf.text(`To: ${doc.customer.name.slice(0, is58 ? 22 : 34)}`, m, y);
    y += 3.4;
    if (doc.customer.phone) {
      pdf.text(`Ph: ${doc.customer.phone}`, m, y);
      y += 3.4;
    }
    if (doc.customer.gstin) {
      pdf.text(`GSTIN: ${doc.customer.gstin}`, m, y);
      y += 3.4;
    }
    if (doc.referenceInvoiceNumber) {
      pdf.text(`Ref Bill: ${doc.referenceInvoiceNumber}`, m, y);
      y += 3.4;
    }
    if (doc.deliveryStatus) {
      const ds = DELIVERY_STATUS_LABELS[doc.deliveryStatus]?.en || doc.deliveryStatus;
      pdf.text(`Delivery: ${ds.toUpperCase()}`, m, y);
      y += 3.4;
    }

    pdf.line(m, y, pageW - m, y);
    y += 3.5;

    pdf.setFont('helvetica', 'bold');
    pdf.text('Item', m, y);
    pdf.text('Qty', pageW - m - 16, y, { align: 'right' });
    pdf.text('Amt', pageW - m, y, { align: 'right' });
    y += 3;
    pdf.line(m, y, pageW - m, y);
    y += 3.5;

    pdf.setFont('helvetica', 'normal');
    for (const it of doc.items) {
      const nameLines = pdf.splitTextToSize(it.name, contentW - 22);
      pdf.setFont('helvetica', 'bold');
      pdf.text(nameLines, m, y);
      pdf.setFont('helvetica', 'normal');
      pdf.text(String(it.quantity), pageW - m - 16, y, { align: 'right' });
      pdf.text(it.lineTotal.toFixed(2), pageW - m, y, { align: 'right' });
      y += Math.max(3.5, nameLines.length * 3.1);
      pdf.setFontSize(is58 ? 5.8 : 6.5);
      pdf.text(
        `@${it.unitPrice.toFixed(2)}${isGst && it.taxRate > 0 ? ` GST ${it.taxRate}%` : ''}`,
        m,
        y
      );
      pdf.setFontSize(is58 ? 6.5 : 7.5);
      y += 3.4;
    }

    pdf.line(m, y, pageW - m, y);
    y += 3.8;

    const addRow = (lbl: string, val: string, bold = false) => {
      pdf.setFont('helvetica', bold ? 'bold' : 'normal');
      pdf.text(lbl, m, y);
      pdf.text(val, pageW - m, y, { align: 'right' });
      y += 3.6;
    };

    addRow('Subtotal', doc.subtotal.toFixed(2));
    if (doc.totalDiscount > 0) addRow('Discount', `-${doc.totalDiscount.toFixed(2)}`);
    if (isGst && doc.cgstTotal > 0) {
      addRow('CGST', doc.cgstTotal.toFixed(2));
      addRow('SGST', doc.sgstTotal.toFixed(2));
    }
    if (isGst && doc.igstTotal > 0) addRow('IGST', doc.igstTotal.toFixed(2));
    addRow('Round Off', doc.roundOff >= 0 ? `+${doc.roundOff.toFixed(2)}` : doc.roundOff.toFixed(2));

    pdf.line(m, y - 1, pageW - m, y - 1);
    y += 2.5;
    pdf.setFontSize(is58 ? 8 : 9);
    addRow('GRAND TOTAL', fmtRs(doc.grandTotal), true);
    pdf.setFontSize(is58 ? 6.5 : 7.5);
    if (doc.kind === 'invoice') {
      addRow('Paid', fmtRs(doc.paidAmount));
      addRow('Balance Due', fmtRs(doc.balanceDue), true);
    }

    if (qrDataUrl && payableAmt > 0) {
      y += 2;
      const qrSize = is58 ? 22 : 26;
      pdf.addImage(qrDataUrl, 'PNG', (pageW - qrSize) / 2, y, qrSize, qrSize);
      y += qrSize + 3;
      pdf.setFont('helvetica', 'bold');
      pdf.text(`UPI: ${business.upiId}`, pageW / 2, y, { align: 'center' });
      y += 3.5;
    }

    y += 1.5;
    pdf.setFont('helvetica', 'bold');
    pdf.text(business.thankYouMessage || 'Thank you!', pageW / 2, y, { align: 'center' });
    pdf.save(`${doc.number}.pdf`);
    return;
  }

  // =========================================================================
  // REPAIR & SERVICE INVOICE VECTOR PDF (A4 — MATCHING REPAIR TEMPLATE)
  // =========================================================================
  if (isRepairTemplate) {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const m = 12;
    const contentW = pageW - m * 2;
    let y = 12;

    // White Brand Header + Right Repair Banner
    pdf.setFillColor(11, 31, 77);
    pdf.roundedRect(m, y, 14, 14, 2.5, 2.5, 'F');
    pdf.setTextColor(255, 122, 0);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.text('HK', m + 7, y + 9.2, { align: 'center' });

    pdf.setTextColor(255, 122, 0);
    pdf.setFontSize(18);
    pdf.text('HK', m + 18, y + 6.5);
    pdf.setTextColor(11, 31, 77);
    pdf.text(business.businessName.replace(/^HK\s*/i, '') || 'COMPUTERS', m + 28, y + 6.5);

    pdf.setFontSize(7.2);
    pdf.setTextColor(71, 85, 105);
    pdf.text(business.tagline || 'WE DESIGN | WE DEVELOP | WE DELIVER', m + 18, y + 10.5);
    pdf.setTextColor(11, 31, 77);
    pdf.setFontSize(8.5);
    pdf.text('H K Computer Data Recovery & IT Services', m + 18, y + 14.5);

    // Optional right banner image
    const bannerImg = await loadImageAsDataUrl('/src/assets/images/hero_laptop_repair_bench_1795570174243.jpg');
    if (bannerImg) {
      try {
        pdf.setFillColor(255, 122, 0);
        pdf.roundedRect(pageW - m - 58, y - 1, 58, 30, 3, 3, 'F');
        pdf.addImage(bannerImg, 'JPEG', pageW - m - 56.5, y - 1, 56.5, 30);
      } catch {
        // fallback cleanly
      }
    }

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.8);
    pdf.setTextColor(30, 41, 59);
    const addrText = `${business.address}${business.pincode ? ` - ${business.pincode}` : ''}`;
    pdf.text(addrText.slice(0, 68), m, y + 20.5);
    pdf.text(`${business.phone}   |   ${business.email}`, m, y + 24.5);
    pdf.text((business.website || '').replace(/^https?:\/\//i, ''), m, y + 28.2);
    y += 33;

    // Navy Repair Invoice Ribbon
    pdf.setFillColor(11, 31, 77);
    pdf.roundedRect(m, y, contentW, 14, 2.5, 2.5, 'F');
    pdf.setFillColor(255, 122, 0);
    pdf.circle(m + 8, y + 7, 4.5, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text(doc.badge || 'REPAIR INVOICE', m + 16, y + 7.2);
    pdf.setFontSize(7);
    pdf.setTextColor(226, 232, 240);
    pdf.text(copyLabel || 'ORIGINAL FOR RECIPIENT', m + 16, y + 11.5);

    pdf.setDrawColor(255, 255, 255);
    pdf.line(pageW - m - 52, y + 3, pageW - m - 52, y + 11);
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(8.2);
    pdf.text('Computer & Laptop', pageW - m - 48, y + 6.2);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Repair Services', pageW - m - 48, y + 10.2);
    y += 18;

    // Split Cards: Bill To (Left) & Invoice Details (Right)
    const cardW = (contentW - 4) / 2;
    const cardH = 31;
    pdf.setFillColor(246, 250, 255);
    pdf.setDrawColor(216, 226, 240);
    pdf.roundedRect(m, y, cardW, cardH, 2.5, 2.5, 'FD');
    pdf.setFillColor(255, 122, 0);
    pdf.roundedRect(m, y, cardW * 0.45, 6.2, 2, 2, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('Bill To:', m + 3.5, y + 4.3);

    pdf.setTextColor(11, 31, 77);
    pdf.setFontSize(10.5);
    pdf.text(doc.customer.name || 'Walk-in Customer', m + 3.5, y + 11.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.8);
    pdf.setTextColor(51, 65, 85);
    let cy = y + 15.5;
    if (doc.customer.businessName) {
      pdf.setFont('helvetica', 'bold');
      pdf.text(doc.customer.businessName, m + 3.5, cy);
      pdf.setFont('helvetica', 'normal');
      cy += 3.8;
    }
    if (doc.customer.address) {
      pdf.text(doc.customer.address.slice(0, 50), m + 3.5, cy);
      cy += 3.8;
    }
    pdf.text(`Mobile: ${doc.customer.phone || '-'}`, m + 3.5, cy);
    cy += 3.8;
    pdf.text(
      `Place of Supply: ${doc.customer.state || business.state}${doc.customer.stateCode ? ` (${doc.customer.stateCode})` : ''}`,
      m + 3.5,
      cy
    );

    const rightCardX = m + cardW + 4;
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(216, 226, 240);
    pdf.roundedRect(rightCardX, y, cardW, cardH, 2.5, 2.5, 'FD');
    pdf.setFillColor(255, 241, 226);
    pdf.rect(rightCardX + 0.5, y + 0.5, cardW - 1, 6, 'F');
    pdf.setTextColor(154, 52, 18);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('Invoice Details', rightCardX + 3.5, y + 4.5);

    const payMode = (
      doc.paymentModeLabel ||
      payments[0]?.method?.replace('_', ' ') ||
      (doc.paymentStatus === 'paid' ? 'CASH' : doc.paymentStatus)
    ).toUpperCase();
    const detRows: [string, string][] = [
      ['Invoice No.', doc.number],
      ['Invoice Date', doc.issueDate],
      [doc.dueDateLabel, doc.dueDate],
      ['Payment Mode', payMode],
    ];
    detRows.forEach(([k, v], i) => {
      const ry = y + 11.2 + i * 5.2;
      pdf.setTextColor(71, 85, 105);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.text(k, rightCardX + 3.5, ry);
      pdf.text(':', rightCardX + 34, ry);
      pdf.setTextColor(11, 31, 77);
      pdf.setFont('helvetica', 'bold');
      pdf.text(v, rightCardX + cardW - 3.5, ry, { align: 'right' });
    });
    y += cardH + 4;

    // Repair Status & Warranty Strip
    const repairKey = doc.repairStatus || 'ready_for_delivery';
    const repairLabel = REPAIR_STATUS_LABELS[repairKey]?.en || 'Ready for Delivery';
    const warrantyVal =
      (doc.warrantySummary || '').trim() ||
      (typeof doc.customFields?.warranty_period === 'string' ? doc.customFields.warranty_period : '') ||
      doc.items.find((it) => it.warranty)?.warranty ||
      '15 Days Software Support';

    pdf.setFillColor(250, 251, 253);
    pdf.setDrawColor(216, 226, 240);
    pdf.roundedRect(m, y, contentW, 9.5, 2, 2, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.2);
    pdf.setTextColor(217, 91, 0);
    pdf.text('Repair Status:', m + 4, y + 6);
    pdf.setFillColor(236, 253, 245);
    pdf.setDrawColor(16, 185, 129);
    pdf.roundedRect(m + 28, y + 2, 38, 5.5, 2.5, 2.5, 'FD');
    pdf.setTextColor(4, 120, 87);
    pdf.setFontSize(7.6);
    pdf.text(repairLabel, m + 47, y + 5.7, { align: 'center' });

    pdf.setTextColor(217, 91, 0);
    pdf.setFontSize(8.2);
    pdf.text('Warranty:', m + contentW * 0.54, y + 6);
    pdf.setTextColor(11, 31, 77);
    pdf.text(warrantyVal.slice(0, 38), m + contentW * 0.54 + 17, y + 6);
    y += 13;

    // Navy Header Service Table
    pdf.setFillColor(11, 31, 77);
    pdf.roundedRect(m, y, contentW, 8, 1.5, 1.5, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('#', m + 4, y + 5.3);
    pdf.text('Description (Service)', m + 12, y + 5.3);
    pdf.text('Qty', pageW - m - 52, y + 5.3, { align: 'center' });
    pdf.text('Rate (Rs.)', pageW - m - 28, y + 5.3, { align: 'right' });
    pdf.text('Amount (Rs.)', pageW - m - 3, y + 5.3, { align: 'right' });
    y += 8;

    doc.items.forEach((it, idx) => {
      const descLines = it.description ? pdf.splitTextToSize(it.description, contentW - 82) : [];
      const rowH = Math.max(14, 9 + descLines.length * 3.6 + (it.warranty ? 5 : 0));
      pdf.setDrawColor(216, 226, 240);
      pdf.rect(m, y, contentW, rowH);
      pdf.setTextColor(11, 31, 77);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.text(String(idx + 1), m + 4, y + 6);
      pdf.text(it.name.slice(0, 58), m + 12, y + 5.5);
      if (descLines.length > 0) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7.4);
        pdf.setTextColor(71, 85, 105);
        pdf.text(descLines, m + 12, y + 9.5);
      }
      if (it.warranty) {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7);
        pdf.setTextColor(11, 31, 77);
        pdf.text(`Warranty: ${it.warranty}`, m + 12, y + rowH - 2.5);
      }
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(11, 31, 77);
      pdf.text(String(it.quantity), pageW - m - 52, y + rowH / 2 + 1, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.text(it.unitPrice.toLocaleString('en-IN'), pageW - m - 28, y + rowH / 2 + 1, { align: 'right' });
      pdf.setFont('helvetica', 'bold');
      pdf.text(it.lineTotal.toLocaleString('en-IN'), pageW - m - 3, y + rowH / 2 + 1, { align: 'right' });
      y += rowH;
    });
    y += 5;

    // Split Bottom: Scan & Pay UPI (Left) + Sub Total / Grand Total / Words (Right)
    const splitY = y;
    pdf.setDrawColor(216, 226, 240);
    pdf.roundedRect(m, splitY, cardW, 38, 2.5, 2.5);
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('Scan & Pay (UPI)', m + 4, splitY + 6);
    if (qrDataUrl) {
      pdf.addImage(qrDataUrl, 'PNG', m + 4, splitY + 8.5, 26, 26);
      pdf.setFontSize(7.5);
      pdf.setTextColor(71, 85, 105);
      pdf.text('UPI ID', m + 33, splitY + 14);
      pdf.setTextColor(11, 31, 77);
      pdf.setFontSize(8.5);
      pdf.text(business.upiId || '-', m + 33, splitY + 19);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.4);
      pdf.text('GPay  |  PhonePe  |  Paytm', m + 33, splitY + 28);
    } else {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.6);
      pdf.setTextColor(100, 116, 139);
      pdf.text('Configure UPI ID in Billing Settings for live QR.', m + 4, splitY + 18);
    }

    pdf.roundedRect(rightCardX, splitY, cardW, 38, 2.5, 2.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(51, 65, 85);
    pdf.text('Sub Total', rightCardX + 4, splitY + 7);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(11, 31, 77);
    pdf.text(fmtRs(doc.subtotal), rightCardX + cardW - 4, splitY + 7, { align: 'right' });

    pdf.setFillColor(255, 224, 178);
    pdf.roundedRect(rightCardX + 3, splitY + 11, cardW - 6, 9, 1.5, 1.5, 'F');
    pdf.setFontSize(10);
    pdf.text('Grand Total', rightCardX + 6, splitY + 16.8);
    pdf.setFontSize(11);
    pdf.text(fmtRs(doc.grandTotal), rightCardX + cardW - 6, splitY + 16.8, { align: 'right' });

    pdf.setFontSize(7.6);
    pdf.text('Amount in Words:', rightCardX + 4, splitY + 25.5);
    pdf.setFont('helvetica', 'bolditalic');
    const wLines = pdf.splitTextToSize(`${amountToWordsINR(doc.grandTotal)}.`, cardW - 8);
    pdf.text(wLines, rightCardX + 4, splitY + 30);
    y = splitY + 43;

    // Our Services Strip
    pdf.setDrawColor(216, 226, 240);
    pdf.roundedRect(m, y, contentW, 13, 2, 2);
    pdf.setFillColor(11, 31, 77);
    pdf.roundedRect(m, y, 28, 13, 2, 2, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('Our Services', m + 14, y + 7.5, { align: 'center' });
    const svcs = ['Computer & Laptop Repair', 'Data Recovery', 'Website & App Dev', 'Digital Marketing', 'Business Automation'];
    const segW = (contentW - 28) / svcs.length;
    pdf.setTextColor(11, 31, 77);
    pdf.setFontSize(6.8);
    svcs.forEach((s, i) => {
      pdf.text(s, m + 28 + segW * i + segW / 2, y + 7.5, { align: 'center' });
    });
    y += 18;

    // Terms & Authorized Signature
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('Terms & Conditions:', m, y + 3);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(51, 65, 85);
    const tLines = (doc.terms || business.termsAndConditions || '').split(/\r?\n/).filter(Boolean).slice(0, 5);
    tLines.forEach((line, i) => {
      pdf.text(`• ${line.replace(/^\d+\.\s*/, '')}`, m + 1, y + 8 + i * 4.2);
    });

    const sigImg = await loadImageAsDataUrl(business.signatureUrl);
    const stampImg = await loadImageAsDataUrl(business.stampUrl);
    if (stampImg) {
      try {
        pdf.addImage(stampImg, 'PNG', pageW - m - 46, y + 2, 15, 15);
      } catch {
        // ignore
      }
    }
    if (sigImg) {
      try {
        pdf.addImage(sigImg, 'PNG', pageW - m - 30, y + 4, 28, 12);
      } catch {
        // ignore
      }
    }
    pdf.setDrawColor(148, 163, 184);
    pdf.line(pageW - m - 46, y + 19, pageW - m, y + 19);
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('Authorized Signature', pageW - m - 23, y + 23.5, { align: 'center' });
    pdf.setTextColor(255, 122, 0);
    pdf.setFontSize(9);
    pdf.text(business.businessName || 'HK COMPUTERS', pageW - m - 23, y + 28, { align: 'center' });

    // Footer Wave Band
    pdf.setFillColor(11, 31, 77);
    pdf.rect(0, pageH - 14, pageW, 14, 'F');
    pdf.setFillColor(255, 122, 0);
    pdf.rect(0, pageH - 15.2, pageW, 1.2, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text(`Thank You for Choosing ${business.businessName || 'HK COMPUTERS'}`, pageW / 2, pageH - 5.8, {
      align: 'center',
    });

    pdf.save(`${doc.number}.pdf`);
    return;
  }

  // =========================================================================
  // A4 / A5 EXECUTIVE VECTOR PDF
  // =========================================================================
  const pdf = new jsPDF({ unit: 'mm', format: isA5 ? 'a5' : 'a4', orientation: 'portrait' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const m = isA5 ? 8 : 12;
  const contentW = pageW - m * 2;
  const baseFont = isA5 ? 7.5 : 8.8;
  const smallFont = isA5 ? 6.5 : 7.5;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 14) {
      pdf.addPage();
      y = 14;
    }
  };

  // Top Brand Header Band (Navy #0B1F4D + Orange Accent #FF7A00)
  const headerH = isA5 ? 27 : 33;
  pdf.setFillColor(11, 31, 77);
  pdf.rect(0, 0, pageW, headerH, 'F');
  pdf.setFillColor(255, 122, 0);
  pdf.rect(0, headerH, pageW, 1.5, 'F');

  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(isA5 ? 13 : 17);
  pdf.text(business.businessName, m, isA5 ? 9 : 11);

  pdf.setTextColor(255, 148, 51);
  pdf.setFontSize(isA5 ? 6.5 : 7.5);
  pdf.text(business.tagline || 'WE DESIGN | WE DEVELOP | WE DELIVER', m, isA5 ? 13 : 15.5);

  pdf.setTextColor(226, 232, 240);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(smallFont);
  const bAddr = `${business.address}${business.pincode ? ` - ${business.pincode}` : ''}`;
  pdf.text(bAddr.slice(0, 75), m, isA5 ? 17.5 : 20.5);
  pdf.text(`${business.phone} | ${business.email}`, m, isA5 ? 21.2 : 24.5);

  const taxIdParts: string[] = [];
  if (business.gstin) taxIdParts.push(`GSTIN: ${business.gstin} (State: ${business.stateCode})`);
  if (business.pan) taxIdParts.push(`PAN: ${business.pan}`);
  if (taxIdParts.length > 0) {
    pdf.setFont('helvetica', 'bold');
    pdf.text(taxIdParts.join('  |  '), m, isA5 ? 24.8 : 29);
  }

  // Right Header Badge & Invoice Number
  pdf.setFillColor(255, 122, 0);
  const badgeW = isA5 ? 34 : 42;
  pdf.roundedRect(pageW - m - badgeW, isA5 ? 5 : 6, badgeW, 6.5, 1.2, 1.2, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(isA5 ? 7 : 8);
  pdf.text(doc.badge, pageW - m - badgeW / 2, isA5 ? 9.3 : 10.3, { align: 'center' });

  pdf.setFontSize(isA5 ? 10 : 12);
  pdf.text(doc.number, pageW - m, isA5 ? 17 : 19.5, { align: 'right' });

  if (copyLabel) {
    pdf.setFontSize(isA5 ? 6 : 6.8);
    pdf.setTextColor(255, 196, 130);
    pdf.text(copyLabel, pageW - m, isA5 ? 21.5 : 24.5, { align: 'right' });
  }

  let y = headerH + 6.5;

  // Customer & Meta Box
  pdf.setFillColor(247, 249, 252);
  pdf.setDrawColor(226, 232, 240);
  const metaBoxH = isA5 ? 24 : 28;
  pdf.roundedRect(m, y, contentW, metaBoxH, 2, 2, 'FD');

  pdf.setTextColor(255, 122, 0);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(smallFont - 0.5);
  pdf.text('BILL TO / CUSTOMER DETAILS', m + 3.5, y + 4.8);

  pdf.setTextColor(11, 31, 77);
  pdf.setFontSize(baseFont + 1);
  pdf.text(doc.customer.name || 'Walk-in Customer', m + 3.5, y + 9.5);

  pdf.setTextColor(51, 65, 85);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(smallFont);
  let cy = y + 13.5;
  if (doc.customer.businessName) {
    pdf.setFont('helvetica', 'bold');
    pdf.text(doc.customer.businessName, m + 3.5, cy);
    pdf.setFont('helvetica', 'normal');
    cy += 3.5;
  }
  if (doc.customer.address) {
    pdf.text(doc.customer.address.slice(0, 62), m + 3.5, cy);
    cy += 3.5;
  }
  const custContact = [
    doc.customer.phone ? `Ph: ${doc.customer.phone}` : '',
    doc.customer.gstin ? `GSTIN: ${doc.customer.gstin}` : '',
    `POS: ${doc.customer.state || business.state}${doc.customer.stateCode ? ` (${doc.customer.stateCode})` : ''}`,
  ]
    .filter(Boolean)
    .join('  |  ');
  pdf.text(custContact.slice(0, 74), m + 3.5, cy);

  // Right Meta Details
  const rightX = pageW - m - 3.5;
  const labelX = pageW - m - (isA5 ? 42 : 55);
  pdf.setFontSize(smallFont);
  const metaRows: [string, string][] = [
    ['Invoice Date:', doc.issueDate],
    [`${doc.dueDateLabel}:`, doc.dueDate],
    [
      'Tax Regime:',
      doc.taxMode === 'intra_state'
        ? 'GST (CGST+SGST)'
        : doc.taxMode === 'inter_state'
          ? 'GST (IGST)'
          : 'Non-GST',
    ],
    ['Status:', doc.paymentStatus.toUpperCase()],
  ];
  if (doc.referenceInvoiceNumber) {
    metaRows.push(['Ref Invoice:', doc.referenceInvoiceNumber]);
  } else if (doc.deliveryStatus) {
    const ds = DELIVERY_STATUS_LABELS[doc.deliveryStatus]?.en || doc.deliveryStatus;
    metaRows.push(['Delivery:', ds.toUpperCase()]);
  }
  const rowStep = metaRows.length > 4 ? 4.3 : 5;
  metaRows.forEach(([k, v], i) => {
    const ry = y + 5.8 + i * rowStep;
    pdf.setTextColor(100, 116, 139);
    pdf.setFont('helvetica', 'normal');
    pdf.text(k, labelX, ry);
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.text(v, rightX, ry, { align: 'right' });
  });

  y += metaBoxH + 4;

  // Custom fields strip
  const activeCustom = customFieldsDef
    .filter((f) => f.active && f.showOnInvoice)
    .map((f) => {
      const val = doc.customFields[f.key];
      if (val === undefined || val === '' || val === false) return null;
      return `${f.label}: ${typeof val === 'boolean' ? 'Yes' : String(val)}`;
    })
    .filter((x): x is string => Boolean(x));

  if (activeCustom.length > 0) {
    pdf.setDrawColor(226, 232, 240);
    pdf.setFillColor(255, 255, 255);
    const cfText = pdf.splitTextToSize(activeCustom.join('   |   '), contentW - 6);
    const cfH = cfText.length * 3.8 + 4;
    pdf.roundedRect(m, y, contentW, cfH, 1.5, 1.5, 'FD');
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(smallFont);
    pdf.text(cfText, m + 3, y + 4.3);
    y += cfH + 3.5;
  }

  // Line Items Table Header
  pdf.setFillColor(11, 31, 77);
  pdf.rect(m, y, contentW, 7, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(smallFont - 0.3);

  const colAmt = pageW - m - 2;
  const colGst = isGst ? colAmt - (isA5 ? 18 : 22) : colAmt;
  const colDisc = hasLineDiscount ? colGst - (isA5 ? 12 : 16) : colGst;
  const colRate = colDisc - (isA5 ? 16 : 22);
  const colQty = colRate - (isA5 ? 14 : 20);
  const colHsn = isGst ? colQty - (isA5 ? 12 : 16) : colQty;

  pdf.text('#', m + 2, y + 4.7);
  pdf.text('Description of Goods / Services', m + 8, y + 4.7);
  if (isGst) pdf.text('HSN/SAC', colHsn, y + 4.7, { align: 'right' });
  pdf.text('Qty', colQty, y + 4.7, { align: 'right' });
  pdf.text('Rate', colRate, y + 4.7, { align: 'right' });
  if (hasLineDiscount) pdf.text('Disc%', colDisc, y + 4.7, { align: 'right' });
  if (isGst) pdf.text('GST', colGst, y + 4.7, { align: 'right' });
  pdf.text('Amount', colAmt, y + 4.7, { align: 'right' });
  y += 7;

  const descMaxW = (isGst ? colHsn - 14 : colQty - 12) - (m + 8);

  doc.items.forEach((it, idx) => {
    const subMeta = [
      it.description,
      it.serialOrImei ? `SN/IMEI: ${it.serialOrImei}` : '',
      it.warranty ? `Warranty: ${it.warranty}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    const titleLines = pdf.splitTextToSize(it.name, Math.max(30, descMaxW));
    const subLines = subMeta ? pdf.splitTextToSize(subMeta, Math.max(30, descMaxW)) : [];
    const rowH = Math.max(7.5, titleLines.length * 3.6 + subLines.length * 3.1 + 3.2);

    ensureSpace(rowH + 4);
    if (idx % 2 === 1) {
      pdf.setFillColor(248, 250, 252);
      pdf.rect(m, y, contentW, rowH, 'F');
    }
    pdf.setDrawColor(226, 232, 240);
    pdf.line(m, y + rowH, pageW - m, y + rowH);

    pdf.setTextColor(71, 85, 105);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(smallFont);
    pdf.text(String(idx + 1), m + 2, y + 4.5);

    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.text(titleLines, m + 8, y + 4.5);
    if (subLines.length > 0) {
      pdf.setTextColor(100, 116, 139);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(smallFont - 0.8);
      pdf.text(subLines, m + 8, y + 4.5 + titleLines.length * 3.6);
      pdf.setFontSize(smallFont);
    }

    pdf.setTextColor(30, 41, 59);
    if (isGst) pdf.text(it.hsnSac || '-', colHsn, y + 4.5, { align: 'right' });
    pdf.text(String(it.quantity), colQty, y + 4.5, { align: 'right' });
    pdf.text(it.unitPrice.toFixed(2), colRate, y + 4.5, { align: 'right' });
    if (hasLineDiscount) {
      pdf.text(it.discountPercent > 0 ? `${it.discountPercent}%` : '-', colDisc, y + 4.5, {
        align: 'right',
      });
    }
    if (isGst) pdf.text(`${it.taxRate}%`, colGst, y + 4.5, { align: 'right' });
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(11, 31, 77);
    pdf.text(it.lineTotal.toFixed(2), colAmt, y + 4.5, { align: 'right' });

    y += rowH;
  });

  y += 4;

  // HSN-Wise Tax Summary Table on GST Invoices
  if (isGst && hsnRows.length > 0) {
    ensureSpace(14 + hsnRows.length * 5.5);
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(smallFont);
    pdf.text('HSN / SAC Tax Summary', m, y + 3);
    y += 4.5;

    pdf.setFillColor(241, 245, 249);
    pdf.rect(m, y, contentW, 5.5, 'F');
    pdf.setFontSize(smallFont - 0.6);
    pdf.setTextColor(51, 65, 85);
    pdf.text('HSN / SAC', m + 2, y + 3.8);
    pdf.text('Taxable', m + contentW * 0.38, y + 3.8, { align: 'right' });
    if (doc.taxMode === 'intra_state') {
      pdf.text('CGST', m + contentW * 0.58, y + 3.8, { align: 'right' });
      pdf.text('SGST', m + contentW * 0.78, y + 3.8, { align: 'right' });
    } else {
      pdf.text('IGST', m + contentW * 0.72, y + 3.8, { align: 'right' });
    }
    pdf.text('Total Tax', pageW - m - 2, y + 3.8, { align: 'right' });
    y += 5.5;

    pdf.setFont('helvetica', 'normal');
    for (const row of hsnRows) {
      pdf.setDrawColor(226, 232, 240);
      pdf.line(m, y + 5, pageW - m, y + 5);
      pdf.text(row.hsnSac, m + 2, y + 3.6);
      pdf.text(row.taxableValue.toFixed(2), m + contentW * 0.38, y + 3.6, { align: 'right' });
      if (doc.taxMode === 'intra_state') {
        pdf.text(`${row.cgstRate}% (${row.cgstAmount.toFixed(2)})`, m + contentW * 0.58, y + 3.6, {
          align: 'right',
        });
        pdf.text(`${row.sgstRate}% (${row.sgstAmount.toFixed(2)})`, m + contentW * 0.78, y + 3.6, {
          align: 'right',
        });
      } else {
        pdf.text(`${row.igstRate}% (${row.igstAmount.toFixed(2)})`, m + contentW * 0.72, y + 3.6, {
          align: 'right',
        });
      }
      pdf.setFont('helvetica', 'bold');
      pdf.text(row.totalTax.toFixed(2), pageW - m - 2, y + 3.6, { align: 'right' });
      pdf.setFont('helvetica', 'normal');
      y += 5;
    }
    y += 4;
  }

  // Bottom Split: Left (Words + UPI QR + Bank Details) | Right (Totals Box)
  ensureSpace(58);
  const splitY = y;
  const leftW = contentW * 0.56;
  const rightBoxX = m + leftW + 4;
  const rightBoxW = contentW - leftW - 4;

  // Amount in words
  pdf.setFillColor(247, 249, 252);
  pdf.setDrawColor(226, 232, 240);
  const wordsLines = pdf.splitTextToSize(amountToWordsINR(doc.grandTotal), leftW - 5);
  const wordsH = wordsLines.length * 3.8 + 7;
  pdf.roundedRect(m, splitY, leftW, wordsH, 1.5, 1.5, 'FD');
  pdf.setTextColor(100, 116, 139);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(smallFont - 0.8);
  pdf.text('AMOUNT IN WORDS', m + 2.5, splitY + 3.8);
  pdf.setTextColor(11, 31, 77);
  pdf.setFontSize(smallFont);
  pdf.text(wordsLines, m + 2.5, splitY + 7.6);

  let leftY = splitY + wordsH + 3.5;

  // UPI QR + Bank Details side-by-side
  const hasBank = Boolean(business.bankName || business.bankAccountNumber || business.bankIfsc);
  let bankX = m;
  if (qrDataUrl) {
    const qrSz = isA5 ? 20 : 25;
    pdf.addImage(qrDataUrl, 'PNG', m, leftY, qrSz, qrSz);
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(smallFont - 0.5);
    pdf.text('Scan & Pay (UPI)', m, leftY + qrSz + 3.5);
    pdf.setFont('helvetica', 'normal');
    pdf.text(business.upiId, m, leftY + qrSz + 6.8);
    if (payableAmt > 0) {
      pdf.text(`Pay: ${fmtRs(payableAmt)}`, m, leftY + qrSz + 10);
    }
    bankX = m + qrSz + 5;
  }

  if (hasBank) {
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(smallFont);
    pdf.text('Bank Transfer Details', bankX, leftY + 3.5);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(smallFont - 0.4);
    let by = leftY + 7.2;
    if (business.bankName) {
      pdf.text(`Bank: ${business.bankName}`, bankX, by);
      by += 3.5;
    }
    if (business.bankAccountNumber) {
      pdf.text(`A/C: ${business.bankAccountNumber}`, bankX, by);
      by += 3.5;
    }
    if (business.bankIfsc) {
      pdf.text(`IFSC: ${business.bankIfsc}`, bankX, by);
      by += 3.5;
    }
    if (business.bankBranch) {
      pdf.text(`Branch: ${business.bankBranch}`, bankX, by);
    }
  }

  // Right Totals Box
  let ty = splitY;
  const totalsRows: [string, string][] = [['Subtotal', fmtRs(doc.subtotal)]];
  if (doc.totalDiscount > 0) {
    totalsRows.push(['Total Discount', `-${fmtRs(doc.totalDiscount)}`]);
  }
  if (isGst) totalsRows.push(['Taxable Value', fmtRs(doc.taxableValue)]);
  if (isGst && doc.taxMode === 'intra_state') {
    totalsRows.push(['CGST', fmtRs(doc.cgstTotal)]);
    totalsRows.push(['SGST', fmtRs(doc.sgstTotal)]);
  } else if (isGst && doc.taxMode === 'inter_state') {
    totalsRows.push(['IGST', fmtRs(doc.igstTotal)]);
  }
  totalsRows.push([
    'Round Off',
    doc.roundOff >= 0 ? `+${doc.roundOff.toFixed(2)}` : doc.roundOff.toFixed(2),
  ]);

  const boxRowsH = totalsRows.length * 4.8 + 4;
  pdf.setDrawColor(226, 232, 240);
  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(rightBoxX, ty, rightBoxW, boxRowsH + (doc.kind === 'invoice' ? 20 : 10), 1.5, 1.5, 'FD');

  pdf.setFontSize(smallFont);
  totalsRows.forEach(([lbl, val], i) => {
    const ry = ty + 5 + i * 4.8;
    pdf.setTextColor(71, 85, 105);
    pdf.setFont('helvetica', 'normal');
    pdf.text(lbl, rightBoxX + 3, ry);
    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.text(val, rightBoxX + rightBoxW - 3, ry, { align: 'right' });
  });

  ty += boxRowsH;
  pdf.setFillColor(11, 31, 77);
  pdf.rect(rightBoxX, ty, rightBoxW, 8.5, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(baseFont);
  pdf.text('GRAND TOTAL', rightBoxX + 3, ty + 5.7);
  pdf.text(fmtRs(doc.grandTotal), rightBoxX + rightBoxW - 3, ty + 5.7, { align: 'right' });
  ty += 8.5;

  if (doc.kind === 'invoice') {
    pdf.setFontSize(smallFont);
    pdf.setTextColor(4, 120, 87);
    pdf.text('Paid / Advance', rightBoxX + 3, ty + 4.8);
    pdf.text(fmtRs(doc.paidAmount), rightBoxX + rightBoxW - 3, ty + 4.8, { align: 'right' });
    pdf.setTextColor(11, 31, 77);
    pdf.text('Balance Due', rightBoxX + 3, ty + 9.4);
    pdf.text(fmtRs(doc.balanceDue), rightBoxX + rightBoxW - 3, ty + 9.4, { align: 'right' });
    ty += 11.5;
  }

  y = Math.max(leftY + (qrDataUrl ? 36 : 22), ty + 4);

  // Terms & Signature / Stamp Footer
  ensureSpace(32);
  pdf.setDrawColor(226, 232, 240);
  pdf.line(m, y, pageW - m, y);
  y += 4;

  const termsText = (doc.terms || business.termsAndConditions || '').trim();
  if (termsText) {
    pdf.setTextColor(11, 31, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(smallFont);
    pdf.text('Terms & Conditions', m, y + 2);
    pdf.setTextColor(71, 85, 105);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(smallFont - 0.8);
    const tLines = pdf.splitTextToSize(termsText, contentW * 0.58);
    pdf.text(tLines.slice(0, 6), m, y + 6);
  }

  // Signature & Stamp images if available
  const sigImg = await loadImageAsDataUrl(business.signatureUrl);
  const stampImg = await loadImageAsDataUrl(business.stampUrl);
  const sigBlockRight = pageW - m;
  if (stampImg) {
    try {
      pdf.addImage(stampImg, 'PNG', sigBlockRight - 46, y, 16, 16);
    } catch {
      // ignore invalid image
    }
  }
  if (sigImg) {
    try {
      pdf.addImage(sigImg, 'PNG', sigBlockRight - 28, y + 2, 28, 12);
    } catch {
      // ignore invalid image
    }
  }
  const sigLineY = y + 18;
  pdf.setDrawColor(148, 163, 184);
  pdf.line(sigBlockRight - 45, sigLineY, sigBlockRight, sigLineY);
  pdf.setTextColor(11, 31, 77);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(smallFont);
  pdf.text('Authorized Signatory', sigBlockRight, sigLineY + 4, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(smallFont - 0.6);
  pdf.text(business.authorizedSignatory || business.businessName, sigBlockRight, sigLineY + 7.5, {
    align: 'right',
  });

  // Footer Bar
  pdf.setTextColor(100, 116, 139);
  pdf.setFontSize(smallFont - 0.8);
  pdf.text(business.footerText || business.businessName, m, pageH - 6);
  pdf.setTextColor(255, 122, 0);
  pdf.setFont('helvetica', 'bold');
  pdf.text(business.thankYouMessage || 'Thank you!', pageW - m, pageH - 6, { align: 'right' });

  pdf.save(`${doc.number}.pdf`);
}
