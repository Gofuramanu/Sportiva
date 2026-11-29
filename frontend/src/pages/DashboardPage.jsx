// src/pages/DashboardPage.jsx
// P-A01: Dashboard Admin (Overview Metrik & Pesanan Terbaru — Light & Dark Theme)
import React, { useState, useMemo } from 'react';
import { ORDER_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from '../data/adminMockData';

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);

export default function DashboardPage({
  orders = [],
  productCount = 120,
  totalStock = 450,
  onNavigate,
  onInspectOrder,
}) {
  const [statusFilter, setStatusFilter] = useState('Semua');

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.orderStatus === 'Menunggu' || o.orderStatus === 'Diproses').length,
    [orders]
  );

  const completedRate = useMemo(() => {
    if (!orders.length) return 98.5;
    const finished = orders.filter((o) => o.orderStatus !== 'Dibatalkan').length;
    return Math.round((finished / orders.length) * 1000) / 10;
  }, [orders]);

  const displayedOrders = useMemo(() => {
    if (statusFilter === 'Semua') return orders.slice(0, 4);
    return orders.filter((o) => o.orderStatus === statusFilter).slice(0, 4);
  }, [orders, statusFilter]);

  return (
    <div className="space-y-7">
      {/* Header P-A01 */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              Dashboard Admin
            </h1>
            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-indigo-700 uppercase dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
              Live System
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Selamat datang, Admin Sportiva &mdash; ringkasan operasional dan transaksi wilayah Yogyakarta.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('P-A02')}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
          >
            + Kelola Produk
          </button>
          <button
            type="button"
            onClick={() => onNavigate('P-A04')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
          >
            Lihat Semua Pesanan &rarr;
          </button>
        </div>
      </div>

      {/* 4 Kartu KPI Utama (Mengacu Wireframe P-A01) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Produk */}
        <button
          type="button"
          onClick={() => onNavigate('P-A02')}
          className="rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition hover:border-slate-300 dark:border-zinc-800/90 dark:bg-zinc-900/80 dark:hover:border-zinc-700 cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Total Produk
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-zinc-100">
                {productCount}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              +12
            </span>
            <span className="text-slate-500 dark:text-zinc-400">bulan ini</span>
          </div>
        </button>

        {/* Total Stok */}
        <button
          type="button"
          onClick={() => onNavigate('P-A03')}
          className="rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition hover:border-slate-300 dark:border-zinc-800/90 dark:bg-zinc-900/80 dark:hover:border-zinc-700 cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Total Stok
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-zinc-100">
                {totalStock}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M5 6h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z" />
              </svg>
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-500 dark:text-zinc-400">
            <span className="text-blue-600 dark:text-indigo-400">&bull;</span> Di 5 Gerai &amp; Gudang DIY
          </p>
        </button>

        {/* Total Pesanan */}
        <button
          type="button"
          onClick={() => onNavigate('P-A04')}
          className="rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition hover:border-slate-300 dark:border-zinc-800/90 dark:bg-zinc-900/80 dark:hover:border-zinc-700 cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Total Pesanan
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-zinc-100">
                {orders.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              {completedRate}%
            </span>
            <span className="text-slate-500 dark:text-zinc-400">Terselesaikan</span>
          </div>
        </button>

        {/* Pesanan Perlu Diproses */}
        <button
          type="button"
          onClick={() => onNavigate('P-A04')}
          className="rounded-2xl border border-rose-200/90 bg-white p-5 text-left shadow-xs transition hover:border-rose-300 dark:border-rose-500/30 dark:bg-zinc-900/80 cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-rose-600 uppercase dark:text-rose-400">
                Pesanan Perlu Diproses
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-zinc-100">
                {pendingOrdersCount}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400">
              <span className="text-base font-extrabold">!</span>
            </div>
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            &bull; Perlu Tindakan Cepat
          </p>
        </button>
      </div>

      {/* Tabel Pesanan Terbaru (Mengacu Wireframe P-A01) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/80">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-slate-900 dark:bg-emerald-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              Pesanan Terbaru
            </h2>
            <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              Real-time sync
            </span>
          </div>

          <select
            aria-label="Filter Pesanan Terbaru"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-indigo-100 bg-indigo-50/80 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="Semua">Filter: Semua</option>
            <option value="Menunggu">Status: Menunggu</option>
            <option value="Diproses">Status: Diproses</option>
            <option value="Dikirim">Status: Dikirim</option>
            <option value="Siap Diambil">Status: Siap Diambil</option>
            <option value="Selesai">Status: Selesai</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-100/75 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-6 py-3.5">Nomor Pesanan</th>
                <th className="px-4 py-3.5">Tanggal</th>
                <th className="px-4 py-3.5">Pelanggan</th>
                <th className="px-4 py-3.5">Total Pembayaran</th>
                <th className="px-4 py-3.5">Status Pembayaran</th>
                <th className="px-4 py-3.5">Status Pesanan</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm dark:divide-zinc-800/70">
              {displayedOrders.map((order) => {
                const payCfg = PAYMENT_STATUS_CONFIG[order.paymentStatus] || PAYMENT_STATUS_CONFIG.Menunggu;
                const ordCfg = ORDER_STATUS_CONFIG[order.orderStatus] || ORDER_STATUS_CONFIG.Menunggu;
                return (
                  <tr key={order.id} className="transition-colors hover:bg-slate-50/90 dark:hover:bg-zinc-800/35">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900 dark:text-zinc-100">
                      <span className="mr-1.5 text-blue-600 dark:text-emerald-400">#</span>
                      {String(order.orderNumber || order.id).replace('#', '')}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500 dark:text-zinc-400">{order.date}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-bold text-indigo-700 dark:bg-zinc-800 dark:text-zinc-200">
                          {order.initials}
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-zinc-200">
                          {order.customerName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-bold text-slate-900 dark:text-zinc-100">
                      {formatIDR(order.total)}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${payCfg.badgeClass}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${payCfg.dotClass}`} />
                        {payCfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${ordCfg.badgeClass}`}>
                        {ordCfg.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (onInspectOrder) onInspectOrder(order.id);
                          onNavigate('P-A04');
                        }}
                        className="rounded-lg border border-indigo-100 bg-indigo-50/80 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-indigo-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/60 px-6 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/40">
          <span className="text-slate-500 dark:text-zinc-400">
            Menampilkan {displayedOrders.length} pesanan terbaru dari total {orders.length} transaksi
          </span>
          <button
            type="button"
            onClick={() => onNavigate('P-A04')}
            className="font-semibold text-blue-600 hover:underline dark:text-emerald-400 cursor-pointer"
          >
            Buka Manajemen Pesanan &rsaquo;
          </button>
        </div>
      </div>
    </div>
  );
}
