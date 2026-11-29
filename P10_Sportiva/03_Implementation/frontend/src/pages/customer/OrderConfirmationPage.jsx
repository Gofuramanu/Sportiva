import React, { useMemo, useState } from 'react';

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

function getTodayIndonesianDate() {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

const DEFAULT_SHIPPING_INFO = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  district: '',
  city: 'Kota Yogyakarta',
  postalCode: '',
  notes: '',
};

const DEFAULT_SHIPPING_METHOD = {
  id: 'instant-diy',
  name: 'Kurir Instant',
  type: 'delivery',
  cost: 15000,
  eta: 'Estimasi 2-4 jam (Area DIY)',
  pickupStore: 'Sportiva Store Gondokusuman',
  pickupAddress: 'Jl. Sudirman, Gondokusuman, Kota Yogyakarta, D.I. Yogyakarta',
  pickupHours: 'Buka: 09:00 - 21:00 WIB',
};

function getItemUnitPrice(item) {
  return Number(item?.price ?? item?.unitPrice ?? 0);
}

function getItemQty(item) {
  return Number(item?.quantity ?? item?.qty ?? 1);
}

function getItemStore(item) {
  return (
    item?.storeName ||
    item?.branchName ||
    item?.branch ||
    item?.store ||
    'Sportiva Store Gondokusuman'
  );
}

function getStoreBadge(storeName) {
  const lower = (storeName || '').toLowerCase();
  if (lower.includes('umbulharjo')) return 'Fasilitas Racket Lab';
  if (lower.includes('sleman') || lower.includes('gejayan')) return 'Cabang Sleman Utara';
  if (lower.includes('bantul')) return 'Cabang Bantul';
  return 'Hub Utama DIY';
}

function getCategoryTag(item) {
  const cat = (item?.category || 'Olahraga').toString();
  const short = cat.split(' ')[0].toUpperCase();
  return short.slice(0, 10);
}

export default function OrderConfirmationPage({
  cartItems = [],
  shippingInfo = {},
  selectedShipping = null,
  discount: discountProp = 0,
  onEditCheckout,
  onConfirmOrder,
}) {
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mergedShippingInfo = {
    ...DEFAULT_SHIPPING_INFO,
    ...(shippingInfo || {}),
    fullName:
      shippingInfo?.fullName ||
      shippingInfo?.name ||
      shippingInfo?.recipientName ||
      DEFAULT_SHIPPING_INFO.fullName,
    address:
      shippingInfo?.address ||
      shippingInfo?.street ||
      DEFAULT_SHIPPING_INFO.address,
  };

  const activeShipping = selectedShipping
    ? {
        ...DEFAULT_SHIPPING_METHOD,
        ...selectedShipping,
        cost: Number(selectedShipping.cost ?? selectedShipping.price ?? 0),
      }
    : DEFAULT_SHIPPING_METHOD;

  const isPickupOnly =
    activeShipping.type === 'pickup' ||
    (activeShipping.id || '').toLowerCase().includes('pickup') ||
    (activeShipping.name || '').toLowerCase().includes('pickup') ||
    (activeShipping.name || '').toLowerCase().includes('ambil');

  const previewOrderId = useMemo(() => {
    const suffix = String(
      10000 + ((cartItems.length * 137 + activeShipping.cost) % 89999)
    ).slice(0, 5);
    return `SPV-2026-${suffix}`;
  }, [cartItems.length, activeShipping.cost]);

  const transactionDate = useMemo(() => getTodayIndonesianDate(), []);

  const groupedStores = useMemo(() => {
    const map = new Map();
    cartItems.forEach((item) => {
      const storeName = getItemStore(item);
      if (!map.has(storeName)) {
        map.set(storeName, {
          storeName,
          badge: getStoreBadge(storeName),
          items: [],
          subtotal: 0,
        });
      }
      const group = map.get(storeName);
      const lineTotal = getItemUnitPrice(item) * getItemQty(item);
      group.items.push(item);
      group.subtotal += lineTotal;
    });
    return Array.from(map.values());
  }, [cartItems]);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + getItemUnitPrice(item) * getItemQty(item),
        0
      ),
    [cartItems]
  );

  const shippingCost = cartItems.length > 0 ? Number(activeShipping.cost || 0) : 0;
  const discount = Number(discountProp || shippingInfo?.discount || 0);
  const grandTotal = Math.max(0, subtotal + shippingCost - discount);

  const handleConfirm = () => {
    if (cartItems.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    onConfirmOrder?.({
      id: previewOrderId,
      date: transactionDate,
      items: cartItems,
      shippingInfo: mergedShippingInfo,
      shippingMethod: activeShipping,
      subtotal,
      shippingCost,
      discount,
      total: grandTotal,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400"
        >
          <span>Beranda</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <span>Keranjang</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <button
            type="button"
            onClick={() => onEditCheckout?.()}
            className="transition hover:text-slate-900 dark:hover:text-zinc-100"
          >
            Checkout
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <span className="font-semibold text-slate-900 dark:text-zinc-100">
            Konfirmasi Pesanan
          </span>
        </nav>

        {/* Page Header */}
        <header className="mb-6">
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-700 uppercase dark:bg-emerald-500/15 dark:text-emerald-400">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            LANGKAH TERAKHIR CHECKOUT
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
            Konfirmasi Pesanan
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
            Tinjau rincian pesanan Anda sebelum melakukan pembayaran aman melalui gateway Sportiva.
          </p>
        </header>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-5 lg:col-span-8">
            {/* Order Meta Banner */}
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-200">
                  <svg
                    className="h-5 w-5"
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
                    <path d="M10 9H8" />
                  </svg>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    ID PESANAN
                  </p>
                  <p className="font-mono text-base font-bold text-slate-950 dark:text-zinc-100">
                    {previewOrderId}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="text-left sm:text-right">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    TANGGAL TRANSAKSI
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    {transactionDate}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                  Menunggu Pembayaran
                </span>
              </div>
            </section>

            {/* Rincian Produk */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <svg
                    className="h-5 w-5 text-blue-600 dark:text-emerald-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                    <path d="M3 6h18" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">
                    Rincian Produk
                  </h2>
                </div>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                  {groupedStores.length > 0
                    ? `${groupedStores.length} Lokasi Pengambilan/Pengiriman`
                    : '0 Produk'}
                </span>
              </div>

              {cartItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center dark:border-zinc-800 dark:bg-zinc-950/60">
                  <p className="text-sm font-medium text-slate-700 dark:text-zinc-300">
                    Belum ada produk dalam pesanan Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => onEditCheckout?.()}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  >
                    Kembali ke Checkout
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {groupedStores.map((group, groupIdx) => (
                    <div
                      key={group.storeName}
                      className={
                        groupIdx > 0
                          ? 'border-t border-slate-100 pt-5 dark:border-zinc-800'
                          : ''
                      }
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <svg
                            className="h-4 w-4 text-blue-600 dark:text-emerald-400"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
                            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                            <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
                            <path d="M2 7h20" />
                          </svg>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                            {group.storeName}
                          </h3>
                        </div>
                        <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-zinc-800 dark:text-zinc-400">
                          {group.badge}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {group.items.map((item, idx) => {
                          const qty = getItemQty(item);
                          const unitPrice = getItemUnitPrice(item);
                          const lineTotal = unitPrice * qty;
                          const variantParts = [];
                          if (item.selectedSize || item.size) {
                            variantParts.push(
                              `Ukuran: ${item.selectedSize || item.size}`
                            );
                          }
                          if (item.selectedColor || item.color) {
                            variantParts.push(
                              `Warna: ${item.selectedColor || item.color}`
                            );
                          }
                          if (item.variant) {
                            variantParts.push(item.variant);
                          }

                          return (
                            <div
                              key={item.cartItemId || `${item.id || idx}-${idx}`}
                              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-950/60"
                            >
                              <div className="flex items-start gap-3.5">
                                {/* Thumbnail */}
                                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-white shadow-xs dark:from-zinc-800 dark:to-zinc-950">
                                  {item.image && (item.image.startsWith('http') || item.image.startsWith('/')) ? (
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <svg
                                      className="h-7 w-7 text-slate-300 dark:text-emerald-400/80"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <circle cx="12" cy="12" r="9" />
                                      <path d="M3.6 9h16.8" />
                                      <path d="M3.6 15h16.8" />
                                      <path d="M11.5 3a17 17 0 0 0 0 18" />
                                      <path d="M12.5 3a17 17 0 0 1 0 18" />
                                    </svg>
                                  )}
                                  <span className="absolute right-1 bottom-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-white">
                                    {getCategoryTag(item)}
                                  </span>
                                </div>

                                <div>
                                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                                    KATEGORI {item.category || 'OLAHRAGA'}
                                  </p>
                                  <h4 className="mt-0.5 text-sm font-bold text-slate-950 dark:text-zinc-100">
                                    {item.name}
                                  </h4>
                                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                                    {variantParts.length > 0
                                      ? `${variantParts.join(' • ')} • `
                                      : ''}
                                    {qty} Unit x {formatRupiah(unitPrice)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between border-t border-slate-200/70 pt-3 sm:block sm:border-t-0 sm:pt-0 sm:text-right dark:border-zinc-800">
                                <p className="text-sm font-extrabold text-slate-950 dark:text-zinc-50">
                                  {formatRupiah(lineTotal)}
                                </p>
                                <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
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
                                  {isPickupOnly ? 'Siap diambil' : 'Tersedia di stok'}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Metode Pengiriman & Pickup */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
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
                    Metode Pengiriman &amp; Pickup
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onEditCheckout?.()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                  Ubah Pilihan
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Delivery / Recipient Card */}
                <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                        <svg
                          className="h-3.5 w-3.5 text-blue-600 dark:text-emerald-400"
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
                        PENGIRIMAN LANGSUNG
                      </span>
                      <span className="rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-emerald-500 dark:text-zinc-950">
                        {activeShipping.name}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                      {mergedShippingInfo.fullName}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                      {mergedShippingInfo.address}
                      {mergedShippingInfo.district
                        ? `, ${mergedShippingInfo.district}`
                        : ''}
                      <br />
                      {mergedShippingInfo.city}
                      {mergedShippingInfo.postalCode
                        ? `, ${mergedShippingInfo.postalCode}`
                        : ''}
                    </p>
                    {mergedShippingInfo.notes && (
                      <p className="mt-2 text-[11px] text-slate-500 italic dark:text-zinc-400">
                        Catatan: {mergedShippingInfo.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-3.5 flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                    <svg
                      className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-500"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    {mergedShippingInfo.phone}
                  </div>
                </div>

                {/* Pickup / Fulfillment Hub Card */}
                <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                        <svg
                          className="h-3.5 w-3.5 text-blue-600 dark:text-emerald-400"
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
                        {isPickupOnly ? 'AMBIL DI TOKO (PICKUP)' : 'GERAI PEMENUHAN'}
                      </span>
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {isPickupOnly ? 'Mandiri' : 'Hub DIY'}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                      {activeShipping.storeName || activeShipping.pickupStore || 'Sportiva Store Malioboro'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                      {activeShipping.storeAddress ||
                        activeShipping.pickupAddress ||
                        'Jl. Malioboro No. 88, Gedongtengen, Kota Yogyakarta'}
                    </p>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                    <svg
                      className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-500"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {activeShipping.pickupHours || 'Buka: 09:00 - 21:00 WIB'}
                  </div>
                </div>
              </div>
            </section>

            {/* Validasi Pesanan Terverifikasi */}
            <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/35">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white dark:bg-emerald-500 dark:text-zinc-950">
                <svg
                  className="h-4.5 w-4.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-950 dark:text-emerald-300">
                  Validasi Pesanan Terverifikasi
                </p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-400/90">
                  Semua item tersedia dan siap diproses dari mitra toko resmi di Yogyakarta tanpa penundaan logistik.
                </p>
              </div>
            </div>

            {/* Back link */}
            <div>
              <button
                type="button"
                onClick={() => onEditCheckout?.()}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-100"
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
                  <path d="m12 19-7-7 7-7" />
                  <path d="M19 12H5" />
                </svg>
                Kembali ke Checkout
              </button>
            </div>
          </div>

          {/* Right Column: Payment Summary */}
          <aside className="space-y-4 lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">
                  Ringkasan Pembayaran
                </h2>
                <svg
                  className="h-4 w-4 text-slate-400 dark:text-zinc-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>

              {/* Per-store subtotals */}
              {groupedStores.length > 0 && (
                <div className="space-y-2 border-b border-slate-100 pb-4 text-xs dark:border-zinc-800">
                  {groupedStores.map((group) => (
                    <div
                      key={group.storeName}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-emerald-400" />
                        <span className="truncate">
                          Subtotal {group.storeName.replace(/^Sportiva Store\s*/i, '')}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-slate-900 dark:text-zinc-100">
                        {formatRupiah(group.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals Breakdown */}
              <div className="space-y-2.5 py-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-zinc-400">
                    Total Subtotal Produk
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-zinc-100">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-zinc-400">
                    Biaya Pengiriman
                    <span
                      title={activeShipping.eta || activeShipping.name}
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-300 text-[10px] text-slate-400 dark:border-zinc-700 dark:text-zinc-500"
                    >
                      i
                    </span>
                  </span>
                  <span
                    className={
                      shippingCost === 0
                        ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                        : 'font-semibold text-slate-900 dark:text-zinc-100'
                    }
                  >
                    {shippingCost === 0 ? 'Gratis' : formatRupiah(shippingCost)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Diskon Voucher</span>
                    <span className="font-semibold">-{formatRupiah(discount)}</span>
                  </div>
                )}
              </div>

              {/* Regional Shipping Note */}
              <div className="mb-4 flex items-start gap-2 rounded-xl bg-blue-50/90 p-3 text-xs text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>
                  Biaya pengiriman dikonfirmasi sesuai ketentuan wilayah Kota Yogyakarta.
                </span>
              </div>

              {/* Grand Total Highlight */}
              <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                    TOTAL TAGIHAN
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                    Termasuk PPN 11%
                  </p>
                </div>
                <p className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl dark:text-zinc-50">
                  {formatRupiah(grandTotal)}
                </p>
              </div>

              {/* Primary CTA */}
              <button
                type="button"
                disabled={cartItems.length === 0}
                onClick={handleConfirm}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                <span>Konfirmasi &amp; Lanjut ke Pembayaran</span>
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="14" x="2" y="5" rx="2" />
                  <line x1="2" x2="22" y1="10" y2="10" />
                </svg>
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                <svg
                  className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                Enkripsi 256-bit SSL Terjamin
              </p>
            </div>

            {/* Customer Support Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                  <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
                </svg>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                Butuh bantuan terkait pesanan Anda?
              </p>
              <button
                type="button"
                onClick={() => setShowSupportModal((prev) => !prev)}
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-blue-600 transition hover:text-blue-700 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Hubungi Layanan Pelanggan →
              </button>
              {showSupportModal && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs text-slate-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  <p className="font-semibold text-slate-900 dark:text-zinc-100">
                    Sportiva Care Yogyakarta
                  </p>
                  <p className="mt-1">WhatsApp: +62 274-555-0192</p>
                  <p>Email: care@sportiva.id (08:00 - 21:00 WIB)</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
