import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  verifyAndPersistLogin,
  isAuthenticated,
  enterDemoMode,
  isDemoMode,
  hasAppAccess,
  logoutSession,
} from './auth.js';
import { demoSupabase, resetDemoStore } from './demoData.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

describe('Env Password Auth & Demo Sandbox', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    vi.stubGlobal('sessionStorage', createMemoryStorage());
    vi.unstubAllEnvs();
    resetDemoStore();
  });

  it('rejects login when VITE_APP_PASSWORD is not configured', () => {
    vi.stubEnv('VITE_APP_PASSWORD', '');
    const res = verifyAndPersistLogin('anything');
    expect(res.ok).toBe(false);
    expect(isAuthenticated()).toBe(false);
  });

  it('authenticates with matching env password and persists across checks', () => {
    vi.stubEnv('VITE_APP_PASSWORD', 'secret123');
    expect(verifyAndPersistLogin('wrong').ok).toBe(false);
    expect(isAuthenticated()).toBe(false);

    const okRes = verifyAndPersistLogin('secret123');
    expect(okRes.ok).toBe(true);
    expect(isAuthenticated()).toBe(true);
    expect(hasAppAccess()).toBe(true);

    // Changing env password invalidates old persisted sessions
    vi.stubEnv('VITE_APP_PASSWORD', 'newSecret456');
    expect(isAuthenticated()).toBe(false);
  });

  it('supports demo mode and full logout', () => {
    vi.stubEnv('VITE_APP_PASSWORD', 'secret123');
    enterDemoMode();
    expect(isDemoMode()).toBe(true);
    expect(hasAppAccess()).toBe(true);
    expect(isAuthenticated()).toBe(false);

    logoutSession();
    expect(isDemoMode()).toBe(false);
    expect(hasAppAccess()).toBe(false);
  });

  it('demoSupabase serves sample invoices, branches, and creates invoices in memory', async () => {
    const { data: buyers } = await demoSupabase.from('buyers').select('*').eq('active', true);
    expect(buyers.length).toBeGreaterThan(0);

    const { data: invoices } = await demoSupabase.from('invoices').select('*, lines:invoice_lines(*)');
    expect(invoices.length).toBe(4);
    expect(invoices[0].lines.length).toBeGreaterThan(0);

    const { data: created, error } = await demoSupabase.rpc('create_invoice', {
      payload: {
        invoice_date: '2026-12-15',
        buyer_id: buyers[0].id,
        buyer_name: buyers[0].name,
        buyer_gstin: buyers[0].gstin,
        buyer_state_code: '33',
        buyer_address: 'Sample Branch',
        buyer_order_no: 'PO-DEMO',
        despatched_through: 'Tempo',
        lines: [
          {
            line_no: 1,
            description: 'Demo Item',
            hsn: '3402',
            unit: 'KG',
            qty_milli: 2000,
            rate_paise: 10000,
            gst_percent: 18,
            amount_paise: 20000,
          },
        ],
      },
    });
    expect(error).toBeNull();
    expect(created.invoice_no).toMatch(/^105\//);
  });
});
