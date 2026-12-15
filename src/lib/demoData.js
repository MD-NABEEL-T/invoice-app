import { financialYear, calcInvoice } from './tax.js';

function getTodayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getDaysAgoIso(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function createInitialStore() {
  const today = getTodayIso();
  const currentFy = financialYear(today);

  const firm_profile = [
    {
      id: 1,
      name: 'APEX INDUSTRIAL SUPPLIES (DEMO)',
      address: '#42, Anna Salai Industrial Estate,\nRANIPET - 632401\nTamil Nadu.',
      phone: '9876543210 / 9876501234',
      email: 'billing@apexsupplies-demo.example',
      gstin: '33AABCA1234F1Z5',
      state_code: '33',
      declaration:
        'We declare that this invoice shows the actual price of the goods described & that all particulars are true and correct',
    },
  ];

  const buyer1Id = 'demo-buyer-1';
  const buyer2Id = 'demo-buyer-2';

  const buyers = [
    {
      id: buyer1Id,
      name: 'METRO LEATHER EXPORTS PVT LTD',
      gstin: '33AAACM5678K1Z2',
      state_code: '33',
      active: true,
      created_at: '2026-04-01T08:00:00Z',
    },
    {
      id: buyer2Id,
      name: 'STAR PACKAGING INDUSTRIES',
      gstin: '33AAACS9988L1Z9',
      state_code: '33',
      active: true,
      created_at: '2026-04-02T08:00:00Z',
    },
  ];

  const buyer_addresses = [
    {
      id: 'demo-branch-1',
      buyer_id: buyer1Id,
      label: 'LGD',
      address: '12/88 SIDCO Industrial Park,\nPoonamallee - Chennai - 600056',
      active: true,
    },
    {
      id: 'demo-branch-2',
      buyer_id: buyer1Id,
      label: 'Unit-III (Melvisharam)',
      address: 'Plot 14, Kathiyavadi Road,\nMelvisharam - 632509',
      active: true,
    },
    {
      id: 'demo-branch-3',
      buyer_id: buyer1Id,
      label: 'Leather Product Div (Vellore)',
      address: 'Leather Product Division,\nKatpadi Road, Vellore - 632004',
      active: true,
    },
    {
      id: 'demo-branch-4',
      buyer_id: buyer2Id,
      label: 'Main Warehouse (Ambattur)',
      address: 'No. 9, Ambattur Industrial Estate,\nChennai - 600058',
      active: true,
    },
  ];

  const items = [
    { id: 'demo-item-1', description: 'Industrial Cleaning Detergent', hsn: '3402', gst_percent: 18, unit: 'KG', default_rate_paise: 18500, verified: true, active: true },
    { id: 'demo-item-2', description: 'Safety Hair Cap Net', hsn: '6505', gst_percent: 5, unit: 'PCS', default_rate_paise: 450, verified: true, active: true },
    { id: 'demo-item-3', description: 'Heavy Duty Packaging Tape 2"', hsn: '3919', gst_percent: 18, unit: 'NOS', default_rate_paise: 6500, verified: true, active: true },
    { id: 'demo-item-4', description: 'Nitrile Work Gloves (Pair)', hsn: '4015', gst_percent: 18, unit: 'NOS', default_rate_paise: 4200, verified: true, active: true },
    { id: 'demo-item-5', description: 'Brass Spray Nozzle', hsn: '8481', gst_percent: 18, unit: 'PCS', default_rate_paise: 48000, verified: true, active: true },
    { id: 'demo-item-6', description: 'Cotton Polishing Cloth', hsn: '6307', gst_percent: 5, unit: 'KG', default_rate_paise: 24000, verified: true, active: true },
    { id: 'demo-item-7', description: 'Protective Safety Goggles', hsn: '9004', gst_percent: 18, unit: 'NOS', default_rate_paise: 9500, verified: true, active: true },
  ];

  const invoices = [
    {
      id: 'demo-inv-101',
      fy: currentFy,
      number: 101,
      invoice_no: `101/${currentFy}`,
      invoice_date: getDaysAgoIso(18),
      buyer_id: buyer1Id,
      buyer_name: 'METRO LEATHER EXPORTS PVT LTD',
      buyer_gstin: '33AAACM5678K1Z2',
      buyer_state_code: '33',
      buyer_address: '12/88 SIDCO Industrial Park,\nPoonamallee - Chennai - 600056',
      buyer_order_no: 'PO-4510',
      buyer_order_date: '25/11/2026',
      delivery_no: 'DC-881',
      delivery_date: '27/11/2026',
      despatched_through: 'Tempo',
      destination: 'Chennai',
      terms_of_delivery: 'Immediate',
      status: 'final',
      freight_paise: 0,
      round_off_paise: 0,
      taxable_paise: 162500,
      cgst_paise: 10562,
      sgst_paise: 10563,
      payable_paise: 183625,
      created_at: new Date(Date.now() - 18 * 86400000).toISOString(),
    },
    {
      id: 'demo-inv-102',
      fy: currentFy,
      number: 102,
      invoice_no: `102/${currentFy}`,
      invoice_date: getDaysAgoIso(5),
      buyer_id: buyer1Id,
      buyer_name: 'METRO LEATHER EXPORTS PVT LTD',
      buyer_gstin: '33AAACM5678K1Z2',
      buyer_state_code: '33',
      buyer_address: 'Plot 14, Kathiyavadi Road,\nMelvisharam - 632509',
      buyer_order_no: 'U3MS-774',
      buyer_order_date: '08/12/2026',
      delivery_no: 'DC-902',
      delivery_date: '10/12/2026',
      despatched_through: 'Direct Delivery',
      destination: 'Melvisharam',
      terms_of_delivery: '',
      status: 'final',
      freight_paise: 0,
      round_off_paise: 20,
      taxable_paise: 245000,
      cgst_paise: 22050,
      sgst_paise: 22050,
      payable_paise: 289120,
      created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
    {
      id: 'demo-inv-103',
      fy: currentFy,
      number: 103,
      invoice_no: `103/${currentFy}`,
      invoice_date: getDaysAgoIso(2),
      buyer_id: buyer2Id,
      buyer_name: 'STAR PACKAGING INDUSTRIES',
      buyer_gstin: '33AAACS9988L1Z9',
      buyer_state_code: '33',
      buyer_address: 'No. 9, Ambattur Industrial Estate,\nChennai - 600058',
      buyer_order_no: 'SPI-209',
      buyer_order_date: '12/12/2026',
      delivery_no: 'DC-915',
      delivery_date: '13/12/2026',
      despatched_through: 'Lorry',
      destination: 'Ambattur',
      terms_of_delivery: '',
      status: 'cancelled',
      cancelled_at: new Date(Date.now() - 1 * 86400000).toISOString(),
      freight_paise: 0,
      round_off_paise: 0,
      taxable_paise: 65000,
      cgst_paise: 5850,
      sgst_paise: 5850,
      payable_paise: 76700,
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: 'demo-inv-104',
      fy: currentFy,
      number: 104,
      invoice_no: `104/${currentFy}`,
      invoice_date: today,
      buyer_id: buyer1Id,
      buyer_name: 'METRO LEATHER EXPORTS PVT LTD',
      buyer_gstin: '33AAACM5678K1Z2',
      buyer_state_code: '33',
      buyer_address: 'Leather Product Division,\nKatpadi Road, Vellore - 632004',
      buyer_order_no: 'LPD-1088',
      buyer_order_date: '14/12/2026',
      delivery_no: 'DC-921',
      delivery_date: '15/12/2026',
      despatched_through: 'Tempo',
      destination: 'Vellore',
      terms_of_delivery: '',
      status: 'final',
      freight_paise: 0,
      round_off_paise: 0,
      taxable_paise: 205500,
      cgst_paise: 15525,
      sgst_paise: 15525,
      payable_paise: 236550,
      created_at: new Date().toISOString(),
    },
  ];

  const invoice_lines = [
    { id: 'demo-l-1', invoice_id: 'demo-inv-101', line_no: 1, description: 'Safety Hair Cap Net', hsn: '6505', unit: 'PCS', qty_milli: 150000, rate_paise: 450, gst_percent: 5, amount_paise: 67500, freight_paise: 0 },
    { id: 'demo-l-2', invoice_id: 'demo-inv-101', line_no: 2, description: 'Protective Safety Goggles', hsn: '9004', unit: 'NOS', qty_milli: 10000, rate_paise: 9500, gst_percent: 18, amount_paise: 95000, freight_paise: 0 },
    { id: 'demo-l-3', invoice_id: 'demo-inv-102', line_no: 1, description: 'Industrial Cleaning Detergent', hsn: '3402', unit: 'KG', qty_milli: 10000, rate_paise: 18500, gst_percent: 18, amount_paise: 185000, freight_paise: 60000 },
    { id: 'demo-l-4', invoice_id: 'demo-inv-103', line_no: 1, description: 'Heavy Duty Packaging Tape 2"', hsn: '3919', unit: 'NOS', qty_milli: 10000, rate_paise: 6500, gst_percent: 18, amount_paise: 65000, freight_paise: 0 },
    { id: 'demo-l-5', invoice_id: 'demo-inv-104', line_no: 1, description: 'Cotton Polishing Cloth', hsn: '6307', unit: 'KG', qty_milli: 25000, rate_paise: 2400, gst_percent: 5, amount_paise: 60000, freight_paise: 0 },
    { id: 'demo-l-6', invoice_id: 'demo-inv-104', line_no: 2, description: 'Brass Spray Nozzle', hsn: '8481', unit: 'PCS', qty_milli: 3000, rate_paise: 48500, gst_percent: 18, amount_paise: 145500, freight_paise: 0 },
  ];

  const counters = [{ fy: currentFy, last_number: 104 }];
  const push_subscriptions = [];

  return {
    firm_profile,
    buyers,
    buyer_addresses,
    items,
    invoices,
    invoice_lines,
    counters,
    push_subscriptions,
  };
}

let store = createInitialStore();

export function resetDemoStore() {
  store = createInitialStore();
}

function hydrateRow(table, row, selectSpec) {
  const clone = { ...row };
  if (table === 'invoices' && selectSpec && selectSpec.includes('invoice_lines')) {
    clone.lines = store.invoice_lines
      .filter((l) => l.invoice_id === row.id)
      .sort((a, b) => (a.line_no || 0) - (b.line_no || 0))
      .map((l) => ({ ...l }));
  }
  if (table === 'invoice_lines' && selectSpec && selectSpec.includes('invoices')) {
    const inv = store.invoices.find((i) => i.id === row.invoice_id);
    clone.invoices = inv ? { ...inv } : null;
  }
  return clone;
}

function getField(row, path) {
  if (!path.includes('.')) return row[path];
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), row);
}

class DemoQueryBuilder {
  constructor(table) {
    this.table = table;
    this.op = 'select';
    this.selectSpec = '*';
    this.selectOpts = {};
    this.filters = [];
    this.orderBy = null;
    this.limitCount = null;
    this.payload = null;
    this.mode = 'many'; // 'many' | 'single' | 'maybeSingle'
  }

  select(spec = '*', opts = {}) {
    if (this.op === 'select') {
      this.selectSpec = spec;
      this.selectOpts = opts;
    }
    return this;
  }

  insert(rows) {
    this.op = 'insert';
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }

  update(patch) {
    this.op = 'update';
    this.payload = patch;
    return this;
  }

  upsert(rows) {
    this.op = 'upsert';
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }

  delete() {
    this.op = 'delete';
    return this;
  }

  eq(col, val) {
    // Support Supabase foreign filter like eq('invoices.status', 'final')
    this.filters.push((row) => getField(row, col) === val);
    return this;
  }

  neq(col, val) {
    this.filters.push((row) => getField(row, col) !== val);
    return this;
  }

  ilike(col, pattern) {
    const clean = String(pattern || '').replace(/%/g, '').toLowerCase();
    this.filters.push((row) => String(getField(row, col) || '').toLowerCase().includes(clean));
    return this;
  }

  in(col, values) {
    const set = new Set(values || []);
    this.filters.push((row) => set.has(getField(row, col)));
    return this;
  }

  not(col, op, val) {
    if (op === 'is' && val === null) {
      this.filters.push((row) => getField(row, col) !== null && getField(row, col) !== undefined);
    }
    return this;
  }

  order(col, { ascending = true } = {}) {
    // Handle 'invoices(created_at)' shorthand
    const normCol = col.includes('(') ? col.replace('(', '.').replace(')', '') : col;
    this.orderBy = { col: normCol, ascending };
    return this;
  }

  limit(n) {
    this.limitCount = n;
    return this;
  }

  single() {
    this.mode = 'single';
    return this;
  }

  maybeSingle() {
    this.mode = 'maybeSingle';
    return this;
  }

  _execute() {
    const rows = store[this.table] || [];

    if (this.op === 'insert') {
      const inserted = this.payload.map((item) => {
        const rec = {
          id: item.id || `demo-${this.table}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          created_at: item.created_at || new Date().toISOString(),
          ...item,
        };
        rows.push(rec);
        return { ...rec };
      });
      return this._formatResult(inserted);
    }

    if (this.op === 'upsert') {
      const upserted = this.payload.map((item) => {
        const idx = rows.findIndex(
          (r) => (item.fy && r.fy === item.fy) || (item.id && r.id === item.id) || (item.endpoint && r.endpoint === item.endpoint)
        );
        if (idx >= 0) {
          rows[idx] = { ...rows[idx], ...item };
          return { ...rows[idx] };
        }
        const rec = {
          id: item.id || `demo-${this.table}-${Date.now()}`,
          ...item,
        };
        rows.push(rec);
        return { ...rec };
      });
      return this._formatResult(upserted);
    }

    // Hydrate before filtering if joined column filter is used (e.g. invoices.status)
    let matched = rows.map((r) => hydrateRow(this.table, r, this.selectSpec));
    for (const fn of this.filters) {
      matched = matched.filter(fn);
    }

    if (this.op === 'update') {
      const matchedIds = new Set(matched.map((m) => m.id));
      const updated = [];
      for (let i = 0; i < rows.length; i++) {
        if (matchedIds.has(rows[i].id) || (this.table === 'firm_profile' && matched.includes(rows[i]))) {
          rows[i] = { ...rows[i], ...this.payload };
          updated.push({ ...rows[i] });
        }
      }
      return this._formatResult(updated);
    }

    if (this.op === 'delete') {
      const matchedIds = new Set(matched.map((m) => m.id));
      store[this.table] = rows.filter((r) => !matchedIds.has(r.id));
      return { data: matched, error: null };
    }

    // Select
    if (this.selectOpts?.head) {
      return { data: null, count: matched.length, error: null };
    }

    if (this.orderBy) {
      const { col, ascending } = this.orderBy;
      matched.sort((a, b) => {
        const va = getField(a, col) ?? '';
        const vb = getField(b, col) ?? '';
        if (va < vb) return ascending ? -1 : 1;
        if (va > vb) return ascending ? 1 : -1;
        return 0;
      });
    }

    if (this.limitCount !== null) {
      matched = matched.slice(0, this.limitCount);
    }

    return this._formatResult(matched, matched.length);
  }

  _formatResult(list, count) {
    if (this.mode === 'single') {
      if (!list || list.length === 0) {
        return { data: null, error: { message: 'Record not found' } };
      }
      return { data: list[0], error: null };
    }
    if (this.mode === 'maybeSingle') {
      return { data: list[0] || null, error: null };
    }
    const res = { data: list, error: null };
    if (this.selectOpts?.count === 'exact') res.count = count ?? list.length;
    return res;
  }

  then(resolve, reject) {
    try {
      return Promise.resolve(this._execute()).then(resolve, reject);
    } catch (err) {
      return Promise.reject(err).then(resolve, reject);
    }
  }
}

export const demoSupabase = {
  from(table) {
    return new DemoQueryBuilder(table);
  },

  async rpc(fnName, params = {}) {
    if (fnName === 'get_numbering_status') {
      const fy = params.p_fy;
      const row = store.counters.find((c) => c.fy === fy);
      return {
        data: row ? { is_set: true, last_number: row.last_number } : { is_set: false, last_number: null },
        error: null,
      };
    }

    if (fnName === 'set_starting_number' || fnName === 'change_starting_number') {
      const fy = params.p_fy;
      const last = Number(params.p_last_used) || 0;
      const idx = store.counters.findIndex((c) => c.fy === fy);
      if (idx >= 0) store.counters[idx].last_number = last;
      else store.counters.push({ fy, last_number: last });
      return { data: { fy, last_number: last }, error: null };
    }

    if (fnName === 'set_invoice_counter') {
      const fy = params.p_fy;
      const last = Math.max(0, (Number(params.p_next_number) || 1) - 1);
      const idx = store.counters.findIndex((c) => c.fy === fy);
      if (idx >= 0) store.counters[idx].last_number = last;
      else store.counters.push({ fy, last_number: last });
      return {
        data: {
          fy,
          next_number: last + 1,
          last_number: last,
          formatted_next_bill: `${String(last + 1).padStart(3, '0')}/${fy}`,
        },
        error: null,
      };
    }

    if (fnName === 'create_invoice') {
      const p = params.payload || {};
      const fy = financialYear(p.invoice_date);
      let c = store.counters.find((x) => x.fy === fy);
      if (!c) {
        c = { fy, last_number: 0 };
        store.counters.push(c);
      }
      c.last_number += 1;
      const nextNum = c.last_number;
      const invoice_no = `${String(nextNum).padStart(3, '0')}/${fy}`;
      const id = `demo-inv-${Date.now()}`;

      const calc = calcInvoice(
        (p.lines || []).map((l) => ({
          qtyMilli: l.qty_milli,
          ratePaise: l.rate_paise,
          gstPercent: l.gst_percent,
          freightPaise: l.freight_paise || 0,
        })),
        { roundToRupee: true }
      );

      const inv = {
        id,
        fy,
        number: nextNum,
        invoice_no,
        invoice_date: p.invoice_date,
        buyer_id: p.buyer_id || null,
        buyer_name: p.buyer_name,
        buyer_gstin: p.buyer_gstin,
        buyer_state_code: p.buyer_state_code || '33',
        buyer_address: p.buyer_address,
        buyer_order_no: p.buyer_order_no || '',
        buyer_order_date: p.buyer_order_date || null,
        delivery_no: p.delivery_no || null,
        delivery_date: p.delivery_date || null,
        despatched_through: p.despatched_through || '',
        destination: p.destination || null,
        terms_of_delivery: p.terms_of_delivery || null,
        status: 'final',
        freight_paise: p.freight_paise ?? calc.freightPaise,
        round_off_paise: p.round_off_paise ?? calc.roundOffPaise,
        taxable_paise: p.taxable_paise ?? calc.totalTaxablePaise,
        cgst_paise: p.cgst_paise ?? calc.totalCgstPaise,
        sgst_paise: p.sgst_paise ?? calc.totalSgstPaise,
        payable_paise: p.payable_paise ?? calc.payablePaise,
        created_at: new Date().toISOString(),
      };
      store.invoices.push(inv);

      (p.lines || []).forEach((l, idx) => {
        store.invoice_lines.push({
          id: `demo-line-${Date.now()}-${idx}`,
          invoice_id: id,
          line_no: idx + 1,
          description: l.description,
          hsn: l.hsn || '',
          unit: l.unit || 'PCS',
          qty_milli: l.qty_milli,
          rate_paise: l.rate_paise,
          gst_percent: l.gst_percent,
          amount_paise: l.amount_paise,
          freight_paise: l.freight_paise || 0,
        });
      });

      return { data: { ...inv }, error: null };
    }

    if (fnName === 'update_invoice') {
      const id = params.p_invoice_id;
      const p = params.payload || {};
      const idx = store.invoices.findIndex((i) => i.id === id);
      if (idx === -1) return { data: null, error: { message: 'Invoice not found' } };

      store.invoices[idx] = {
        ...store.invoices[idx],
        invoice_date: p.invoice_date || store.invoices[idx].invoice_date,
        buyer_id: p.buyer_id ?? store.invoices[idx].buyer_id,
        buyer_name: p.buyer_name ?? store.invoices[idx].buyer_name,
        buyer_gstin: p.buyer_gstin ?? store.invoices[idx].buyer_gstin,
        buyer_state_code: p.buyer_state_code ?? store.invoices[idx].buyer_state_code,
        buyer_address: p.buyer_address ?? store.invoices[idx].buyer_address,
        buyer_order_no: p.buyer_order_no ?? '',
        buyer_order_date: p.buyer_order_date || null,
        delivery_no: p.delivery_no || null,
        delivery_date: p.delivery_date || null,
        despatched_through: p.despatched_through || '',
        destination: p.destination || null,
        terms_of_delivery: p.terms_of_delivery || null,
        taxable_paise: p.taxable_paise,
        cgst_paise: p.cgst_paise,
        sgst_paise: p.sgst_paise,
        payable_paise: p.payable_paise,
        freight_paise: p.freight_paise || 0,
        round_off_paise: p.round_off_paise || 0,
      };

      if (Array.isArray(p.lines)) {
        store.invoice_lines = store.invoice_lines.filter((l) => l.invoice_id !== id);
        p.lines.forEach((l, lineIdx) => {
          store.invoice_lines.push({
            id: `demo-line-${Date.now()}-${lineIdx}`,
            invoice_id: id,
            line_no: lineIdx + 1,
            description: l.description,
            hsn: l.hsn || '',
            unit: l.unit || 'PCS',
            qty_milli: l.qty_milli,
            rate_paise: l.rate_paise,
            gst_percent: l.gst_percent,
            amount_paise: l.amount_paise,
            freight_paise: l.freight_paise || 0,
          });
        });
      }

      return { data: { ...store.invoices[idx] }, error: null };
    }

    if (fnName === 'cancel_invoice') {
      const inv = store.invoices.find((i) => i.id === params.invoice_id);
      if (!inv) return { data: null, error: { message: 'Invoice not found' } };
      inv.status = 'cancelled';
      inv.cancelled_at = new Date().toISOString();
      return { data: { id: inv.id, invoice_no: inv.invoice_no, status: 'cancelled' }, error: null };
    }

    if (fnName === 'delete_invoice') {
      store.invoice_lines = store.invoice_lines.filter((l) => l.invoice_id !== params.p_invoice_id);
      store.invoices = store.invoices.filter((i) => i.id !== params.p_invoice_id);
      return { data: { success: true }, error: null };
    }

    return { data: null, error: { message: `Unknown demo RPC: ${fnName}` } };
  },
};
