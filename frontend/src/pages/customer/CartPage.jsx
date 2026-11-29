import React, { useMemo, useState } from 'react';

const PROMO_CODES = {
  SPORTIVA10: {
    code: 'SPORTIVA10',
    label: 'Diskon 10% (maks. Rp 250.000)',
    calculate: (subtotal) => Math.min(Math.round(subtotal * 0.1), 250000),
  },
  JOGJAHEMAT: {
    code: 'JOGJAHEMAT',
    label: 'Potongan Rp 50.000 khusus Yogyakarta',
    calculate: (subtotal) => (subtotal >= 250000 ? 50000 : 0),
    minSubtotal: 250000,
  },
  ONGKIRGRATIS: {
    code: 'ONGKIRGRATIS',
    label: 'Potongan Rp 20.000',
    calculate: (subtotal) => (subtotal >= 100000 ? 20000 : 0),
    minSubtotal: 100000,
  },
};

const POPULAR_CATEGORIES = [
  {
    id: 'Running',
    badge: 'POPULER',
    badgeClass: 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950',
    tag: 'RUNNING • ATLETIK',
    title: 'Sepatu Lari Profesional',
    description:
      'Bantalan responsif carbon-plate untuk maraton, speed run, dan latihan jarak jauh harian.',
    count: '240+ Produk',
    accentBg: 'from-blue-600/15 via-slate-100 to-indigo-100 dark:from-emerald-500/15 dark:via-zinc-800 dark:to-zinc-900',
  },
  {
    id: 'Badminton',
    badge: 'FAVORIT JUARA',
    badgeClass: 'bg-blue-600 text-white dark:bg-emerald-500 dark:text-zinc-950',
    tag: 'RAKET • COURT SPORTS',
    title: 'Raket Badminton & Aksesoris',
    description:
      'Pilihan seri head-heavy dan all-around dengan grip performa tinggi standar turnamen nasional.',
    count: '180+ Produk',
    accentBg: 'from-amber-500/15 via-slate-100 to-orange-100 dark:from-amber-500/15 dark:via-zinc-800 dark:to-zinc-900',
  },
  {
    id: 'Fitness',
    badge: 'BEST VALUE',
    badgeClass: 'bg-white/90 text-slate-900 dark:bg-zinc-950/90 dark:text-zinc-100',
    tag: 'FITNESS • STRENGTH',
    title: 'Perlengkapan Gym & Fitness',
    description:
      'Kettlebell, dumbel heksagonal, resistance bands, dan pakaian latihan kompresi berpori cepat kering.',
    count: '310+ Produk',
    accentBg: 'from-emerald-500/15 via-slate-100 to-teal-100 dark:from-teal-500/15 dark:via-zinc-800 dark:to-zinc-900',
  },
];

function formatIDR(value) {
  return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

function normalizeCartItem(item, index) {
  const product = item?.product || {};
  const id = item?.cartItemId ?? item?.id ?? product.id ?? `item-${index}`;
  const price = Number(item?.price ?? product.price ?? 0);
  const quantity = Math.max(1, Number(item?.quantity ?? item?.qty ?? 1));
  const stock = item?.stock ?? product.stock ?? 20;
  const unavailable = Boolean(
    item?.unavailable || item?.outOfStock || (typeof stock === 'number' && stock <= 0)
  );
  const size = item?.selectedSize || item?.size || '';
  const color = item?.selectedColor || item?.color || '';
  const variantParts = [];
  if (size) variantParts.push(`Ukuran: ${size}`);
  if (color) variantParts.push(color);
  const variantLabel = item?.variant || (variantParts.length ? variantParts.join(' / ') : 'Standar Resmi');

  return {
    raw: item,
    id,
    name: item?.name || product.name || 'Produk Sportiva',
    category: (item?.category || product.category || 'OLAHRAGA').toUpperCase(),
    brand: item?.brand || product.brand || '',
    price,
    quantity,
    stock: typeof stock === 'number' ? stock : 20,
    unavailable,
    variantLabel,
    storeName: item?.storeName || item?.branch || item?.storeBranch || 'Sportiva Store Malioboro',
    storeTag: item?.storeTag || (unavailable ? 'STOK HABIS' : 'SIAP KIRIM'),
    image: item?.image || item?.imageUrl || product.image || '',
    badge: item?.imageBadge || item?.badge || product.imageBadge || 'ORIGINAL',
  };
}

function ProductThumb({ item }) {
  return (
    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-br from-slate-100 to-slate-200/70 dark:border-zinc-800 dark:from-zinc-800 dark:to-zinc-900">
      {item.image ? (
        <img
          src={item.image}
          alt={item.name}
          className={`h-full w-full object-cover ${item.unavailable ? 'opacity-45 grayscale' : ''}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-2 text-slate-400 dark:text-zinc-500">
          {item.unavailable ? (
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" d="M5.6 5.6l12.8 12.8" />
            </svg>
          ) : (
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
          )}
        </div>
      )}
      {!item.unavailable && item.badge && (
        <span className="absolute left-1.5 top-1.5 rounded bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white dark:bg-emerald-500 dark:text-zinc-950">
          {item.badge}
        </span>
      )}
    </div>
  );
}

export default function CartPage({
  cartItems = [],
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onContinueShopping,
  onProceedCheckout,
}) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [helpNotice, setHelpNotice] = useState('');

  const normalizedItems = useMemo(
    () => (Array.isArray(cartItems) ? cartItems.map(normalizeCartItem) : []),
    [cartItems]
  );

  const groupedByStore = useMemo(() => {
    const groups = new Map();
    normalizedItems.forEach((item) => {
      if (!groups.has(item.storeName)) {
        groups.set(item.storeName, {
          storeName: item.storeName,
          items: [],
          activeSubtotal: 0,
          activeCount: 0,
        });
      }
      const group = groups.get(item.storeName);
      group.items.push(item);
      if (!item.unavailable) {
        group.activeSubtotal += item.price * item.quantity;
        group.activeCount += item.quantity;
      }
    });
    return Array.from(groups.values());
  }, [normalizedItems]);

  const activeItems = useMemo(
    () => normalizedItems.filter((item) => !item.unavailable),
    [normalizedItems]
  );

  const activeTotalQty = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.quantity, 0),
    [activeItems]
  );

  const subtotal = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [activeItems]
  );

  const discount = useMemo(() => {
    if (!appliedPromo) return 0;
    return appliedPromo.calculate(subtotal);
  }, [appliedPromo, subtotal]);

  const grandTotal = Math.max(0, subtotal - discount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoError('Masukkan kode voucher terlebih dahulu.');
      return;
    }
    const found = PROMO_CODES[cleaned];
    if (!found) {
      setPromoError('Kode tidak valid. Coba: SPORTIVA10, JOGJAHEMAT, atau ONGKIRGRATIS.');
      return;
    }
    if (found.minSubtotal && subtotal < found.minSubtotal) {
      setPromoError(`Minimum belanja ${formatIDR(found.minSubtotal)} untuk kode ${found.code}.`);
      return;
    }
    setAppliedPromo(found);
    setPromoError('');
    setPromoInput(found.code);
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError('');
  };

  // P-C04 Empty State ("Keranjang Kosong")
  if (normalizedItems.length === 0) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Breadcrumb + Step Pill */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => onContinueShopping?.()}
              className="inline-flex items-center gap-1.5 transition hover:text-slate-900 dark:hover:text-zinc-100"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V21a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1v-10.5z" />
              </svg>
              Beranda
            </button>
            <span>›</span>
            <span className="font-semibold text-slate-900 dark:text-zinc-100">Keranjang Belanja</span>
          </nav>

          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3.5 py-1.5 text-[11px] font-semibold text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-emerald-400" />
            <span>TAHAP 1 DARI 3: PEMILIHAN ITEM</span>
            <span className="text-slate-400 dark:text-zinc-600">•</span>
            <span className="font-medium text-slate-600 dark:text-zinc-400">Gratis Pickup Gerai DIY</span>
          </div>
        </div>

        {/* Main Empty Cart Card */}
        <section className="rounded-3xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:px-12 sm:py-16">
          <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-blue-50/90 text-slate-800 dark:bg-zinc-800 dark:text-zinc-100">
            <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3a1 1 0 00.7 1.7H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span className="absolute -right-2 -top-2 inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-700 shadow-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              0 ITEM
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 sm:text-3xl">
            Keranjang Belanja Anda Kosong
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            Sepertinya Anda belum menambahkan produk apapun ke dalam keranjang belanja. Jelajahi ribuan perlengkapan
            olahraga pilihan dengan garansi keaslian 100% di katalog Sportiva.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onContinueShopping?.()}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Mulai Belanja
            </button>
            <button
              type="button"
              onClick={() => onContinueShopping?.()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Kembali ke Beranda
            </button>
          </div>

          {/* 3 Trust Features */}
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
            <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">100% Produk Asli</p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">Distributor resmi berlisensi</p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">30 Hari Penukaran</p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">Ukur ulang ukuran sepatu</p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">Pengiriman Instan</p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">Siap kirim dari gerai fisik DIY</p>
              </div>
            </div>
          </div>
        </section>

        {/* Inspirasi Koleksi / Kategori Paling Diminati */}
        <section className="mt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-emerald-400">
                INSPIRASI KOLEKSI <span className="mx-1 text-slate-300 dark:text-zinc-600">•</span>
                <span className="text-slate-500 dark:text-zinc-400">TREN MUSIM INI</span>
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
                Kategori Paling Diminati
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onContinueShopping?.()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              Lihat Semua Kategori
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {POPULAR_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className={`relative flex h-44 items-center justify-center bg-gradient-to-br ${cat.accentBg} p-5`}>
                  <span className={`absolute left-3.5 top-3.5 rounded-md px-2.5 py-1 text-[10px] font-bold tracking-wider ${cat.badgeClass}`}>
                    {cat.badge}
                  </span>
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 text-slate-700 shadow-sm backdrop-blur dark:bg-zinc-900/80 dark:text-zinc-200">
                    <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-zinc-500">{cat.tag}</p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-zinc-100">{cat.title}</h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                    {cat.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-zinc-800">
                    <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">{cat.count}</span>
                    <button
                      type="button"
                      onClick={() => onContinueShopping?.(cat.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:bg-zinc-800 dark:text-emerald-400 dark:hover:bg-zinc-700"
                    >
                      Eksplor
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Help Banner */}
        <section className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs dark:bg-zinc-800 dark:text-emerald-400">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Butuh bantuan mencari ukuran atau alat yang tepat?
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">
                Tim spesialis olahraga Sportiva siap memandu konsultasi pemilihan ukuran dan spesifikasi teknis.
              </p>
              {helpNotice && (
                <p className="mt-2 text-xs font-medium text-blue-700 dark:text-emerald-400">{helpNotice}</p>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-0 sm:shrink-0">
            <button
              type="button"
              onClick={() =>
                setHelpNotice('Spesialis Sportiva tersedia setiap hari 09:00–21:00 WIB via WhatsApp 0274-555-890.')
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              Live Chat Spesialis
            </button>
            <button
              type="button"
              onClick={() =>
                setHelpNotice('Panduan ukuran: EU 39–45 tersedia tukar ukuran gratis dalam 30 hari di seluruh gerai DIY.')
              }
              className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              Panduan Ukuran
            </button>
          </div>
        </section>
      </div>
    );
  }

  // P-C04 Populated Cart State
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Breadcrumb + Dispatch Pill */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
          <button
            type="button"
            onClick={() => onContinueShopping?.()}
            className="inline-flex items-center gap-1.5 transition hover:text-slate-900 dark:hover:text-zinc-100"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V21a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1v-10.5z" />
            </svg>
            Beranda
          </button>
          <span>›</span>
          <span className="font-semibold text-slate-900 dark:text-zinc-100">Keranjang Belanja</span>
        </nav>

        <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3.5 py-1 text-[11px] font-bold tracking-wider text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-emerald-400" />
          MULTI-STORE DISPATCH
        </span>
      </div>

      {/* Page Heading */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 sm:text-3xl">
            Keranjang Belanja
          </h1>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold tracking-wide text-blue-700 dark:bg-emerald-500/15 dark:text-emerald-400">
            {activeTotalQty} ITEM TERPILIH
          </span>
        </div>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
          Terdapat {activeTotalQty} produk aktif dari {groupedByStore.length} cabang Sportiva siap diproses.
        </p>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Store Groups */}
        <div className="space-y-5 lg:col-span-8">
          {groupedByStore.map((group) => (
            <section
              key={group.storeName}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
            >
              {/* Store Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-blue-50/60 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-800/50">
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-blue-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">{group.storeName}</h2>
                </div>
                <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 shadow-2xs dark:bg-zinc-900 dark:text-zinc-300">
                  SIAP KIRIM
                </span>
              </div>

              {/* Store Items */}
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {group.items.map((item) => {
                  const lineTotal = item.price * item.quantity;
                  if (item.unavailable) {
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-4 border-l-4 border-red-500 bg-red-50/60 p-5 dark:bg-red-950/20 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-4">
                          <ProductThumb item={item} />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                                {item.category}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-900/50 dark:text-red-300">
                                Stok Tidak Tersedia
                              </span>
                            </div>
                            <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-zinc-100">{item.name}</h3>
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                              Stok habis di {group.storeName}. Hapus item atau ubah toko pickup.
                            </p>
                            <p className="mt-1.5 text-sm font-bold text-slate-500 line-through dark:text-zinc-500">
                              {formatIDR(item.price)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                          <div className="text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                              TIDAK TERHITUNG
                            </p>
                            <p className="text-sm font-bold text-slate-400">-</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem?.(item.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                          >
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Hapus
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <ProductThumb item={item} />
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                            {item.category}
                          </p>
                          <h3 className="mt-0.5 text-base font-bold text-slate-950 dark:text-zinc-50">{item.name}</h3>
                          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                            Varian: {item.variantLabel}
                          </p>
                          <p className="mt-2 text-sm font-bold text-blue-600 dark:text-emerald-400">
                            {formatIDR(item.price)}
                            <span className="ml-1 text-xs font-normal text-slate-400 dark:text-zinc-500">/ unit</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-row items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-zinc-800 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <div className="sm:text-right">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                            SUBTOTAL
                          </p>
                          <p className="text-base font-bold text-slate-950 dark:text-zinc-50">{formatIDR(lineTotal)}</p>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800">
                            <button
                              type="button"
                              aria-label={`Kurangi jumlah ${item.name}`}
                              onClick={() => {
                                if (item.quantity > 1) {
                                  onUpdateQty?.(item.id, item.quantity - 1);
                                }
                              }}
                              disabled={item.quantity <= 1}
                              className="px-2.5 py-1.5 text-sm font-bold text-slate-700 transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-700"
                            >
                              −
                            </button>
                            <span className="min-w-[2rem] text-center text-xs font-bold text-slate-900 dark:text-zinc-100">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Tambah jumlah ${item.name}`}
                              onClick={() => {
                                if (item.quantity < item.stock) {
                                  onUpdateQty?.(item.id, item.quantity + 1);
                                }
                              }}
                              disabled={item.quantity >= item.stock}
                              className="px-2.5 py-1.5 text-sm font-bold text-slate-700 transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-700"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem?.(item.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400"
                          >
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Bottom Navigation Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onContinueShopping?.()}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 transition hover:text-blue-600 dark:text-zinc-200 dark:hover:text-emerald-400"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Lanjut Belanja
            </button>

            <button
              type="button"
              onClick={() => onClearCart?.()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Kosongkan Semua Item
            </button>
          </div>
        </div>

        {/* Right: Order Summary + Voucher + Empty Simulation */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950 dark:text-zinc-50">Ringkasan Pesanan</h2>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-zinc-800 dark:text-emerald-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>

            {/* Per-store Breakdown */}
            <div className="mt-4 space-y-2.5 rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-zinc-950/70">
              {groupedByStore.map((group) => (
                <div key={group.storeName} className="flex items-center justify-between gap-2">
                  <span className="truncate text-slate-600 dark:text-zinc-400">{group.storeName}</span>
                  <span className="shrink-0 font-bold text-slate-900 dark:text-zinc-100">
                    {formatIDR(group.activeSubtotal)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-slate-200/80 pt-2.5 dark:border-zinc-800">
                <span className="text-slate-500 dark:text-zinc-400">Total Item Aktif</span>
                <span className="font-bold text-slate-900 dark:text-zinc-100">{activeTotalQty} Produk</span>
              </div>
            </div>

            {/* Voucher / Promo Input */}
            <form onSubmit={handleApplyPromo} className="mt-4">
              <label
                htmlFor="sportiva-voucher-input"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400"
              >
                Kode Voucher / Promo
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="sportiva-voucher-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    if (promoError) setPromoError('');
                  }}
                  placeholder="Contoh: SPORTIVA10"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                >
                  Terapkan
                </button>
              </div>
              {promoError && <p className="mt-1.5 text-[11px] font-medium text-red-600 dark:text-red-400">{promoError}</p>}
              {appliedPromo && (
                <div className="mt-2 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <span>
                    <strong>{appliedPromo.code}</strong> aktif ({appliedPromo.label})
                  </span>
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="ml-2 font-bold underline hover:opacity-80"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </form>

            {/* Official Stock Guarantee */}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-blue-50/70 p-3 text-xs dark:bg-zinc-800/70">
              <svg className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <div>
                <p className="font-bold text-slate-900 dark:text-zinc-100">Jaminan Stok Resmi</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-zinc-400">
                  Barang 100% otentik langsung dari mitra cabang resmi Sportiva.
                </p>
              </div>
            </div>

            {/* Totals */}
            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 dark:border-zinc-800">
              {discount > 0 && (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400">
                    <span>Subtotal Produk</span>
                    <span className="font-semibold text-slate-900 dark:text-zinc-100">{formatIDR(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
                    <span>Diskon Voucher ({appliedPromo?.code})</span>
                    <span className="font-semibold">−{formatIDR(discount)}</span>
                  </div>
                </>
              )}
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-sm font-bold text-slate-900 dark:text-zinc-100">Total Harga</span>
                <span className="text-2xl font-extrabold tracking-tight text-blue-600 dark:text-emerald-400">
                  {formatIDR(grandTotal)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Pajak dan biaya pengiriman dihitung saat checkout.
              </p>
            </div>

            {/* Primary Checkout CTA */}
            <button
              type="button"
              disabled={activeItems.length === 0}
              onClick={() =>
                onProceedCheckout?.({
                  promoCode: appliedPromo?.code || '',
                  discount,
                  subtotal,
                  total: grandTotal,
                })
              }
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Lanjut ke Checkout
            </button>

            <div className="mt-3.5 flex items-center justify-center gap-4 text-[11px] text-slate-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Checkout Aman
              </span>
              <span className="inline-flex items-center gap-1">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Kirim Cepat
              </span>
            </div>
          </div>

          {/* Empty Cart Preview Card (Dev QA only) */}
          {import.meta.env.DEV && (
            <div className="rounded-2xl border border-slate-200 bg-blue-50/40 p-5 text-center dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100/80 text-slate-700 dark:bg-zinc-800 dark:text-zinc-200">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-2.3 2.3a1 1 0 00.7 1.7H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-zinc-100">Simulasi Keranjang Kosong</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                Lihat tampilan preview apabila keranjang belanja Anda kosong.
              </p>
              <button
                type="button"
                onClick={() => onClearCart?.()}
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600 underline-offset-4 hover:underline dark:text-emerald-400"
              >
                Kosongkan &amp; Lihat Preview →
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
