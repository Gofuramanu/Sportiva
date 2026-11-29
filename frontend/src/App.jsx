// src/App.jsx
import React, { useState, useEffect } from 'react';
import BackofficeLayout from './components/BackofficeLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductManagementPage from './pages/ProductManagementPage';
import StockManagementPage from './pages/StockManagementPage';
import OrderManagementPage from './pages/OrderManagementPage';
import CustomerPortal from './pages/customer/CustomerPortal';
import { INITIAL_ORDERS } from './data/adminMockData';
import { getAuthToken, setAuthToken } from './services/api';

const PAGE_HASH_MAP = {
  '#/login': 'P-A00',
  '#/dashboard': 'P-A01',
  '#/products': 'P-A02',
  '#/stock': 'P-A03',
  '#/orders': 'P-A04',
};

const REVERSE_HASH_MAP = Object.fromEntries(
  Object.entries(PAGE_HASH_MAP).map(([hash, id]) => [id, hash])
);

function isShopHash(hash) {
  return hash === '#/shop' || hash.startsWith('#/shop/');
}

function getInitialPage() {
  if (isShopHash(window.location.hash)) return 'SHOP';

  const hashPage = PAGE_HASH_MAP[window.location.hash];
  if (hashPage) {
    if (hashPage !== 'P-A00' && !getAuthToken()) return 'P-A00';
    return hashPage;
  }

  // Jika URL membawa parameter filter P10 (?q=, ?category=, ?status=), arahkan langsung ke P-A02
  const params = new URLSearchParams(window.location.search);
  if (params.has('q') || params.has('category') || params.has('status') || params.has('sort')) {
    return 'P-A02';
  }
  return 'SHOP';
}

export default function App() {
  const [activePage, setActivePage] = useState(getInitialPage);
  const [currentUser, setCurrentUser] = useState({
    name: 'Admin User',
    role: 'Administrator',
    email: 'admin@sportiva.co.id',
  });
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [focusedOrderId, setFocusedOrderId] = useState(null);

  const navigateTo = (pageId) => {
    setActivePage(pageId);
    if (pageId === 'SHOP') {
      if (!isShopHash(window.location.hash)) {
        window.location.hash = '#/shop';
      }
      return;
    }
    const nextHash = REVERSE_HASH_MAP[pageId] || '#/dashboard';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      if (
        !window.location.hash ||
        window.location.hash === '#/' ||
        isShopHash(window.location.hash)
      ) {
        setActivePage('SHOP');
        return;
      }
      const mapped = PAGE_HASH_MAP[window.location.hash];
      if (mapped) {
        setActivePage(mapped !== 'P-A00' && !getAuthToken() ? 'P-A00' : mapped);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (activePage === 'SHOP') {
    return (
      <CustomerPortal
        onSwitchToAdmin={() => navigateTo(getAuthToken() ? 'P-A01' : 'P-A00')}
      />
    );
  }

  if (activePage === 'P-A00') {
    return (
      <LoginPage
        onLoginSuccess={(user) => {
          if (user) setCurrentUser(user);
          navigateTo('P-A01');
        }}
      />
    );
  }

  return (
    <BackofficeLayout
      activePage={activePage}
      onNavigate={navigateTo}
      onSwitchToShop={() => navigateTo('SHOP')}
      currentUser={currentUser}
      onLogout={() => {
        setAuthToken('');
        navigateTo('P-A00');
      }}
    >
      {activePage === 'P-A01' && (
        <DashboardPage
          orders={orders}
          productCount={120}
          totalStock={450}
          onNavigate={navigateTo}
          onInspectOrder={(orderId) => setFocusedOrderId(orderId)}
        />
      )}

      {activePage === 'P-A02' && <ProductManagementPage embedded />}

      {activePage === 'P-A03' && (
        <StockManagementPage embedded onNavigate={navigateTo} />
      )}

      {activePage === 'P-A04' && (
        <OrderManagementPage
          orders={orders}
          setOrders={setOrders}
          focusedOrderId={focusedOrderId}
          onClearFocusedOrder={() => setFocusedOrderId(null)}
        />
      )}
    </BackofficeLayout>
  );
}
