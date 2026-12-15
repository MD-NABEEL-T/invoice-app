import { jsPDF } from 'jspdf';
import { registerCarlitoFont } from './fonts/carlito.js';
import { formatDisplayDate } from './billUtils.js';
import { formatPlainAmount, getCopyLabel } from './invoiceLayout.js';
import { appendVectorInvoiceToPdf, DEFAULT_FIRM } from './vectorPdfGenerator.js';
import { downloadInvoicePdf } from './pdfGenerator.js';

function getFirstAddressLine(addr) {
  if (!addr) return '';
  return String(addr)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)[0] || '';
}

function drawCoverHeader(pdf, fontName, firm, periodTitle, margin, contentWidth) {
  const cleanAddr = String(firm.address || DEFAULT_FIRM.address)
    .replace(/\r?\n/g, ', ')
    .replace(/,\s*,/g, ',')
    .trim();

  pdf.setFillColor(15, 23, 42); // slate-900
  pdf.rect(margin, margin, contentWidth, 24, 'F');

  pdf.setTextColor(255, 255, 255);
  pdf.setFont(fontName, 'bold');
  pdf.setFontSize(14);
  pdf.text(String(firm.name || DEFAULT_FIRM.name).toUpperCase(), margin + 4, margin + 7.5);

  pdf.setFont(fontName, 'normal');
  pdf.setFontSize(8.5);
  const contactParts = [`GSTIN: ${firm.gstin || DEFAULT_FIRM.gstin}`];
  if (firm.phone) contactParts.push(`Cell: ${firm.phone}`);
  pdf.text(`${contactParts.join(' | ')} | ${cleanAddr}`.slice(0, 115), margin + 4, margin + 13.5);

  pdf.setFont(fontName, 'bold');
  pdf.setFontSize(9.5);
  pdf.text(`Monthly Tax Invoices Booklet  |  Period: ${periodTitle}`, margin + 4, margin + 19.8);
}

function drawIndexTableHeader(pdf, fontName, margin, contentWidth, y) {
  pdf.setFillColor(226, 232, 240); // slate-200
  pdf.rect(margin, y, contentWidth, 7, 'F');
  pdf.setDrawColor(148, 163, 184);
  pdf.setLineWidth(0.2);
  pdf.rect(margin, y, contentWidth, 7, 'D');

  pdf.setTextColor(15, 23, 42);
  pdf.setFont(fontName, 'bold');
  pdf.setFontSize(8.5);
  pdf.text('#', margin + 2, y + 4.8);
  pdf.text('Invoice No', margin + 10, y + 4.8);
  pdf.text('Date', margin + 33, y + 4.8);
  pdf.text('Buyer / Delivery Unit', margin + 54, y + 4.8);
  pdf.text('Taxable (Rs.)', margin + 132, y + 4.8, { align: 'right' });
  pdf.text('GST (Rs.)', margin + 158, y + 4.8, { align: 'right' });
  pdf.text('Total (Rs.)', margin + contentWidth - 2, y + 4.8, { align: 'right' });

  return y + 7;
}

/**
 * Builds the jsPDF document for the monthly consolidated PDF booklet:
 * - Cover Sheet(s): Monthly Tax Summary Register matching live firm_profile
 * - Subsequent Pages: Every invoice rendered with the exact official A4 billing layout
 *   (appendVectorInvoiceToPdf) used for single-bill printing & PDF export.
 */
export function buildMonthlyPdfBookletDoc({
  invoices = [],
  periodTitle = 'Monthly Invoices',
  firm = null,
  copyLabel = '',
}) {
  const resolvedFirm = firm && firm.name ? firm : DEFAULT_FIRM;
  const sortedInvoices = [...invoices].sort((a, b) => {
    const dateA = String(a.invoice_date || '');
    const dateB = String(b.invoice_date || '');
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    return (Number(a.number) || 0) - (Number(b.number) || 0);
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  registerCarlitoFont(pdf);
  const fontName = pdf.getFontList()['Carlito'] ? 'Carlito' : 'Helvetica';

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 10;
  const contentWidth = pageWidth - margin * 2;

  const activeInvoices = sortedInvoices.filter((inv) => inv.status !== 'cancelled');
  const cancelledInvoices = sortedInvoices.filter((inv) => inv.status === 'cancelled');

  const totalTaxable = activeInvoices.reduce((s, i) => s + (Number(i.taxable_paise) || 0), 0);
  const totalCgst = activeInvoices.reduce((s, i) => s + (Number(i.cgst_paise) || 0), 0);
  const totalSgst = activeInvoices.reduce((s, i) => s + (Number(i.sgst_paise) || 0), 0);
  const totalPayable = activeInvoices.reduce((s, i) => s + (Number(i.payable_paise) || 0), 0);

  // ===========================================================================
  // COVER SHEET(S): MONTHLY TAX SUMMARY & INVOICES INDEX
  // ===========================================================================
  drawCoverHeader(pdf, fontName, resolvedFirm, periodTitle, margin, contentWidth);

  let y = margin + 28;
  pdf.setFillColor(248, 250, 252);
  pdf.rect(margin, y, contentWidth, 19, 'F');
  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.3);
  pdf.rect(margin, y, contentWidth, 19, 'D');

  const colW = contentWidth / 4;
  pdf.setTextColor(71, 85, 105);
  pdf.setFontSize(8);
  pdf.setFont(fontName, 'bold');
  pdf.text('TOTAL INVOICES', margin + 3, y + 6);
  pdf.text('TOTAL TAXABLE', margin + colW + 3, y + 6);
  pdf.text('TOTAL GST (CGST+SGST)', margin + colW * 2 + 3, y + 6);
  pdf.text('TOTAL PAYABLE', margin + colW * 3 + 3, y + 6);

  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(11);
  pdf.text(
    `${activeInvoices.length} Active${cancelledInvoices.length > 0 ? ` (${cancelledInvoices.length} Can.)` : ''}`,
    margin + 3,
    y + 14
  );
  pdf.text(`Rs. ${formatPlainAmount(totalTaxable)}`, margin + colW + 3, y + 14);
  pdf.text(`Rs. ${formatPlainAmount(totalCgst + totalSgst)}`, margin + colW * 2 + 3, y + 14);
  pdf.text(`Rs. ${formatPlainAmount(totalPayable)}`, margin + colW * 3 + 3, y + 14);

  y += 25;
  pdf.setFont(fontName, 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(15, 23, 42);
  pdf.text('Monthly Invoices Index', margin, y);

  y += 3.5;
  y = drawIndexTableHeader(pdf, fontName, margin, contentWidth, y);

  const coverPages = [1];

  sortedInvoices.forEach((inv, idx) => {
    if (y > pageHeight - 20) {
      pdf.addPage('a4', 'portrait');
      coverPages.push(pdf.getNumberOfPages());
      y = margin + 4;
      pdf.setFont(fontName, 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(15, 23, 42);
      pdf.text(`Monthly Invoices Index (Continued) - ${periodTitle}`, margin, y);
      y += 4;
      y = drawIndexTableHeader(pdf, fontName, margin, contentWidth, y);
    }

    const isCancelled = inv.status === 'cancelled';
    const bg = idx % 2 === 0 ? 255 : 248;
    pdf.setFillColor(bg, bg, bg);
    pdf.rect(margin, y, contentWidth, 6.2, 'F');
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.15);
    pdf.line(margin, y + 6.2, margin + contentWidth, y + 6.2);

    pdf.setFont(fontName, 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(isCancelled ? 150 : 15, isCancelled ? 50 : 23, isCancelled ? 50 : 42);

    pdf.text(String(idx + 1), margin + 2, y + 4.3);
    pdf.text(String(inv.invoice_no || '-'), margin + 10, y + 4.3);
    pdf.text(formatDisplayDate(inv.invoice_date) || '-', margin + 33, y + 4.3);

    const branchFirst = getFirstAddressLine(inv.buyer_address);
    const buyerDisplay = branchFirst
      ? `${String(inv.buyer_name || '').slice(0, 22)} (${branchFirst.slice(0, 18)})`
      : String(inv.buyer_name || '').slice(0, 38);
    pdf.text(buyerDisplay, margin + 54, y + 4.3);

    if (isCancelled) {
      pdf.setFont(fontName, 'bold');
      pdf.setTextColor(220, 38, 38);
      pdf.text('CANCELLED', margin + contentWidth - 2, y + 4.3, { align: 'right' });
    } else {
      pdf.text(formatPlainAmount(inv.taxable_paise || 0), margin + 132, y + 4.3, { align: 'right' });
      pdf.text(
        formatPlainAmount((Number(inv.cgst_paise) || 0) + (Number(inv.sgst_paise) || 0)),
        margin + 158,
        y + 4.3,
        { align: 'right' }
      );
      pdf.setFont(fontName, 'bold');
      pdf.text(formatPlainAmount(inv.payable_paise || 0), margin + contentWidth - 2, y + 4.3, { align: 'right' });
    }
    y += 6.2;
  });

  // ===========================================================================
  // INVOICE PAGES: EXACT OFFICIAL A4 BILLING LAYOUT FOR EVERY BILL
  // ===========================================================================
  for (let idx = 0; idx < sortedInvoices.length; idx++) {
    const inv = sortedInvoices[idx];
    appendVectorInvoiceToPdf(pdf, inv, resolvedFirm, {
      startOnNewPage: true,
      copyLabel,
    });
  }

  // Stamp accurate page numbers on cover sheet(s)
  const totalPages = pdf.getNumberOfPages();
  coverPages.forEach((pageNo) => {
    pdf.setPage(pageNo);
    pdf.setFont(fontName, 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `${resolvedFirm.name || DEFAULT_FIRM.name}  |  Monthly Tax Invoices Booklet  |  Page ${pageNo} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 6,
      { align: 'center' }
    );
  });

  const cleanTitle = periodTitle.replace(/[/\\:*?"<>|\s]/g, '_');
  const filename = `Khansa_Enterprises_Monthly_Invoices_${cleanTitle}.pdf`;

  return { pdf, filename, pageCount: totalPages };
}

/**
 * Generates and downloads a compiled, multi-page A4 PDF booklet containing:
 * - Cover Sheet(s): Monthly Invoices Summary Register
 * - Invoice Pages: Official A4 GST Tax Invoices matching the current billing layout
 *
 * @param {Object} params
 * @param {Array} params.invoices - List of invoice records for the month
 * @param {string} params.periodTitle - e.g. 'FY_26-27_October'
 * @param {Object} [params.firm] - Firm profile info from firm_profile table
 * @param {string} [params.copyLabel] - Optional copy label
 */
export async function generateMonthlyPdfBooklet({
  invoices = [],
  periodTitle = 'Monthly Invoices',
  firm = null,
  copyLabel = undefined,
}) {
  let resolvedCopyLabel = copyLabel;
  if (resolvedCopyLabel === undefined) {
    let labelEnabled;
    try {
      labelEnabled = typeof localStorage !== 'undefined' && localStorage.getItem('khansa_label_copies') === 'true';
    } catch {
      labelEnabled = false;
    }
    resolvedCopyLabel = getCopyLabel(0, labelEnabled);
  }

  const { pdf, filename, pageCount } = buildMonthlyPdfBookletDoc({
    invoices,
    periodTitle,
    firm,
    copyLabel: resolvedCopyLabel,
  });

  if (typeof document !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blob = pdf.output('blob');
    downloadInvoicePdf(blob, filename);
  } else {
    pdf.save(filename);
  }

  return { success: true, filename, pageCount };
}
