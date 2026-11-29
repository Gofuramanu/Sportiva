// src/pages/customer/ProductDetailPage.jsx
import React, { useEffect, useState } from 'react';
import {
  CUSTOMER_PRODUCTS,
  formatRupiah,
  getAvailableStoreCount,
} from '../../data/customerMockData';

const GALLERY_VIEWS = [
  { id: 'side', label: 'Tampak Samping', subtitle: 'Sudut Profil Utama' },
  { id: 'top', label: 'Tampak Atas', subtitle: 'Detail Upper & Breathability' },
  { id: 'sole', label: 'Outsole Grip', subtitle: 'Traksi & Stabilitas' },
  { id: 'detail', label: 'Detail Cushion', subtitle: 'Bantalan Responsif' },
];

export default function ProductDetailPage({
  product = CUSTOMER_PRODUCTS[0],
  onBackToCatalog,
  onAddToCart,
  onBuyNow,
  onCheckAvailability,
  onOpenCart,
  selectedStore = null,
}) {
  const activeProduct = product || CUSTOMER_PRODUCTS[0];
  const galleryViews =
    Array.isArray(activeProduct.gallery) && activeProduct.gallery.length > 0
      ? activeProduct.gallery
      : GALLERY_VIEWS;
  const [selectedSize, setSelectedSize] = useState(activeProduct.sizes?.[0] || '42');
  const [selectedColor, setSelectedColor] = useState(activeProduct.colors?.[0] || 'Hitam / Putih');
  const [qty, setQty] = useState(1);
  const [activeView, setActiveView] = useState(galleryViews[0]?.id || 'side');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [addedToast, setAddedToast] = useState(null);

  useEffect(() => {
    const firstGalleryId =
      Array.isArray(activeProduct.gallery) && activeProduct.gallery.length > 0
        ? activeProduct.gallery[0].id
        : 'side';
    setSelectedSize(activeProduct.sizes?.[Math.min(2, (activeProduct.sizes?.length || 1) - 1)] || activeProduct.sizes?.[0] || 'All Size');
    setSelectedColor(activeProduct.colors?.[0] || 'Standar');
    setQty(1);
    setActiveView(firstGalleryId);
    setAddedToast(null);
  }, [activeProduct.id]);

  const activeGalleryItem = galleryViews.find((v) => v.id === activeView) || galleryViews[0];
  const activeImage = activeGalleryItem?.image || activeProduct.image || '';

  const discountPct =
    activeProduct.originalPrice && activeProduct.originalPrice > activeProduct.price
      ? Math.round(((activeProduct.originalPrice - activeProduct.price) / activeProduct.originalPrice) * 100)
      : 0;

  const storeCount = getAvailableStoreCount(activeProduct);
  const maxStock = Math.max(1, activeProduct.stock || 10);

  const handleAddToCartClick = () => {
    if (onAddToCart) {
      onAddToCart({
        product: activeProduct,
        size: selectedSize,
        color: selectedColor,
        qty,
        selectedStore,
      });
    }
    setAddedToast(`${activeProduct.name} (${selectedSize}) masuk keranjang`);
  };

  const handleBuyNowClick = () => {
    if (onBuyNow) {
      onBuyNow({
        product: activeProduct,
        size: selectedSize,
        color: selectedColor,
        qty,
        selectedStore,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      {onBackToCatalog && (
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Kembali ke Katalog Produk
        </button>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Gallery + Trust Badges */}
        <div className="space-y-4 lg:col-span-7">
          {/* Main Hero Visual */}
          <div
            className={`relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br ${activeProduct.accentFrom} ${activeProduct.accentTo} text-white shadow-sm sm:min-h-[440px]`}
          >
            {activeImage ? (
              <img
                src={activeImage}
                alt={`${activeProduct.name} - ${activeGalleryItem?.label || ''}`}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : null}

            {/* Top-left Authenticity Badges */}
            <div className="absolute top-5 left-5 z-10 flex flex-col items-start gap-2">
              <span className="rounded-full bg-slate-950/90 px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase">
                ORIGINAL 100%
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold tracking-wider text-slate-900 uppercase shadow-xs">
                <svg className="h-3.5 w-3.5 text-emerald-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z" />
                </svg>
                GARANSI RESMI TOKO
              </span>
            </div>

            {/* Center Product Showcase (fallback if no image) */}
            {!activeImage ? (
              <div className="flex flex-col items-center p-8 text-center">
                <div className="flex h-44 w-44 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur-xs sm:h-52 sm:w-52">
                  <svg className="h-28 w-28 text-white" viewBox="0 0 120 90" fill="none">
                    <path
                      d="M16 64C16 56 24 48 36 45L54 24C58 20 64 21 66 26L74 42C82 46 98 48 104 56C107 60 106 67 100 70H22C18 70 16 67 16 64Z"
                      fill="currentColor"
                      fillOpacity="0.2"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path d="M18 63H104" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M52 34L64 38M48 41L60 45" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>
                <p className="mt-5 text-xs font-semibold tracking-widest text-white/70 uppercase">
                  {activeProduct.brand} · {activeProduct.sku}
                </p>
                <p className="mt-1 text-sm font-medium text-white/90">
                  {activeGalleryItem?.subtitle} — {selectedColor}
                </p>
              </div>
            ) : (
              <div className="absolute right-5 bottom-5 left-5 z-10 flex items-end justify-between gap-3">
                <div className="rounded-xl bg-black/55 px-3.5 py-2 backdrop-blur-xs">
                  <p className="text-[10px] font-semibold tracking-widest text-white/80 uppercase">
                    {activeProduct.brand} · {activeProduct.sku}
                  </p>
                  <p className="text-xs font-medium text-white">
                    {activeGalleryItem?.subtitle} — {selectedColor}
                  </p>
                </div>
              </div>
            )}

            {/* Bottom-right Zoom Indicator */}
            <span className="absolute right-5 bottom-5 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 text-slate-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="M21 21l-4.35-4.35M11 8v6M8 11h6" />
              </svg>
            </span>
          </div>

          {/* Thumbnail Selectors */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {galleryViews.map((view) => {
              const isSelected = activeView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setActiveView(view.id)}
                  className={`flex flex-col items-center justify-center overflow-hidden rounded-2xl border p-2 text-center transition cursor-pointer ${
                    isSelected
                      ? 'border-slate-950 bg-white shadow-xs ring-2 ring-slate-950/10 dark:border-emerald-500 dark:bg-zinc-900 dark:ring-emerald-500/20'
                      : 'border-slate-200 bg-white/70 hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700'
                  }`}
                >
                  {view.image ? (
                    <img
                      src={view.image}
                      alt={view.label}
                      className="h-14 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <span
                      className={`mt-1 h-2 w-2 rounded-full ${
                        isSelected ? 'bg-slate-950 dark:bg-emerald-400' : 'bg-slate-300 dark:bg-zinc-700'
                      }`}
                    />
                  )}
                  <span className="mt-2 text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
                    {view.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 3-Column Store Guarantees */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 17H3a1 1 0 01-1-1V6a1 1 0 011-1h11v12m0 0h2m-2 0a2 2 0 11-4 0m6 0a2 2 0 104 0m0 0h2v-5l-3-4h-3v9" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">Bebas Ongkir</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Min. belanja 500rb</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">Tukar Ukuran</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Garansi 7 hari pas</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">Ambil di Toko</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Tersedia di {storeCount} gerai DIY</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Product Info + Controls */}
        <div className="space-y-4 lg:col-span-5">
          {/* Success Added-to-Cart Toast Banner (matches P-C02 prototype!) */}
          {addedToast && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-emerald-500/30 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-slate-950 dark:text-zinc-100">Berhasil!</p>
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                      Tersimpan
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">{addedToast}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {onOpenCart && (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="text-xs font-bold text-blue-600 underline dark:text-emerald-400 cursor-pointer"
                  >
                    LIHAT
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAddedToast(null)}
                  aria-label="Tutup notifikasi"
                  className="rounded-md p-1 text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Product Details Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            {/* Category & Rating */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-blue-700 uppercase dark:bg-emerald-500/15 dark:text-emerald-400">
                {activeProduct.category}
              </span>
              <div className="flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-slate-900 dark:text-zinc-100">
                  <svg className="h-3.5 w-3.5 fill-amber-400 text-amber-400" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  {activeProduct.rating}
                </span>
                <span className="text-slate-400 dark:text-zinc-500">({activeProduct.reviewCount} Ulasan)</span>
                <span className="text-slate-300 dark:text-zinc-700">·</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Terjual {activeProduct.soldCount || '100+'}
                </span>
              </div>
            </div>

            {/* Title & Price */}
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-zinc-50">
              {activeProduct.name}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl font-extrabold text-slate-950 dark:text-zinc-50">
                {formatRupiah(activeProduct.price)}
              </span>
              {activeProduct.originalPrice > activeProduct.price && (
                <>
                  <span className="text-sm text-slate-400 line-through dark:text-zinc-500">
                    {formatRupiah(activeProduct.originalPrice)}
                  </span>
                  <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                    HEMAT {discountPct}%
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            <div className="mt-5">
              <h2 className="text-xs font-bold text-slate-900 dark:text-zinc-200">Deskripsi Produk</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                {activeProduct.description}
              </p>
            </div>

            {/* Specs Card */}
            {activeProduct.specs && activeProduct.specs.length > 0 && (
              <div className="mt-5 rounded-2xl border border-slate-200/70 bg-slate-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <h2 className="text-xs font-bold text-slate-900 dark:text-zinc-200">Spesifikasi</h2>
                <ul className="mt-2.5 space-y-1.5">
                  {activeProduct.specs.map((spec) => (
                    <li key={spec.label} className="flex items-start gap-2 text-xs text-slate-600 dark:text-zinc-400">
                      <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-700 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="9" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                      </svg>
                      <span>
                        <strong className="text-slate-900 dark:text-zinc-200">{spec.label}:</strong> {spec.value}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Size Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-zinc-200">
                  Pilih Ukuran
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                  className="text-[11px] font-semibold text-blue-600 hover:underline dark:text-emerald-400 cursor-pointer"
                >
                  Panduan Ukuran
                </button>
              </div>
              {showSizeGuide && (
                <p className="mt-2 rounded-lg bg-slate-100 px-3 py-2 text-[11px] text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                  Tips fitting Sportiva: Pilih ukuran yang biasa dipakai atau naik 0.5 cm untuk kenyamanan bermain intens.
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap gap-2">
                {(activeProduct.sizes || ['All Size']).map((size) => {
                  const isActive = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[48px] rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                        isActive
                          ? 'bg-slate-950 text-white shadow-xs dark:bg-emerald-500 dark:text-zinc-950'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Selector */}
            {activeProduct.colors && activeProduct.colors.length > 0 && (
              <div className="mt-4">
                <span className="text-xs font-bold text-slate-900 dark:text-zinc-200">
                  Pilih Warna
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeProduct.colors.map((color) => {
                    const isActive = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          isActive
                            ? 'border border-slate-950 bg-slate-950 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                            : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Stepper */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-200">Jumlah</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Stok tersedia: {maxStock} unit
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-sm font-bold text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  −
                </button>
                <span className="min-w-[24px] text-center text-xs font-bold text-slate-950 dark:text-zinc-100">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                  aria-label="Tambah jumlah"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-sm font-bold text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {selectedStore && (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                <span>
                  Gerai terpilih: <strong>{selectedStore.name}</strong>
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  onCheckAvailability &&
                  onCheckAvailability(activeProduct, { size: selectedSize, color: selectedColor })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 22V12h6v10" />
                </svg>
                Lihat Ketersediaan Toko
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleAddToCartClick}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100/90 px-4 py-3 text-xs font-bold text-slate-900 transition hover:bg-slate-200/80 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 cursor-pointer"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
                  </svg>
                  Tambah Keranjang
                </button>

                <button
                  type="button"
                  onClick={handleBuyNowClick}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
                >
                  Beli Langsung
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
