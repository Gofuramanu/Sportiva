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

const PAYMENT_OPTIONS = [
  {
    id: 'va-bca',
    name: 'Virtual Account BCA',
    group: 'Virtual Account',
    badge: 'OTOMATIS',
    description: 'Transfer via m-BCA, KlikBCA, atau ATM BCA • Verifikasi instan',
    bankCode: 'BCA',
    vaNumber: '8274 0192 8847',
  },
  {
    id: 'va-mandiri',
    name: 'Virtual Account Mandiri',
    group: 'Virtual Account',
    badge: 'OTOMATIS',
    description: "Bayar melalui Livin' by Mandiri atau ATM Mandiri",
    bankCode: 'MANDIRI',
    vaNumber: '8902 1044 7721',
  },
  {
    id: 'va-bri',
    name: 'Virtual Account BRI',
    group: 'Virtual Account',
    badge: 'OTOMATIS',
    description: 'Bayar melalui BRImo, Internet Banking, atau ATM BRI',
    bankCode: 'BRI',
    vaNumber: '2621 5088 3319',
  },
  {
    id: 'qris',
    name: 'QRIS',
    group: 'QRIS',
    badge: 'QRIS / INSTANT',
    description: 'Scan QRIS dari semua aplikasi mobile banking & dompet digital',
    bankCode: 'QRIS',
    vaNumber: 'QRIS-SPV-20260421',
  },
  {
    id: 'ewallet',
    name: 'E-Wallet (GoPay / OVO / DANA)',
    group: 'E-Wallet',
    badge: 'INSTANT',
    description: 'GoPay, OVO, DANA — konfirmasi instan tanpa kode transfer',
    bankCode: 'E-WALLET',
    vaNumber: 'EW-0812-3456-7890',
    providers: ['GoPay', 'OVO', 'DANA'],
  },
  {
    id: 'cod-gerai',
    name: 'COD Gerai Sportiva',
    group: 'Bayar di Gerai',
    badge: 'BAYAR DI TEMPAT',
    description: 'Bayar tunai atau kartu EDC saat pengambilan di gerai Yogyakarta',
    bankCode: 'COD',
    vaNumber: 'COD-YGY-00421',
  },
];

function resolveMethodId(selectedPaymentMethod) {
  if (!selectedPaymentMethod) return 'va-bca';
  if (typeof selectedPaymentMethod === 'string') {
    const exact = PAYMENT_OPTIONS.find((m) => m.id === selectedPaymentMethod);
    if (exact) return exact.id;
    const lower = selectedPaymentMethod.toLowerCase();
    if (lower.includes('mandiri')) return 'va-mandiri';
    if (lower.includes('bri')) return 'va-bri';
    if (lower.includes('qris')) return 'qris';
    if (
      lower.includes('gopay') ||
      lower.includes('ovo') ||
      lower.includes('dana') ||
      lower.includes('wallet')
    ) {
      return 'ewallet';
    }
    if (lower.includes('cod') || lower.includes('gerai')) return 'cod-gerai';
    return 'va-bca';
  }
  return resolveMethodId(selectedPaymentMethod.id || selectedPaymentMethod.name);
}

function PaymentIcon({ id }) {
  if (id === 'qris') {
    return (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="6" height="6" x="3" y="3" rx="1" />
        <rect width="6" height="6" x="15" y="3" rx="1" />
        <rect width="6" height="6" x="3" y="15" rx="1" />
        <path d="M15 15h2v2h-2z" />
        <path d="M19 15h2v2h-2z" />
        <path d="M15 19h2v2h-2z" />
        <path d="M19 19h2v2h-2z" />
      </svg>
    );
  }
  if (id === 'ewallet') {
    return (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
        <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
      </svg>
    );
  }
  if (id === 'cod-gerai') {
    return (
      <svg
        className="h-5 w-5"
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
    );
  }
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="3" x2="21" y1="22" y2="22" />
      <line x1="6" x2="6" y1="18" y2="11" />
      <line x1="10" x2="10" y1="18" y2="11" />
      <line x1="14" x2="14" y1="18" y2="11" />
      <line x1="18" x2="18" y1="18" y2="11" />
      <polygon points="12 2 20 7 4 7" />
    </svg>
  );
}

export default function PaymentPage({
  order = null,
  selectedPaymentMethod = 'va-bca',
  onSelectPaymentMethod,
  onCompletePayment,
  onBackToConfirmation,
}) {
  const [localMethodId, setLocalMethodId] = useState(() =>
    resolveMethodId(selectedPaymentMethod)
  );
  const [selectedEwalletProvider, setSelectedEwalletProvider] = useState('GoPay');
  const [showOrderSummary, setShowOrderSummary] = useState(false);

  const activeMethodId = selectedPaymentMethod
    ? resolveMethodId(selectedPaymentMethod)
    : localMethodId;

  const activeMethod = useMemo(() => {
    const found =
      PAYMENT_OPTIONS.find((m) => m.id === activeMethodId) || PAYMENT_OPTIONS[0];
    if (found.id === 'ewallet') {
      return {
        ...found,
        displayName: `E-Wallet ${selectedEwalletProvider}`,
        provider: selectedEwalletProvider,
      };
    }
    return {
      ...found,
      displayName: found.name,
    };
  }, [activeMethodId, selectedEwalletProvider]);

  const orderId = order?.id || order?.orderNumber || 'SPV-2026-00421';
  const orderItems = order?.items || [];
  const computedSubtotal = orderItems.reduce(
    (sum, item) =>
      sum + Number(item.price ?? item.unitPrice ?? 0) * Number(item.quantity ?? item.qty ?? 1),
    0
  );
  const subtotal = Number(order?.subtotal ?? computedSubtotal);
  const shippingCost = Number(
    order?.shippingCost ?? order?.shippingMethod?.cost ?? 0
  );
  const discount = Number(order?.discount ?? 0);
  const totalAmount = Number(
    order?.total ??
      order?.grandTotal ??
      (subtotal > 0 ? Math.max(0, subtotal + shippingCost - discount) : 2900000)
  );

  const handleSelectMethod = (option) => {
    setLocalMethodId(option.id);
    onSelectPaymentMethod?.(option.id, option);
  };

  const handleTriggerStatus = (status) => {
    onCompletePayment?.(status, activeMethod);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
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
          <span>Checkout</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <button
            type="button"
            onClick={() => onBackToConfirmation?.()}
            className="transition hover:text-slate-900 dark:hover:text-zinc-100"
          >
            Konfirmasi Pesanan
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-600">
            ›
          </span>
          <span className="font-semibold text-slate-900 dark:text-zinc-100">
            Pembayaran
          </span>
        </nav>

        {/* Page Header + Order Meta Pill */}
        <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-blue-600 uppercase dark:text-emerald-400">
              CHECKOUT STEP 04 / 04
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
              Pembayaran
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                ID PESANAN
              </p>
              <p className="font-mono text-xs font-bold text-slate-900 dark:text-zinc-100">
                {orderId}
              </p>
            </div>
            <div className="h-7 w-px bg-slate-200 dark:bg-zinc-800" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 22h14" />
                <path d="M5 2h14" />
                <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
              </svg>
              Menunggu Pembayaran
            </span>
          </div>
        </header>

        {/* Main Payment Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          {/* Top Accent Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 dark:from-emerald-500 dark:via-teal-400 dark:to-emerald-500" />

          <div className="p-6 sm:p-8">
            {/* Grand Total Hero */}
            <div className="border-b border-slate-100 pb-6 text-center dark:border-zinc-800">
              <p className="text-[11px] font-bold tracking-widest text-slate-400 uppercase dark:text-zinc-500">
                TOTAL TAGIHAN
              </p>
              <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-zinc-50">
                {formatRupiah(totalAmount)}
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-medium text-blue-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <path d="m9 11 3 3L22 4" />
                </svg>
                Biaya pengiriman dikonfirmasi sesuai ketentuan &amp; asuransi tercover
              </div>

              {/* Collapsible Payment Summary */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowOrderSummary((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  {showOrderSummary
                    ? 'Sembunyikan Rincian Tagihan'
                    : 'Lihat Rincian Tagihan'}
                  <svg
                    className={`h-3.5 w-3.5 transition-transform ${
                      showOrderSummary ? 'rotate-180' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {showOrderSummary && (
                  <div className="mx-auto mt-3 max-w-md rounded-xl border border-slate-200/80 bg-slate-50 p-4 text-left text-xs dark:border-zinc-800 dark:bg-zinc-950/70">
                    <div className="flex justify-between py-1 text-slate-600 dark:text-zinc-400">
                      <span>
                        Subtotal Produk (
                        {orderItems.reduce(
                          (acc, i) => acc + Number(i.quantity ?? i.qty ?? 1),
                          0
                        ) || 1}{' '}
                        item)
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-zinc-100">
                        {formatRupiah(subtotal || totalAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 text-slate-600 dark:text-zinc-400">
                      <span>
                        Ongkos Kirim ({order?.shippingMethod?.name || 'Standar DIY'})
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-zinc-100">
                        {shippingCost === 0 ? 'Gratis' : formatRupiah(shippingCost)}
                      </span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between py-1 text-emerald-600 dark:text-emerald-400">
                        <span>Diskon Voucher</span>
                        <span className="font-semibold">
                          -{formatRupiah(discount)}
                        </span>
                      </div>
                    )}
                    <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-950 dark:border-zinc-800 dark:text-zinc-50">
                      <span>Total Bayar</span>
                      <span>{formatRupiah(totalAmount)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="pt-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                  Pilih Metode Pembayaran (Simulasi)
                </h2>
                <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-zinc-800 dark:text-emerald-400">
                  Mode Sandbox
                </span>
              </div>

              <div className="space-y-3" role="radiogroup" aria-label="Metode Pembayaran">
                {PAYMENT_OPTIONS.map((option) => {
                  const isSelected = activeMethodId === option.id;
                  return (
                    <div
                      key={option.id}
                      className={`rounded-xl border transition ${
                        isSelected
                          ? 'border-slate-950 bg-slate-50/90 ring-1 ring-slate-950 dark:border-emerald-500 dark:bg-emerald-500/5 dark:ring-emerald-500'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-950/40 dark:hover:border-zinc-700'
                      }`}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectMethod(option)}
                        className="flex w-full items-center justify-between gap-4 p-4 text-left"
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              isSelected
                                ? 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950'
                                : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            <PaymentIcon id={option.id} />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                                {option.name}
                              </span>
                              <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold tracking-wide text-blue-700 uppercase dark:bg-zinc-800 dark:text-emerald-400">
                                {option.badge}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                              {option.description}
                            </p>
                          </div>
                        </div>

                        {/* Radio dot */}
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            isSelected
                              ? 'border-slate-950 bg-slate-950 dark:border-emerald-500 dark:bg-emerald-500'
                              : 'border-slate-300 dark:border-zinc-600'
                          }`}
                        >
                          {isSelected && (
                            <span className="h-2 w-2 rounded-full bg-white dark:bg-zinc-950" />
                          )}
                        </span>
                      </button>

                      {/* Sub-provider selector for E-Wallet */}
                      {isSelected && option.providers && (
                        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/70 px-4 py-3 dark:border-zinc-800">
                          <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                            Pilih Dompet Digital:
                          </span>
                          {option.providers.map((provider) => {
                            const active = selectedEwalletProvider === provider;
                            return (
                              <button
                                key={provider}
                                type="button"
                                onClick={() => setSelectedEwalletProvider(provider)}
                                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                                  active
                                    ? 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950'
                                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                                }`}
                              >
                                {provider}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Primary CTA & Back Button */}
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => handleTriggerStatus('success')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  Simulasikan Pembayaran ({activeMethod.displayName})
                </button>

                <button
                  type="button"
                  onClick={() => onBackToConfirmation?.()}
                  className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Kembali ke Konfirmasi Pesanan
                </button>
              </div>

              {/* Sandbox Notice */}
              <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-blue-50/70 px-4 py-3 text-xs text-slate-600 dark:bg-zinc-950 dark:text-zinc-400">
                <svg
                  className="h-4 w-4 shrink-0 text-blue-600 dark:text-emerald-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4" />
                  <path d="M12 8h.01" />
                </svg>
                <span>
                  Prototipe ini dirancang khusus untuk pengujian alur Checkout &amp; tidak memproses transaksi uang riil.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Scenario Switcher Divider */}
        <div className="my-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-zinc-300">
            <svg
              className="h-4 w-4 text-blue-600 dark:text-emerald-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" x2="20" y1="21" y2="21" />
              <line x1="4" x2="20" y1="14" y2="14" />
              <line x1="4" x2="20" y1="7" y2="7" />
              <circle cx="9" cy="7" r="2" />
              <circle cx="15" cy="14" r="2" />
              <circle cx="11" cy="21" r="2" />
            </svg>
            Ingin menguji skenario status pesanan tertentu secara cepat?
          </div>
          <span className="font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
            PILIH KARTU STATE DI BAWAH ↓
          </span>
        </div>

        {/* Simulasi Status Alternatif (P-C08 Sandbox Cards) */}
        <section>
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-slate-900 dark:text-emerald-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
              <h2 className="text-lg font-extrabold text-slate-950 dark:text-zinc-50">
                Simulasi Status Alternatif
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Demonstrasikan skenario transisi UI hasil pembayaran untuk evaluator &amp; pengujian interaktif:
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* State: Success */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div>
                <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  STATE: PEMBAYARAN BERHASIL
                </p>
                <div className="rounded-xl bg-slate-50 p-5 text-center dark:bg-zinc-950/70">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/25 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                    <svg
                      className="h-6 w-6"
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
                  <h3 className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                    Pembayaran Berhasil!
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    Pesanan Anda sedang diverifikasi gudang dan disiapkan untuk pengiriman.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleTriggerStatus('success')}
                className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                Simulasikan Berhasil
              </button>
            </div>

            {/* State: Pending */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div>
                <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-blue-600" />
                  STATE: MENUNGGU PEMBAYARAN
                </p>
                <div className="rounded-xl bg-blue-50/70 p-5 text-center dark:bg-blue-950/25">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/15 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                    <svg
                      className="h-5 w-5"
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
                  <h3 className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                    Menunggu Pembayaran
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    Selesaikan transfer VA sebelum batas waktu berakhir.
                  </p>
                  <p className="mt-2 font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    23 : 59 : 45
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleTriggerStatus('pending')}
                className="mt-4 w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
              >
                Simulasikan Menunggu
              </button>
            </div>

            {/* State: Failed */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div>
                <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  STATE: PEMBAYARAN GAGAL
                </p>
                <div className="rounded-xl bg-rose-50/80 p-5 text-center dark:bg-rose-950/25">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-600 text-white dark:bg-rose-500">
                    <svg
                      className="h-5 w-5"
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
                  <h3 className="text-sm font-bold text-slate-950 dark:text-zinc-100">
                    Pembayaran Gagal
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    Saldo tidak mencukupi atau batas waktu sesi pembayaran telah habis.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleTriggerStatus('failed')}
                className="mt-4 w-full rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
              >
                Simulasikan Gagal
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
