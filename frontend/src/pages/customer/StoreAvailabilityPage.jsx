// src/pages/customer/StoreAvailabilityPage.jsx
import React, { useMemo, useState } from 'react';
import {
  CUSTOMER_PRODUCTS,
  STORE_BRANCHES,
  formatRupiah,
} from '../../data/customerMockData';

export default function StoreAvailabilityPage({
  product = CUSTOMER_PRODUCTS[0],
  selectedSize,
  selectedColor,
  selectedStoreId,
  onSelectStore,
  onBackToProduct,
  onProceedToCart,
  onSelectAlternativeProduct,
}) {
  const activeProduct = product || CUSTOMER_PRODUCTS[0];
  const displaySize = selectedSize || activeProduct.sizes?.[0] || '42';
  const displayColor = selectedColor || activeProduct.colors?.[0] || 'Hitam / Putih';

  const mergedBranches = useMemo(() => {
    const availMap = new Map(
      (activeProduct.storeAvailability || []).map((item) => [item.storeId, item.stock])
    );
    return STORE_BRANCHES.map((branch) => ({
      ...branch,
      stock: availMap.has(branch.id) ? availMap.get(branch.id) : 0,
    }));
  }, [activeProduct]);

  const primaryBranches = mergedBranches.filter((b) => b.isPrimaryZone);
  const extendedBranches = mergedBranches.filter((b) => !b.isPrimaryZone);

  const defaultSelectedId =
    selectedStoreId ||
    primaryBranches.find((b) => b.stock > 0)?.id ||
    mergedBranches.find((b) => b.stock > 0)?.id ||
    null;

  const [chosenStoreId, setChosenStoreId] = useState(defaultSelectedId);
  const [expandedRadius, setExpandedRadius] = useState(false);

  const chosenStore = mergedBranches.find((b) => b.id === chosenStoreId) || null;

  const alternativeProducts = useMemo(() => {
    return CUSTOMER_PRODUCTS.filter(
      (p) => p.id !== activeProduct.id && (p.category === activeProduct.category || p.stock > 5)
    ).slice(0, 3);
  }, [activeProduct.id, activeProduct.category]);

  const handleChooseStore = (branch) => {
    if (branch.stock <= 0) return;
    setChosenStoreId(branch.id);
    if (onSelectStore) onSelectStore(branch);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Product Summary Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-4">
          <div
            className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${activeProduct.accentFrom} ${activeProduct.accentTo} text-white`}
          >
            {activeProduct.image ? (
              <img
                src={activeProduct.image}
                alt={activeProduct.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <svg className="h-8 w-8 text-white/90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            )}
            <span className="absolute top-1 left-1 rounded bg-slate-950/90 px-1 py-0.5 text-[8px] font-bold uppercase">
              ORIGINAL
            </span>
          </div>

          <div>
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
              {activeProduct.category}
            </p>
            <h1 className="text-base font-extrabold text-slate-950 dark:text-zinc-100">
              {activeProduct.name}
            </h1>
            <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">
              {formatRupiah(activeProduct.price)}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-1 text-xs sm:items-end">
          <p className="text-slate-500 dark:text-zinc-400">
            Ukuran: <strong className="text-slate-900 dark:text-zinc-100">{displaySize}</strong>
          </p>
          <p className="text-slate-500 dark:text-zinc-400">
            Varian: <strong className="text-slate-900 dark:text-zinc-100">{displayColor}</strong>
          </p>
          <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Terverifikasi Resmi
          </span>
        </div>
      </div>

      {/* Main Store List */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-zinc-100">
          Ketersediaan di Toko
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
          Pilih toko terdekat untuk pengambilan langsung (pickup) atau pengiriman same-day dari gerai resmi Sportiva.
        </p>

        <div className="mt-5 space-y-3.5">
          {primaryBranches.map((branch) => {
            const isSelected = chosenStoreId === branch.id;
            const isOut = branch.stock <= 0;
            return (
              <div
                key={branch.id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 transition ${
                  isSelected
                    ? 'border-2 border-slate-950 bg-white shadow-sm dark:border-emerald-500 dark:bg-zinc-900'
                    : isOut
                    ? 'border border-slate-200/70 bg-slate-100/70 dark:border-zinc-800/70 dark:bg-zinc-900/40'
                    : 'border border-slate-200 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isSelected
                        ? 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950'
                        : isOut
                        ? 'bg-slate-200 text-slate-400 dark:bg-zinc-800 dark:text-zinc-600'
                        : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <circle cx="12" cy="11" r="3" />
                    </svg>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm font-bold ${
                          isOut ? 'text-slate-500 dark:text-zinc-400' : 'text-slate-950 dark:text-zinc-100'
                        }`}
                      >
                        {branch.name}
                      </h3>
                      {isSelected && (
                        <span className="rounded bg-slate-950 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase dark:bg-emerald-500 dark:text-zinc-950">
                          Terpilih
                        </span>
                      )}
                      {isOut && (
                        <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold tracking-wider text-rose-600 uppercase dark:bg-rose-500/15 dark:text-rose-400">
                          Stok Kosong
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                      {branch.address}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                      {isOut ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 font-semibold text-rose-600 dark:text-rose-400">
                            <span className="h-2 w-2 rounded-full bg-rose-500" />
                            Stok Habis
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 dark:text-zinc-400">Stok: 0 unit</span>
                          <span className="text-slate-400">·</span>
                          <button
                            type="button"
                            onClick={() => setExpandedRadius(true)}
                            className="font-semibold text-blue-600 underline dark:text-emerald-400 cursor-pointer"
                          >
                            Lihat Alternatif
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Tersedia
                          </span>
                          <span className="text-slate-300 dark:text-zinc-700">·</span>
                          <span className="font-medium text-slate-700 dark:text-zinc-300">
                            Stok: {branch.stock} unit
                          </span>
                          <span className="text-slate-300 dark:text-zinc-700">·</span>
                          <span className="text-slate-500 dark:text-zinc-400">
                            {branch.pickupEstimate}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isOut}
                  onClick={() => handleChooseStore(branch)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    isSelected
                      ? 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950'
                      : isOut
                      ? 'cursor-not-allowed bg-slate-200/80 text-slate-400 dark:bg-zinc-800 dark:text-zinc-600'
                      : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 cursor-pointer'
                  }`}
                >
                  {isSelected && (
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {isSelected ? 'Toko Terpilih' : 'Pilih Toko'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alternative Stores & Products Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-950 dark:text-zinc-100">
              Toko Alternatif
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Pilihan outlet lain dengan stok pengganti terdekat dari jangkauan logistik Anda.
            </p>
          </div>
          <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-[10px] font-bold tracking-wider text-slate-600 uppercase dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            RADIUS: {expandedRadius ? '50 KM' : '25 KM'}
          </span>
        </div>

        {!expandedRadius ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              </svg>
            </div>
            <h3 className="mt-4 text-sm font-bold text-slate-950 dark:text-zinc-100">
              Tidak Ada Alternatif Lain
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-500 dark:text-zinc-400">
              Tidak ada toko alternatif lain yang tersedia saat ini di radius 25 km dengan varian ukuran {displaySize}. Silakan perluas jangkauan radius atau pilih opsi pengiriman ekspres dari pusat pergudangan Sportiva.
            </p>
            <button
              type="button"
              onClick={() => setExpandedRadius(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200/80 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Perluas Jangkauan Radius
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Extended Branches */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {extendedBranches.map((branch) => {
                const isSelected = chosenStoreId === branch.id;
                const isOut = branch.stock <= 0;
                return (
                  <div
                    key={branch.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 ${
                      isSelected
                        ? 'border-2 border-slate-950 bg-white dark:border-emerald-500 dark:bg-zinc-900'
                        : 'border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-950 dark:text-zinc-100">{branch.name}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                        {branch.distanceKm} km · {isOut ? 'Stok habis' : `Stok: ${branch.stock} unit`}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isOut}
                      onClick={() => handleChooseStore(branch)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        isSelected
                          ? 'bg-slate-950 text-white dark:bg-emerald-500 dark:text-zinc-950'
                          : isOut
                          ? 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-600'
                          : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer'
                      }`}
                    >
                      {isSelected ? 'Terpilih' : 'Pilih'}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Alternative Products in Stock */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs font-bold text-slate-900 dark:text-zinc-200">
                Produk Alternatif Tersedia di Gerai Terdekat
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {alternativeProducts.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => onSelectAlternativeProduct && onSelectAlternativeProduct(alt)}
                    className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-left transition hover:border-slate-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-emerald-500/60 cursor-pointer"
                  >
                    <p className="text-[10px] font-bold text-slate-400 uppercase dark:text-zinc-500">{alt.category}</p>
                    <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-zinc-100">{alt.name}</p>
                    <p className="mt-1 text-xs font-extrabold text-blue-600 dark:text-emerald-400">
                      {formatRupiah(alt.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Real-Time Guarantee Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs dark:bg-zinc-800 dark:text-emerald-400">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-950 dark:text-zinc-100">
              Jaminan Ketersediaan Real-Time
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">
              Stok dikunci otomatis selama 15 menit setelah Anda menekan tombol Lanjutkan ke Keranjang.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
          Sistem Terintegrasi ERP
        </span>
      </div>

      {/* Bottom Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5 dark:border-zinc-800/80">
        <button
          type="button"
          onClick={() => onBackToProduct && onBackToProduct()}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Kembali ke Detail Produk
        </button>

        <button
          type="button"
          onClick={() =>
            onProceedToCart &&
            onProceedToCart({
              product: activeProduct,
              size: displaySize,
              color: displayColor,
              store: chosenStore,
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
        >
          Lanjutkan ke Keranjang
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
