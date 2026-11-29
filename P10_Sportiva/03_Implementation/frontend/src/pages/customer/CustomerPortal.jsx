// src/pages/customer/CustomerPortal.jsx
import React, { useEffect, useMemo, useState } from 'react';
import CustomerLayout from '../../components/CustomerLayout';
import {
  CUSTOMER_PRODUCTS,
  STORE_BRANCHES,
  PAYMENT_METHODS,
} from '../../data/customerMockData';
import HomeCatalogPage from './HomeCatalogPage';
import ProductDetailPage from './ProductDetailPage';
import StoreAvailabilityPage from './StoreAvailabilityPage';
import CartPage from './CartPage';
import CheckoutPage from './CheckoutPage';
import ShippingOptionsPage, { DEFAULT_SHIPPING_OPTIONS } from './ShippingOptionsPage';
import OrderConfirmationPage from './OrderConfirmationPage';
import PaymentPage from './PaymentPage';
import OrderStatusPage from './OrderStatusPage';
import CustomerLoginPage, { CUSTOMER_SESSION_KEY } from './CustomerLoginPage';
import {
  orderApi,
  catalogApi,
  loadSharedOfflineOrders,
  saveSharedOfflineOrders,
} from '../../services/api';

const STORE_CODE_TO_FRONT_ID = {
  'YGY-01': 'store-malioboro',
  'YGY-02': 'store-bantul',
  'YGY-03': 'store-sleman',
  'YGY-04': 'store-gejayan',
  'YGY-05': 'store-amplaz',
};

const VISUAL_BY_CATEGORY = {
  Sepatu: 'running-shoe',
  Lari: 'running-shoe',
  Basket: 'basketball-shoe',
  Badminton: 'badminton-racket',
  'Raket & Badminton': 'badminton-racket',
  Tenis: 'tennis-racket',
  'Alat Olahraga': 'football',
  'Sepak Bola': 'football',
  Pakaian: 'basketball-jersey',
  Renang: 'swim-goggles',
  Aksesoris: 'gym-bag',
  'Aksesoris & Gym': 'gym-bag',
};

const STOREFRONT_CATEGORY_MAP = {
  Sepatu: 'Lari',
  'Alat Olahraga': 'Sepak Bola',
  Pakaian: 'Basket',
  'Raket & Badminton': 'Badminton',
  'Aksesoris & Gym': 'Aksesoris',
};

function mergeBackendCatalogProducts(dbProducts = []) {
  return dbProducts.map((dbp) => {
    const matchedTemplate = CUSTOMER_PRODUCTS.find(
      (tpl) =>
        (dbp.sku && tpl.sku === dbp.sku) ||
        tpl.name.toLowerCase() === String(dbp.name || '').toLowerCase()
    );
    const branchList = Array.isArray(dbp.storeStocks) && dbp.storeStocks.length > 0
      ? dbp.storeStocks.map((ss) => ({
          storeId: STORE_CODE_TO_FRONT_ID[ss.storeCode] || `store-${ss.storeId}`,
          stock: Number(ss.stock || 0),
        }))
      : matchedTemplate?.storeAvailability || STORE_BRANCHES.map((b) => ({ storeId: b.id, stock: Math.max(0, Math.floor(Number(dbp.stock || 0) / 5)) }));

    if (matchedTemplate) {
      return {
        ...matchedTemplate,
        dbId: dbp.id,
        sku: dbp.sku || matchedTemplate.sku,
        name: dbp.name || matchedTemplate.name,
        price: Number(dbp.price || matchedTemplate.price),
        stock: Number(dbp.stock ?? matchedTemplate.stock),
        image: dbp.imageUrl || matchedTemplate.image || '',
        storeAvailability: branchList,
      };
    }

    return {
      id: `db-${dbp.id}`,
      dbId: dbp.id,
      sku: dbp.sku || `PRD-${dbp.id}`,
      name: dbp.name,
      brand: 'Sportiva Original',
      category: STOREFRONT_CATEGORY_MAP[dbp.category] || dbp.category || 'Aksesoris',
      price: Number(dbp.price || 0),
      originalPrice: null,
      rating: 4.8,
      reviewCount: 25,
      soldCount: '50+',
      stock: Number(dbp.stock || 0),
      sizes: ['Standard'],
      colors: ['Hitam / Abu'],
      description: dbp.description || 'Perlengkapan olahraga resmi Sportiva.',
      specs: [{ label: 'Kategori', value: dbp.category || 'Olahraga' }],
      imageBadge: 'BARU',
      image: dbp.imageUrl || '',
      visualKey: VISUAL_BY_CATEGORY[dbp.category] || 'gym-bag',
      accentFrom: 'from-slate-800',
      accentTo: 'to-blue-950',
      storeAvailability: branchList,
    };
  });
}

const CART_STORAGE_KEY = 'sportiva_customer_cart_v1';
const PROTECTED_CHECKOUT_SCREENS = new Set(['checkout', 'shipping', 'confirm', 'payment', 'status']);

function getInitialCustomerSession() {
  try {
    const raw = window.localStorage.getItem(CUSTOMER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

const DEFAULT_SHIPPING_INFO = {
  recipientName: '',
  phone: '',
  city: 'Kota Yogyakarta',
  district: '',
  postalCode: '',
  address: '',
  notes: '',
};

function buildCartItem(product, { size, color, qty = 1, store } = {}) {
  const resolvedSize = size || product.sizes?.[0] || 'Standard';
  const resolvedColor = color || product.colors?.[0] || 'Default';
  const resolvedStore = store || STORE_BRANCHES[0];
  const storeName = resolvedStore?.name || 'Sportiva Store Malioboro';
  const cartItemId = `${product.id}__${resolvedSize}__${resolvedColor}__${resolvedStore?.id || 'default'}`;

  return {
    cartItemId,
    id: product.id,
    sku: product.sku,
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: product.price,
    originalPrice: product.originalPrice,
    quantity: qty,
    qty,
    selectedSize: resolvedSize,
    size: resolvedSize,
    selectedColor: resolvedColor,
    color: resolvedColor,
    storeId: resolvedStore?.id || 'store-malioboro',
    storeName,
    branch: storeName,
    stock: product.stock ?? 10,
    image: product.image || product.image_url || '',
    imageBadge: product.imageBadge,
    visualKey: product.visualKey,
    accentFrom: product.accentFrom,
    accentTo: product.accentTo,
  };
}

function getInitialCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => {
          if (item?.image) return item;
          const matched = CUSTOMER_PRODUCTS.find((p) => p.id === item?.id || p.sku === item?.sku);
          return matched?.image ? { ...item, image: matched.image } : item;
        });
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return [];
}

function parseShopRoute(hash) {
  const clean = (hash || '#/shop').split('?')[0].replace(/\/+$/, '');
  if (clean === '#/shop' || clean === '') {
    return { screen: 'catalog', productId: null };
  }

  const productMatch = clean.match(/^#\/shop\/product\/(.+)$/);
  if (productMatch) {
    return { screen: 'product', productId: decodeURIComponent(productMatch[1]) };
  }

  const availMatch = clean.match(/^#\/shop\/availability\/(.+)$/);
  if (availMatch) {
    return { screen: 'availability', productId: decodeURIComponent(availMatch[1]) };
  }

  const staticRoutes = {
    '#/shop/login': 'login',
    '#/shop/cart': 'cart',
    '#/shop/checkout': 'checkout',
    '#/shop/shipping': 'shipping',
    '#/shop/confirm': 'confirm',
    '#/shop/payment': 'payment',
    '#/shop/status': 'status',
  };

  if (staticRoutes[clean]) {
    return { screen: staticRoutes[clean], productId: null };
  }

  return { screen: 'catalog', productId: null };
}

function buildFallbackOrder(cartItems, shippingInfo, selectedShipping, selectedPaymentMethod) {
  const items =
    cartItems.length > 0
      ? cartItems
      : [
          buildCartItem(CUSTOMER_PRODUCTS[0], {
            size: '42',
            qty: 1,
            store: STORE_BRANCHES[0],
          }),
        ];
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity ?? item.qty ?? 1),
    0
  );
  const shippingCost = Number(selectedShipping?.cost || 0);
  const paymentObj =
    PAYMENT_METHODS.find((m) => m.id === selectedPaymentMethod) || PAYMENT_METHODS[0];

  return {
    id: 'SPV-2026-08421',
    date: new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }),
    items,
    shippingInfo,
    shippingMethod: selectedShipping,
    paymentMethod: paymentObj,
    subtotal,
    shippingCost,
    discount: 0,
    total: subtotal + shippingCost,
  };
}

export default function CustomerPortal({ onSwitchToAdmin, onAdminLogin }) {
  const [customerUser, setCustomerUser] = useState(getInitialCustomerSession);
  const [pendingCheckoutHash, setPendingCheckoutHash] = useState('');
  const [route, setRoute] = useState(() => {
    const parsed = parseShopRoute(window.location.hash);
    if (!getInitialCustomerSession() && PROTECTED_CHECKOUT_SCREENS.has(parsed.screen)) {
      return { screen: 'login', productId: null };
    }
    return parsed;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [catalogProducts, setCatalogProducts] = useState(CUSTOMER_PRODUCTS);
  const [cartItems, setCartItems] = useState(getInitialCart);
  const [selectedVariant, setSelectedVariant] = useState({ size: null, color: null });
  const [selectedStore, setSelectedStore] = useState(STORE_BRANCHES[0]);
  const [shippingInfo, setShippingInfo] = useState(() => {
    const session = getInitialCustomerSession();
    return session
      ? {
          ...DEFAULT_SHIPPING_INFO,
          recipientName: session.name || DEFAULT_SHIPPING_INFO.recipientName,
          phone: session.phone || DEFAULT_SHIPPING_INFO.phone,
        }
      : DEFAULT_SHIPPING_INFO;
  });
  const [selectedShipping, setSelectedShipping] = useState(DEFAULT_SHIPPING_OPTIONS[0]);
  const [checkoutPromo, setCheckoutPromo] = useState({ promoCode: '', discount: 0 });
  const [activeOrder, setActiveOrder] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('va-bca');
  const [toast, setToast] = useState(null);

  const loadCustomerOrders = async (session = customerUser) => {
    if (!session) {
      setMyOrders([]);
      return;
    }
    try {
      if (session.token) {
        const res = await orderApi.getMyOrders(session.token);
        if (Array.isArray(res?.data)) {
          setMyOrders(res.data);
          return;
        }
      }
    } catch {
      // Fallback ke penyimpanan bersama lokal jika backend offline
    }
    const offline = loadSharedOfflineOrders().filter(
      (o) => !o.customerEmail || o.customerEmail.toLowerCase() === session.email?.toLowerCase()
    );
    setMyOrders(offline);
  };

  useEffect(() => {
    loadCustomerOrders(customerUser);
  }, [customerUser?.email, customerUser?.token]);

  useEffect(() => {
    let active = true;
    catalogApi
      .getStorefrontCatalog()
      .then((res) => {
        if (active && Array.isArray(res?.data?.products) && res.data.products.length > 0) {
          setCatalogProducts(mergeBackendCatalogProducts(res.data.products));
        }
      })
      .catch(() => {
        // Offline fallback memakai CUSTOMER_PRODUCTS bawaan
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync localStorage whenever cartItems changes
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors
    }
  }, [cartItems]);

  // Listen to browser hashchange for back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#/shop' || window.location.hash.startsWith('#/shop/')) {
        const parsed = parseShopRoute(window.location.hash);
        if (!customerUser && PROTECTED_CHECKOUT_SCREENS.has(parsed.screen)) {
          setPendingCheckoutHash(window.location.hash);
          setRoute({ screen: 'login', productId: null });
          if (window.location.hash !== '#/shop/login') {
            window.location.hash = '#/shop/login';
          }
          return;
        }
        setRoute(parsed);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [customerUser]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigateShop = (hash) => {
    const nextRoute = parseShopRoute(hash);
    if (!customerUser && PROTECTED_CHECKOUT_SCREENS.has(nextRoute.screen)) {
      setPendingCheckoutHash(hash);
      setRoute({ screen: 'login', productId: null });
      if (window.location.hash !== '#/shop/login') {
        window.location.hash = '#/shop/login';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setRoute(nextRoute);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoutCustomer = () => {
    try {
      window.localStorage.removeItem(CUSTOMER_SESSION_KEY);
    } catch {
      // Ignore storage error
    }
    setCustomerUser(null);
    setActiveOrder(null);
    setShippingInfo(DEFAULT_SHIPPING_INFO);
    setPendingCheckoutHash('');
    navigateShop('#/shop');
  };

  const activeProduct = useMemo(() => {
    const list = catalogProducts.length > 0 ? catalogProducts : CUSTOMER_PRODUCTS;
    if (!route.productId) return list[0];
    return (
      list.find((p) => p.id === route.productId || p.sku === route.productId) ||
      list[0]
    );
  }, [route.productId, catalogProducts]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.quantity ?? item.qty ?? 1), 0),
    [cartItems]
  );

  const addItemToCart = ({ product, size, color, qty = 1, store }) => {
    const targetProduct = product || activeProduct;
    const incoming = buildCartItem(targetProduct, {
      size,
      color,
      qty,
      store: store || selectedStore,
    });

    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.cartItemId === incoming.cartItemId);
      if (idx === -1) return [...prev, incoming];
      return prev.map((item, i) => {
        if (i !== idx) return item;
        const nextQty = Math.min(
          Number(item.stock || 99),
          Number(item.quantity ?? item.qty ?? 1) + Number(qty || 1)
        );
        return { ...item, quantity: nextQty, qty: nextQty };
      });
    });

    setToast({
      message: `${targetProduct.name} ditambahkan ke keranjang`,
    });
  };

  const handleUpdateQty = (itemId, nextQty) => {
    const parsedQty = Number(nextQty);
    if (parsedQty <= 0) {
      handleRemoveItem(itemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.cartItemId !== itemId && item.id !== itemId) return item;
        const clamped = Math.min(Number(item.stock || 99), Math.max(1, parsedQty));
        return { ...item, quantity: clamped, qty: clamped };
      })
    );
  };

  const handleRemoveItem = (itemId) => {
    setCartItems((prev) =>
      prev.filter((item) => item.cartItemId !== itemId && item.id !== itemId)
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleNavigateHome = (category) => {
    if (typeof category === 'string') {
      setSelectedCategory(category);
    }
    navigateShop('#/shop');
  };

  const handleSelectProduct = (product) => {
    setSelectedVariant({
      size: product.sizes?.[0] || null,
      color: product.colors?.[0] || null,
    });
    navigateShop(`#/shop/product/${encodeURIComponent(product.id)}`);
  };

  const handleCheckAvailability = (product, variant) => {
    if (variant) {
      setSelectedVariant({
        size: variant.size || product.sizes?.[0] || null,
        color: variant.color || product.colors?.[0] || null,
      });
    }
    navigateShop(`#/shop/availability/${encodeURIComponent(product.id)}`);
  };

  const effectiveOrder = useMemo(() => {
    if (activeOrder) return activeOrder;
    if (cartItems.length === 0) return null;
    const subtotal = cartItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity ?? item.qty ?? 1),
      0
    );
    const shippingCost = Number(selectedShipping?.cost || 0);
    const discount = Number(checkoutPromo.discount || 0);
    return {
      items: cartItems,
      shippingInfo,
      shippingMethod: selectedShipping,
      subtotal,
      shippingCost,
      discount,
      promoCode: checkoutPromo.promoCode,
      total: Math.max(0, subtotal + shippingCost - discount),
    };
  }, [activeOrder, cartItems, shippingInfo, selectedShipping, checkoutPromo]);

  const activeNav = useMemo(() => {
    if (route.screen === 'availability') return 'stores';
    if (route.screen === 'status') return 'orders';
    return 'catalog';
  }, [route.screen]);

  const breadcrumbs = useMemo(() => {
    const home = { label: 'Beranda', onClick: () => navigateShop('#/shop') };
    switch (route.screen) {
      case 'product':
        return [
          home,
          {
            label: activeProduct.category,
            onClick: () => handleNavigateHome(activeProduct.category),
          },
          { label: activeProduct.name },
        ];
      case 'availability':
        return [
          home,
          {
            label: activeProduct.name,
            onClick: () => navigateShop(`#/shop/product/${encodeURIComponent(activeProduct.id)}`),
          },
          { label: 'Ketersediaan Gerai' },
        ];
      case 'cart':
        return [home, { label: 'Keranjang Belanja' }];
      case 'checkout':
        return [
          home,
          { label: 'Keranjang', onClick: () => navigateShop('#/shop/cart') },
          { label: 'Checkout' },
        ];
      case 'shipping':
        return [
          home,
          { label: 'Checkout', onClick: () => navigateShop('#/shop/checkout') },
          { label: 'Pilihan Pengiriman' },
        ];
      case 'confirm':
        return [
          home,
          { label: 'Checkout', onClick: () => navigateShop('#/shop/checkout') },
          { label: 'Konfirmasi Pesanan' },
        ];
      case 'payment':
        return [
          home,
          { label: 'Konfirmasi', onClick: () => navigateShop('#/shop/confirm') },
          { label: 'Pembayaran' },
        ];
      case 'status':
        return [home, { label: 'Status Pesanan' }];
      default:
        return route.screen === 'login' ? [home, { label: 'Masuk / Daftar' }] : [];
    }
  }, [route.screen, activeProduct]);

  return (
    <CustomerLayout
      activeNav={activeNav}
      searchQuery={searchQuery}
      onSearchChange={(q) => setSearchQuery(q)}
      onSearchSubmit={() => {
        if (route.screen !== 'catalog') {
          navigateShop('#/shop');
        }
      }}
      cartCount={cartCount}
      customerUser={customerUser}
      onOpenLogin={() => navigateShop('#/shop/login')}
      onLogoutCustomer={handleLogoutCustomer}
      onNavigateHome={handleNavigateHome}
      onOpenCart={() => navigateShop('#/shop/cart')}
      onOpenOrders={() => navigateShop('#/shop/status')}
      onSwitchToAdmin={onSwitchToAdmin}
      breadcrumbs={breadcrumbs}
    >
      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-950 px-4 py-3 text-xs font-medium text-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-zinc-950">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              navigateShop('#/shop/cart');
            }}
            className="ml-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/25 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 cursor-pointer"
          >
            Lihat Keranjang
          </button>
        </div>
      )}

      {/* P-C00: Login / Register Pelanggan & Redirect Role Admin */}
      {route.screen === 'login' && (
        <CustomerLoginPage
          redirectHint={pendingCheckoutHash}
          onAdminLogin={(adminUser) => {
            setCustomerUser(null);
            setPendingCheckoutHash('');
            onAdminLogin?.(adminUser);
          }}
          onSuccess={(session) => {
            setCustomerUser(session);
            setShippingInfo((prev) => ({
              ...prev,
              recipientName: session.name || prev.recipientName,
              phone: session.phone || prev.phone,
            }));
            const targetHash = pendingCheckoutHash || '#/shop';
            setPendingCheckoutHash('');
            setRoute(parseShopRoute(targetHash));
            if (window.location.hash !== targetHash) {
              window.location.hash = targetHash;
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onCancel={() => {
            setPendingCheckoutHash('');
            navigateShop('#/shop');
          }}
        />
      )}

      {/* P-C01: Beranda & Katalog Produk (+ Katalog Tanpa Hasil) */}
      {route.screen === 'catalog' && (
        <HomeCatalogPage
          products={catalogProducts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onSelectProduct={handleSelectProduct}
          onQuickAddToCart={(product) => addItemToCart({ product, qty: 1 })}
          onCheckStoreAvailability={(product) => handleCheckAvailability(product)}
        />
      )}

      {/* P-C02: Detail Produk & Tambah Keranjang */}
      {route.screen === 'product' && (
        <ProductDetailPage
          product={activeProduct}
          selectedStore={selectedStore}
          onBackToCatalog={() => navigateShop('#/shop')}
          onAddToCart={({ product, size, color, qty, selectedStore: store }) => {
            addItemToCart({ product, size, color, qty, store });
          }}
          onBuyNow={({ product, size, color, qty, selectedStore: store }) => {
            addItemToCart({ product, size, color, qty, store });
            navigateShop('#/shop/checkout');
          }}
          onCheckAvailability={(product, variant) => handleCheckAvailability(product, variant)}
          onOpenCart={() => navigateShop('#/shop/cart')}
        />
      )}

      {/* P-C03: Ketersediaan per Toko & Alternatif */}
      {route.screen === 'availability' && (
        <StoreAvailabilityPage
          product={activeProduct}
          selectedSize={selectedVariant.size || activeProduct.sizes?.[0]}
          selectedColor={selectedVariant.color || activeProduct.colors?.[0]}
          selectedStoreId={selectedStore?.id}
          onSelectStore={(branch) => {
            if (branch) setSelectedStore(branch);
          }}
          onBackToProduct={() =>
            navigateShop(`#/shop/product/${encodeURIComponent(activeProduct.id)}`)
          }
          onProceedToCart={({ product, size, color, store }) => {
            if (store) setSelectedStore(store);
            addItemToCart({ product, size, color, qty: 1, store });
            navigateShop('#/shop/cart');
          }}
          onSelectAlternativeProduct={(altProduct) => {
            if (altProduct) handleSelectProduct(altProduct);
          }}
        />
      )}

      {/* P-C04: Keranjang Belanja (+ Keranjang Kosong) */}
      {route.screen === 'cart' && (
        <CartPage
          cartItems={cartItems}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onContinueShopping={() => navigateShop('#/shop')}
          onProceedCheckout={(summary) => {
            if (summary) {
              setCheckoutPromo({
                promoCode: summary.promoCode || '',
                discount: Number(summary.discount || 0),
              });
            }
            navigateShop('#/shop/checkout');
          }}
        />
      )}

      {/* P-C05: Checkout */}
      {route.screen === 'checkout' && (
        <CheckoutPage
          cartItems={cartItems}
          shippingInfo={shippingInfo}
          onChangeShippingInfo={setShippingInfo}
          selectedShipping={selectedShipping}
          onSelectShippingPage={() => navigateShop('#/shop/shipping')}
          onProceedConfirmation={() => navigateShop('#/shop/confirm')}
          onBackToCart={() => navigateShop('#/shop/cart')}
          onChooseOtherStore={(item) =>
            navigateShop(`#/shop/availability/${encodeURIComponent(item?.id || activeProduct.id)}`)
          }
        />
      )}

      {/* P-C06: Pilihan Pengiriman */}
      {route.screen === 'shipping' && (
        <ShippingOptionsPage
          selectedShipping={selectedShipping}
          shippingCity={shippingInfo.city}
          onSelectShipping={(opt) => {
            if (opt) setSelectedShipping(opt);
          }}
          onConfirmShipping={(opt) => {
            if (opt) setSelectedShipping(opt);
            navigateShop('#/shop/checkout');
          }}
          onBackToCheckout={() => navigateShop('#/shop/checkout')}
        />
      )}

      {/* P-C07: Konfirmasi Pesanan */}
      {route.screen === 'confirm' && (
        <OrderConfirmationPage
          cartItems={cartItems}
          shippingInfo={shippingInfo}
          selectedShipping={selectedShipping}
          discount={checkoutPromo.discount}
          onEditCheckout={() => navigateShop('#/shop/checkout')}
          onConfirmOrder={(orderPayload) => {
            const discount = Number(orderPayload?.discount || checkoutPromo.discount || 0);
            const subtotal = Number(orderPayload?.subtotal || 0);
            const shippingCost = Number(orderPayload?.shippingCost ?? selectedShipping?.cost ?? 0);
            setActiveOrder({
              ...orderPayload,
              discount,
              promoCode: checkoutPromo.promoCode,
              total: Math.max(0, subtotal + shippingCost - discount),
            });
            navigateShop('#/shop/payment');
          }}
        />
      )}

      {/* P-C08: Pembayaran */}
      {route.screen === 'payment' && (
        <PaymentPage
          order={effectiveOrder}
          selectedPaymentMethod={selectedPaymentMethod}
          onSelectPaymentMethod={(methodId) => {
            if (methodId) setSelectedPaymentMethod(methodId);
          }}
          onCompletePayment={async (_status, methodObj) => {
            const draft = effectiveOrder || {};
            const methodLabel = methodObj?.displayName || methodObj?.name || 'Virtual Account BCA';
            const isPickup =
              selectedShipping?.type === 'pickup' ||
              String(selectedShipping?.id || '').startsWith('pickup');

            let savedOrder = null;
            try {
              if (customerUser?.token) {
                const res = await orderApi.createOrder(
                  {
                    recipient_name: shippingInfo.recipientName || customerUser?.name || 'Pelanggan Sportiva',
                    recipient_phone: shippingInfo.phone || customerUser?.phone || '081200000000',
                    shipping_city: shippingInfo.city || 'Kota Yogyakarta',
                    shipping_address: `${shippingInfo.address}${shippingInfo.district ? `, ${shippingInfo.district}` : ''} ${shippingInfo.postalCode || ''}`.trim(),
                    notes: shippingInfo.notes || '',
                    shipping_method_id: selectedShipping?.id || 'pickup-malioboro',
                    shipping_method: selectedShipping?.name || 'Pickup Gerai Sportiva',
                    fulfillment_type: isPickup ? 'pickup' : 'delivery',
                    payment_method: methodLabel,
                    promo_code: checkoutPromo.promoCode || '',
                    items: (draft.items || cartItems).map((it) => ({
                      sku: it.sku,
                      product_id: it.id,
                      name: it.name,
                      size: it.size || it.selectedSize || '',
                      color: it.color || it.selectedColor || '',
                      quantity: Number(it.quantity ?? it.qty ?? 1),
                    })),
                  },
                  customerUser.token
                );
                savedOrder = res?.data || null;
              }
            } catch {
              // Fallback offline jika backend lokal tidak aktif
            }

            if (!savedOrder) {
              const subtotal = Number(draft.subtotal || 0);
              const shippingCost = Number(draft.shippingCost ?? selectedShipping?.cost ?? 0);
              const discount = Number(draft.discount || checkoutPromo.discount || 0);
              const orderNumber = `SPV-${Date.now().toString().slice(-6)}`;
              savedOrder = {
                id: orderNumber,
                orderNumber,
                date: new Date().toLocaleDateString('id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                }),
                customerName: shippingInfo.recipientName || customerUser?.name || 'Pelanggan',
                customerEmail: customerUser?.email || '',
                customerPhone: shippingInfo.phone || customerUser?.phone || '',
                initials: (shippingInfo.recipientName || customerUser?.name || 'SP').slice(0, 2).toUpperCase(),
                city: shippingInfo.city || 'Kota Yogyakarta',
                address: shippingInfo.address || '-',
                fulfillment: isPickup ? 'pickup' : 'delivery',
                courier: isPickup ? selectedShipping?.name : 'Kurir Sportiva DIY',
                trackingNumber: '',
                storeName: selectedShipping?.storeName || 'Sportiva Store Malioboro',
                subtotal,
                shippingCost,
                promoCode: checkoutPromo.promoCode || '',
                discount,
                total: Math.max(0, subtotal + shippingCost - discount),
                orderStatus: 'Menunggu',
                paymentStatus: 'Menunggu',
                paymentMethod: methodLabel,
                paymentReference: `PAY-${orderNumber}`,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
                items: (draft.items || cartItems).map((it) => ({
                  sku: it.sku,
                  name: it.name,
                  qty: Number(it.quantity ?? it.qty ?? 1),
                  price: Number(it.price || 0),
                })),
              };
              const existing = loadSharedOfflineOrders();
              saveSharedOfflineOrders([savedOrder, ...existing]);
            }

            setActiveOrder(savedOrder);
            setMyOrders((prev) => [savedOrder, ...prev.filter((o) => o.id !== savedOrder.id)]);
            setCartItems([]);
            setCheckoutPromo({ promoCode: '', discount: 0 });
            navigateShop('#/shop/status');
          }}
          onBackToConfirmation={() => navigateShop('#/shop/confirm')}
        />
      )}

      {/* P-C09: Status Pesanan (Riwayat Tunggal & Verifikasi Admin) */}
      {route.screen === 'status' && (
        <OrderStatusPage
          order={myOrders.find((o) => o.id === activeOrder?.id) || activeOrder || myOrders[0] || null}
          orders={myOrders}
          onSelectOrder={(ord) => setActiveOrder(ord)}
          onConfirmPayment={async (orderId) => {
            let updatedOrder = null;
            try {
              if (customerUser?.token) {
                const res = await orderApi.confirmPayment(orderId, customerUser.token);
                updatedOrder = res?.data || null;
              }
            } catch {
              // Offline fallback
            }

            if (!updatedOrder) {
              const updatedList = loadSharedOfflineOrders().map((o) =>
                o.id === orderId ? { ...o, paymentStatus: 'Menunggu Verifikasi' } : o
              );
              saveSharedOfflineOrders(updatedList);
              updatedOrder = updatedList.find((o) => o.id === orderId) || null;
            }

            if (updatedOrder) {
              setActiveOrder(updatedOrder);
              setMyOrders((prev) => prev.map((o) => (o.id === orderId ? updatedOrder : o)));
            }
            setToast({ message: 'Konfirmasi pembayaran dikirim ke Admin Toko untuk verifikasi.' });
          }}
          onRefreshOrders={() => loadCustomerOrders(customerUser)}
          onRetryPayment={() => navigateShop('#/shop/payment')}
          onBackToCatalog={() => navigateShop('#/shop')}
        />
      )}
    </CustomerLayout>
  );
}
