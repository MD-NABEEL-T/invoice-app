import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import PwaInstallPrompt from './PwaInstallPrompt.jsx';
import { getStoredTheme, applyTheme } from '../lib/theme.js';
import { getGstReminder } from '../lib/gstReminders.js';
import { isDemoMode, logoutSession } from '../lib/auth.js';

export default function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const inDemo = isDemoMode();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [gstReminder] = useState(() => getGstReminder());
  const [reminderDismissed, setReminderDismissed] = useState(false);

  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleExitDemo = () => {
    logoutSession();
    navigate('/login', { replace: true });
  };

  const navItems = [
    {
      to: '/',
      label: 'Bills',
      match: (p) => p === '/' || p.startsWith('/bills'),
      icon: (
        <svg className="w-7 h-7" width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      to: '/new',
      label: 'New Bill',
      match: (p) => p.startsWith('/new'),
      icon: (
        <svg className="w-7 h-7" width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
        </svg>
      ),
    },
    {
      to: '/reports',
      label: 'Reports',
      match: (p) => p.startsWith('/reports'),
      icon: (
        <svg className="w-7 h-7" width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      to: '/more',
      label: 'More',
      match: (p) =>
        p.startsWith('/more') ||
        p.startsWith('/buyers') ||
        p.startsWith('/items') ||
        p.startsWith('/settings'),
      icon: (
        <svg className="w-7 h-7" width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-slate-900 text-white shadow-md border-b-2 border-slate-950 px-4 py-2.5 sm:px-6 no-print">
        <div className="max-w-4xl lg:max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <img
              src="/KhansaEnterprises.jpg"
              alt="App Logo"
              className="w-9 h-9 rounded-xl object-contain bg-white border border-slate-700 shadow-sm p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black tracking-wide leading-tight uppercase truncate">
                {inDemo ? 'Apex Supplies (Demo)' : 'Khansa Enterprises'}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-300 font-medium truncate">
                {inDemo ? 'Interactive Portfolio Demo' : 'GST Invoicing App'}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Bar (Visible on Laptops and Tablets, replaces bottom bar) */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5" aria-label="Desktop Navigation">
            {navItems.map((item) => {
              const isActive = item.match(location.pathname);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                    isActive
                      ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-600'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <span className="w-4 h-4 shrink-0 flex items-center">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {inDemo ? (
            <button
              type="button"
              onClick={handleExitDemo}
              className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition cursor-pointer shrink-0"
            >
              Exit Demo
            </button>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700 shrink-0">
              TN Intra-State
            </span>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-4xl lg:max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-28 md:pb-10">
        {inDemo && (
          <div className="p-3 mb-4 rounded-xl bg-amber-50 border-2 border-amber-400 text-amber-950 font-bold text-xs flex flex-wrap items-center justify-between gap-2 no-print shadow-sm">
            <span>
              Demo Mode: Showing sample data only. Real business records are hidden.
            </span>
            <button
              type="button"
              onClick={handleExitDemo}
              className="px-3 py-1 rounded-lg bg-slate-900 text-white font-black text-[11px] hover:bg-slate-800 cursor-pointer"
            >
              Sign In to Live App
            </button>
          </div>
        )}

        {!isOnline && (
          <div
            role="alert"
            className="p-3 mb-4 rounded-xl bg-amber-100 border-2 border-amber-500 text-amber-950 font-bold text-xs flex items-center space-x-2 no-print shadow-sm"
          >
            <span>📡</span>
            <span>You are currently offline. Viewing cached app data.</span>
          </div>
        )}

        {/* GST Reminder Notification Banner (Active on 8th-11th for GSTR-1 and 19th-20th for GSTR-3B) */}
        {gstReminder && !reminderDismissed && (
          <div
            className={`mb-4 rounded-2xl border-2 p-3.5 shadow-sm transition relative no-print ${
              gstReminder.urgency === 'urgent'
                ? 'bg-red-50 border-red-400 text-red-950'
                : 'bg-amber-50 border-amber-400 text-amber-950'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start space-x-2.5 min-w-0">
                <span className="text-xl mt-0.5 shrink-0" role="img" aria-label="Reminder Bell">
                  {gstReminder.urgency === 'urgent' ? '🚨' : '🔔'}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider ${
                        gstReminder.urgency === 'urgent'
                          ? 'bg-red-600 text-white'
                          : 'bg-amber-600 text-white'
                      }`}
                    >
                      {gstReminder.badge}
                    </span>
                    <h3 className="text-sm font-black truncate">{gstReminder.title}</h3>
                  </div>
                  <p className="text-xs font-semibold mt-1 leading-snug">{gstReminder.message}</p>
                  <div className="mt-2">
                    <Link
                      to={gstReminder.actionUrl}
                      className={`text-xs font-black px-3 py-1 rounded-xl text-white inline-block shadow-sm ${
                        gstReminder.urgency === 'urgent'
                          ? 'bg-red-700 hover:bg-red-800'
                          : 'bg-amber-700 hover:bg-amber-800'
                      }`}
                    >
                      {gstReminder.actionLabel} &rarr;
                    </Link>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReminderDismissed(true)}
                className="text-slate-500 hover:text-slate-800 font-black text-lg p-1 shrink-0 cursor-pointer"
                aria-label="Dismiss reminder"
              >
                &times;
              </button>
            </div>
          </div>
        )}

        <PwaInstallPrompt />
        <Outlet />
      </main>

      {/* Bottom Navigation Bar (Mobile Phones Only, hidden on laptops and tablets) */}
      <nav
        aria-label="Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t-2 border-slate-300 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)] no-print"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-4 h-20">
          {navItems.map((item) => {
            const isActive = item.match(location.pathname);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`min-h-[48px] flex flex-col items-center justify-center py-1.5 transition-colors ${
                  isActive
                    ? 'text-slate-950 font-black'
                    : 'text-slate-600 font-semibold hover:text-slate-900'
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition ${
                    isActive ? 'bg-slate-200 text-slate-950' : 'text-slate-600'
                  }`}
                >
                  {item.icon}
                </div>
                <span className={`text-xs mt-0.5 tracking-tight ${isActive ? 'font-black' : 'font-medium'}`}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
