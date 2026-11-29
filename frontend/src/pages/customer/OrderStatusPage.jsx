import React, { useEffect, useState } from 'react';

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

export default function OrderStatusPage({
  order = null,
  orders = [],
  onSelectOrder,
  onConfirmPayment,
  onRefreshOrders,
  onRetryPayment,
  onBackToCatalog,
}) {
  const orderList = Array.isArray(orders) && orders.length > 0 ? orders : order ? [order] : [];
  const activeOrder = order || orderList[0] || null;

  const [copiedKey, setCopiedKey] = useState(null);
  const [isConfirmingPay, setIsConfirmingPay] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(23 * 3600 + 59 * 60 + 58);

  useEffect(() => {
    if (!activeOrder?.expiresAt) return;
    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((new Date(activeOrder.expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [activeOrder?.id, activeOrder?.expiresAt]);

  const handleCopy = (key, value) => {
    if (!value) return;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // Empty State jika belum ada transaksi sama sekali
  if (!activeOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <span className="mt-4 inline-block rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold tracking-wider text-blue-700 uppercase dark:bg-zinc-800 dark:text-emerald-400">
            P-C09 &bull; RIWAYAT PESANAN
          </span>
          <h1 className="mt-3 text-xl font-bold text-slate-950 dark:text-zinc-50">
            Belum Ada Pesanan
          </h1>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
            Anda belum memiliki riwayat transaksi atau pembayaran yang sedang berjalan. Mulai jelajahi perlengkapan olahraga Sportiva untuk membuat pesanan pertama Anda.
          </p>
          <button
            type="button"
            onClick={() => onBackToCatalog?.()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
          >
            Mulai Belanja Sekarang
          </button>
        </div>
      </div>
    );
  }

  const paymentStatus = activeOrder.paymentStatus || 'Menunggu';
  const orderStatus = activeOrder.orderStatus || 'Menunggu';
  const orderNumber = activeOrder.orderNumber || activeOrder.id;
  const isPickup = activeOrder.fulfillment === 'pickup';
  const items = Array.isArray(activeOrder.items) ? activeOrder.items : [];

  const payBadgeClass =
    paymentStatus === 'Lunas'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
      : paymentStatus === 'Menunggu Verifikasi'
      ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300'
      : paymentStatus === 'Gagal' || paymentStatus === 'Kedaluwarsa'
      ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
      : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300';

  const handleConfirmPay = async () => {
    if (isConfirmingPay || !onConfirmPayment) return;
    setIsConfirmingPay(true);
    try {
      await onConfirmPayment(activeOrder.id);
    } finally {
      setIsConfirmingPay(false);
    }
  };

  const handleRefresh = async () => {
    if (isRefreshing || !onRefreshOrders) return;
    setIsRefreshing(true);
    try {
      await onRefreshOrders();
    } finally {
      setIsRefreshing(false);
    }
  };

  const fulfillmentSteps = isPickup
    ? [
        { label: 'Pesanan Dibuat & Pembayaran Diverifikasi', done: paymentStatus === 'Lunas' },
        { label: `Barang Disiapkan (${activeOrder.storeName || 'Gerai Sportiva'})`, done: ['Diproses', 'Siap Diambil', 'Selesai'].includes(orderStatus) },
        { label: 'Siap Diambil di Gerai', done: ['Siap Diambil', 'Selesai'].includes(orderStatus) },
        { label: 'Pesanan Selesai Diambil', done: orderStatus === 'Selesai' },
      ]
    : [
        { label: 'Pesanan Dibuat & Pembayaran Diverifikasi', done: paymentStatus === 'Lunas' },
        { label: 'Pesanan Dikemas Cabang Yogyakarta', done: ['Diproses', 'Dikirim', 'Selesai'].includes(orderStatus) },
        { label: `Dalam Pengiriman (${activeOrder.courier || 'Kurir DIY'})`, done: ['Dikirim', 'Selesai'].includes(orderStatus) },
        { label: 'Pesanan Selesai Diterima', done: orderStatus === 'Selesai' },
      ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-blue-600 uppercase dark:text-emerald-400">
              P-C09 &bull; RIWAYAT &amp; STATUS TRANSAKSI
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
              Status Pesanan Saya
            </h1>
          </div>

          <button
            type="button"
            disabled={isRefreshing}
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
          >
            {isRefreshing ? 'Memuat...' : 'Muat Ulang Status'}
          </button>
        </header>

        {/* Selector Riwayat Pesanan (jika > 1 transaksi) */}
        {orderList.length > 1 && (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <p className="mb-2.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
              Pilih Riwayat Pesanan ({orderList.length} Transaksi)
            </p>
            <div className="flex flex-wrap gap-2">
              {orderList.map((ord) => {
                const isSelected = (ord.orderNumber || ord.id) === orderNumber;
                return (
                  <button
                    key={ord.id || ord.orderNumber}
                    type="button"
                    onClick={() => onSelectOrder?.(ord)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 font-bold text-slate-950 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-zinc-50'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    <span className="font-mono">{ord.orderNumber || ord.id}</span>
                    <span className="ml-2 text-[10px] opacity-80">({ord.paymentStatus})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Status Pembayaran & Fulfillment */}
          <div className="space-y-5 lg:col-span-7">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-zinc-800">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase dark:text-zinc-500">
                    NOMOR PESANAN
                  </span>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-slate-950 dark:text-zinc-50">
                      {orderNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('order', orderNumber)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 cursor-pointer"
                    >
                      {copiedKey === 'order' ? '✓ Tersalin' : 'Salin'}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    Tanggal: {activeOrder.date} &bull; Metode: {activeOrder.paymentMethod}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${payBadgeClass}`}>
                    Pembayaran: {paymentStatus}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    Status Pesanan: {orderStatus}
                  </span>
                </div>
              </div>

              {/* Aksi Berdasarkan Status Pembayaran Tunggal */}
              {paymentStatus === 'Menunggu' && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                      Menunggu Pembayaran Anda
                    </p>
                    <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                      Sisa Waktu: {formatCountdown(secondsLeft)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-amber-800/90 dark:text-amber-200/90">
                    Silakan selesaikan pembayaran sebesar <strong>{formatRupiah(activeOrder.total)}</strong> via{' '}
                    <strong>{activeOrder.paymentMethod}</strong> (Ref: <span className="font-mono">{activeOrder.paymentReference || 'VA-8274-0192'}</span>), lalu klik tombol konfirmasi di bawah agar diverifikasi oleh <strong>Admin Toko Sportiva</strong>.
                  </p>
                  <button
                    type="button"
                    disabled={isConfirmingPay}
                    onClick={handleConfirmPay}
                    className="mt-3 w-full rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
                  >
                    {isConfirmingPay ? 'Mengirim Konfirmasi...' : 'Saya Sudah Membayar (Minta Persetujuan Admin)'}
                  </button>
                </div>
              )}

              {paymentStatus === 'Menunggu Verifikasi' && (
                <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-sky-500/30 dark:bg-sky-500/10">
                  <p className="text-xs font-bold text-blue-800 dark:text-sky-300">
                    Konfirmasi Diterima &mdash; Menunggu Persetujuan Admin Toko
                  </p>
                  <p className="mt-1 text-xs text-blue-700/90 dark:text-sky-200/90">
                    Tim Admin Sportiva sedang memverifikasi pembayaran Anda di menu Manajemen Pesanan (`P-A04`). Setelah disetujui menjadi <strong>Lunas</strong>, pesanan akan langsung diproses dan dikirim/disiapkan untuk pickup.
                  </p>
                </div>
              )}

              {paymentStatus === 'Lunas' && (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    ✓ Pembayaran Lunas &amp; Disetujui Admin Toko
                  </p>
                  <p className="mt-1 text-xs text-emerald-700/90 dark:text-emerald-200/90">
                    {activeOrder.trackingNumber
                      ? `Pesanan Anda memiliki nomor resi pengiriman: ${activeOrder.trackingNumber} (${activeOrder.courier}).`
                      : isPickup
                      ? `Pesanan diproses di ${activeOrder.storeName || 'Gerai Sportiva'} untuk pengambilan mandiri (Pickup).`
                      : 'Pembayaran telah terverifikasi. Pesanan sedang diproses oleh gerai Yogyakarta.'}
                  </p>
                </div>
              )}

              {(paymentStatus === 'Gagal' || paymentStatus === 'Kedaluwarsa') && (
                <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
                  <p className="text-xs font-bold text-rose-800 dark:text-rose-300">
                    Pembayaran {paymentStatus}
                  </p>
                  <p className="mt-1 text-xs text-rose-700/90 dark:text-rose-200/90">
                    Pembayaran tidak disetujui atau melewati batas waktu. Silakan buat ulang pesanan jika masih membutuhkan produk tersebut.
                  </p>
                  {onRetryPayment && (
                    <button
                      type="button"
                      onClick={onRetryPayment}
                      className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                    >
                      Coba Bayar Ulang
                    </button>
                  )}
                </div>
              )}

              {/* Timeline Pemenuhan */}
              <div className="mt-6">
                <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                  Progres Pemenuhan Pesanan
                </h2>
                <div className="mt-3 space-y-2.5">
                  {fulfillmentSteps.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-xs">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          step.done
                            ? 'bg-emerald-500 text-white dark:text-zinc-950'
                            : 'border border-slate-300 bg-white text-slate-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-500'
                        }`}
                      >
                        {step.done ? '✓' : idx + 1}
                      </span>
                      <span
                        className={
                          step.done
                            ? 'font-semibold text-slate-900 dark:text-zinc-100'
                            : 'text-slate-500 dark:text-zinc-400'
                        }
                      >
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Kolom Kanan: Rincian Faktur & Item */}
          <div className="space-y-5 lg:col-span-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-sm font-bold text-slate-950 dark:text-zinc-50">
                Rincian Pesanan &amp; Tagihan
              </h2>

              <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-xs dark:border-zinc-800">
                <div>
                  <span className="text-slate-400 dark:text-zinc-500">Penerima:</span>
                  <p className="font-semibold text-slate-900 dark:text-zinc-100">
                    {activeOrder.customerName} ({activeOrder.customerPhone})
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-zinc-500">
                    {isPickup ? 'Lokasi Pickup:' : 'Alamat Pengiriman:'}
                  </span>
                  <p className="text-slate-700 dark:text-zinc-300">
                    {isPickup ? activeOrder.storeName : `${activeOrder.address} — ${activeOrder.city}`}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-xs dark:border-zinc-800">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {item.image && (item.image.startsWith('http') || item.image.startsWith('/')) && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-zinc-700"
                        />
                      )}
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-zinc-200">{item.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                          {item.qty || item.quantity} &times; {formatRupiah(item.price)}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-zinc-100">
                      {formatRupiah(Number(item.price || 0) * Number(item.qty || item.quantity || 1))}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-zinc-400">
                  <span>Subtotal Produk</span>
                  <span className="font-semibold text-slate-900 dark:text-zinc-100">
                    {formatRupiah(activeOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-zinc-400">
                  <span>{isPickup ? 'Pickup Gerai' : 'Ongkos Kirim'}</span>
                  <span className="font-semibold text-slate-900 dark:text-zinc-100">
                    {Number(activeOrder.shippingCost || 0) === 0 ? 'Gratis' : formatRupiah(activeOrder.shippingCost)}
                  </span>
                </div>
                {Number(activeOrder.discount || 0) > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Diskon ({activeOrder.promoCode || 'Promo'})</span>
                    <span className="font-semibold">-{formatRupiah(activeOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-100 pt-2.5 text-sm font-extrabold text-slate-950 dark:border-zinc-800 dark:text-zinc-50">
                  <span>Total Pembayaran</span>
                  <span>{formatRupiah(activeOrder.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onBackToCatalog?.()}
                className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 cursor-pointer"
              >
                &larr; Kembali ke Katalog Sportiva
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
