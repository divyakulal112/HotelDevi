import { INITIAL_MENU, INITIAL_ORDERS, INITIAL_REVIEWS } from '../data/initialData';

const STORAGE_KEYS = {
  MENU: 'sridevi_menu_items_v1',
  ORDERS: 'sridevi_orders_v1',
  REVIEWS: 'sridevi_reviews_v1',
  CART: 'sridevi_cart_v1',
  CUSTOMER: 'sridevi_customer_v1',
  OWNER_AUTH: 'sridevi_owner_session_v1',
};

// Dispatch custom event for cross-component reactive updates
const notifyChange = (eventType, payload) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sridevi_store_update', { detail: { eventType, payload } }));
  }
};

// --- MENU OPERATIONS ---
export const getStoredMenu = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.MENU);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU));
      return INITIAL_MENU;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading menu from storage:', e);
    return INITIAL_MENU;
  }
};

export const saveMenuItem = (item) => {
  const currentMenu = getStoredMenu();
  let updatedMenu;
  
  if (item.id) {
    // Update existing item
    updatedMenu = currentMenu.map((m) => (m.id === item.id ? { ...m, ...item } : m));
  } else {
    // Create new item
    const newItem = {
      ...item,
      id: `item-${Date.now()}`,
      rating: 5.0,
      isAvailable: item.isAvailable ?? true,
    };
    updatedMenu = [newItem, ...currentMenu];
  }

  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(updatedMenu));
  notifyChange('MENU_UPDATED', updatedMenu);
  return updatedMenu;
};

export const deleteMenuItem = (itemId) => {
  const currentMenu = getStoredMenu();
  const updatedMenu = currentMenu.filter((m) => m.id !== itemId);
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(updatedMenu));
  notifyChange('MENU_UPDATED', updatedMenu);
  return updatedMenu;
};

export const toggleItemAvailability = (itemId) => {
  const currentMenu = getStoredMenu();
  const updatedMenu = currentMenu.map((m) =>
    m.id === itemId ? { ...m, isAvailable: !m.isAvailable } : m
  );
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(updatedMenu));
  notifyChange('MENU_UPDATED', updatedMenu);
  return updatedMenu;
};

export const resetMenuToDefaults = () => {
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU));
  notifyChange('MENU_UPDATED', INITIAL_MENU);
  return INITIAL_MENU;
};

// --- ORDER OPERATIONS ---
export const getStoredOrders = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading orders from storage:', e);
    return INITIAL_ORDERS;
  }
};

export const createOrder = (orderData) => {
  const currentOrders = getStoredOrders();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newOrder = {
    ...orderData,
    id: `SDH-${randomSuffix}`,
    orderStatus: 'placed',
    placedAt: new Date().toISOString(),
    isDemo: true,
  };

  const updatedOrders = [newOrder, ...currentOrders];
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
  
  // Also save to user order history
  saveToCustomerOrderHistory(newOrder.id);
  
  notifyChange('ORDER_CREATED', newOrder);
  return newOrder;
};

export const updateOrderStatus = (orderId, newStatus) => {
  const currentOrders = getStoredOrders();
  const updatedOrders = currentOrders.map((o) =>
    o.id === orderId ? { ...o, orderStatus: newStatus, lastUpdated: new Date().toISOString() } : o
  );
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
  notifyChange('ORDER_STATUS_CHANGED', { orderId, newStatus });
  return updatedOrders;
};

// Customer specific recent order IDs
export const getCustomerOrderIds = () => {
  try {
    const data = localStorage.getItem('sridevi_customer_order_ids');
    return data ? JSON.parse(data) : ['SDH-9021'];
  } catch {
    return ['SDH-9021'];
  }
};

export const saveToCustomerOrderHistory = (orderId) => {
  try {
    const ids = getCustomerOrderIds();
    if (!ids.includes(orderId)) {
      localStorage.setItem('sridevi_customer_order_ids', JSON.stringify([orderId, ...ids]));
    }
  } catch (e) {
    console.error(e);
  }
};

// --- REVIEW OPERATIONS ---
export const getStoredReviews = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
      return INITIAL_REVIEWS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading reviews:', e);
    return INITIAL_REVIEWS;
  }
};

export const addReview = (reviewData) => {
  const currentReviews = getStoredReviews();
  const newReview = {
    ...reviewData,
    id: `rev-${Date.now()}`,
    date: 'Just now',
    verified: true,
  };
  const updatedReviews = [newReview, ...currentReviews];
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(updatedReviews));
  notifyChange('REVIEW_ADDED', newReview);
  return updatedReviews;
};

// --- CART PERSISTENCE ---
export const getStoredCart = (customerId = 'guest') => {
  try {
    const data = localStorage.getItem(`${STORAGE_KEYS.CART}_${customerId}`);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveStoredCart = (cartItems, customerId = 'guest') => {
  localStorage.setItem(`${STORAGE_KEYS.CART}_${customerId}`, JSON.stringify(cartItems));
};

// --- OWNER AUTH PERSISTENCE ---
export const getOwnerSession = () => {
  return localStorage.getItem(STORAGE_KEYS.OWNER_AUTH) === 'authenticated';
};

export const setOwnerSession = (isAuth) => {
  if (isAuth) {
    localStorage.setItem(STORAGE_KEYS.OWNER_AUTH, 'authenticated');
  } else {
    localStorage.removeItem(STORAGE_KEYS.OWNER_AUTH);
  }
};
