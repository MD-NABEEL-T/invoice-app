import { describe, it, expect } from 'vitest';
import { buildMonthlyPdfBookletDoc } from './monthlyPdfBooklet.js';
import { DEFAULT_FIRM } from './vectorPdfGenerator.js';

describe('Monthly PDF Booklet Generator', () => {
  it('renders cover sheet and each invoice using the official A4 billing layout', () => {
    const sampleInvoices = [
      {
        id: 'inv-1',
        number: 301,
        invoice_no: '301/26-27',
        invoice_date: '2026-12-13',
        buyer_name: 'KH EXPORT INDIA PRIVATE LTD',
        buyer_address: 'LEATHER PRODUCT DIVISION\nVELLORE',
        buyer_gstin: '33AAACR1714R1ZA',
        buyer_order_no: 'LPDM 106030',
        buyer_order_date: '12/12/2026',
        delivery_no: '3347',
        delivery_date: '13/12/2026',
        despatched_through: 'Tempo',
        destination: 'Vellore',
        terms_of_delivery: '',
        taxable_paise: 100000,
        cgst_paise: 9000,
        sgst_paise: 9000,
        freight_paise: 0,
        round_off_paise: 0,
        payable_paise: 118000,
        status: 'final',
        lines: [
          {
            line_no: 1,
            description: 'Cleaning Detergent',
            hsn: '3402',
            unit: 'KG',
            qty_milli: 5000,
            rate_paise: 20000,
            gst_percent: 18,
            amount_paise: 100000,
            freight_paise: 0,
          },
        ],
      },
      {
        id: 'inv-2',
        number: 302,
        invoice_no: '302/26-27',
        invoice_date: '2026-12-14',
        buyer_name: 'KH EXPORT INDIA PRIVATE LTD',
        buyer_address: 'LEATHER GOODS DIVISION UNIT-III\n256,257 KATHIYAVADI ROAD,\nMELVISHARAM-632509',
        buyer_gstin: '33AAACR1714R1ZA',
        buyer_order_no: 'U3MS 105723',
        delivery_no: '3348',
        taxable_paise: 50000,
        cgst_paise: 1250,
        sgst_paise: 1250,
        freight_paise: 0,
        round_off_paise: 0,
        payable_paise: 52500,
        status: 'final',
        lines: [
          {
            line_no: 1,
            description: 'Hair cap net',
            hsn: '6505',
            unit: 'PCS',
            qty_milli: 1000,
            rate_paise: 50000,
            gst_percent: 5,
            amount_paise: 50000,
            freight_paise: 0,
          },
        ],
      },
    ];

    const { pdf, filename, pageCount } = buildMonthlyPdfBookletDoc({
      invoices: sampleInvoices,
      periodTitle: 'FY_26-27_December',
      firm: DEFAULT_FIRM,
    });

    expect(filename).toBe('Khansa_Enterprises_Monthly_Invoices_FY_26-27_December.pdf');
    // 1 cover page + 2 single-page invoices = 3 pages
    expect(pageCount).toBe(3);
    expect(pdf.getNumberOfPages()).toBe(3);

    // Ensure raw PDF bytes do NOT contain broken HTML entity '&bull;' or outdated hardcoded address
    const pdfArrayBuffer = pdf.output('arraybuffer');
    const pdfBytes = Buffer.from(pdfArrayBuffer);
    expect(pdfBytes.length).toBeGreaterThan(5000);
    const pdfLatin = pdfBytes.toString('latin1');
    expect(pdfLatin).not.toContain('&bull;');
    expect(pdfLatin).not.toContain('MOSQUE STREET');
    expect(pdfLatin).not.toContain('INDIAN OVERSEAS BANK');
  });

  it('paginates cover index across multiple pages when there are many invoices', () => {
    const manyInvoices = Array.from({ length: 45 }, (_, i) => ({
      id: `inv-${i + 1}`,
      number: i + 1,
      invoice_no: `${String(i + 1).padStart(3, '0')}/26-27`,
      invoice_date: '2026-12-10',
      buyer_name: 'KH EXPORT INDIA PRIVATE LTD',
      buyer_address: '4/74 VOC STREET\nPOONAMALLEE',
      buyer_gstin: '33AAACR1714R1ZA',
      taxable_paise: 10000,
      cgst_paise: 900,
      sgst_paise: 900,
      payable_paise: 11800,
      status: 'final',
      lines: [
        {
          line_no: 1,
          description: 'Sample Item',
          hsn: '3402',
          unit: 'NOS',
          qty_milli: 1000,
          rate_paise: 10000,
          gst_percent: 18,
          amount_paise: 10000,
        },
      ],
    }));

    const { pageCount } = buildMonthlyPdfBookletDoc({
      invoices: manyInvoices,
      periodTitle: 'FY_26-27_December',
    });

    // 45 invoices exceed 1 cover page (needs 2 cover pages) + 45 invoice pages = 47 pages
    expect(pageCount).toBe(47);
  });
});
