import React, { useState, useEffect } from 'react';

export const DEFAULT_SHIPPING_OPTIONS = [
  {
    id: 'reguler-diy',
    type: 'delivery',
    name: 'Kurir Reguler (JNE / SiCepat)',
    eta: 'Estimasi 2–3 hari kerja',
    cost: 18000,
    badge: 'HEMAT',
    description: 'Pengiriman ekonomis terasuransi ke seluruh wilayah D.I. Yogyakarta & Jawa.',
    coverage: 'Seluruh DIY & Nasional',
  },
  {
    id: 'sameday-diy',
    type: 'delivery',
    name: 'Kilat / Same-Day DIY (Sportiva Express)',
    eta: 'Tiba hari ini (3–6 jam)',
    cost: 28000,
    badge: 'CEPAT',
    description: 'Armada kurir khusus Sportiva untuk area Kota Yogyakarta, Sleman, dan Bantul.',
    coverage: 'Kota Yogyakarta, Sleman, Bantul',
  },
  {
    id: 'instant-diy',
    type: 'delivery',
    name: 'Instan 2 Jam (GoSend / GrabExpress)',
    eta: 'Estimasi 1–2 jam',
    cost: 42000,
    badge: 'TERCEPAT',
    description: 'Pengiriman langsung dari gerai terdekat ke lokasi Anda tanpa transit.',
    coverage: 'Radius 15 km dari gerai Yogyakarta',
  },
  {
    id: 'pickup-malioboro',
    type: 'pickup',
    name: 'Pickup Gerai Malioboro',
    storeName: 'Sportiva Store Malioboro',
    storeAddress: 'Jl. Malioboro No. 56, Danurejan, Kota Yogyakarta, D.I. Yogyakarta 55213',
    hours: 'Buka 09:00 – 21:30 WIB',
    distance: '1.8 km dari pusat kota',
    eta: 'Siap Pickup Cepat (1–2 Jam)',
    cost: 0,
    badge: 'DIREKOMENDASIKAN',
    description: 'Ambil langsung di flagship store Malioboro tanpa biaya kirim.',
  },
  {
    id: 'pickup-gondokusuman',
    type: 'pickup',
    name: 'Pickup Gerai Gondokusuman',
    storeName: 'Sportiva Store Gondokusuman',
    storeAddress: 'Jl. Jend. Sudirman No. 42, Terban, Kec. Gondokusuman, Kota Yogyakarta 55223',
    hours: 'Buka 09:00 – 21:30 WIB',
    distance: '2.4 km dari lokasi Anda',
    eta: 'Siap Pickup Cepat (1–2 Jam)',
    cost: 0,
    badge: 'GRATIS ONGKIR',
    description: 'Konter ekspres pickup khusus pesanan online di area Gondokusuman.',
  },
  {
    id: 'pickup-sleman',
    type: 'pickup',
    name: 'Pickup Gerai Sleman (Ringroad Utara)',
    storeName: 'Sportiva Store Sleman',
    storeAddress: 'Jl. Ringroad Utara No. 88, Condongcatur, Depok, Kab. Sleman 55281',
    hours: 'Buka 10:00 – 22:00 WIB',
    distance: '5.2 km dari lokasi Anda',
    eta: 'Siap Pickup Hari Ini (2–3 Jam)',
    cost: 0,
    badge: 'GRATIS ONGKIR',
    description: 'Lokasi strategis dekat area kampus Sleman dengan parkir luas.',
  },
];

function formatIDR(value) {
  return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

export default function ShippingOptionsPage({
  selectedShipping,
  onSelectShipping,
  onConfirmShipping,
  onBackToCheckout,
  shippingCity = 'Kota Yogyakarta',
}) {
  const deliveryOptions = DEFAULT_SHIPPING_OPTIONS.filter((opt) => opt.type === 'delivery');
  const pickupOptions = DEFAULT_SHIPPING_OPTIONS.filter((opt) => opt.type === 'pickup');
  const isDeliveryAllowed = shippingCity === 'Kota Yogyakarta';

  const initialOption =
    DEFAULT_SHIPPING_OPTIONS.find((opt) => opt.id === selectedShipping?.id) ||
    selectedShipping ||
    pickupOptions[0];

  const [currentSelection, setCurrentSelection] = useState(
    !isDeliveryAllowed && initialOption?.type === 'delivery' ? pickupOptions[0] : initialOption
  );
  const [showOuterAreaTip, setShowOuterAreaTip] = useState(false);

  const activeOption =
    (selectedShipping &&
      DEFAULT_SHIPPING_OPTIONS.find((opt) => opt.id === selectedShipping.id)) ||
    currentSelection;

  useEffect(() => {
    if (!isDeliveryAllowed && activeOption?.type === 'delivery' && pickupOptions[0]) {
      setCurrentSelection(pickupOptions[0]);
      onSelectShipping?.(pickupOptions[0]);
    }
  }, [isDeliveryAllowed, activeOption?.type]);

  const isDeliverySelected = isDeliveryAllowed && activeOption?.type === 'delivery';
  const isPickupSelected = activeOption?.type === 'pickup';
  const canConfirm = Boolean(activeOption && (isDeliveryAllowed || activeOption.type === 'pickup'));

  const handleChooseOption = (option) => {
    if (!isDeliveryAllowed && option.type === 'delivery') return;
    setCurrentSelection(option);
    onSelectShipping?.(option);
  };

  const handleConfirm = () => {
    if (!canConfirm) return;
    onSelectShipping?.(activeOption);
    onConfirmShipping?.(activeOption);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Breadcrumb + 3-Step Indicator */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
          <span>Beranda</span>
          <span>/</span>
          <span>Keranjang</span>
          <span>/</span>
          <button
            type="button"
            onClick={() => onBackToCheckout?.()}
            className="transition hover:text-slate-900 dark:hover:text-zinc-100"
          >
            Checkout
          </button>
          <span>/</span>
          <span className="font-semibold text-blue-600 dark:text-emerald-400">Pengiriman/Pickup</span>
        </nav>

        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-blue-700 dark:bg-zinc-900 dark:text-emerald-400">
            ✓ DATA ALAMAT
          </span>
          <span className="h-px w-4 bg-slate-300 dark:bg-zinc-700" />
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-950 px-3 py-1 text-white dark:bg-emerald-500 dark:text-zinc-950">
            2 METODE PENGIRIMAN
          </span>
          <span className="hidden h-px w-4 bg-slate-300 dark:bg-zinc-700 sm:inline-block" />
          <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-slate-400 dark:bg-zinc-900 dark:text-zinc-500 sm:inline-flex">
            3 PEMBAYARAN
          </span>
        </div>
      </div>

      {/* Heading */}
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:bg-zinc-900 dark:text-emerald-400">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
          </svg>
          OPSI PEMENUHAN PESANAN
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 sm:text-3xl">
          Pilih Pengiriman atau Pickup
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Tentukan cara Anda menerima pesanan untuk wilayah operasional toko Sportiva D.I. Yogyakarta.
        </p>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Delivery + Store Pickup */}
        <div className="space-y-5 lg:col-span-8">
          {/* Card 1: Pengiriman ke Alamat (Delivery) */}
          <section
            className={`rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-zinc-900 sm:p-6 ${
              isDeliverySelected
                ? 'border-blue-600 ring-1 ring-blue-600/20 dark:border-emerald-500 dark:ring-emerald-500/20'
                : 'border-slate-200 dark:border-zinc-800'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    isDeliverySelected
                      ? 'border-blue-600 dark:border-emerald-500'
                      : 'border-slate-300 dark:border-zinc-600'
                  }`}
                >
                  {isDeliverySelected && (
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600 dark:bg-emerald-500" />
                  )}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">
                      Pengiriman ke Alamat (Delivery)
                    </h2>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:bg-zinc-800 dark:text-emerald-400">
                      REGULER &amp; KILAT DIY
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                    Kurir logistik nasional maupun armada Same-Day &amp; Instant Express Sportiva DIY.
                  </p>
                </div>
              </div>

              <svg className="h-6 w-6 text-slate-400 dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
              </svg>
            </div>

            {/* Delivery Courier Options */}
            {!isDeliveryAllowed && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
              >
                Alamat di luar wilayah Kota Yogyakarta ({shippingCity}) &mdash; pengiriman kurir tidak tersedia, silakan pilih <strong>Ambil di Toko (Pickup)</strong>.
              </div>
            )}

            <div className="mt-5 space-y-3">
              {deliveryOptions.map((option) => {
                const selected = isDeliveryAllowed && activeOption?.id === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={!isDeliveryAllowed}
                    onClick={() => handleChooseOption(option)}
                    className={`flex w-full flex-col gap-3 rounded-xl border p-4 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                      !isDeliveryAllowed
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100/70 opacity-50 dark:border-zinc-800 dark:bg-zinc-950/30'
                        : selected
                        ? 'border-blue-600 bg-blue-50/50 dark:border-emerald-500 dark:bg-emerald-500/10 cursor-pointer'
                        : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-blue-600 bg-blue-600 dark:border-emerald-500 dark:bg-emerald-500'
                            : 'border-slate-300 bg-white dark:border-zinc-600 dark:bg-zinc-900'
                        }`}
                      >
                        {selected && <span className="h-1.5 w-1.5 rounded-full bg-white dark:bg-zinc-950" />}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-950 dark:text-zinc-50">{option.name}</span>
                          <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold tracking-wider text-blue-700 shadow-2xs dark:bg-zinc-800 dark:text-emerald-400">
                            {option.badge}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">{option.description}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                          <span className="text-emerald-700 dark:text-emerald-400">⏱ {option.eta}</span>
                          <span>• {option.coverage}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                      <span className="text-sm font-extrabold text-slate-950 dark:text-zinc-50">
                        {formatIDR(option.cost)}
                      </span>
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          selected
                            ? 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950'
                            : 'bg-white text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {selected ? '✓ Terpilih' : 'Pilih'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Optional DIY Outer Area Notice */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 px-4 py-3 text-xs dark:border-amber-500/20 dark:bg-amber-500/10">
              <p className="text-amber-900 dark:text-amber-200">
                <strong>Info Jangkauan DIY:</strong> Same-Day &amp; Instan berlaku untuk pesanan sebelum pukul 16:00 WIB.
              </p>
              <button
                type="button"
                onClick={() => setShowOuterAreaTip((prev) => !prev)}
                className="font-bold text-amber-800 underline underline-offset-4 dark:text-amber-300"
              >
                {showOuterAreaTip ? 'Tutup Info' : 'Cek Area Luar Kota'}
              </button>
            </div>

            {showOuterAreaTip && (
              <div className="mt-2 rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                Untuk wilayah luar radius armada kota (Kulon Progo / Gunungkidul tertentu), gunakan{' '}
                <strong>Kurir Reguler</strong> atau hemat ongkir dengan memilih{' '}
                <strong>Ambil di Toko (Pickup di Gerai Resmi)</strong> di bawah ini.
              </div>
            )}
          </section>

          {/* Card 2: Ambil di Toko (Pickup di Gerai Resmi) */}
          <section
            className={`rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-zinc-900 sm:p-6 ${
              isPickupSelected
                ? 'border-blue-600 ring-1 ring-blue-600/20 dark:border-emerald-500 dark:ring-emerald-500/20'
                : 'border-slate-200 dark:border-zinc-800'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    isPickupSelected
                      ? 'border-blue-600 dark:border-emerald-500'
                      : 'border-slate-300 dark:border-zinc-600'
                  }`}
                >
                  {isPickupSelected && (
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600 dark:bg-emerald-500" />
                  )}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">
                      Ambil di Toko (Pickup di Gerai Resmi)
                    </h2>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      DIREKOMENDASIKAN
                    </span>
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:bg-zinc-800 dark:text-emerald-400">
                      GRATIS ONGKIR
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                    Bebas biaya kirim. Ambil langsung di gerai resmi Sportiva Malioboro, Gondokusuman, atau Sleman.
                  </p>
                </div>
              </div>

              <svg className="h-6 w-6 text-blue-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M5 10v10h14V10M4 10l2-6h12l2 6M9 20v-6h6v6" />
              </svg>
            </div>

            <div className="mt-5">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                PILIH GERAI PENGAMBILAN
              </p>

              <div className="space-y-3">
                {pickupOptions.map((store) => {
                  const selected = activeOption?.id === store.id;
                  return (
                    <div
                      key={store.id}
                      onClick={() => handleChooseOption(store)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleChooseOption(store);
                        }
                      }}
                      className={`flex cursor-pointer flex-col gap-4 rounded-xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                        selected
                          ? 'border-blue-600 bg-blue-50/60 dark:border-emerald-500 dark:bg-emerald-500/10'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? 'bg-blue-600 text-white dark:bg-emerald-500 dark:text-zinc-950'
                              : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-950 dark:text-zinc-50">{store.storeName}</h3>
                            {selected && (
                              <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                Terpilih
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">{store.storeAddress}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium">
                            <span className="text-emerald-600 dark:text-emerald-400">⚡ {store.eta}</span>
                            <span className="text-slate-500 dark:text-zinc-400">• {store.hours}</span>
                            <span className="text-blue-600 dark:text-emerald-400">• {store.distance}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                        <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">GRATIS</span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                            selected
                              ? 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950'
                              : 'border border-slate-200 bg-white text-slate-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
                          }`}
                        >
                          {selected ? '✓ Terpilih' : 'Pilih Gerai'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pickup Note Box */}
              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-blue-50/70 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-zinc-800/70 dark:text-zinc-300">
                <svg className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>
                  <strong>Catatan Pengambilan:</strong> Anda akan menerima QR Code dan notifikasi WhatsApp segera
                  setelah tim staf Sportiva selesai menyiapkan dan memeriksa kelengkapan barang Anda. Tunjukkan
                  KTP/identitas saat verifikasi di konter toko.
                </p>
              </div>
            </div>
          </section>

          {/* Bottom Back Link */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onBackToCheckout?.()}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 transition hover:text-blue-600 dark:text-zinc-200 dark:hover:text-emerald-400"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Kembali ke Detail Checkout
            </button>
          </div>
        </div>

        {/* Right Column: Sticky Shipping Summary */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">Ringkasan Pengiriman</h2>
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:bg-zinc-800 dark:text-emerald-400">
                {isPickupSelected ? 'PICKUP GERAI' : 'KURIR DIY'}
              </span>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-zinc-950/70">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                METODE TERPILIH
              </p>
              <p className="mt-1 text-sm font-bold text-slate-950 dark:text-zinc-50">{activeOption?.name}</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">{activeOption?.eta}</p>
              {activeOption?.storeAddress && (
                <p className="mt-2 border-t border-slate-200/80 pt-2 text-[11px] text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
                  {activeOption.storeAddress}
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-zinc-400">
                  {isPickupSelected ? 'Biaya Pengambilan' : 'Ongkos Kirim'}
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {Number(activeOption?.cost || 0) === 0
                    ? 'Gratis (Pickup di Toko)'
                    : formatIDR(activeOption?.cost)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-zinc-400">Asuransi Pengiriman</span>
                <span className="font-semibold text-slate-800 dark:text-zinc-200">Sudah termasuk</span>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-blue-50/70 p-3 text-xs dark:bg-zinc-800/70">
              <svg className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <div className="text-[11px] leading-relaxed text-slate-600 dark:text-zinc-300">
                <p className="font-bold text-slate-900 dark:text-zinc-100">
                  {isPickupSelected ? activeOption?.storeName : activeOption?.name}
                </p>
                <p className="mt-0.5">
                  {isPickupSelected
                    ? 'Pesanan siap disiapkan langsung setelah proses verifikasi checkout selesai.'
                    : 'Resi pelacakan real-time akan dikirim otomatis melalui WhatsApp & halaman Status Pesanan.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirm}
              className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold shadow-sm transition ${
                canConfirm
                  ? 'bg-slate-950 text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer'
                  : 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500'
              }`}
            >
              Konfirmasi Metode Pengiriman
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>

            <div className="mt-3.5 flex items-center justify-center gap-3 text-[11px] text-slate-400 dark:text-zinc-500">
              <span>Jaminan Orisinal 100%</span>
              <span>•</span>
              <span>Enkripsi Aman</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
