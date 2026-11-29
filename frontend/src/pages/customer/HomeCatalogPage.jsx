// src/pages/customer/HomeCatalogPage.jsx
import React, { useMemo, useState } from 'react';
import {
  CUSTOMER_PRODUCTS,
  PRODUCT_CATEGORIES,
  formatRupiah,
  getAvailableStoreCount,
} from '../../data/customerMockData';

function ProductCardIllustration({ visualKey, className = 'h-24 w-24' }) {
  switch (visualKey) {
    case 'basketball-shoe':
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <path
            d="M16 64C16 56 24 48 36 45L54 24C58 20 64 21 66 26L74 42C82 46 98 48 104 56C107 60 106 67 100 70H22C18 70 16 67 16 64Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M18 63H104" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M52 34L64 38M48 41L60 45" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="88" cy="59" r="3" fill="currentColor" />
        </svg>
      );
    case 'badminton-racket':
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <ellipse cx="76" cy="30" rx="22" ry="16" transform="rotate(-35 76 30)" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.5" />
          <path d="M58 43L26 75" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M22 79L30 71" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="M64 24L88 36M68 38L84 22" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.6" />
        </svg>
      );
    case 'football':
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <circle cx="60" cy="45" r="28" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.5" />
          <polygon points="60,31 72,40 67,54 53,54 48,40" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="2" />
          <path d="M60 31V17M72 40L85 35M67 54L75 67M53 54L45 67M48 40L35 35" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'running-shoe':
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <path
            d="M15 60C18 52 30 48 44 43L60 28C63 26 67 27 69 31L77 45C86 48 100 50 106 58C108 62 104 68 98 68H22C17 68 14 64 15 60Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path d="M20 62C42 58 74 58 103 63" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M10 46H26M6 53H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
        </svg>
      );
    case 'tennis-racket':
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <ellipse cx="72" cy="34" rx="20" ry="24" transform="rotate(35 72 34)" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.5" />
          <path d="M55 51L30 76" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <circle cx="94" cy="60" r="8" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'gym-bag':
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <rect x="22" y="34" width="76" height="36" rx="10" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2.5" />
          <path d="M44 34V26C44 22 48 19 52 19H68C72 19 76 22 76 26V34" stroke="currentColor" strokeWidth="2.5" />
          <path d="M22 48H98" stroke="currentColor" strokeWidth="2" strokeOpacity="0.6" />
          <rect x="52" y="43" width="16" height="10" rx="3" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'swim-goggles':
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <rect x="20" y="34" width="34" height="22" rx="11" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.5" />
          <rect x="66" y="34" width="34" height="22" rx="11" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.5" />
          <path d="M54 45H66" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M12 45H20M100 45H108" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'basketball-jersey':
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <path
            d="M42 18L50 24C54 28 66 28 70 24L78 18L88 26L82 40V72H38V40L32 26L42 18Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <text x="60" y="55" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="800">
            12
          </text>
        </svg>
      );
    default:
      return (
        <svg className={className} viewBox="0 0 120 90" fill="none">
          <circle cx="60" cy="45" r="26" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      );
  }
}

const POPULAR_RECOMMENDATIONS = [
  { tag: 'BASKET', title: 'Sepatu Basket', count: '128 Produk', category: 'Basket', visualKey: 'basketball-shoe', gradient: 'from-slate-800 to-blue-950' },
  { tag: 'RAKET', title: 'Raket Badminton', count: '84 Produk', category: 'Badminton', visualKey: 'badminton-racket', gradient: 'from-sky-900 to-slate-900' },
  { tag: 'LARI', title: 'Sepatu Lari', count: '210 Produk', category: 'Lari', visualKey: 'running-shoe', gradient: 'from-cyan-900 to-slate-900' },
  { tag: 'FITNESS', title: 'Perlengkapan Gym', count: '95 Produk', category: 'Aksesoris', visualKey: 'gym-bag', gradient: 'from-zinc-800 to-slate-950' },
];

export default function HomeCatalogPage({
  products = CUSTOMER_PRODUCTS,
  searchQuery = '',
  onSearchChange,
  selectedCategory = 'Semua',
  onSelectCategory,
  onSelectProduct,
  onQuickAddToCart,
  onCheckStoreAvailability,
}) {
  const [sortBy, setSortBy] = useState('terbaru');
  const [onlyDiscount, setOnlyDiscount] = useState(false);
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [wishlist, setWishlist] = useState([]);

  const availableCategories = useMemo(() => {
    const dynamicCats = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    const ordered = PRODUCT_CATEGORIES.filter((c) => c !== 'Semua' && dynamicCats.includes(c));
    const extras = dynamicCats.filter((c) => !ordered.includes(c));
    return ['Semua', ...ordered, ...extras];
  }, [products]);

  const toggleWishlist = (e, productId) => {
    e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleResetFilters = () => {
    if (onSearchChange) onSearchChange('');
    if (onSelectCategory) onSelectCategory('Semua');
    setOnlyDiscount(false);
    setSortBy('terbaru');
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      const matchDiscount = !onlyDiscount || (p.originalPrice && p.originalPrice > p.price);
      return matchCategory && matchQuery && matchDiscount;
    });

    if (sortBy === 'termurah') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'termahal') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, searchQuery, selectedCategory, onlyDiscount, sortBy]);

  // P-C01 Empty State — Katalog (Tanpa Hasil)
  if (filteredProducts.length === 0) {
    const activeTerm = searchQuery.trim() || selectedCategory;
    return (
      <div className="space-y-8">
        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-blue-700 uppercase dark:bg-emerald-500/15 dark:text-emerald-400">
                Query Pencarian
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                0 Hasil Ditemukan
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-100">
              Hasil Pencarian
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
              Menampilkan hasil untuk:{' '}
              <span className="inline-block rounded-md bg-slate-200/80 px-2 py-0.5 font-semibold text-slate-900 dark:bg-zinc-800 dark:text-zinc-100">
                &ldquo;{activeTerm}&rdquo;
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-zinc-400">Pencarian Terkait:</span>
            {['Sepatu Lari', 'Sepatu Basket', 'Jersey'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  if (onSelectCategory) onSelectCategory('Semua');
                  if (onSearchChange) onSearchChange(term);
                }}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Main Empty Card */}
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500">
            <div className="relative">
              <svg className="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="M20 20l-3.5-3.5M9 9l4 4M13 9l-4 4" />
              </svg>
              <span className="absolute -right-2 -bottom-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white dark:bg-emerald-500 dark:text-zinc-950">
                !
              </span>
            </div>
          </div>

          <h2 className="mt-6 text-xl font-extrabold text-slate-950 dark:text-zinc-100">
            Produk Tidak Ditemukan
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-zinc-400">
            Maaf, kami tidak menemukan produk dengan kata kunci{' '}
            <span className="font-semibold text-slate-800 dark:text-zinc-200">&ldquo;{activeTerm}&rdquo;</span>. Coba
            periksa kembali ejaan kata kunci Anda atau jelajahi kategori olahraga populer di bawah ini.
          </p>

          {/* Tips Box */}
          <div className="mx-auto mt-6 max-w-md rounded-xl border border-slate-200/80 bg-slate-50 p-4 text-left dark:border-zinc-800 dark:bg-zinc-950/70">
            <p className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-zinc-200">
              <svg className="h-4 w-4 text-blue-600 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Tips Pencarian Sportiva
            </p>
            <ul className="mt-2 space-y-1 pl-6 text-xs text-slate-600 list-disc dark:text-zinc-400">
              <li>
                Gunakan kata kunci yang lebih umum (mis. <strong>&ldquo;Sepatu&rdquo;</strong> atau{' '}
                <strong>&ldquo;Raket&rdquo;</strong>)
              </li>
              <li>Pastikan penulisan merek sudah benar (mis. Sportiva, AquaSpeed)</li>
              <li>Hapus filter spesifik jika sebelumnya diterapkan</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Reset Filter &amp; Kembali ke Katalog
            </button>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100/80 px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200/80 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
              </svg>
              Ke Beranda
            </button>
          </div>
        </div>

        {/* Popular Categories Recommendation */}
        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-blue-600 uppercase dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-emerald-400" />
                Rekomendasi Populer
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-slate-950 dark:text-zinc-100">
                Kategori Populer Untuk Anda
              </h3>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-blue-600 hover:underline dark:text-emerald-400 cursor-pointer"
            >
              Lihat Semua Kategori →
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {POPULAR_RECOMMENDATIONS.map((rec) => (
              <button
                key={rec.title}
                type="button"
                onClick={() => {
                  if (onSearchChange) onSearchChange('');
                  if (onSelectCategory) onSelectCategory(rec.category);
                }}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 cursor-pointer"
              >
                <div className={`relative flex h-40 items-center justify-center bg-gradient-to-br ${rec.gradient} text-white`}>
                  <span className="absolute top-3 left-3 rounded-md bg-black/50 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase backdrop-blur">
                    {rec.tag}
                  </span>
                  <ProductCardIllustration visualKey={rec.visualKey} className="h-24 w-24 text-white/90 transition group-hover:scale-105" />
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-zinc-100">{rec.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">{rec.count}</p>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-emerald-400">
                    Jelajahi ›
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Offline Store Promo Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white dark:bg-emerald-500 dark:text-zinc-950">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 22V12h6v10" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Cari Stok Fisik di Gerai Sportiva Terdekat
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">
                Kunjungi gerai resmi kami di Yogyakarta, Sleman, dan Bantul untuk konsultasi fitting dan ketersediaan offline.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onCheckStoreAvailability && products[0]) {
                onCheckStoreAvailability(products[0]);
              } else {
                handleResetFilters();
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 cursor-pointer"
          >
            Temukan Gerai
          </button>
        </div>
      </div>
    );
  }

  // P-C01 Normal State — Beranda & Katalog Produk
  return (
    <div className="space-y-6">
      {/* Header + Filter & Sort Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-blue-600 uppercase dark:text-emerald-400">
            Official Storefront
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-100">
            Katalog Produk
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowFilterBar((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              showFilterBar || onlyDiscount
                ? 'border-slate-950 bg-slate-950 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M6 12h12M10 20h4" />
            </svg>
            Filter
          </button>

          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-slate-400 dark:text-zinc-500">Urutkan:</span>
            <select
              aria-label="Urutkan produk"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none dark:text-zinc-100 cursor-pointer"
            >
              <option value="terbaru" className="dark:bg-zinc-900">Terbaru</option>
              <option value="termurah" className="dark:bg-zinc-900">Harga Terendah</option>
              <option value="termahal" className="dark:bg-zinc-900">Harga Tertinggi</option>
              <option value="rating" className="dark:bg-zinc-900">Rating Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Expandable Extra Filter Strip */}
      {showFilterBar && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyDiscount}
                onChange={(e) => setOnlyDiscount(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-slate-950 dark:accent-emerald-500"
              />
              Hanya produk promo / diskon
            </label>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="font-semibold text-blue-600 hover:underline dark:text-emerald-400 cursor-pointer"
          >
            Reset Semua Filter
          </button>
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {availableCategories.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory && onSelectCategory(category)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-slate-950 text-white shadow-xs dark:bg-emerald-500 dark:text-zinc-950'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filteredProducts.map((product) => {
          const storeCount = getAvailableStoreCount(product);
          const isWishlisted = wishlist.includes(product.id);
          return (
            <article
              key={product.id}
              onClick={() => onSelectProduct && onSelectProduct(product)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 cursor-pointer"
            >
              {/* Product Studio Visual */}
              <div className={`relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br ${product.accentFrom} ${product.accentTo} text-white`}>
                {product.imageBadge && (
                  <span
                    className={`absolute top-3 left-3 z-10 rounded-md px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase shadow-xs ${
                      product.imageBadge === 'SISA 1 TOKO'
                        ? 'bg-white text-rose-600 dark:bg-rose-500/20 dark:text-rose-300 dark:border dark:border-rose-500/40'
                        : 'bg-white text-blue-700 dark:bg-zinc-950/80 dark:text-emerald-400'
                    }`}
                  >
                    {product.imageBadge}
                  </span>
                )}

                <button
                  type="button"
                  aria-label="Simpan ke favorit"
                  onClick={(e) => toggleWishlist(e, product.id)}
                  className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-xs transition hover:scale-105 dark:bg-zinc-900/80 dark:text-zinc-300 cursor-pointer"
                >
                  <svg
                    className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button>

                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="p-6">
                    <ProductCardIllustration
                      visualKey={product.visualKey}
                      className="h-28 w-28 text-white/90 transition duration-300 group-hover:scale-105"
                    />
                  </div>
                )}

                <span className="absolute right-3 bottom-3 z-10 rounded-md bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                  {product.brand}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                    {product.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 dark:text-zinc-200">
                    <svg className="h-3.5 w-3.5 fill-amber-400 text-amber-400" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    {product.rating}
                    <span className="font-normal text-slate-400 dark:text-zinc-500">
                      ({product.reviewCount})
                    </span>
                  </span>
                </div>

                <h2 className="mt-1.5 text-sm font-bold text-slate-950 transition group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                  {product.name}
                </h2>

                <div className="mt-1.5 flex items-baseline gap-2">
                  <p className="text-base font-extrabold text-slate-950 dark:text-zinc-50">
                    {formatRupiah(product.price)}
                  </p>
                  {product.originalPrice > product.price && (
                    <p className="text-xs text-slate-400 line-through dark:text-zinc-500">
                      {formatRupiah(product.originalPrice)}
                    </p>
                  )}
                </div>

                {/* Bottom Store Count + Quick Add */}
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 mt-4 dark:border-zinc-800/80">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onCheckStoreAvailability) onCheckStoreAvailability(product);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-500 transition hover:text-slate-900 dark:text-zinc-400 dark:hover:text-emerald-400 cursor-pointer"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    </svg>
                    <span>
                      Tersedia di <strong className="text-slate-800 dark:text-zinc-200">{storeCount} toko</strong>
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Tambah ${product.name} ke keranjang`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onQuickAddToCart) onQuickAddToCart(product);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-emerald-500 dark:hover:bg-emerald-500 dark:hover:text-zinc-950 cursor-pointer"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
                    </svg>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Footer Pagination Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5 text-xs text-slate-500 dark:border-zinc-800/80 dark:text-zinc-400">
        <p>
          Menampilkan <strong className="text-slate-900 dark:text-zinc-100">1–{filteredProducts.length}</strong> dari{' '}
          <strong className="text-slate-900 dark:text-zinc-100">{products.length}</strong> produk olahraga
        </p>

        <div className="flex items-center gap-1.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 font-bold text-white dark:bg-emerald-500 dark:text-zinc-950">
            1
          </span>
        </div>
      </div>
    </div>
  );
}
