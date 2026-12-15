import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  verifyAndPersistLogin,
  enterDemoMode,
} from '../lib/auth.js';
import { resetDemoStore } from '../lib/demoData.js';

export default function Login() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = verifyAndPersistLogin(password);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    navigate('/', { replace: true });
  };

  const handleEnterDemo = () => {
    resetDemoStore();
    enterDemoMode();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl border-2 border-slate-300 shadow-xl p-6 sm:p-8 space-y-6">
        {/* App Identity Header */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <img
            src="/KhansaEnterprises.jpg"
            alt="Khansa Enterprises Logo"
            className="w-16 h-16 rounded-2xl object-contain bg-white border-2 border-slate-200 shadow-sm p-1"
          />
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
              Khansa Enterprises
            </h1>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              GST Invoicing &amp; Billing App
            </p>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-400 text-red-900 text-sm font-bold text-center"
          >
            {errorMsg}
          </div>
        )}

        {/* Password Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="appPassword" className="block text-sm font-black text-slate-900 mb-1.5">
              Access Password
            </label>
            <div className="relative">
              <input
                id="appPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter app password"
                className="w-full min-h-[52px] pl-4 pr-16 py-3 rounded-2xl border-2 border-slate-400 bg-white text-slate-900 text-base font-bold focus:outline-none focus:border-slate-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl text-xs font-black text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-1.5">
              Once unlocked, this device stays signed in automatically.
            </p>
          </div>

          <button
            type="submit"
            className="w-full min-h-[54px] px-6 py-3 rounded-2xl btn-brand text-white font-black text-base shadow-md hover:opacity-95 active:scale-[0.99] transition cursor-pointer"
          >
            Unlock &amp; Stay Logged In
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200"></div>
          <span className="shrink mx-3 text-[11px] font-black uppercase tracking-wider text-slate-400">
            Portfolio / Preview
          </span>
          <div className="flex-grow border-t border-slate-200"></div>
        </div>

        {/* Live Demo Mode Button for Resume Showcase */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleEnterDemo}
            className="w-full min-h-[50px] px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm shadow-sm transition active:scale-[0.99] cursor-pointer flex items-center justify-center space-x-2"
          >
            <span>Try Live Demo (Sample Data)</span>
            <span>&rarr;</span>
          </button>
          <p className="text-[11px] text-center text-slate-500 font-medium leading-snug">
            Explore bill creation, A4 PDF export, and GST reports with fictional sample data. Live business records remain private.
          </p>
        </div>
      </div>
    </div>
  );
}
