import { useEffect, useState } from 'react';
import { Printer, Download, ShieldCheck, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import type {
  InvoiceCopyLabel,
  InvoicePaperSize,
  InvoiceTemplateId,
  PublicInvoicePayload,
} from '../types/billing.ts';
import {
  InvoiceDocumentSheet,
  type InvoicePrintLang,
  normalizeInvoiceDoc,
  normalizeQuotationDoc,
} from '../components/InvoiceTemplates.tsx';
import { useSite } from '../context/SiteContext.tsx';
import { formatINR } from '../utils/billingCalc.ts';
import { downloadInvoicePdf } from '../utils/invoicePdf.ts';

export function PublicInvoicePage({ token }: { token: string }) {
  const { navigate } = useSite();
  const [payload, setPayload] = useState<PublicInvoicePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [templateId, setTemplateId] = useState<InvoiceTemplateId>('premium_gst_a4');
  const [paperSize, setPaperSize] = useState<InvoicePaperSize>('A4');
  const [copyLabel, setCopyLabel] = useState<InvoiceCopyLabel>('ORIGINAL FOR RECIPIENT');
  const [printLang, setPrintLang] = useState<InvoicePrintLang>('en');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/public/invoice/${encodeURIComponent(token)}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Invoice not found or link expired.');
        }
        return res.json() as Promise<PublicInvoicePayload>;
      })
      .then((data) => {
        if (!active) return;
        setPayload(data);
        if (data.invoice) {
          setTemplateId(
            data.invoice.templateId || data.business.defaultTemplate || 'premium_gst_a4'
          );
          setPaperSize(data.invoice.paperSize || data.business.defaultPaperSize || 'A4');
        } else {
          setTemplateId(data.business.defaultTemplate || 'premium_gst_a4');
          setPaperSize(data.business.defaultPaperSize || 'A4');
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load document.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#071124] flex items-center justify-center p-6">
        <div className="bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/10 rounded-xl px-8 py-6 text-center space-y-2">
          <div className="w-8 h-8 border-2 border-[#0B1F4D] border-t-[#FF7A00] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-[#0B1F4D] dark:text-white">
            Loading secure document...
          </p>
        </div>
      </div>
    );
  }

  if (error || !payload || (!payload.invoice && !payload.quotation)) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#071124] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/10 rounded-xl p-7 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <h1 className="text-lg font-extrabold text-[#0B1F4D] dark:text-white">
            Document Link Unavailable
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {error || 'This invoice or quotation link is invalid or has been rotated.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-lg text-sm font-bold text-white bg-[#0B1F4D] hover:bg-[#132f72] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to HK COMPUTERS</span>
          </button>
        </div>
      </div>
    );
  }

  const doc = payload.invoice
    ? normalizeInvoiceDoc({ ...payload.invoice, stockDeducted: false, deductedQuantities: {} })
    : normalizeQuotationDoc(payload.quotation!);

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      await downloadInvoicePdf({
        doc,
        business: payload.business,
        customFieldsDef: payload.customFields,
        payments: payload.payments,
        templateId,
        paperSize,
        copyLabel,
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6FA] dark:bg-[#071124] py-4 sm:py-6 px-2.5 sm:px-6 print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto space-y-4 print:max-w-none print:space-y-0">
        {/* Customer Read-Only Action Bar */}
        <div className="no-print bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#0B1F4D] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#FF7A00]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0B1F4D] dark:text-white truncate">
                {payload.business.businessName} · Verified {doc.badge}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-300 tabular-nums truncate">
                {doc.number} · Total {formatINR(doc.grandTotal)}
                {doc.kind === 'invoice' ? ` · Balance ${formatINR(doc.balanceDue)}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select print layout"
              value={`${templateId}|${paperSize}`}
              onChange={(e) => {
                const [tpl, sz] = e.target.value.split('|') as [
                  InvoiceTemplateId,
                  InvoicePaperSize,
                ];
                setTemplateId(tpl);
                setPaperSize(sz);
              }}
              className="px-2.5 min-h-[44px] rounded-lg text-xs font-bold border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#071124] text-[#0B1F4D] dark:text-white"
            >
              <option value="premium_gst_a4|A4">Premium GST (A4)</option>
              <option value="minimal_a4_a5|A4">Minimal (A4)</option>
              <option value="minimal_a4_a5|A5">Minimal (A5)</option>
              <option value="thermal_receipt|80mm">Thermal (80mm)</option>
              <option value="thermal_receipt|58mm">Thermal (58mm)</option>
            </select>
            <select
              aria-label="Invoice copy label"
              value={copyLabel}
              onChange={(e) => setCopyLabel(e.target.value as InvoiceCopyLabel)}
              className="px-2.5 min-h-[44px] rounded-lg text-xs font-semibold border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#071124] text-[#0B1F4D] dark:text-white"
            >
              <option value="ORIGINAL FOR RECIPIENT">Original</option>
              <option value="DUPLICATE FOR TRANSPORTER">Duplicate</option>
              <option value="TRIPLICATE FOR SUPPLIER">Triplicate</option>
              <option value="">No Label</option>
            </select>
            <select
              aria-label="Print language"
              value={printLang}
              onChange={(e) => setPrintLang(e.target.value as InvoicePrintLang)}
              className="px-2.5 min-h-[44px] rounded-lg text-xs font-semibold border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#071124] text-[#0B1F4D] dark:text-white"
            >
              <option value="en">EN</option>
              <option value="bilingual">EN + हिंदी</option>
            </select>
            <button
              type="button"
              disabled={downloadingPdf}
              onClick={() => void handleDownloadPdf()}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg text-xs font-bold text-white bg-[#FF7A00] hover:bg-[#e56d00] transition-colors cursor-pointer disabled:opacity-60"
            >
              {downloadingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{downloadingPdf ? 'PDF...' : 'Download PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg text-xs font-bold text-white bg-[#0B1F4D] hover:bg-[#132f72] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto print:overflow-visible">
          <InvoiceDocumentSheet
            doc={doc}
            business={payload.business}
            customFieldsDef={payload.customFields}
            payments={payload.payments}
            templateId={templateId}
            paperSize={paperSize}
            copyLabel={copyLabel}
            isAdminPreview={false}
            printLang={printLang}
          />
        </div>
      </div>
    </div>
  );
}
