import React, { useEffect, useState, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Bills from './pages/Bills.jsx';
import Login from './pages/Login.jsx';
import PwaUpdateBanner from './components/PwaUpdateBanner.jsx';
import { initKeepAlive } from './lib/keepAlive.js';
import { checkAndNotifyGstReminders } from './lib/gstReminders.js';
import { subscribeToPushNotifications } from './lib/pushSubscription.js';
import { hasAppAccess, isAuthenticated, enterDemoMode, subscribeAuthChange } from './lib/auth.js';
import { resetDemoStore } from './lib/demoData.js';

// Lazy-load secondary routes so initial load on low-RAM / older Android phones stays fast and lightweight
const NewBill = React.lazy(() => import('./pages/NewBill.jsx'));
const BillView = React.lazy(() => import('./pages/BillView.jsx'));
const Reports = React.lazy(() => import('./pages/Reports.jsx'));
const More = React.lazy(() => import('./pages/More.jsx'));
const Settings = React.lazy(() => import('./pages/Settings.jsx'));
const Buyers = React.lazy(() => import('./pages/Buyers.jsx'));
const Items = React.lazy(() => import('./pages/Items.jsx'));
const ItemImport = React.lazy(() => import('./pages/ItemImport.jsx'));
const MonthlyReportImport = React.lazy(() => import('./pages/MonthlyReportImport.jsx'));
const NumberingSettings = React.lazy(() => import('./pages/NumberingSettings.jsx'));

// Dev-only route for fixture and print layout testing (excluded in production build)
const DevPrintSample = import.meta.env.DEV
  ? React.lazy(() => import('./pages/DevPrintSample.jsx'))
  : null;

function RouteFallback() {
  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
      Loading page...
    </div>
  );
}

function DemoEntry() {
  const navigate = useNavigate();
  useEffect(() => {
    resetDemoStore();
    enterDemoMode();
    navigate('/', { replace: true });
  }, [navigate]);
  return <RouteFallback />;
}

export default function App() {
  const [authorized, setAuthorized] = useState(() => hasAppAccess());

  useEffect(() => {
    return subscribeAuthChange(() => {
      setAuthorized(hasAppAccess());
    });
  }, []);

  useEffect(() => {
    if (!authorized) return;

    // 1. Sleeper protection: ping database so Supabase never auto-pauses (live mode only)
    initKeepAlive();
    // 2. GST Reminders: check for 8th & 19th monthly reminders
    checkAndNotifyGstReminders();
    // 3. Keep background Web Push subscription active and synced with Supabase (live mode only)
    try {
      if (
        isAuthenticated() &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        subscribeToPushNotifications().catch(() => {});
      }
    } catch {
      // Ignore Notification access errors on older WebViews
    }
  }, [authorized]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <PwaUpdateBanner />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Public Demo Entry Link (for resume / portfolio showcase) */}
            <Route path="/demo" element={<DemoEntry />} />

            {!authorized ? (
              <>
                <Route path="/login" element={<Login />} />
                <Route path="*" element={<Login />} />
              </>
            ) : (
              <>
                {/* Main App Routes inside AppShell */}
                <Route path="/" element={<AppShell />}>
                  <Route index element={<Bills />} />
                  <Route path="bills" element={<Bills />} />
                  <Route path="new" element={<NewBill key="new" />} />
                  <Route path="bills/:id" element={<BillView />} />
                  <Route path="bills/:id/edit" element={<NewBill key="edit" />} />
                  <Route path="reports" element={<Reports />} />
                  <Route path="more" element={<More />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="settings/numbering" element={<NumberingSettings />} />
                  <Route path="buyers" element={<Buyers />} />
                  <Route path="items" element={<Items />} />
                  <Route path="items/import" element={<ItemImport />} />
                  <Route path="reports/import" element={<MonthlyReportImport />} />
                </Route>

                {/* Dev-only route for A4 invoice print/PDF test fixtures */}
                {import.meta.env.DEV && DevPrintSample && (
                  <Route
                    path="/dev/print-sample"
                    element={
                      <Suspense fallback={<div className="p-8 text-center font-bold">Loading print fixtures...</div>}>
                        <DevPrintSample />
                      </Suspense>
                    }
                  />
                )}

                <Route path="/login" element={<Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            )}
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
