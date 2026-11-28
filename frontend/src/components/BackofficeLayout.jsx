// src/components/BackofficeLayout.jsx
import React from 'react';
import ThemeToggle from './ThemeToggle';

const MENU_ITEMS = [
  {
    id: 'P-A01',
    label: 'Dashboard',
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    id: 'P-A02',
    label: 'Produk',
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
        />
      </svg>
    ),
  },
  {
    id: 'P-A03',
    label: 'Stok',
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 10h18M5 6h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z"
        />
      </svg>
    ),
  },
  {
    id: 'P-A04',
    label: 'Pesanan',
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
        />
      </svg>
    ),
  },
];

export default function BackofficeLayout({
  activePage,
  onNavigate,
  onSwitchToShop,
  onLogout,
  currentUser,
  children,
}) {
  const userName = currentUser?.name || 'Admin User';
  const userRole = currentUser?.role || 'Administrator';
  const initials = userName
    .split(' ')
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Sidebar Navigasi Utama */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white px-4 py-6 transition-colors md:flex dark:border-zinc-800/80 dark:bg-zinc-950">
        <div>
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm dark:bg-emerald-500 dark:text-zinc-950 dark:shadow-lg dark:shadow-emerald-500/20">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 2L3 14h7v8l10-12h-7V2z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-wide text-slate-900 dark:text-zinc-100">
                SPORTIVA
              </p>
              <p className="text-[10px] font-medium tracking-widest text-slate-500 uppercase dark:text-zinc-500">
                Backoffice
              </p>
            </div>
          </div>

          <div className="mt-8">
            <p className="px-3 text-[10px] font-semibold tracking-widest text-slate-400 uppercase dark:text-zinc-500">
              Main Menu
            </p>
            <nav className="mt-2.5 space-y-1">
              {MENU_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-slate-950 font-semibold text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      {item.label}
                    </span>
                    <span className="text-[10px] opacity-60">{item.id}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Footer Info & Tombol Logout ke P-A00 */}
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-zinc-800/80 dark:bg-zinc-900/50">
            <p className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
              Sportiva Yogyakarta
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-500">
              Backoffice Console v2.4
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Logout (Portal P-A00)
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Operational Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-6 py-4 backdrop-blur transition-colors dark:border-zinc-800/80 dark:bg-zinc-950/90">
          <div className="flex items-center gap-3">
            {/* Mobile Page Switcher */}
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 md:hidden dark:border-zinc-800 dark:bg-zinc-900">
              {MENU_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                    activePage === item.id
                      ? 'bg-slate-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {item.id}
                </button>
              ))}
            </div>

            <span className="rounded-md border border-indigo-100 bg-indigo-50/80 px-2.5 py-1 text-[10px] font-bold tracking-widest text-slate-700 uppercase dark:border-zinc-800 dark:bg-zinc-900 dark:font-semibold dark:text-zinc-400">
              Operational Console
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onSwitchToShop && (
              <button
                type="button"
                onClick={onSwitchToShop}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400 cursor-pointer"
                title="Buka Storefront Customer (#/shop)"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 9l1.5-5h15L21 9M3 9h18M4 9v10a1 1 0 001 1h14a1 1 0 001-1V9M9 20v-6h6v6"
                  />
                </svg>
                <span>Toko Customer</span>
              </button>
            )}

            <ThemeToggle />

            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl border border-slate-200 bg-slate-100/90 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200/80 md:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              P-A00 Login
            </button>

            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3 dark:border-zinc-800">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-slate-900 dark:text-zinc-200">
                  {userName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-500">{userRole}</p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-xs font-bold text-white dark:border dark:border-zinc-700 dark:bg-zinc-900 dark:text-emerald-400">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-7">{children}</main>
      </div>
    </div>
  );
}
