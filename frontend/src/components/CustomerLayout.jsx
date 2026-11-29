// src/components/CustomerLayout.jsx
import React, { useRef } from 'react';
import ThemeToggle from './ThemeToggle';

export default function CustomerLayout({
  activeNav = 'catalog',
  searchQuery = '',
  onSearchChange,
  onSearchSubmit,
  cartCount = 0,
  customerUser = null,
  onOpenLogin,
  onLogoutCustomer,
  onNavigateHome,
  onOpenCart,
  onOpenOrders,
  onSwitchToAdmin,
  breadcrumbs = [],
  children,
}) {
  const searchInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchQuery);
    } else if (onNavigateHome) {
      onNavigateHome();
    }
  };

  const navLinks = [
    { id: 'catalog', label: 'Beranda', onClick: () => onNavigateHome && onNavigateHome('Semua') },
    { id: 'categories', label: 'Kategori', onClick: () => onNavigateHome && onNavigateHome('Basket') },
    { id: 'stores', label: 'Toko', onClick: () => onNavigateHome && onNavigateHome('Semua') },
    { id: 'orders', label: 'Status Pesanan', onClick: () => (onOpenOrders ? onOpenOrders() : onNavigateHome && onNavigateHome()) },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur transition-colors dark:border-zinc-800/80 dark:bg-zinc-950/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          {/* Brand + Nav Links */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigateHome && onNavigateHome('Semua')}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm transition group-hover:scale-[1.03] dark:bg-emerald-500 dark:text-zinc-950 dark:shadow-emerald-500/20">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L3 14h7v8l10-12h-7V2z" />
                </svg>
              </div>
              <span className="text-base font-extrabold tracking-tight text-slate-950 dark:text-zinc-100">
                SPORTIVA
              </span>
            </button>

            <nav className="hidden items-center gap-5 md:flex">
              {navLinks.map((link) => {
                const isActive = activeNav === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={link.onClick}
                    className={`text-sm font-medium transition cursor-pointer ${
                      isActive
                        ? 'font-semibold text-slate-950 dark:text-emerald-400'
                        : 'text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Live Search Input */}
          <form
            onSubmit={handleSubmit}
            className="order-3 w-full md:order-2 md:max-w-md md:flex-1"
          >
            <div className="relative flex items-center">
              <svg
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400 dark:text-zinc-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                placeholder="Cari produk olahraga (contoh: Sepatu Basket, Raket, Jersey)..."
                aria-label="Cari produk olahraga"
                className="w-full rounded-xl border border-slate-200/90 bg-slate-100/80 py-2 pr-10 pl-10 text-xs text-slate-900 placeholder:text-slate-400 transition focus:border-slate-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500/60 dark:focus:bg-zinc-900"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange && onSearchChange('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-2.5 hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:inline-block dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500">
                  /
                </kbd>
              )}
            </div>
          </form>

          {/* Right Action Controls */}
          <div className="order-2 flex items-center gap-2 sm:gap-2.5 md:order-3">
            <ThemeToggle />

            {onSwitchToAdmin && (
              <button
                type="button"
                onClick={onSwitchToAdmin}
                title="Beralih ke Admin Backoffice"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                </svg>
                <span className="hidden sm:inline">Admin Backoffice</span>
              </button>
            )}

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => onOpenCart && onOpenCart()}
              aria-label={`Keranjang Belanja (${cartCount} item)`}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white shadow-sm dark:bg-emerald-500 dark:text-zinc-950">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>

            {/* Customer Auth / Profile */}
            {customerUser ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => (onOpenOrders ? onOpenOrders() : onOpenCart && onOpenCart())}
                  aria-label="Akun & Pesanan Saya"
                  title={`${customerUser.name} (${customerUser.email})`}
                  className="inline-flex h-9 items-center gap-2 rounded-full bg-slate-950 px-3 text-xs font-semibold text-white transition hover:opacity-90 dark:border dark:border-zinc-700 dark:bg-zinc-900 dark:text-emerald-400 cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <span className="hidden max-w-[100px] truncate sm:inline">{customerUser.name}</span>
                </button>
                {onLogoutCustomer && (
                  <button
                    type="button"
                    onClick={onLogoutCustomer}
                    title="Keluar Akun Pelanggan"
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    Keluar
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                {onOpenLogin && (
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-950 px-3 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
                  >
                    Masuk / Daftar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => (onOpenOrders ? onOpenOrders() : onOpenCart && onOpenCart())}
                  aria-label="Akun & Pesanan Saya"
                  title="Pesanan Saya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-emerald-400 cursor-pointer"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="mx-auto w-full max-w-7xl px-4 pt-5 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 && (
                    <svg className="h-3 w-3 text-slate-400 dark:text-zinc-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                  {crumb.onClick && !isLast ? (
                    <button
                      type="button"
                      onClick={crumb.onClick}
                      className="transition hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className={isLast ? 'font-semibold text-slate-900 dark:text-zinc-100' : ''}>
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200/80 bg-white/70 transition-colors dark:border-zinc-800/80 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13 2L3 14h7v8l10-12h-7V2z" />
                  </svg>
                </div>
                <span className="text-sm font-extrabold tracking-tight text-slate-950 dark:text-zinc-100">
                  SPORTIVA
                </span>
              </div>
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
                Penyedia peralatan olahraga terlengkap di Indonesia. Berkualitas, terpercaya, dan tersebar di berbagai kota termasuk Yogyakarta, Sleman, dan Bantul.
              </p>
              <p className="mt-4 text-[11px] text-slate-400 dark:text-zinc-500">
                © 2026 Sportiva Indonesia. Seluruh hak cipta dilindungi.
              </p>
            </div>

            <div className="md:col-span-2">
              <p className="text-[11px] font-bold tracking-wider text-slate-900 uppercase dark:text-zinc-200">
                Perusahaan
              </p>
              <ul className="mt-3 space-y-2 text-xs text-slate-500 dark:text-zinc-400">
                <li>Tentang Kami</li>
                <li>Karir</li>
                <li>Kontak</li>
                <li>Blog</li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <p className="text-[11px] font-bold tracking-wider text-slate-900 uppercase dark:text-zinc-200">
                Bantuan
              </p>
              <ul className="mt-3 space-y-2 text-xs text-slate-500 dark:text-zinc-400">
                <li>FAQ</li>
                <li>Pengiriman</li>
                <li>Pengembalian</li>
                <li>Status Pesanan</li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="text-[11px] font-bold tracking-wider text-slate-900 uppercase dark:text-zinc-200">
                Ikuti Kami
              </p>
              <div className="mt-3 flex items-center gap-2">
                {['Instagram', 'Website', 'Chat', 'YouTube'].map((label, idx) => (
                  <span
                    key={label}
                    aria-label={label}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                  >
                    {idx === 0 && (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="2" y="2" width="20" height="20" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                      </svg>
                    )}
                    {idx === 1 && (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                      </svg>
                    )}
                    {idx === 2 && (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                      </svg>
                    )}
                    {idx === 3 && (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-[11px] text-slate-400 dark:border-zinc-800/80 dark:text-zinc-500">
            <div className="flex items-center gap-5">
              <span>Kebijakan Privasi</span>
              <span>Syarat &amp; Ketentuan</span>
            </div>
            <span>Sportiva E-Commerce Platform v2.4</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
