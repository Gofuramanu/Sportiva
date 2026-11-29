// src/pages/OrderManagementPage.jsx
// P-A04: Manajemen Pesanan (Status Pesanan, Update Resi, Protokol Dispatch — Light & Dark Theme)
import React, { useState, useMemo, useEffect } from 'react';
import {
  ORDER_STATUS_CONFIG,
  PAYMENT_STATUS_CONFIG,
  DISPATCH_PROTOCOL_STEPS,
} from '../data/adminMockData';

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);

export default function OrderManagementPage({
  orders,
  setOrders,
  focusedOrderId = null,
  onClearFocusedOrder,
  onPersistOrderUpdate,
  onRefreshOrders,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Detail & Dispatch Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editOrderStatus, setEditOrderStatus] = useState('');
  const [editPaymentStatus, setEditPaymentStatus] = useState('');
  const [editTrackingNumber, setEditTrackingNumber] = useState('');
  const [editCourier, setEditCourier] = useState('');
  const [modalError, setModalError] = useState('');
  const [protocolChecks, setProtocolChecks] = useState({
    barcode: true,
    waybill: true,
    handover: false,
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [localToast, setLocalToast] = useState(null);

  const showToast = (title, message) => {
    setLocalToast({ id: Date.now(), title, message });
    setTimeout(() => setLocalToast(null), 3500);
  };

  // Jika diarahkan dari P-A01 (tombol Detail pada pesanan tertentu), langsung buka modalnya
  useEffect(() => {
    if (focusedOrderId) {
      const target = orders.find((o) => o.id === focusedOrderId);
      if (target) {
        openDetailModal(target);
      }
      if (onClearFocusedOrder) onClearFocusedOrder();
    }
  }, [focusedOrderId, orders, onClearFocusedOrder]);

  const openDetailModal = (order) => {
    setSelectedOrder(order);
    setEditOrderStatus(order.orderStatus);
    setEditPaymentStatus(order.paymentStatus);
    setEditTrackingNumber(order.trackingNumber || '');
    setEditCourier(order.courier || 'JNE Express REG');
    setModalError('');
  };

  const isPickupOrder = (order) =>
    order?.fulfillment === 'pickup' || (order?.courier || '').toLowerCase().includes('pickup');

  const getAllowedOrderStatuses = (order) => {
    if (!order) return [];
    const current = order.orderStatus;
    let next = ORDER_STATUS_CONFIG[current]?.nextStatuses || [];
    if (current === 'Diproses') {
      next = isPickupOrder(order) ? ['Siap Diambil', 'Dibatalkan'] : ['Dikirim', 'Dibatalkan'];
    }
    return [current, ...next];
  };

  // KPI Dinamis (Sesuai Wireframe P-A04)
  const kpi = useMemo(() => {
    const perluKirim = orders.filter(
      (o) => o.orderStatus === 'Menunggu' || o.orderStatus === 'Diproses'
    ).length;
    const tungguBayar = orders.filter((o) => o.paymentStatus === 'Menunggu').length;
    const totalOmzet = orders
      .filter((o) => o.paymentStatus === 'Lunas')
      .reduce((acc, o) => acc + (Number(o.total) || 0), 0);

    return {
      baru: orders.length,
      perluKirim,
      tungguBayar,
      omzetFormatted: formatIDR(totalOmzet),
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const orderCode = String(order.orderNumber || order.id || '').toLowerCase();
      const matchSearch =
        !q ||
        orderCode.includes(q) ||
        String(order.customerName || '').toLowerCase().includes(q) ||
        String(order.city || '').toLowerCase().includes(q);
      const matchOrder = !orderStatusFilter || order.orderStatus === orderStatusFilter;
      const matchPay = !paymentStatusFilter || order.paymentStatus === paymentStatusFilter;
      return matchSearch && matchOrder && matchPay;
    });
  }, [orders, searchQuery, orderStatusFilter, paymentStatusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, safePage]);

  const handleSaveOrderUpdate = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    const allowedStatuses = getAllowedOrderStatuses(selectedOrder);
    if (!allowedStatuses.includes(editOrderStatus)) {
      setModalError(
        `Transisi status tidak valid (UC-12 E1): pesanan berstatus "${selectedOrder.orderStatus}" tidak dapat langsung diubah ke "${editOrderStatus}".`
      );
      return;
    }

    if (
      editPaymentStatus !== 'Lunas' &&
      ['Diproses', 'Dikirim', 'Siap Diambil', 'Selesai'].includes(editOrderStatus)
    ) {
      setModalError(
        `Pembayaran belum lunas (NFR-03): status pembayaran "${editPaymentStatus}" tidak diizinkan masuk ke tahap "${editOrderStatus}".`
      );
      return;
    }

    const pickup = isPickupOrder(selectedOrder);
    if (!pickup && editOrderStatus === 'Dikirim' && !editTrackingNumber.trim()) {
      setModalError('Nomor resi pengiriman wajib diisi sebelum mengubah status menjadi Dikirim.');
      return;
    }

    const payload = {
      orderStatus: editOrderStatus,
      paymentStatus: editPaymentStatus,
      trackingNumber: pickup ? '' : editTrackingNumber.trim(),
      courier: editCourier,
    };

    try {
      if (onPersistOrderUpdate) {
        await onPersistOrderUpdate(selectedOrder.id, payload);
      }
    } catch (err) {
      if (err && err.code !== 'NETWORK_ERROR' && err.status > 0) {
        setModalError(err.message || 'Gagal memperbarui status pesanan di server.');
        return;
      }
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === selectedOrder.id ? { ...o, ...payload } : o))
    );

    showToast(
      'Pesanan Diperbarui',
      `${selectedOrder.orderNumber || selectedOrder.id} (${selectedOrder.customerName}) diperbarui ke status "${editOrderStatus}".`
    );
    setModalError('');
    setSelectedOrder(null);
  };

  const handleExportCsv = () => {
    const headers = ['Nomor Pesanan', 'Tanggal', 'Pelanggan', 'Kota', 'Total', 'Status Pembayaran', 'Status Pesanan', 'Resi'];
    const rows = filteredOrders.map((o) => [
      o.orderNumber || o.id,
      o.date,
      `"${o.customerName}"`,
      `"${o.city}"`,
      o.total,
      o.paymentStatus,
      o.orderStatus,
      o.trackingNumber || '-',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', 'pesanan-sportiva.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Ekspor Berhasil', `Laporan ${filteredOrders.length} pesanan diunduh sebagai CSV.`);
  };

  const handleSyncOrders = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      await onRefreshOrders?.();
      showToast('Sinkronisasi Pesanan', 'Daftar pesanan & status terbaru berhasil dimuat dari database.');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Kartu KPI Atas (Sesuai Wireframe P-A04) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/80">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Pesanan Aktif (24 Jam)
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-zinc-100">
                {kpi.baru}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
          </div>
          <p className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            &#8599; +14.2% vs kemarin
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/80">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Perlu Pengiriman
              </p>
              <p className="mt-2 text-3xl font-extrabold text-blue-600 dark:text-sky-400">
                {kpi.perluKirim}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1" />
              </svg>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400">
            Menunggu proses &amp; input resi
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/80">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Menunggu Pembayaran
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-amber-300">
                {kpi.tungguBayar}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-slate-700 dark:bg-zinc-800 dark:text-amber-300">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400">
            Kedaluwarsa dlm &lt; 2 jam
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/80">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Total Omzet Lunas
              </p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-emerald-400">
                {kpi.omzetFormatted}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-slate-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
          </div>
          <p className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            &#10003; 99.1% Sukses
          </p>
        </div>
      </div>

      {/* Header Manajemen Pesanan */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-zinc-800/90 dark:bg-zinc-900/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              Manajemen Pesanan
            </h1>
            <span className="rounded-md bg-slate-950 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase dark:bg-emerald-500/15 dark:text-emerald-300">
              Live Sync
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Pantau dan kelola pesanan pelanggan Sportiva, alur ekspedisi, dan pickup gerai secara terpusat.
          </p>
        </div>

        <button
          type="button"
          disabled={isSyncing}
          onClick={handleSyncOrders}
          className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/80 px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-indigo-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 cursor-pointer"
        >
          <svg
            className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Resi'}
        </button>
      </div>

      {/* Filter & Pencarian */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/80">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <svg
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nomor pesanan, nama pelanggan, atau kota..."
              className="w-full rounded-xl border border-slate-200/80 bg-slate-100/80 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-emerald-500"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter Status Pesanan"
              value={orderStatusFilter}
              onChange={(e) => {
                setOrderStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-slate-200/80 bg-slate-100/80 px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="">Semua Status Pesanan</option>
              {Object.keys(ORDER_STATUS_CONFIG).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter Status Pembayaran"
              value={paymentStatusFilter}
              onChange={(e) => {
                setPaymentStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-slate-200/80 bg-slate-100/80 px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="">Semua Status Pembayaran</option>
              {Object.keys(PAYMENT_STATUS_CONFIG).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/80 px-3 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-indigo-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 cursor-pointer"
            >
              Ekspor Data
            </button>
          </div>
        </div>
      </div>

      {/* Tabel Manajemen Pesanan */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/80">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-100/75 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-6 py-4">Nomor Pesanan</th>
                <th className="px-4 py-4">Tanggal</th>
                <th className="px-4 py-4">Pelanggan</th>
                <th className="px-4 py-4">Total Pembayaran</th>
                <th className="px-4 py-4">Status Pembayaran</th>
                <th className="px-4 py-4">Status Pesanan</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm dark:divide-zinc-800/70">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <p className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                      Pesanan Tidak Ditemukan
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setOrderStatusFilter('');
                        setPaymentStatusFilter('');
                      }}
                      className="mt-3 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
                    >
                      Reset Filter
                    </button>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => {
                  const payCfg = PAYMENT_STATUS_CONFIG[order.paymentStatus] || PAYMENT_STATUS_CONFIG.Menunggu;
                  const ordCfg = ORDER_STATUS_CONFIG[order.orderStatus] || ORDER_STATUS_CONFIG.Menunggu;

                  return (
                    <tr key={order.id} className="transition-colors hover:bg-slate-50/90 dark:hover:bg-zinc-800/35">
                      <td className="px-6 py-4">
                        <p className="font-mono text-xs font-bold text-slate-900 dark:text-zinc-100">
                          {order.orderNumber || order.id}
                        </p>
                        {order.trackingNumber && (
                          <p className="mt-0.5 font-mono text-[10px] text-slate-400 dark:text-zinc-500">
                            Resi: {order.trackingNumber}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-500 dark:text-zinc-400">{order.date}</td>
                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-900 dark:font-semibold dark:text-zinc-100">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">{order.city}</p>
                      </td>
                      <td className="px-4 py-4 font-bold text-slate-900 dark:text-zinc-100">
                        {formatIDR(order.total)}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${payCfg.badgeClass}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${payCfg.dotClass}`} />
                          {payCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${ordCfg.badgeClass}`}>
                          {ordCfg.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openDetailModal(order)}
                          className="rounded-xl border border-indigo-100 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-indigo-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
                        >
                          Detail &amp; Resi
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Paginasi */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-6 py-3.5 sm:flex-row dark:border-zinc-800 dark:bg-zinc-950/40">
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Menampilkan <strong className="text-slate-900 dark:text-zinc-200">{paginatedOrders.length}</strong> dari{' '}
            <strong className="text-slate-900 dark:text-zinc-200">{filteredOrders.length}</strong> pesanan
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer"
            >
              &lsaquo;
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setCurrentPage(num)}
                className={`min-w-[32px] rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  num === safePage
                    ? 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950'
                    : 'border border-slate-200 bg-white text-slate-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer"
            >
              &rsaquo;
            </button>
          </div>
        </div>
      </div>

      {/* 2 Panel Bawah: Sebaran Pengiriman & Protokol Dispatch Gerai (Wireframe P-A04) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-7 dark:border-zinc-800/90 dark:bg-zinc-900/80">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Sebaran Pengiriman Real-time
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                Konsolidasi rute logistik DI Yogyakarta, Bandung, dan Jabodetabek
              </p>
            </div>
            <span className="rounded-md border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700 uppercase dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
              3 Hub Aktif
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { hub: 'Hub Utama: Sleman & Kota DIY', activeCount: 3, eta: 'SameDay / 1 Hari', primary: true },
              { hub: 'Hub Transit Bandung', activeCount: 1, eta: '1-2 Hari Kerja', primary: false },
              { hub: 'Hub Jabodetabek', activeCount: 2, eta: '1-2 Hari Kerja', primary: false },
            ].map((node) => (
              <div
                key={node.hub}
                className={`rounded-xl border p-3.5 ${
                  node.primary
                    ? 'border-blue-200 bg-blue-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                    : 'border-slate-200 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-950/60'
                }`}
              >
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">{node.hub}</p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                  {node.activeCount} paket aktif &bull; {node.eta}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5 dark:border-zinc-800/90 dark:bg-zinc-900/80">
          <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            Protokol Dispatch Gerai
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
            SLA Penyiapan barang maksimal 4 jam sebelum jadwal pickup kurir sore.
          </p>

          <div className="mt-4 space-y-2">
            {DISPATCH_PROTOCOL_STEPS.map((step) => {
              const checked = protocolChecks[step.id];
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() =>
                    setProtocolChecks((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                  }
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 cursor-pointer"
                >
                  <span>{step.label}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      checked
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-indigo-100 text-indigo-700 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {checked ? '✓ SELESAI' : 'READY'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-[10px] font-semibold text-slate-400 uppercase dark:text-zinc-500">
            <span>SOP VERSI 2.4</span>
            <span>SIAP HANDOVER KURIR</span>
          </div>
        </div>
      </div>

      {/* Modal Detail & Update Resi Pesanan */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm dark:bg-black/75"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveOrderUpdate}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-zinc-800">
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-emerald-400">
                  Detail &amp; Dispatch Pesanan
                </span>
                <h2 className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-zinc-100">
                  {selectedOrder.orderNumber || selectedOrder.id}
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {selectedOrder.customerName} &bull; {selectedOrder.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Daftar Item Pesanan */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Item Dipesan
              </p>
              <div className="mt-2 space-y-2 text-xs">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-slate-700 dark:text-zinc-300">
                      <strong className="font-mono">{item.sku}</strong> &mdash; {item.name} (&times;{item.qty})
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-zinc-100">
                      {formatIDR(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-slate-200 pt-2 text-xs font-bold dark:border-zinc-800">
                <span>Total Tagihan</span>
                <span>{formatIDR(selectedOrder.total)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Status Pembayaran
                </label>
                <select
                  value={editPaymentStatus}
                  onChange={(e) => {
                    setEditPaymentStatus(e.target.value);
                    setModalError('');
                  }}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-sm text-slate-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {Object.keys(PAYMENT_STATUS_CONFIG).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Status Pesanan
                </label>
                <select
                  value={editOrderStatus}
                  onChange={(e) => {
                    setEditOrderStatus(e.target.value);
                    setModalError('');
                  }}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-sm text-slate-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {Object.keys(ORDER_STATUS_CONFIG).map((st) => {
                    const isAllowed = getAllowedOrderStatuses(selectedOrder).includes(st);
                    return (
                      <option key={st} value={st} disabled={!isAllowed}>
                        {st}
                        {!isAllowed ? ' (Transisi tidak valid)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {editPaymentStatus !== 'Lunas' && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                Pembayaran belum lunas &mdash; pesanan hanya dapat diproses setelah status pembayaran diubah menjadi <strong>Lunas</strong> (NFR-03).
              </div>
            )}

            {modalError && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              >
                {modalError}
              </div>
            )}

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className={isPickupOrder(selectedOrder) ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  {isPickupOrder(selectedOrder) ? 'Metode Pengambilan (Pickup)' : 'Kurir Pengiriman'}
                </label>
                <input
                  type="text"
                  value={editCourier}
                  onChange={(e) => setEditCourier(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-sm text-slate-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              {isPickupOrder(selectedOrder) ? (
                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  Pesanan <strong>Ambil di Toko (Pickup)</strong> tidak memerlukan nomor resi ekspedisi. Ubah status menjadi <strong>Siap Diambil</strong> jika barang sudah disiapkan di gerai.
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Nomor Resi (Waybill)
                  </label>
                  <input
                    type="text"
                    value={editTrackingNumber}
                    onChange={(e) => setEditTrackingNumber(e.target.value)}
                    placeholder="Contoh: JNE-YGY-9918273"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 font-mono text-sm text-slate-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-950 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
              >
                {isPickupOrder(selectedOrder) ? 'Simpan Perubahan' : 'Simpan & Update Resi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toast Lokal */}
      {localToast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-emerald-200 bg-white/95 p-4 text-xs shadow-xl backdrop-blur dark:border-emerald-500/40 dark:bg-zinc-900/95"
        >
          <span className="font-bold text-emerald-600 dark:text-emerald-400">&#10003;</span>
          <div>
            <p className="font-semibold text-slate-900 dark:text-zinc-100">{localToast.title}</p>
            <p className="mt-0.5 text-slate-600 dark:text-zinc-300">{localToast.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}
