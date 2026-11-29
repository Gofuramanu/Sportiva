import React, { useEffect, useMemo, useState } from 'react';

function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  })
    .format(num)
    .replace('Rp', 'Rp ');
}

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const hrs = String(Math.floor(safe / 3600)).padStart(2, '0');
  const mins = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

const DEFAULT_ORDER = {
  id: '#SPT-123456',
  date: '15 Mei 2026, 14:30 WIB',
  deadline: '16 Mei 2026, 14:30 WIB',
  storeName: 'Sportiva Store Gondokusuman (Malioboro Hub)',
  paymentMethod: {
    id: 'va-bca',
    name: 'Virtual Account BCA',
    bankCode: 'BCA',
    vaNumber: '8274 0192 8847',
  },
  shippingInfo: {
    fullName: 'Budi Santoso',
    phone: '+62 812-3456-7890',
    email: 'budi.santoso@email.com',
    address: 'Jl. Malioboro No. 123, Kel. Sosromenduran, Kec. Gedong Tengen',
    city: 'Kota Yogyakarta, Daerah Istimewa Yogyakarta 55271',
    notes: 'Titipkan di pos satpam depan gerbang jika penerima tidak ada.',
  },
  shippingMethod: {
    name: 'Ongkos Kirim Premium (Same-Day Express)',
    cost: 0,
    eta: 'Besok Sore, 16 Mei 2026 (13:00 - 17:00 WIB)',
  },
  items: [
    {
      id: 'demo-1',
      category: 'BASKETBALL FOOTWEAR',
      name: 'Sepatu Basket Elite Pro Vision',
      selectedSize: '42 EU',
      selectedColor: 'Obsidian / Cyan Spark',
      quantity: 1,
      price: 2900000,
    },
  ],
  subtotal: 2900000,
  shippingCost: 0,
  total: 2900000,
};

function resolvePaymentMeta(order) {
  const pm = order?.paymentMethod;
  if (!pm) return DEFAULT_ORDER.paymentMethod;
  if (typeof pm === 'string') {
    const lower = pm.toLowerCase();
    if (lower.includes('mandiri')) {
      return {
        id: 'va-mandiri',
        name: 'Virtual Account Mandiri',
        bankCode: 'MANDIRI',
        vaNumber: '8902 1044 7721',
      };
    }
    if (lower.includes('bri')) {
      return {
        id: 'va-bri',
        name: 'Virtual Account BRI',
        bankCode: 'BRI',
        vaNumber: '2621 5088 3319',
      };
    }
    if (lower.includes('qris')) {
      return {
        id: 'qris',
        name: 'QRIS Instant',
        bankCode: 'QRIS',
        vaNumber: 'QRIS-SPV-20260421',
      };
    }
    if (lower.includes('wallet') || lower.includes('gopay') || lower.includes('ovo') || lower.includes('dana')) {
      return {
        id: 'ewallet',
        name: pm,
        bankCode: 'E-WALLET',
        vaNumber: 'EW-0812-3456-7890',
      };
    }
    if (lower.includes('cod')) {
      return {
        id: 'cod-gerai',
        name: 'COD Gerai Sportiva',
        bankCode: 'COD',
        vaNumber: 'COD-YGY-00421',
      };
    }
    return {
      id: 'va-bca',
      name: pm,
      bankCode: 'BCA',
      vaNumber: '8274 0192 8847',
    };
  }
  return {
    id: pm.id || 'va-bca',
    name: pm.displayName || pm.name || 'Virtual Account BCA',
    bankCode: pm.bankCode || 'BCA',
    vaNumber: pm.vaNumber || '8274 0192 8847',
  };
}

export default function OrderStatusPage({
  order = null,
  paymentStatus = 'success',
  onChangePaymentStatus,
  onRetryPayment,
  onBackToCatalog,
}) {
  const [internalStatus, setInternalStatus] = useState(paymentStatus || 'success');
  const [secondsLeft, setSecondsLeft] = useState(23 * 3600 + 59 * 60 + 58);
  const [copiedField, setCopiedField] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showInvoiceDetails, setShowInvoiceDetails] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);

  useEffect(() => {
    if (paymentStatus) {
      setInternalStatus(paymentStatus);
    }
  }, [paymentStatus]);

  const activeStatus = paymentStatus || internalStatus;

  useEffect(() => {
    if (activeStatus !== 'pending') return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeStatus]);

  const mergedOrder = useMemo(() => {
    if (!order) return DEFAULT_ORDER;
    const items = order.items?.length ? order.items : DEFAULT_ORDER.items;
    const computedSubtotal = items.reduce(
      (sum, item) =>
        sum + Number(item.price ?? item.unitPrice ?? 0) * Number(item.quantity ?? item.qty ?? 1),
      0
    );
    const subtotal = Number(order.subtotal ?? computedSubtotal);
    const shippingCost = Number(
      order.shippingCost ?? order.shippingMethod?.cost ?? 0
    );
    const discount = Number(order.discount ?? 0);
    const total = Number(
      order.total ?? order.grandTotal ?? Math.max(0, subtotal + shippingCost - discount)
    );
    return {
      ...DEFAULT_ORDER,
      ...order,
      id: order.id || order.orderNumber || DEFAULT_ORDER.id,
      items,
      subtotal,
      shippingCost,
      discount,
      total,
      shippingInfo: {
        ...DEFAULT_ORDER.shippingInfo,
        ...(order.shippingInfo || {}),
        fullName:
          order.shippingInfo?.fullName ||
          order.shippingInfo?.name ||
          DEFAULT_ORDER.shippingInfo.fullName,
      },
      shippingMethod: {
        ...DEFAULT_ORDER.shippingMethod,
        ...(order.shippingMethod || {}),
      },
      paymentMethod: resolvePaymentMeta(order),
    };
  }, [order]);

  const handleSwitchStatus = (nextStatus) => {
    setInternalStatus(nextStatus);
    onChangePaymentStatus?.(nextStatus);
  };

  const handleCopy = (field, value) => {
    const clean = String(value).replace(/\s+/g, '');
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(clean).catch(() => {});
    }
    setCopiedField(field);
    setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 2000);
  };

  const handleCheckPaymentStatus = () => {
    setCheckingPayment(true);
    setTimeout(() => {
      setCheckingPayment(false);
      handleSwitchStatus('success');
    }, 650);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400"
        >
          <button
            type="button"
            onClick={() => onBackToCatalog?.()}
            className="transition hover:text-slate-900 dark:hover:text-zinc-100"
          >
            Beranda
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <span>Keranjang</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <span>Checkout</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <span>Pembayaran</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <span className="font-semibold text-slate-900 dark:text-zinc-100">
            Status Pesanan
          </span>
        </nav>

        {/* Header + QA State Switcher Pill */}
        <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-blue-600 uppercase dark:text-emerald-400">
              {activeStatus === 'success'
                ? 'FAKTUR DIGITAL & KONFIRMASI'
                : 'FULFILLMENT STATUS'}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
              Status Pesanan
            </h1>
          </div>

          {/* QA Evaluation State Switcher */}
          <div
            role="tablist"
            aria-label="Switch Status Pesanan"
            className="inline-flex flex-wrap items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeStatus === 'success'}
              onClick={() => handleSwitchStatus('success')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeStatus === 'success'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-500/40'
                  : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Berhasil
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeStatus === 'pending'}
              onClick={() => handleSwitchStatus('pending')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeStatus === 'pending'
                  ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-500/20 dark:text-blue-300 dark:ring-blue-500/40'
                  : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Menunggu Pembayaran
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeStatus === 'failed'}
              onClick={() => handleSwitchStatus('failed')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeStatus === 'failed'
                  ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:ring-rose-500/40'
                  : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Pembayaran Gagal
            </button>
          </div>
        </header>

        {/* ===================== STATE 1: SUCCESS ===================== */}
        {activeStatus === 'success' && (
          <div className="space-y-6">
            {/* Hero Banner */}
            <section className="relative overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-blue-50/80 via-white to-emerald-50/90 p-7 text-center shadow-xs sm:p-9 dark:border-emerald-500/25 dark:from-zinc-900 dark:via-zinc-900 dark:to-emerald-950/30">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/25 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-700 uppercase shadow-2xs dark:bg-emerald-500/15 dark:text-emerald-300">
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <path d="m9 11 3 3L22 4" />
                </svg>
                TRANSAKSI TERVERIFIKASI
              </span>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
                Pembayaran Berhasil!
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-zinc-400">
                Pesanan Anda telah diterima oleh sistem dan sedang disiapkan oleh tim gerai Sportiva untuk proses serah terima logistik.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-xs text-slate-600 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                <svg
                  className="h-4 w-4 text-blue-600 dark:text-emerald-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span>
                  Invoice PDF telah dikirim ke{' '}
                  <strong className="font-semibold text-slate-900 dark:text-zinc-100">
                    {mergedOrder.shippingInfo.email}
                  </strong>
                </span>
              </div>
            </section>

            {/* Digital Receipt Card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
              {/* Order ID & Date */}
              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 dark:bg-zinc-950/70">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    NOMOR PESANAN
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-950 dark:text-zinc-100">
                      {mergedOrder.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('orderId', mergedOrder.id)}
                      className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      {copiedField === 'orderId' ? '✓ Tersalin' : 'Salin'}
                    </button>
                  </div>
                </div>
                <div className="sm:text-right">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    TANGGAL &amp; WAKTU TRANSAKSI
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-950 dark:text-zinc-100">
                    {mergedOrder.date}
                  </p>
                </div>
              </div>

              {/* Fulfillment Store */}
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/70">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-2xs dark:bg-zinc-900 dark:text-emerald-400">
                  <svg
                    className="h-4.5 w-4.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <path d="M2 7h20" />
                  </svg>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    GERAI PEMENUHAN INVENTARIS
                  </p>
                  <p className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                    {mergedOrder.storeName}
                  </p>
                </div>
              </div>

              {/* Purchased Items */}
              <div className="mt-5 divide-y divide-slate-100 dark:divide-zinc-800">
                {mergedOrder.items.map((item, idx) => {
                  const qty = Number(item.quantity ?? item.qty ?? 1);
                  const lineTotal =
                    Number(item.price ?? item.unitPrice ?? 0) * qty;
                  return (
                    <div
                      key={item.cartItemId || `${item.id || idx}-${idx}`}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-slate-200 dark:from-zinc-800 dark:to-zinc-950 dark:text-emerald-400">
                          {item.image && (item.image.startsWith('http') || item.image.startsWith('/')) ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full rounded-xl object-cover"
                            />
                          ) : (
                            <svg
                              className="h-6 w-6"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                            >
                              <circle cx="12" cy="12" r="9" />
                              <path d="M3.6 9h16.8M3.6 15h16.8" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p className="text-[10px] font-bold tracking-wider text-blue-600 uppercase dark:text-emerald-400">
                            {item.category || 'SPORTIVA GEAR'}
                          </p>
                          <h3 className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                            {item.selectedSize || item.size
                              ? `Ukuran: ${item.selectedSize || item.size}`
                              : 'Standar'}
                            {item.selectedColor || item.color
                              ? ` • Warna: ${item.selectedColor || item.color}`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          Jumlah: {qty}x
                        </p>
                        <p className="text-sm font-extrabold text-slate-950 dark:text-zinc-50">
                          {formatRupiah(lineTotal)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Price Summary */}
              <div className="mt-4 space-y-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs sm:text-sm dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-zinc-400">
                    Subtotal Item
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-zinc-100">
                    {formatRupiah(mergedOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-zinc-400">
                    {mergedOrder.shippingMethod.name}
                  </span>
                  <span
                    className={
                      mergedOrder.shippingCost === 0
                        ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                        : 'font-semibold text-slate-900 dark:text-zinc-100'
                    }
                  >
                    {mergedOrder.shippingCost === 0
                      ? 'Gratis (Rp 0)'
                      : formatRupiah(mergedOrder.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-zinc-400">
                    Asuransi Perlindungan Barang Resmi
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Termasuk
                  </span>
                </div>
                <div className="flex items-start justify-between border-t border-slate-200/80 pt-3 dark:border-zinc-800">
                  <span className="text-slate-600 dark:text-zinc-400">
                    Metode Pembayaran
                  </span>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 dark:text-zinc-100">
                      {mergedOrder.paymentMethod.name}
                    </p>
                    <p className="font-mono text-[11px] text-slate-400 dark:text-zinc-500">
                      Ref: {mergedOrder.paymentMethod.vaNumber}
                    </p>
                  </div>
                </div>

                {/* Total Pelunasan */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-4 shadow-2xs dark:bg-zinc-900">
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                      TOTAL PELUNASAN
                    </p>
                    <span className="mt-1 inline-block rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-emerald-700 uppercase dark:bg-emerald-500/20 dark:text-emerald-300">
                      LUNAS
                    </span>
                  </div>
                  <p className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-zinc-50">
                    {formatRupiah(mergedOrder.total)}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setShowInvoiceDetails((prev) => !prev)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                    <path d="M16 13H8" />
                    <path d="M16 17H8" />
                  </svg>
                  {showInvoiceDetails
                    ? 'Tutup Detail Faktur'
                    : 'Lihat Detail Pesanan'}
                </button>
                <button
                  type="button"
                  onClick={() => onBackToCatalog?.()}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Kembali ke Katalog
                </button>
              </div>

              {showInvoiceDetails && (
                <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 text-xs text-slate-700 dark:border-emerald-500/25 dark:bg-emerald-950/20 dark:text-zinc-300">
                  <p className="font-bold text-slate-950 dark:text-zinc-100">
                    Ringkasan Faktur Digital #{mergedOrder.id}
                  </p>
                  <p className="mt-1">
                    Status Pembayaran: <strong>Lunas (Terverifikasi Otomatis)</strong> •
                    Penerima: <strong>{mergedOrder.shippingInfo.fullName}</strong> •
                    Metode: <strong>{mergedOrder.paymentMethod.name}</strong>
                  </p>
                </div>
              )}
            </section>

            {/* Informasi Pengiriman & Logistik */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-blue-600 dark:text-emerald-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10 17h4V5H2v12h3" />
                  <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1" />
                  <circle cx="7.5" cy="17.5" r="2.5" />
                  <circle cx="17.5" cy="17.5" r="2.5" />
                </svg>
                <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">
                  Informasi Pengiriman &amp; Logistik
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Recipient Address */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                        <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-emerald-400" />
                        ALAMAT PENERIMA
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                        Utama / Rumah
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                      {mergedOrder.shippingInfo.fullName}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                      {mergedOrder.shippingInfo.phone}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                      {mergedOrder.shippingInfo.address}
                      <br />
                      {mergedOrder.shippingInfo.city}
                    </p>
                  </div>

                  {mergedOrder.shippingInfo.notes && (
                    <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-zinc-950/70 dark:text-zinc-400">
                      <span className="font-semibold text-slate-800 dark:text-zinc-200">
                        Catatan Kurir:{' '}
                      </span>
                      {mergedOrder.shippingInfo.notes}
                    </div>
                  )}
                </div>

                {/* Fulfillment Timeline */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                      ESTIMASI PEMENUHAN
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      Tepat Waktu
                    </span>
                  </div>

                  <div className="mb-4 rounded-xl bg-slate-50 p-3 dark:bg-zinc-950/70">
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Perkiraan Tiba di Alamat
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-950 dark:text-zinc-100">
                      {mergedOrder.shippingMethod.eta}
                    </p>
                  </div>

                  <ol className="space-y-3.5 text-xs">
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white dark:bg-emerald-500 dark:text-zinc-950">
                        <svg
                          className="h-3 w-3"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-zinc-100">
                          Pesanan Dibayar &amp; Diverifikasi
                        </p>
                        <p className="text-slate-500 dark:text-zinc-400">
                          {mergedOrder.date}
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-blue-600 bg-blue-50 dark:border-emerald-400 dark:bg-emerald-500/15">
                        <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-emerald-400" />
                      </span>
                      <div>
                        <p className="font-bold text-blue-700 dark:text-emerald-400">
                          Sedang Dikemas di Gerai Gondokusuman
                        </p>
                        <p className="text-slate-500 dark:text-zinc-400">
                          Estimasi selesai dalam 2 jam
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-slate-200 bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800" />
                      <div>
                        <p className="font-medium text-slate-500 dark:text-zinc-400">
                          Diserahkan ke Kurir Logistik
                        </p>
                      </div>
                    </li>
                  </ol>
                </div>
              </div>
            </section>

            {/* Authenticity Guarantee Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-emerald-400">
                  <svg
                    className="h-4.5 w-4.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-950 dark:text-zinc-100">
                    Garansi Orisinal 100% &amp; Retur Ukuran Mudah
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Dapat ditukarkan langsung di gerai Sportiva terdekat dalam waktu 14 hari kerja.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== STATE 2: PENDING ===================== */}
        {activeStatus === 'pending' && (
          <div className="space-y-5">
            {/* Pending Hero */}
            <section className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-xs sm:p-9 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 22h14" />
                  <path d="M5 2h14" />
                  <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                  <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                </svg>
              </div>
              <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-700 uppercase dark:bg-blue-500/15 dark:text-blue-300">
                VERIFIKASI PEMBAYARAN
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
                Menunggu Pembayaran
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-zinc-400">
                Segera selesaikan pembayaran Anda sebelum batas waktu berakhir agar pesanan dapat segera kami proses dan dikirim.
              </p>
            </section>

            {/* Countdown + VA Copy Card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
              {/* Deadline & Live Countdown */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 dark:bg-zinc-950/70">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    BATAS WAKTU TRANSAKSI
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-950 dark:text-zinc-100">
                    {mergedOrder.deadline}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-100 px-3 py-1.5 font-mono text-xs font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  {formatCountdown(secondsLeft)} TERSISA
                </span>
              </div>

              {/* Virtual Account Number Box */}
              <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-950/60">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                      NOMOR VIRTUAL ACCOUNT / KODE BAYAR
                    </span>
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                      {mergedOrder.paymentMethod.bankCode}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-2xl font-extrabold tracking-wider text-slate-950 dark:text-zinc-50">
                    {mergedOrder.paymentMethod.vaNumber}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    Metode:{' '}
                    <strong className="font-semibold text-slate-800 dark:text-zinc-200">
                      {mergedOrder.paymentMethod.name}
                    </strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy('va', mergedOrder.paymentMethod.vaNumber)
                  }
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-2xs transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                  {copiedField === 'va' ? '✓ Nomor Tersalin!' : 'Salin Nomor'}
                </button>
              </div>

              {/* Payment Instructions Accordion */}
              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowInstructions((prev) => !prev)}
                  className="flex w-full items-center justify-between text-left text-xs font-bold text-blue-600 transition hover:text-blue-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                  <span className="inline-flex items-center gap-2">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                      <path d="M12 17h.01" />
                    </svg>
                    Petunjuk Pembayaran ATM &amp; m-Banking ({mergedOrder.paymentMethod.bankCode})
                  </span>
                  <svg
                    className={`h-4 w-4 transition-transform ${
                      showInstructions ? 'rotate-180' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {showInstructions && (
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs text-slate-600 dark:text-zinc-400">
                    <li>
                      Buka aplikasi m-Banking atau kunjungi ATM terdekat, lalu pilih menu{' '}
                      <strong>Transfer &gt; Virtual Account</strong>.
                    </li>
                    <li>
                      Masukkan nomor tujuan{' '}
                      <strong className="font-mono text-slate-900 dark:text-zinc-100">
                        {mergedOrder.paymentMethod.vaNumber}
                      </strong>
                      .
                    </li>
                    <li>
                      Pastikan nama merchant tertera <strong>SPORTIVA INDONESIA</strong> dan nominal{' '}
                      <strong>{formatRupiah(mergedOrder.total)}</strong> sudah sesuai.
                    </li>
                    <li>
                      Konfirmasi transaksi dengan PIN Anda. Status pesanan akan otomatis terverifikasi.
                    </li>
                  </ol>
                )}
              </div>
            </section>

            {/* Order Summary Card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    NOMOR PESANAN
                  </p>
                  <p className="font-mono text-sm font-bold text-slate-950 dark:text-zinc-100">
                    {mergedOrder.id}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    TANGGAL PESANAN
                  </p>
                  <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                    {mergedOrder.date}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {mergedOrder.items.map((item, idx) => (
                  <div
                    key={item.cartItemId || `${item.id || idx}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-zinc-950/70"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-950 dark:text-zinc-100">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {item.selectedSize || item.size
                          ? `Ukuran: ${item.selectedSize || item.size}`
                          : 'Standar'}
                        {item.selectedColor || item.color
                          ? ` • ${item.selectedColor || item.color}`
                          : ''}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                      {Number(item.quantity ?? item.qty ?? 1)}x
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs dark:border-zinc-800">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-zinc-400">
                    Metode Pembayaran
                  </span>
                  <span className="font-bold text-slate-900 dark:text-zinc-100">
                    {mergedOrder.paymentMethod.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-zinc-400">
                    Status Pembayaran
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                    Menunggu Transfer
                  </span>
                </div>
                <div className="flex items-end justify-between pt-2">
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                      TOTAL PEMBAYARAN
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                      Termasuk PPN &amp; Biaya Layanan
                    </p>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-950 dark:text-zinc-50">
                    {formatRupiah(mergedOrder.total)}
                  </p>
                </div>
              </div>
            </section>

            {/* Primary & Secondary CTAs */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={checkingPayment}
                onClick={handleCheckPaymentStatus}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-70 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                <svg
                  className={`h-4 w-4 ${checkingPayment ? 'animate-spin' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
                {checkingPayment
                  ? 'Memeriksa Status Pembayaran...'
                  : 'Cek Status Pembayaran'}
              </button>

              <button
                type="button"
                onClick={() => onBackToCatalog?.()}
                className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Kembali ke Katalog
              </button>
            </div>

            {/* Shipping Info */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                  <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-emerald-400" />
                  ALAMAT TUJUAN
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                  Utama
                </span>
              </div>
              <p className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                {mergedOrder.shippingInfo.fullName}
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {mergedOrder.shippingInfo.phone}
              </p>
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-zinc-950/70 dark:text-zinc-400">
                {mergedOrder.shippingInfo.address}
                <br />
                <strong className="text-slate-900 dark:text-zinc-200">
                  {mergedOrder.shippingInfo.city}
                </strong>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-zinc-400">
                Ekspedisi:{' '}
                <strong className="text-slate-900 dark:text-zinc-100">
                  {mergedOrder.shippingMethod.name}
                </strong>
              </p>
            </section>
          </div>
        )}

        {/* ===================== STATE 3: FAILED ===================== */}
        {activeStatus === 'failed' && (
          <div className="space-y-5">
            {/* Failed Hero */}
            <section className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/90 via-white to-rose-50/50 p-7 text-center shadow-xs sm:p-9 dark:border-rose-500/25 dark:from-zinc-900 dark:via-zinc-900 dark:to-rose-950/25">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-sm dark:bg-rose-500">
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </div>
              <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-[11px] font-bold tracking-wider text-rose-700 uppercase dark:bg-rose-500/20 dark:text-rose-300">
                TRANSAKSI GAGAL
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
                Pembayaran Gagal
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-zinc-400">
                Transaksi tidak dapat diproses karena saldo tidak mencukupi, batas waktu pembayaran habis, atau kendala koneksi gateway.
              </p>
            </section>

            {/* Failure Diagnostic & Order Summary */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-4 flex items-start gap-3 rounded-xl border border-rose-200/70 bg-rose-50/70 p-4 text-xs text-rose-800 dark:border-rose-500/25 dark:bg-rose-950/30 dark:text-rose-200">
                <svg
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
                <div>
                  <p className="font-bold">Tidak ada dana yang terpotong</p>
                  <p className="mt-0.5 leading-relaxed">
                    Stok item pesanan Anda masih diamankan sementara. Anda dapat langsung memilih metode pembayaran lain atau mencoba ulang pembayaran.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-3 dark:bg-zinc-950/70">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    NOMOR PESANAN
                  </p>
                  <p className="mt-0.5 font-mono font-bold text-slate-950 dark:text-zinc-100">
                    {mergedOrder.id}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    METODE TERAKHIR
                  </p>
                  <p className="mt-0.5 font-bold text-slate-950 dark:text-zinc-100">
                    {mergedOrder.paymentMethod.name}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    STATUS
                  </p>
                  <span className="mt-0.5 inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                    Pembayaran Gagal
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {mergedOrder.items.map((item, idx) => (
                  <div
                    key={item.cartItemId || `${item.id || idx}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 text-xs dark:border-zinc-800"
                  >
                    <div>
                      <p className="font-bold text-slate-950 dark:text-zinc-100">
                        {item.name}
                      </p>
                      <p className="text-slate-500 dark:text-zinc-400">
                        {Number(item.quantity ?? item.qty ?? 1)} Unit
                      </p>
                    </div>
                    <p className="font-bold text-slate-950 dark:text-zinc-100">
                      {formatRupiah(
                        Number(item.price ?? item.unitPrice ?? 0) *
                          Number(item.quantity ?? item.qty ?? 1)
                      )}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-zinc-800">
                <span className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                  TOTAL TAGIHAN
                </span>
                <span className="text-xl font-extrabold text-slate-950 dark:text-zinc-50">
                  {formatRupiah(mergedOrder.total)}
                </span>
              </div>
            </section>

            {/* Recovery CTAs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onRetryPayment?.()}
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
                Coba Bayar Lagi
              </button>

              <button
                type="button"
                onClick={() => onBackToCatalog?.()}
                className="flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Kembali ke Katalog
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
