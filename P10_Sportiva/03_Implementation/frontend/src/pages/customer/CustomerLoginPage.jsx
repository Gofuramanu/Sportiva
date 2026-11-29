import React, { useState } from 'react';

export const CUSTOMER_SESSION_KEY = 'sportiva_customer_session';

const DEMO_CUSTOMER = {
  name: 'Budi Santoso',
  email: 'customer@sportiva.co.id',
  phone: '081227889900',
};

export default function CustomerLoginPage({
  redirectHint = '',
  onSuccess,
  onCancel,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFillDemo = () => {
    setMode('login');
    setEmail('customer@sportiva.co.id');
    setPassword('AthleticGear2024!');
    setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    if (mode === 'login') {
      if (cleanEmail === 'customer@sportiva.co.id' && password !== 'AthleticGear2024!') {
        setErrorMsg('Kata sandi akun demo pelanggan tidak sesuai.');
        return;
      }

      const session = {
        name:
          cleanEmail === 'customer@sportiva.co.id'
            ? DEMO_CUSTOMER.name
            : cleanEmail.split('@')[0].replace(/[._-]/g, ' '),
        email: cleanEmail,
        phone:
          cleanEmail === 'customer@sportiva.co.id'
            ? DEMO_CUSTOMER.phone
            : '081200000000',
        role: 'customer',
        loggedInAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
      } catch {
        // Ignore storage error in restricted mode
      }
      onSuccess?.(session);
      return;
    }

    // Mode Register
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

    const session = {
      name: cleanName,
      email: cleanEmail,
      phone: phone.trim(),
      role: 'customer',
      loggedInAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage error
    }
    onSuccess?.(session);
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:bg-zinc-800 dark:text-emerald-400">
            P-C00 &bull; AKUN PELANGGAN SPORTIVA
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
            {mode === 'login' ? 'Masuk ke Akun Anda' : 'Daftar Akun Pelanggan'}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            {redirectHint
              ? 'Silakan masuk atau daftar terlebih dahulu untuk melanjutkan proses checkout pesanan Anda.'
              : 'Kelola pesanan, alamat Yogyakarta, dan riwayat pickup gerai Anda.'}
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
            Daftar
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
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@sportiva.co.id"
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
            className="w-full rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
          >
            {mode === 'login' ? 'Masuk Sekarang' : 'Buat Akun & Lanjutkan'}
          </button>
        </form>

        {/* Demo Account Helper */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold text-slate-700 dark:text-zinc-300">
                Akun Demo Pelanggan
              </p>
              <p className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">
                customer@sportiva.co.id / AthleticGear2024!
              </p>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-emerald-400 cursor-pointer"
            >
              Isi Akun Demo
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
