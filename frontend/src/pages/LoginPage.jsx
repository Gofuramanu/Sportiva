// src/pages/LoginPage.jsx
// P-A00: Portal Otentikasi Administrator Toko (Light & Dark Theme)
import React, { useState } from 'react';
import { authApi, createLocalDemoTokens, setAuthToken } from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State Validasi & Error (Mengacu ke wireframe P-A00: Variasi Error ERR_401)
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState(null);

  const validateForm = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email/Username wajib diisi';
    }
    if (!password.trim()) {
      errors.password = 'Kata sandi wajib diisi';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setAuthError(null);
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      // Coba login ke server backend terlebih dahulu
      const res = await authApi.login(email.trim(), password);
      if (res?.data?.token) {
        setAuthToken(res.data.token);
        onLoginSuccess(res.data.user);
        return;
      }
    } catch (err) {
      // Jika server mengembalikan 401 Kredensial tidak valid -> tampilkan ERR_401
      if (err.status === 401) {
        setAuthError({
          code: 'ERR_401',
          title: 'Kredensial tidak valid',
          message:
            'Silakan periksa kembali kombinasi email dan kata sandi Anda atau hubungi supervisor toko.',
        });
        setIsSubmitting(false);
        return;
      }

      // Fallback lokal jika server offline (untuk demo UI P-A00)
      const normalized = email.trim().toLowerCase();
      const aliasEmail =
        normalized === 'admin'
          ? 'admin@sportiva.co.id'
          : normalized === 'seller1'
          ? 'seller1@sportiva.co.id'
          : normalized === 'seller2'
          ? 'seller2@sportiva.co.id'
          : normalized;
      const demoUsers = createLocalDemoTokens();
      const matched = demoUsers.find((u) => u.email.toLowerCase() === aliasEmail);
      const validPass =
        aliasEmail === 'admin@sportiva.co.id'
          ? password === 'admin123' || password === 'AthleticGear2024!'
          : password.trim().length >= 4;
      if (matched && validPass) {
        setAuthToken(matched.token);
        onLoginSuccess(matched);
        return;
      }

      setAuthError({
        code: 'ERR_401',
        title: 'Kredensial tidak valid',
        message:
          'Silakan periksa kembali kombinasi email dan kata sandi Anda atau gunakan tombol Auto-fill evaluasi.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerErrorDemo = () => {
    setEmail('');
    setPassword('');
    setFieldErrors({
      email: 'Email/Username wajib diisi',
      password: 'Kata sandi wajib diisi',
    });
    setAuthError({
      code: 'ERR_401',
      title: 'Kredensial tidak valid',
      message:
        'Silakan periksa kembali kombinasi email dan kata sandi Anda atau hubungi supervisor toko.',
    });
  };

  const quickFillAccount = (targetEmail) => {
    setEmail(targetEmail === 'admin@sportiva.co.id' ? 'admin' : targetEmail);
    setPassword(targetEmail === 'admin@sportiva.co.id' ? 'admin123' : 'AthleticGear2024!');
    setFieldErrors({});
    setAuthError(null);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-slate-50 px-4 py-6 text-slate-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Header P-A00 */}
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-blue-600 uppercase dark:text-emerald-400">
            Screen Specification
          </p>
          <h1 className="text-base font-bold text-slate-900 dark:text-zinc-100">
            P-A00 &mdash; Portal Otentikasi Administrator Toko
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={triggerErrorDemo}
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
          >
            Simulasi State Error (401)
          </button>
        </div>
      </div>

      {/* Kartu Login Tengah */}
      <div className="mx-auto my-8 w-full max-w-md">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-[11px]">
            <span
              className={`font-semibold ${
                authError
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {authError ? '⚠ ERROR STATE VALIDATION' : '✓ FORM NORMAL STATE'}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 font-semibold ${
                authError
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
              }`}
            >
              {authError ? 'Variasi Error' : 'Default UI'}
            </span>
          </div>

          {/* Logo Sportiva */}
          <div className="mt-6 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-white shadow-sm dark:bg-zinc-950 dark:border dark:border-zinc-800">
              <svg className="h-4 w-4 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 2L3 14h7v8l10-12h-7V2z" />
              </svg>
              <span className="text-xs font-extrabold tracking-widest">SPORTIVA</span>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-zinc-100">
              Login Admin
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
              Masuk untuk mengelola katalog produk, alokasi stok cabang Yogyakarta, dan pesanan
              toko Anda.
            </p>
          </div>

          {/* Banner Alert ERR_401 */}
          {authError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 text-xs dark:border-rose-500/40 dark:bg-rose-500/10"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[11px] font-bold text-white dark:bg-rose-500">
                    !
                  </span>
                  <div>
                    <p className="font-bold text-rose-800 dark:text-rose-300">{authError.title}</p>
                    <p className="mt-0.5 leading-relaxed text-rose-700 dark:text-rose-200/90">
                      {authError.message}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                  {authError.code}
                </span>
              </div>
            </div>
          )}

          {/* Form Otentikasi */}
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Email atau Username
                </label>
                <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                  Superadmin / Store Rep
                </span>
              </div>
              <input
                type="text"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldErrors((p) => ({ ...p, email: '' }));
                }}
                placeholder="Masukkan email atau username"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none ${
                  fieldErrors.email
                    ? 'border-rose-500 bg-rose-50/40 text-slate-900 dark:border-rose-500 dark:bg-zinc-950 dark:text-zinc-100'
                    : 'border-slate-200 bg-indigo-50/60 text-slate-900 focus:border-slate-900 focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-500'
                }`}
              />
              {fieldErrors.email ? (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  &otimes; {fieldErrors.email}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-400 dark:text-zinc-500">
                  Gunakan email operasional kantor cabang yang terdaftar.
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={() => quickFillAccount('admin@sportiva.co.id')}
                  className="text-[11px] font-semibold text-blue-600 hover:underline dark:text-emerald-400 cursor-pointer"
                >
                  Lupa sandi?
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="Masukkan kata sandi"
                  className={`w-full rounded-xl border py-2.5 pr-10 pl-3.5 text-sm transition focus:outline-none ${
                    fieldErrors.password
                      ? 'border-rose-500 bg-rose-50/40 text-slate-900 dark:border-rose-500 dark:bg-zinc-950 dark:text-zinc-100'
                      : 'border-slate-200 bg-indigo-50/60 text-slate-900 focus:border-slate-900 focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Lihat atau sembunyikan kata sandi"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300 cursor-pointer"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  &otimes; {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600 dark:text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-slate-950 dark:border-zinc-700 dark:bg-zinc-950"
                />
                Ingat sesi ini (30 hari)
              </label>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                256-bit SSL
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-3 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
            >
              {isSubmitting ? 'Memverifikasi...' : 'Masuk →'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-[10px] font-semibold tracking-wider text-slate-400 uppercase dark:border-zinc-800 dark:text-zinc-500">
            <span>P-A00 &mdash; LOGIN ADMIN</span>
            <span>PRODUCTION SPEC</span>
          </div>
        </div>
      </div>

      {/* Footer Petunjuk Evaluasi (Sesuai Wireframe P-A00) */}
      <div className="mx-auto flex w-full max-w-5xl flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900/80">
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">
            Petunjuk Evaluasi Form Administrator
          </p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            Sistem otentikasi terhubung dengan JWT RBAC untuk wilayah Sleman, Kota Yogyakarta, dan Bantul.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => quickFillAccount('admin@sportiva.co.id')}
            className="rounded-xl border border-indigo-100 bg-indigo-50/80 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-indigo-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
          >
            Auto-fill Admin Yogyakarta
          </button>
          <button
            type="button"
            onClick={() => quickFillAccount('seller1@sportiva.co.id')}
            className="rounded-xl border border-indigo-100 bg-indigo-50/80 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-indigo-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
          >
            Auto-fill Seller Cabang
          </button>
        </div>
      </div>
    </div>
  );
}
