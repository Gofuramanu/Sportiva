import React, { useState } from 'react';
import { authApi, createLocalDemoTokens, setAuthToken } from '../../services/api';

export const CUSTOMER_SESSION_KEY = 'sportiva_customer_session';

const OFFLINE_DEMO_ACCOUNTS = {
  admin: { email: 'admin@sportiva.co.id', password: 'admin123', name: 'Admin Sportiva', role: 'Admin', phone: '0274551201', id: 4 },
  'admin@sportiva.co.id': { email: 'admin@sportiva.co.id', password: 'admin123', name: 'Admin Sportiva', role: 'Admin', phone: '0274551201', id: 4 },
  customer: { email: 'customer@sportiva.co.id', password: 'cuss123', name: 'Pelanggan Sportiva', role: 'Customer', phone: '081227889900', id: 3 },
  'customer@sportiva.co.id': { email: 'customer@sportiva.co.id', password: 'cuss123', name: 'Pelanggan Sportiva', role: 'Customer', phone: '081227889900', id: 3 },
  seller1: { email: 'seller1@sportiva.co.id', password: 'AthleticGear2024!', name: 'Seller Pemilik (ID 1)', role: 'Seller', phone: '081200000001', id: 1 },
  'seller1@sportiva.co.id': { email: 'seller1@sportiva.co.id', password: 'AthleticGear2024!', name: 'Seller Pemilik (ID 1)', role: 'Seller', phone: '081200000001', id: 1 },
};

export default function CustomerLoginPage({
  redirectHint = '',
  onSuccess,
  onAdminLogin,
  onCancel,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFillAccount = (userInput, passInput) => {
    setMode('login');
    setIdentifier(userInput);
    setPassword(passInput);
    setErrorMsg('');
  };

  const saveCustomerSession = (user, token = '') => {
    setAuthToken('');
    const session = {
      id: user.id || null,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: 'customer',
      token,
      loggedInAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage error in restricted mode
    }
    return session;
  };

  const routeAuthenticatedUser = (user, token = '') => {
    const normalizedRole = String(user?.role || 'Customer').toLowerCase();
    if (normalizedRole === 'admin' || normalizedRole === 'seller') {
      try {
        localStorage.removeItem(CUSTOMER_SESSION_KEY);
      } catch {
        // Ignore storage error
      }
      if (token) setAuthToken(token);
      onAdminLogin?.(user);
      return;
    }

    const session = saveCustomerSession(user, token);
    onSuccess?.(session);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');

    const cleanIdentifier = identifier.trim().toLowerCase();
    if (mode === 'login') {
      if (!cleanIdentifier) {
        setErrorMsg('Masukkan username atau email Anda.');
        return;
      }
    } else {
      if (!cleanIdentifier || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanIdentifier)) {
        setErrorMsg('Masukkan alamat email yang valid untuk pendaftaran.');
        return;
      }
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    if (mode === 'register') {
      const cleanName = name.trim();
      const digitsPhone = phone.replace(/\D/g, '');
      if (cleanName.length < 3) {
        setErrorMsg('Nama lengkap minimal 3 karakter.');
        return;
      }
      if (digitsPhone.length < 10) {
        setErrorMsg('Nomor telepon / WhatsApp minimal 10 digit.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await authApi.login(cleanIdentifier, password)
          : await authApi.register({
              name: name.trim(),
              email: cleanIdentifier,
              phone: phone.trim(),
              password,
            });

      if (res?.data?.user) {
        routeAuthenticatedUser(res.data.user, res.data.token || '');
        return;
      }
    } catch (err) {
      if (err && err.code !== 'NETWORK_ERROR' && err.status > 0) {
        setErrorMsg(err.message || 'Kredensial tidak valid.');
        setIsSubmitting(false);
        return;
      }

      // Fallback offline (misalnya saat berjalan di Vercel tanpa server lokal port 4000)
      if (mode === 'login') {
        const matchedDemo = OFFLINE_DEMO_ACCOUNTS[cleanIdentifier];
        if (matchedDemo) {
          if (password !== matchedDemo.password) {
            setErrorMsg('Kata sandi tidak sesuai.');
            setIsSubmitting(false);
            return;
          }
          const tokens = createLocalDemoTokens();
          const tokenObj = tokens.find((t) => t.email === matchedDemo.email);
          routeAuthenticatedUser(matchedDemo, tokenObj?.token || 'offline-demo-token');
          return;
        }

        if (cleanIdentifier.includes('@')) {
          const session = saveCustomerSession({
            name: cleanIdentifier.split('@')[0].replace(/[._-]/g, ' '),
            email: cleanIdentifier,
            phone: '',
            role: 'Customer',
          });
          onSuccess?.(session);
          return;
        }

        setErrorMsg('Username tidak ditemukan. Gunakan "admin" atau "customer".');
        setIsSubmitting(false);
        return;
      }

      const session = saveCustomerSession({
        name: name.trim(),
        email: cleanIdentifier,
        phone: phone.trim(),
        role: 'Customer',
      });
      onSuccess?.(session);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:bg-zinc-800 dark:text-emerald-400">
            PORTAL AUTENTIKASI SPORTIVA
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
            {mode === 'login' ? 'Masuk ke Sportiva' : 'Daftar Akun Pelanggan'}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            {redirectHint
              ? 'Silakan masuk atau daftar terlebih dahulu untuk melanjutkan proses checkout pesanan Anda.'
              : 'Masuk sebagai Pelanggan untuk berbelanja atau Admin Toko untuk mengelola sistem.'}
          </p>
        </div>

        {/* Tab Masuk / Daftar */}
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-zinc-950">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-slate-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-slate-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            Daftar Pelanggan
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 081227889900"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
              {mode === 'login' ? 'Username atau Email' : 'Email'}
            </label>
            <input
              type={mode === 'login' ? 'text' : 'email'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={mode === 'login' ? 'admin / customer / email' : 'nama@email.com'}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Kata Sandi
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-16 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
              >
                {showPassword ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
          >
            {isSubmitting
              ? 'Memproses...'
              : mode === 'login'
              ? 'Masuk Sekarang'
              : 'Buat Akun & Lanjutkan'}
          </button>
        </form>

        {/* Quick Demo Credentials (Admin vs Customer) */}
        <div className="mt-5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/70">
          <p className="text-[11px] font-bold text-slate-700 dark:text-zinc-300">
            Akun Uji Coba Cepat (Pilih Peran)
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleFillAccount('admin', 'admin123')}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-2 text-left transition hover:bg-indigo-100 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 cursor-pointer"
            >
              <span className="block text-[11px] font-bold text-indigo-700 dark:text-sky-400">
                Akun Admin Toko
              </span>
              <span className="font-mono text-[10px] text-slate-600 dark:text-zinc-400">
                admin / admin123
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleFillAccount('customer', 'cuss123')}
              className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-2 text-left transition hover:bg-blue-100 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 cursor-pointer"
            >
              <span className="block text-[11px] font-bold text-blue-700 dark:text-emerald-400">
                Akun Customer
              </span>
              <span className="font-mono text-[10px] text-slate-600 dark:text-zinc-400">
                customer / cuss123
              </span>
            </button>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-4 w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
          >
            &larr; Kembali ke Katalog
          </button>
        )}
      </div>
    </div>
  );
}
