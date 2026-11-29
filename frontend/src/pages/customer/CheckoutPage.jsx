import React, { useMemo, useState } from 'react';

const DIY_CITIES = [
  'Kota Yogyakarta',
  'Kabupaten Sleman',
  'Kabupaten Bantul',
  'Kabupaten Kulon Progo',
  'Kabupaten Gunungkidul',
];

const SAMPLE_YOGYA_ADDRESS = {
  recipientName: 'Budi Santoso',
  phone: '081227889900',
  city: 'Kota Yogyakarta',
  district: 'Gondokusuman',
  postalCode: '55223',
  address: 'Jl. Prof. Dr. Yohanes No. 18, Terban, Kec. Gondokusuman, Kota Yogyakarta',
  notes: 'Rumah pagar hitam sebelah apotek, hubungi WA jika sudah tiba.',
};

function formatIDR(value) {
  return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

function normalizeItem(item, index) {
  const product = item?.product || {};
  const price = Number(item?.price ?? product.price ?? 0);
  const quantity = Math.max(1, Number(item?.quantity ?? item?.qty ?? 1));
  const stock = item?.stock ?? product.stock ?? 12;
  return {
    id: item?.cartItemId ?? item?.id ?? product.id ?? `co-${index}`,
    name: item?.name || product.name || 'Produk Sportiva',
    category: (item?.category || product.category || 'OLAHRAGA').toUpperCase(),
    price,
    quantity,
    stock: typeof stock === 'number' ? stock : 12,
    size: item?.selectedSize || item?.size || '',
    color: item?.selectedColor || item?.color || '',
    storeName: item?.storeName || item?.branch || item?.storeBranch || 'Sportiva Store Malioboro',
    storeAddress:
      item?.storeAddress || 'Jl. Malioboro No. 56, Kota Yogyakarta • Pengiriman Langsung / Store Pickup',
    image: item?.image || item?.imageUrl || product.image || '',
    badge: item?.imageBadge || item?.badge || product.imageBadge || 'ASLI',
    unavailable: Boolean(item?.unavailable || item?.outOfStock),
  };
}

function validateShippingInfo(info) {
  const errors = {};
  if (!info.recipientName || info.recipientName.trim().length < 3) {
    errors.recipientName = 'Nama penerima wajib diisi (minimal 3 karakter).';
  }
  const phoneDigits = String(info.phone || '').replace(/\D/g, '');
  if (!phoneDigits || phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phone = 'Nomor telepon / WhatsApp wajib diisi (10–15 digit angka).';
  }
  if (!info.city || !info.city.trim()) {
    errors.city = 'Pilih kabupaten/kota tujuan di D.I. Yogyakarta.';
  }
  if (!info.district || info.district.trim().length < 3) {
    errors.district = 'Kecamatan wajib diisi (contoh: Gondokusuman, Depok).';
  }
  if (!/^\d{5}$/.test(String(info.postalCode || '').trim())) {
    errors.postalCode = 'Kode pos wajib terdiri dari 5 digit angka (contoh: 55223).';
  }
  if (!info.address || info.address.trim().length < 10) {
    errors.address = 'Alamat lengkap wajib diisi minimal 10 karakter (nama jalan, nomor rumah, RT/RW).';
  }
  return errors;
}

export default function CheckoutPage({
  cartItems = [],
  shippingInfo,
  onChangeShippingInfo,
  selectedShipping,
  onSelectShippingPage,
  onProceedConfirmation,
  onBackToCart,
  onChooseOtherStore,
  checkoutError = null,
}) {
  const [localInfo, setLocalInfo] = useState({
    recipientName: '',
    phone: '',
    city: 'Kota Yogyakarta',
    district: '',
    postalCode: '',
    address: '',
    notes: '',
  });
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [simulatedError, setSimulatedError] = useState(false);

  const formValues = {
    recipientName: shippingInfo?.recipientName ?? localInfo.recipientName,
    phone: shippingInfo?.phone ?? localInfo.phone,
    city: shippingInfo?.city || localInfo.city || 'Kota Yogyakarta',
    district: shippingInfo?.district ?? localInfo.district,
    postalCode: shippingInfo?.postalCode ?? localInfo.postalCode,
    address: shippingInfo?.address ?? localInfo.address,
    notes: shippingInfo?.notes ?? localInfo.notes,
  };

  const updateField = (field, value) => {
    const next = { ...formValues, [field]: value };
    setLocalInfo(next);
    onChangeShippingInfo?.(next);
  };

  const handleFillSample = () => {
    setLocalInfo(SAMPLE_YOGYA_ADDRESS);
    onChangeShippingInfo?.(SAMPLE_YOGYA_ADDRESS);
    setTouched({});
    setSubmitAttempted(false);
  };

  const validationErrors = useMemo(() => validateShippingInfo(formValues), [formValues]);
  const isFormValid = Object.keys(validationErrors).length === 0;

  const activeItems = useMemo(
    () =>
      (Array.isArray(cartItems) ? cartItems : [])
        .map(normalizeItem)
        .filter((item) => !item.unavailable),
    [cartItems]
  );

  const groupedByStore = useMemo(() => {
    const map = new Map();
    activeItems.forEach((item) => {
      if (!map.has(item.storeName)) {
        map.set(item.storeName, {
          storeName: item.storeName,
          storeAddress: item.storeAddress,
          items: [],
          subtotal: 0,
          totalQty: 0,
          hasLowStock: false,
        });
      }
      const g = map.get(item.storeName);
      g.items.push(item);
      g.subtotal += item.price * item.quantity;
      g.totalQty += item.quantity;
      if (item.stock <= 3) g.hasLowStock = true;
    });
    return Array.from(map.values());
  }, [activeItems]);

  const lowStockItems = useMemo(
    () => activeItems.filter((item) => item.stock > 0 && item.stock <= 3 && item.quantity <= item.stock),
    [activeItems]
  );

  const overStockItems = useMemo(
    () => activeItems.filter((item) => item.stock <= 0 || item.quantity > item.stock),
    [activeItems]
  );

  const hasStockConflict = overStockItems.length > 0;
  const isOutsideDeliveryCity = formValues.city !== 'Kota Yogyakarta';

  const totalQty = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.quantity, 0),
    [activeItems]
  );

  const productSubtotal = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [activeItems]
  );

  const shippingCost = selectedShipping ? Number(selectedShipping.cost || 0) : 0;
  const grandTotal = productSubtotal + shippingCost;

  const showError = (field) => (submitAttempted || touched[field]) && validationErrors[field];

  const handleContinue = (targetCallback) => {
    setSubmitAttempted(true);
    if (hasStockConflict || !isFormValid) return;
    targetCallback?.();
  };

  if (checkoutError || simulatedError) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900/50 dark:bg-zinc-900"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <span className="mt-4 inline-block rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-red-700 dark:bg-red-950/50 dark:text-red-300">
            P-C05 &bull; CHECKOUT GAGAL
          </span>
          <h1 className="mt-3 text-xl font-bold text-slate-950 dark:text-zinc-50">
            Terjadi kesalahan teknis memproses pesanan
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">
            {typeof checkoutError === 'string' && checkoutError
              ? checkoutError
              : 'Koneksi ke layanan alokasi stok cabang Yogyakarta terganggu sementara. Silakan coba lagi atau kembali ke keranjang.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setSimulatedError(false)}
              className="rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
            >
              Coba Lagi
            </button>
            <button
              type="button"
              onClick={() => {
                setSimulatedError(false);
                onBackToCart?.();
              }}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
            >
              Kembali ke Keranjang
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputBaseClass = (field) =>
    `mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none ${
      showError(field)
        ? 'border-red-400 bg-red-50/40 text-slate-900 focus:border-red-500 dark:border-red-500/70 dark:bg-red-950/20 dark:text-zinc-100'
        : 'border-slate-200 bg-white text-slate-900 focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-500'
    }`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
        <span>Beranda</span>
        <span>/</span>
        <button
          type="button"
          onClick={() => onBackToCart?.()}
          className="transition hover:text-slate-900 dark:hover:text-zinc-100"
        >
          Keranjang
        </button>
        <span>/</span>
        <span className="font-semibold text-slate-900 dark:text-zinc-100">Checkout</span>
      </nav>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-700 dark:bg-zinc-900 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-emerald-400" />
            TAHAP 1 DARI 3: VERIFIKASI KETERSEDIAAN &amp; ALAMAT
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 sm:text-3xl">
            Checkout Pesanan
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Lengkapi alamat penerima Yogyakarta dan periksa ketersediaan produk sebelum memilih pengiriman.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <svg className="h-4 w-4 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            100% Produk Original
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg className="h-4 w-4 text-blue-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            Garansi Gerai Fisik
          </span>
          {import.meta.env.DEV && (
            <button
              type="button"
              onClick={() => setSimulatedError(true)}
              className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300 cursor-pointer"
            >
              Simulasi Checkout Gagal
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column */}
        <div className="space-y-5 lg:col-span-8">
          {/* Stock Status Banners */}
          {hasStockConflict ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-300 bg-red-50 p-4 shadow-2xs dark:border-red-800/70 dark:bg-red-950/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M6.938 19h10.124c1.54 0 2.502-1.667 1.732-3L13.862 5c-.77-1.333-2.694-1.333-3.464 0L5.206 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-red-800 dark:text-red-300">
                      Stok Toko Tidak Mencukupi (UC-07 E2)
                    </h2>
                    <p className="mt-1 text-xs text-red-700 dark:text-red-300/90">
                      {overStockItems.map((item) => `Jumlah "${item.name}" melebihi stok toko (tersisa ${item.stock}).`).join(' ')}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onBackToCart?.()}
                    className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800 cursor-pointer"
                  >
                    Kembali ke Keranjang
                  </button>
                  <button
                    type="button"
                    onClick={() => (onChooseOtherStore ? onChooseOtherStore(overStockItems[0]) : onBackToCart?.())}
                    className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-800 dark:bg-zinc-900 dark:text-red-300 cursor-pointer"
                  >
                    Pilih Toko Lain
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">Stok Terkonfirmasi</h2>
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                    SIAP AMBIL
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">
                  {activeItems.length > 0
                    ? `${totalQty} item pesanan Anda tersedia di cabang Sportiva dan siap dikirim atau diambil langsung hari ini.`
                    : 'Belum ada item aktif di keranjang Anda.'}
                </p>
              </div>
            </div>
          )}

          {lowStockItems.length > 0 && (
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4 dark:border-red-900/50 dark:bg-red-950/30">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-700 text-white">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-red-800 dark:text-red-300">Peringatan: Stok Menipis</h3>
                  <p className="mt-1 text-xs text-red-700 dark:text-red-300/90">
                    Perhatian: {lowStockItems[0].name} tersisa {lowStockItems[0].stock} unit terakhir. Silakan konfirmasi
                    segera agar alokasi barang tidak terlepas ke pembeli lain.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onBackToCart?.()}
                className="text-xs font-bold text-red-700 underline underline-offset-4 hover:text-red-800 dark:text-red-300"
              >
                Kembali ke Keranjang
              </button>
            </div>
          )}

          {/* Recipient Address Form (Yogyakarta) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">
                  Alamat Penerima (D.I. Yogyakarta)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                  Digunakan untuk pengiriman kurir maupun verifikasi identitas saat pickup gerai.
                </p>
              </div>
              <button
                type="button"
                onClick={handleFillSample}
                className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-emerald-400 dark:hover:bg-zinc-700"
              >
                Isi Contoh Alamat DIY
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="co-recipient-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
                >
                  Nama Lengkap Penerima <span className="text-red-500">*</span>
                </label>
                <input
                  id="co-recipient-name"
                  type="text"
                  value={formValues.recipientName}
                  onChange={(e) => updateField('recipientName', e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, recipientName: true }))}
                  placeholder="Contoh: Budi Santoso"
                  className={inputBaseClass('recipientName')}
                />
                {showError('recipientName') && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                    {validationErrors.recipientName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Nomor Telepon / WhatsApp <span className="text-red-500">*</span>
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  value={formValues.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                  placeholder="Contoh: 081227889900"
                  className={inputBaseClass('phone')}
                />
                {showError('phone') && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{validationErrors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-city" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Kabupaten / Kota (DIY) <span className="text-red-500">*</span>
                </label>
                <select
                  id="co-city"
                  value={formValues.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, city: true }))}
                  className={inputBaseClass('city')}
                >
                  {DIY_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                {showError('city') && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{validationErrors.city}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="co-district"
                    className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
                  >
                    Kecamatan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="co-district"
                    type="text"
                    value={formValues.district}
                    onChange={(e) => updateField('district', e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, district: true }))}
                    placeholder="Gondokusuman"
                    className={inputBaseClass('district')}
                  />
                  {showError('district') && (
                    <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                      {validationErrors.district}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="co-postal"
                    className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
                  >
                    Kode Pos <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="co-postal"
                    type="text"
                    maxLength={5}
                    value={formValues.postalCode}
                    onChange={(e) => updateField('postalCode', e.target.value.replace(/\D/g, ''))}
                    onBlur={() => setTouched((prev) => ({ ...prev, postalCode: true }))}
                    placeholder="55223"
                    className={inputBaseClass('postalCode')}
                  />
                  {showError('postalCode') && (
                    <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                      {validationErrors.postalCode}
                    </p>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="co-address" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Alamat Lengkap <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="co-address"
                  rows={2}
                  value={formValues.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, address: true }))}
                  placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, patokan terdekat"
                  className={inputBaseClass('address')}
                />
                {showError('address') && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{validationErrors.address}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="co-notes" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Catatan untuk Kurir / Gerai <span className="font-normal text-slate-400">(Opsional)</span>
                </label>
                <input
                  id="co-notes"
                  type="text"
                  value={formValues.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Contoh: Titip di pos satpam atau siapkan pickup pukul 17:00 WIB"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-500"
                />
              </div>
            </div>
          </section>

          {/* Selected Shipping Method Card -> links to P-C06 */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-zinc-800 dark:text-emerald-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                  </svg>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                    METODE PENGIRIMAN TERPILIH
                  </p>
                  {selectedShipping ? (
                    <>
                      <h3 className="mt-0.5 text-sm font-bold text-slate-950 dark:text-zinc-50">
                        {selectedShipping.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">
                        {selectedShipping.eta || 'Estimasi standar'} •{' '}
                        <span className="font-semibold text-blue-600 dark:text-emerald-400">
                          {Number(selectedShipping.cost || 0) === 0
                            ? 'Gratis Ongkir'
                            : formatIDR(selectedShipping.cost)}
                        </span>
                      </p>
                    </>
                  ) : (
                    <>
                      <h3 className="mt-0.5 text-sm font-bold text-slate-950 dark:text-zinc-50">
                        Belum memilih metode pengiriman
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                        Pilih kurir reguler, kilat Same-Day DIY, atau gratis pickup di gerai Malioboro / Sleman.
                      </p>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectShippingPage?.()}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-900 transition hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              >
                {selectedShipping ? 'Ubah Metode' : 'Pilih Pengiriman'}
              </button>
            </div>
          </section>

          {/* Store-Grouped Allocated Items Summary */}
          {groupedByStore.map((group) => (
            <section
              key={group.storeName}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-blue-50/50 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-800/50">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 text-white dark:bg-zinc-950 dark:text-emerald-400">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">{group.storeName}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">{group.storeAddress}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                    group.hasLowStock
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                      : 'bg-blue-100 text-blue-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  }`}
                >
                  {group.hasLowStock
                    ? `${group.totalQty} UNIT (STOK MENIPIS)`
                    : `${group.totalQty} ITEM DIALOKASIKAN`}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {group.items.map((item) => {
                  const isItemOverStock = item.stock <= 0 || item.quantity > item.stock;
                  return (
                  <div
                    key={item.id}
                    className={`flex flex-wrap items-center justify-between gap-4 p-5 ${
                      isItemOverStock ? 'bg-red-50/70 dark:bg-red-950/25' : ''
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-400 dark:text-zinc-500">
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                          </div>
                        )}
                        <span className="absolute bottom-1 right-1 rounded bg-slate-950/90 px-1 py-0.5 text-[8px] font-bold text-white dark:bg-emerald-500 dark:text-zinc-950">
                          {item.badge}
                        </span>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-emerald-400">
                          {item.category}
                        </p>
                        <h4 className="text-sm font-bold text-slate-950 dark:text-zinc-50">{item.name}</h4>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {item.size && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                              Ukuran: {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                              Warna: {item.color}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
                          {item.quantity} Unit × <strong className="text-slate-800 dark:text-zinc-200">{formatIDR(item.price)}</strong>
                        </p>
                        {isItemOverStock && (
                          <p className="mt-1 text-xs font-bold text-red-700 dark:text-red-400">
                            Jumlah melebihi stok toko (tersisa {item.stock})
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-950 dark:text-zinc-50">
                        {formatIDR(item.price * item.quantity)}
                      </p>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                          item.stock <= 3 || isItemOverStock
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                            : 'bg-slate-950 text-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-400'
                        }`}
                      >
                        • {isItemOverStock ? `Stok Kurang (Sisa ${item.stock})` : item.stock <= 3 ? `Tersisa ${item.stock} Unit` : 'Siap Dipacking'}
                      </span>
                    </div>
                  </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/40">
                <span className="text-slate-600 dark:text-zinc-400">Subtotal Pesanan {group.storeName}</span>
                <span className="font-bold text-slate-950 dark:text-zinc-50">{formatIDR(group.subtotal)}</span>
              </div>
            </section>
          ))}

          {/* Footer Back Link */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => onBackToCart?.()}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 transition hover:text-blue-600 dark:text-zinc-200 dark:hover:text-emerald-400"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Kembali ke Keranjang
            </button>
            <span className="text-xs text-slate-400 dark:text-zinc-500">Checkout ID: #SPV-2026-9941</span>
          </div>
        </div>

        {/* Right Column: Sticky Summary */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">Ringkasan Pesanan</h2>
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:bg-zinc-800 dark:text-emerald-400">
                {groupedByStore.length > 1 ? `MULTI-TOKO (${groupedByStore.length})` : '1 TOKO'}
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-zinc-400">Total Harga Produk ({totalQty} barang)</span>
                <span className="font-bold text-slate-900 dark:text-zinc-100">{formatIDR(productSubtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-zinc-400">Estimasi Pengiriman</span>
                {selectedShipping ? (
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {shippingCost === 0 ? 'Gratis' : formatIDR(shippingCost)}
                  </span>
                ) : (
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-zinc-800 dark:text-zinc-300">
                    Dihitung berikutnya
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-zinc-400">Biaya Layanan &amp; Asuransi</span>
                <span className="font-bold text-slate-900 dark:text-zinc-100">Gratis</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-zinc-950/70">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {selectedShipping ? 'TOTAL TAGIHAN' : 'TOTAL TAGIHAN SEMENTARA'}
                  </p>
                  {!selectedShipping && (
                    <p className="text-[11px] text-slate-500 dark:text-zinc-500">Belum termasuk ongkos kirim</p>
                  )}
                </div>
                <p className="text-xl font-extrabold text-slate-950 dark:text-emerald-400">
                  {formatIDR(grandTotal)}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-blue-50/70 p-3 text-[11px] leading-relaxed text-slate-600 dark:bg-zinc-800/70 dark:text-zinc-300">
              <svg className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
              </svg>
              <span>
                Metode pengiriman ekspedisi, kurir instan DIY, atau opsi penjemputan mandiri di gerai fisik dapat
                diatur pada halaman Pilihan Pengiriman.
              </span>
            </div>

            {isOutsideDeliveryCity && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
              >
                Alamat di luar wilayah Kota Yogyakarta &mdash; pengiriman kurir tidak tersedia, silakan pilih <strong>Ambil di Toko (Pickup)</strong>.
              </div>
            )}

            {submitAttempted && !isFormValid && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
                Mohon lengkapi semua kolom alamat penerima yang bertanda wajib (*).
              </p>
            )}

            {hasStockConflict && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
                Perbaiki jumlah item yang melebihi stok toko sebelum melanjutkan checkout.
              </p>
            )}

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                disabled={hasStockConflict}
                onClick={() => {
                  const needsPickupSwitch = isOutsideDeliveryCity && selectedShipping?.type === 'delivery';
                  handleContinue(
                    selectedShipping && !needsPickupSwitch
                      ? onProceedConfirmation
                      : onSelectShippingPage
                  );
                }}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold shadow-sm transition ${
                  hasStockConflict
                    ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500'
                    : 'bg-slate-950 text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer'
                }`}
              >
                {isOutsideDeliveryCity && selectedShipping?.type === 'delivery'
                  ? 'Pilih Pickup Gerai (Wajib Luar Kota)'
                  : selectedShipping
                  ? 'Lanjutkan ke Konfirmasi Pesanan'
                  : 'Lanjutkan ke Pengiriman'}
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>

              {selectedShipping && (
                <button
                  type="button"
                  onClick={() => onSelectShippingPage?.()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  Ubah Metode Pengiriman
                </button>
              )}
            </div>

            <p className="mt-3.5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Enkripsi 256-bit Bank Grade Security
            </p>
          </div>

          {/* Fulfillment Pintar Card */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-zinc-100">
              FULFILLMENT PINTAR SPORTIVA
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
              Pesanan Anda dialokasikan dari pusat inventaris Yogyakarta untuk mempercepat pemrosesan. Anda dapat
              memilih pengiriman kurir atau pickup langsung di gerai Malioboro &amp; Sleman.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-emerald-400" />
              Hub Malioboro &amp; Sleman Sinkron
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
