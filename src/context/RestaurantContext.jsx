import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  getStoredMenu,
  saveMenuItem,
  deleteMenuItem,
  toggleItemAvailability,
  resetMenuToDefaults,
  getStoredCart,
  saveStoredCart,
} from '../services/storage';
import { RESTAURANT_INFO, INITIAL_MENU } from '../data/initialData';
import { invokeFunction, supabase } from '../services/supabaseClient';
import { parseRecoveryUrl, cleanRecoveryUrl, getAuthRedirectUrl } from '../utils/authRecovery';
import {
  calculateDeliveryCharge,
  estimateDistanceForAddress,
  calculateHaversineDistanceKm,
  RESTAURANT_COORDINATES,
} from '../services/deliveryDistance';
import confetti from 'canvas-confetti';

const toClientOrder = (order) => ({
  ...order,
  id: order.order_code,
  customerName: order.customer_name,
  customerPhone: order.customer_phone,
  orderType: order.order_type,
  deliveryAddress: order.delivery_address,
  deliveryLandmark: order.delivery_landmark,
  timeSlot: order.time_slot,
  orderStatus: order.order_status,
  paymentStatus: order.payment_status,
  paymentMethod: order.payment_method,
  placedAt: order.created_at,
});

const toClientReview = (review) => ({
  ...review,
  name: review.display_name,
  date: new Date(review.created_at).toLocaleDateString(),
  verified: Boolean(review.order_id),
});

const toMenuItem = (row) => {
  const existing = getStoredMenu().find((item) => item.id === row.id) || {};
  return {
    ...existing,
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    description: row.description || existing.description || '',
    image: row.image || existing.image || '',
    isVeg: row.is_veg,
    isAvailable: row.is_available,
  };
};

const RestaurantContext = createContext(null);

export const RestaurantProvider = ({ children }) => {
  // State initialization
  const [menu, setMenu] = useState(() => getStoredMenu());
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [cart, setCart] = useState(() => getStoredCart());
  const [cartScope, setCartScope] = useState('guest');
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeTrackingOrder, setActiveTrackingOrder] = useState(null);
  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState(false);
  const [viewMode, setViewMode] = useState('customer'); // 'customer' | 'owner'
  const [toast, setToast] = useState(null);
  // Ref flag: set true while ownerLogin() is running to prevent applySession
  // from overwriting the owner state or showing customer-specific toasts.
  const ownerLoginInProgress = useRef(false);
  const [isPasswordRecoveryMode, setIsPasswordRecoveryMode] = useState(() => {
    return parseRecoveryUrl().isRecovery;
  });

  // Customer details for checkout
  const [customerInfo, setCustomerInfo] = useState(() => {
    try {
      const saved = localStorage.getItem('sridevi_saved_customer_info');
      const parsed = saved ? JSON.parse(saved) : null;
      return {
        name: parsed?.name || '',
        phone: parsed?.phone || '',
        orderType: parsed?.orderType || 'delivery', // 'delivery' | 'pickup'
        deliveryAddress: parsed?.deliveryAddress || '',
        deliveryLandmark: parsed?.deliveryLandmark || '',
        deliveryDistanceKm: typeof parsed?.deliveryDistanceKm === 'number' ? parsed.deliveryDistanceKm : 0.5,
        customerCoordinates: parsed?.customerCoordinates || null,
        timeSlot: parsed?.timeSlot || 'ASAP (~25 mins)',
        note: parsed?.note || '',
      };
    } catch {
      return {
        name: '',
        phone: '',
        orderType: 'delivery',
        deliveryAddress: '',
        deliveryLandmark: '',
        deliveryDistanceKm: 0.5,
        customerCoordinates: null,
        timeSlot: 'ASAP (~25 mins)',
        note: '',
      };
    }
  });

  useEffect(() => {
    if (!supabase) return;
    supabase.from('menu_items').select('*').then(({ data, error }) => {
      if (error) {
        showToast('Could not load the live menu from Supabase.', 'error');
        return;
      }
      if (data) {
        const liveMenu = data.map(toMenuItem);
        setMenu(liveMenu);
        setCart((previous) => previous.map((cartItem) => {
          const currentItem = liveMenu.find((item) => item.id === cartItem.id);
          return currentItem ? { ...cartItem, ...currentItem, quantity: cartItem.quantity } : cartItem;
        }));
      }
    });
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const applySession = async (session) => {
      if (!active) return;
      // If ownerLogin() is actively running, it manages auth state directly.
      // Skip applySession to prevent it from momentarily reverting to customer state
      // and triggering an erroneous customer-related notification.
      if (ownerLoginInProgress.current) return;
      const user = session?.user ?? null;
      setAuthUser(user);
      setCartScope(user?.id ?? 'guest');
      setCart(getStoredCart(user?.id ?? 'guest'));
      if (!user) {
        setProfile(null);
        setOrders([]);
        setReviews([]);
        setIsOwnerAuthenticated(false);
        setViewMode('customer');
        return;
      }

      const [{ data: nextProfile }, { data: orderRows }, { data: reviewRows }, { data: cartRows }] = await Promise.all([
        supabase.from('profiles').select('id,display_name,role').eq('id', user.id).maybeSingle(),
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('reviews').select('*').order('created_at', { ascending: false }),
        supabase.from('cart_items').select('item_id,quantity').eq('customer_id', user.id),
      ]);
      if (!active) return;
      let activeProfile = nextProfile;
      if (!activeProfile && user) {
        try {
          const fallbackName = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Customer';
          const { data: createdProfile } = await supabase
            .from('profiles')
            .insert({ id: user.id, display_name: fallbackName, role: 'customer' })
            .select('id,display_name,role')
            .maybeSingle();
          if (createdProfile) {
            activeProfile = createdProfile;
          }
        } catch (profileSyncErr) {
          console.warn('Could not auto-insert missing profile record:', profileSyncErr);
        }
      }
      let isOwner = (activeProfile?.role || '').trim().toLowerCase() === 'owner';
      if (!isOwner) {
        try {
          const { data: rpcCheck } = await supabase.rpc('is_owner');
          if (rpcCheck === true) isOwner = true;
        } catch {
          // ignore
        }
      }
      setProfile(activeProfile ?? null);
      setIsOwnerAuthenticated(isOwner);
      setOrders((orderRows ?? []).map(toClientOrder));
      setReviews((reviewRows ?? []).map(toClientReview));
      if (cartRows?.length) {
        const currentMenu = getStoredMenu();
        const restoredCart = cartRows.map((row) => {
          const item = currentMenu.find((entry) => entry.id === row.item_id);
          return item ? { ...item, quantity: row.quantity } : null;
        }).filter(Boolean);
        setCart(restoredCart);
        saveStoredCart(restoredCart, user.id);
      }
      if (isOwner) setViewMode('owner');
    };

    supabase.auth.getSession().then(async ({ data }) => {
      await applySession(data.session);

      // Handle PKCE code in query if session was not established automatically
      if (!data.session && typeof window !== 'undefined') {
        const parsed = parseRecoveryUrl();
        if (parsed.code) {
          try {
            const { data: exchanged, error: exchangeError } = await supabase.auth.exchangeCodeForSession(parsed.code);
            if (!exchangeError && exchanged?.session) {
              await applySession(exchanged.session);
              if (parsed.isRecovery) {
                setIsPasswordRecoveryMode(true);
              }
            }
          } catch (err) {
            console.warn('PKCE exchange error:', err);
          }
        }
      }
    });

    const checkRecoveryUrl = () => {
      const parsed = parseRecoveryUrl();
      if (parsed.isRecovery) {
        setIsPasswordRecoveryMode(true);
      }
    };

    checkRecoveryUrl();
    window.addEventListener('hashchange', checkRecoveryUrl);
    window.addEventListener('popstate', checkRecoveryUrl);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecoveryMode(true);
      }
      queueMicrotask(() => applySession(session));
    });

    return () => {
      active = false;
      window.removeEventListener('hashchange', checkRecoveryUrl);
      window.removeEventListener('popstate', checkRecoveryUrl);
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    saveStoredCart(cart, cartScope);
    if (supabase && authUser) {
      const syncCart = async () => {
        const { data: existing, error: loadError } = await supabase
          .from('cart_items').select('item_id').eq('customer_id', authUser.id);
        if (loadError) {
          showToast('Could not sync your cart securely. Please try again.', 'error');
          return;
        }
        const itemIds = cart.map((item) => item.id);
        const removed = (existing ?? []).map((item) => item.item_id).filter((id) => !itemIds.includes(id));
        if (removed.length) {
          const { error } = await supabase.from('cart_items').delete().eq('customer_id', authUser.id).in('item_id', removed);
          if (error) showToast('Could not update your saved cart.', 'error');
        }
        if (cart.length) {
          const { error } = await supabase.from('cart_items').upsert(
            cart.map((item) => ({ customer_id: authUser.id, item_id: item.id, quantity: item.quantity })),
            { onConflict: 'customer_id,item_id' },
          );
          if (error) showToast('Could not save your cart to your account.', 'error');
        }
      };
      syncCart();
    }
  }, [cart, cartScope, authUser]);

  // Save customer info
  useEffect(() => {
    localStorage.setItem('sridevi_saved_customer_info', JSON.stringify(customerInfo));
  }, [customerInfo]);

  // Toast notification helper
  const showToast = (message, type = 'info') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  // Cart Management
  const addToCart = (foodItem) => {
    if (!foodItem.isAvailable) {
      showToast(`${foodItem.name} is currently sold out for today.`, 'warning');
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === foodItem.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === foodItem.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...foodItem, quantity: 1 }];
    });

    showToast(`Added ${foodItem.name} to cart!`, 'success');
  };

  const updateQuantity = (itemId, change) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.id === itemId) {
            const newQty = item.quantity + change;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCart([]);
  };

  // Pricing calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const currentDistanceKm = customerInfo.orderType === 'pickup' ? 0 : (customerInfo.deliveryDistanceKm || 0.5);
  const deliveryFeeCalc = calculateDeliveryCharge(currentDistanceKm);
  const isDeliveryAllowed = customerInfo.orderType === 'pickup' || deliveryFeeCalc.allowed;
  const deliveryFee = customerInfo.orderType === 'pickup' ? 0 : (cartSubtotal > 0 ? deliveryFeeCalc.charge : 0);
  const gstTax = 0; // Removed separate line charge - food prices are tax-inclusive
  const packagingFee = 0; // Removed separate packaging & container fee
  const cartGrandTotal = cartSubtotal > 0 ? (cartSubtotal + deliveryFee) : 0;

  // Order Placement
  const handleCheckoutOrder = async (extraOrderInfo = {}) => {
    if (cart.length === 0) {
      showToast('Your cart is empty', 'error');
      return null;
    }

    const mergedInfo = { ...customerInfo, ...extraOrderInfo };

    if (!mergedInfo.name?.trim()) {
      showToast('Please enter your name', 'error');
      return null;
    }

    if (!mergedInfo.phone?.trim() || mergedInfo.phone.replace(/\D/g, '').length < 10) {
      showToast('Please enter a valid 10-digit phone number', 'error');
      return null;
    }

    if (mergedInfo.orderType === 'delivery') {
      if (!mergedInfo.deliveryAddress?.trim()) {
        showToast('Please enter your delivery address', 'error');
        return null;
      }
      const distance = mergedInfo.deliveryDistanceKm || 0.5;
      if (distance > 3.0) {
        showToast('Delivery is only available within 3 km of Sri Devi Hotel. Please select Counter Pickup.', 'error');
        return null;
      }
    }

    if (!supabase || !authUser) {
      showToast('Sign in to a customer account and configure Supabase before placing an order.', 'error');
      return null;
    }
    const paymentMethod = extraOrderInfo.paymentMethod || 'cash';
    let newOrder = null;

    try {
      // 1. Attempt server-side Edge Function order creation
      try {
        const response = await invokeFunction('create-order', {
          customerName: mergedInfo.name.trim(),
          customerPhone: mergedInfo.phone.trim(),
          orderType: mergedInfo.orderType,
          deliveryAddress: mergedInfo.orderType === 'delivery' ? mergedInfo.deliveryAddress.trim() : '',
          deliveryLandmark: mergedInfo.deliveryLandmark?.trim() || '',
          deliveryDistanceKm: mergedInfo.orderType === 'delivery' ? (mergedInfo.deliveryDistanceKm || 0.5) : 0,
          customerCoordinates: mergedInfo.customerCoordinates || null,
          timeSlot: mergedInfo.timeSlot,
          note: mergedInfo.note?.trim() || '',
          items: cart.map(({ id, quantity }) => ({ id, quantity })),
          paymentMethod,
        });
        if (response?.order) {
          newOrder = response.order;
        }
      } catch (edgeError) {
        const errText = edgeError?.message || '';
        const isEdgeMissing =
          errText.includes('Failed to send a request to the Edge Function') ||
          errText.includes('FunctionsFetchError') ||
          errText.includes('not found') ||
          errText.includes('404');

        if (!isEdgeMissing) {
          throw edgeError;
        }

        // 2. Resilient Database Fallback:
        // When Edge Functions are not deployed yet, insert directly into public.orders table
        const orderCode = `SDH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
        const orderItems = cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          isVeg: item.isVeg,
        }));

        if (paymentMethod === 'cash' && cartGrandTotal > 1000) {
          throw new Error('Cash on Delivery is unavailable for orders above ₹1,000. Please select Razorpay online payment.');
        }

        const { data: dbOrder, error: dbError } = await supabase
          .from('orders')
          .insert({
            order_code: orderCode,
            customer_id: authUser.id,
            customer_name: mergedInfo.name.trim(),
            customer_phone: mergedInfo.phone.trim(),
            order_type: mergedInfo.orderType,
            delivery_address: mergedInfo.orderType === 'delivery' ? mergedInfo.deliveryAddress.trim() : '',
            delivery_landmark: mergedInfo.deliveryLandmark?.trim() || '',
            time_slot: mergedInfo.timeSlot || '',
            note: mergedInfo.note?.trim() || '',
            items: orderItems,
            subtotal: cartSubtotal,
            delivery_fee: deliveryFee,
            taxes: 0,
            packaging_fee: 0,
            total: cartGrandTotal,
            payment_method: paymentMethod,
            payment_status:
              paymentMethod === 'cash'
                ? mergedInfo.orderType === 'pickup'
                  ? 'cash_on_pickup'
                  : 'cash_on_delivery'
                : 'pending',
            payment_provider: paymentMethod === 'cash' ? null : 'razorpay',
          })
          .select()
          .single();

        if (dbError) {
          console.error('Database order creation error:', dbError);
          throw new Error(dbError.message || 'Could not save your order in the database.');
        }
        newOrder = toClientOrder(dbOrder);
      }

      if (!newOrder) {
        throw new Error('Order could not be initialized.');
      }

      setOrders((previous) => [newOrder, ...previous]);
      setActiveTrackingOrder(newOrder);
      if (paymentMethod === 'cash') clearCart();

      const paymentLabel = paymentMethod === 'cash'
        ? (mergedInfo.orderType === 'delivery' ? 'Cash on Delivery (Pending)' : 'Cash on Pickup (Pending)')
        : 'Awaiting Online Payment';
      showToast(`Order #${newOrder.id} confirmed! Payment: ${paymentLabel}.`, 'success');

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#14452F', '#EA580C', '#EAB308', '#22C55E'],
        });
      } catch {
        // Confetti is optional visual decoration
      }
      return newOrder;
    } catch (error) {
      showToast(error.message || 'Could not place your order. Please try again.', 'error');
      return null;
    }
  };

  // One-click Reorder past orders
  const reorderPastOrder = (pastOrder) => {
    if (!pastOrder || !pastOrder.items) return;

    // Merge into cart
    setCart((prevCart) => {
      const newCart = [...prevCart];
      pastOrder.items.forEach((pastItem) => {
        const menuItem = menu.find((m) => m.id === pastItem.id) || pastItem;
        const existing = newCart.find((c) => c.id === pastItem.id);
        if (existing) {
          existing.quantity += pastItem.quantity;
        } else {
          newCart.push({
            id: pastItem.id,
            name: pastItem.name,
            price: pastItem.price,
            quantity: pastItem.quantity,
            isVeg: menuItem.isVeg ?? true,
            isAvailable: menuItem.isAvailable ?? true,
            image: menuItem.image || 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
          });
        }
      });
      return newCart;
    });

    showToast(`Loaded ${pastOrder.items.length} items from Order #${pastOrder.id} into cart!`, 'success');
  };

  // Customer & Owner Authentication
  const signIn = async (email, password) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signUp = async (name, email, password) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name.trim() },
        emailRedirectTo: getAuthRedirectUrl(''),
      },
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    showToast('Signed out successfully.', 'info');
  };

  const resendVerificationEmail = async (email) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
    }
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: getAuthRedirectUrl(''),
      },
    });
    if (error) throw error;
    showToast('Verification email sent! Please check your inbox.', 'info');
    return data;
  };

  const requestPasswordReset = async (email) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
    }
    // Dynamic redirect URL: resolves to https://hotel-devi-xmxz.vercel.app/reset-password on production,
    // and preserves localhost during local development.
    const redirectTo = getAuthRedirectUrl('/reset-password');

    const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    if (error) throw error;
    showToast('Password reset link sent! Please check your email inbox.', 'info');
    return data;
  };

  const updatePassword = async (newPassword) => {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;

    setIsPasswordRecoveryMode(false);
    cleanRecoveryUrl();
    showToast('Password reset successful! Please sign in with your new password.', 'success');
    return data;
  };

  const ownerLogin = async (email, password) => {
    // Set the flag BEFORE signIn so that the SIGNED_IN onAuthStateChange event
    // (which triggers applySession) is suppressed during owner verification.
    // This prevents a transient customer-state flash and any customer-specific
    // notifications from appearing while owner authentication is in progress.
    ownerLoginInProgress.current = true;
    try {
      const authData = await signIn(email, password);
      const user = authData?.user;
      if (!user) throw new Error('Authentication succeeded but user identity was missing.');

      // 1. Fetch user's profile from public.profiles
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id,display_name,role')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) {
        console.warn('Error reading profiles table:', profileError);
      }

      // 2. Authoritative check via is_owner() RPC function
      let isOwnerRpc = false;
      try {
        const { data: rpcResult } = await supabase.rpc('is_owner');
        isOwnerRpc = rpcResult === true;
      } catch (rpcErr) {
        console.warn('Error calling is_owner RPC:', rpcErr);
      }

      const roleStr = (profileData?.role || user.user_metadata?.role || user.app_metadata?.role || '').trim().toLowerCase();
      const isOwner = isOwnerRpc || roleStr === 'owner';

      if (!isOwner) {
        await supabase.auth.signOut();
        ownerLoginInProgress.current = false;
        showToast('This account does not have owner access.', 'error');
        return { success: false, error: 'This account does not have owner access.' };
      }

      const resolvedProfile = profileData || {
        id: user.id,
        display_name: user.user_metadata?.display_name || user.email?.split('@')[0] || 'Owner',
        role: 'owner',
      };

      setAuthUser(user);
      setProfile(resolvedProfile);
      setIsOwnerAuthenticated(true);
      setViewMode('owner');
      // Load orders and reviews for the owner session (applySession was skipped above).
      supabase.from('orders').select('*').order('created_at', { ascending: false })
        .then(({ data: orderRows }) => { if (orderRows) setOrders(orderRows.map(toClientOrder)); });
      supabase.from('reviews').select('*').order('created_at', { ascending: false })
        .then(({ data: reviewRows }) => { if (reviewRows) setReviews(reviewRows.map(toClientReview)); });
      // Clear the flag before showing the success toast so the toast system is active
      ownerLoginInProgress.current = false;
      showToast('Welcome to Sri Devi Hotel Manager Dashboard', 'success');
      return { success: true };
    } catch (error) {
      ownerLoginInProgress.current = false;
      const errText = error?.message || 'Sign in failed.';
      showToast(errText, 'error');
      return { success: false, error: errText };
    }
  };

  const ownerLogout = () => {
    setIsOwnerAuthenticated(false);
    setViewMode('customer');
    signOut();
  };

  // Owner Menu Management
  const handleSaveMenuItem = async (item) => {
    if (!supabase || (profile?.role || '').trim().toLowerCase() !== 'owner') {
      showToast('Owner access is required to manage menu items.', 'error');
      return;
    }
    const savedItem = { ...item, id: item.id || `item-${crypto.randomUUID()}` };
    const { error } = await supabase.from('menu_items').upsert({
      id: savedItem.id,
      name: savedItem.name,
      category: savedItem.category,
      price: Number(savedItem.price),
      description: savedItem.description || '',
      image: savedItem.image || '',
      is_veg: savedItem.isVeg ?? true,
      is_available: savedItem.isAvailable ?? true,
    });
    if (error) {
      showToast(error.message || 'Could not save menu item.', 'error');
      return;
    }
    const updated = saveMenuItem(savedItem);
    setMenu(updated);
    showToast(`Item "${savedItem.name}" updated successfully!`, 'success');
  };

  const handleDeleteMenuItem = async (itemId, name) => {
    if (!supabase || (profile?.role || '').trim().toLowerCase() !== 'owner') {
      showToast('Owner access is required to manage menu items.', 'error');
      return;
    }
    const { error } = await supabase.from('menu_items').delete().eq('id', itemId);
    if (error) {
      showToast(error.message || 'Could not remove menu item.', 'error');
      return;
    }
    const updated = deleteMenuItem(itemId);
    setMenu(updated);
    showToast(`"${name}" removed from menu`, 'info');
  };

  const handleToggleAvailability = async (itemId) => {
    if (!supabase || (profile?.role || '').trim().toLowerCase() !== 'owner') {
      showToast('Owner access is required to manage menu availability.', 'error');
      return;
    }
    const currentItem = menu.find((item) => item.id === itemId);
    if (!currentItem) return;
    const { error } = await supabase.from('menu_items')
      .update({ is_available: !currentItem.isAvailable }).eq('id', itemId);
    if (error) {
      showToast(error.message || 'Could not update menu availability.', 'error');
      return;
    }
    const updated = toggleItemAvailability(itemId);
    setMenu(updated);
    const item = updated.find(i => i.id === itemId);
    showToast(`Item marked as ${item?.isAvailable ? 'In Stock' : 'Sold Out'}`, 'info');
  };

  const handleResetMenu = async () => {
    if (!supabase || (profile?.role || '').trim().toLowerCase() !== 'owner') {
      showToast('Owner access is required to reset the menu.', 'error');
      return;
    }
    const defaultIds = INITIAL_MENU.map((item) => item.id);
    const { error: deleteError } = await supabase.from('menu_items').delete().not('id', 'in', `(${defaultIds.join(',')})`);
    if (deleteError) {
      showToast(deleteError.message || 'Could not reset the menu.', 'error');
      return;
    }
    const { error: upsertError } = await supabase.from('menu_items').upsert(INITIAL_MENU.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      image: item.image,
      is_veg: item.isVeg,
      is_available: true,
    })));
    if (upsertError) {
      showToast(upsertError.message || 'Could not restore the default menu.', 'error');
      return;
    }
    const reset = resetMenuToDefaults();
    setMenu(reset);
    showToast('Menu reset to authentic original items', 'info');
  };

  // Owner Order Status Updates
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    invokeFunction('update-order-status', { orderId, status: newStatus }).then(() => {
      setOrders((previous) => previous.map((order) => order.id === orderId ? { ...order, orderStatus: newStatus } : order));
      if (activeTrackingOrder?.id === orderId) {
        setActiveTrackingOrder((previous) => ({ ...previous, orderStatus: newStatus }));
      }
      showToast(`Order #${orderId} marked as ${newStatus.replace(/_/g, ' ').toUpperCase()}`, 'success');
    }).catch((error) => showToast(error.message || 'Could not update order status.', 'error'));
  };

  // Customer Reviews
  const handleAddReview = (reviewData) => {
    if (!supabase || !authUser) {
      showToast('Sign in to your customer account to leave feedback.', 'error');
      return;
    }
    supabase.from('reviews').insert({
      customer_id: authUser.id,
      display_name: profile?.display_name || authUser.email,
      rating: reviewData.rating,
      dish: reviewData.dish,
      comment: reviewData.comment,
    }).select().single().then(({ data, error }) => {
      if (error) {
        showToast(error.message || 'Could not submit feedback.', 'error');
        return;
      }
      setReviews((previous) => [toClientReview(data), ...previous]);
      showToast('Thank you for your rating & review!', 'success');
    });
  };

  const handleOrderPayment = async (orderId) => {
    const response = await invokeFunction('create-payment', { orderId, provider: 'razorpay' });
    return response;
  };

  const verifyOrderPayment = async (orderId, _provider = 'razorpay', paymentInfo = {}) => {
    // _provider kept for API compatibility but only Razorpay is supported
    const result = await invokeFunction('verify-payment', { orderId, provider: 'razorpay', ...paymentInfo });
    const { data, error } = await supabase.from('orders').select('*').eq('order_code', orderId).single();
    if (error) throw error;
    const order = toClientOrder(data);
    setOrders((previous) => previous.map((existing) => existing.id === order.id ? order : existing));
    setActiveTrackingOrder(order);
    if (result.paymentStatus === 'paid') clearCart();
    return order;
  };

  // No PhonePe callback handler needed — PhonePe has been removed.

  return (
    <RestaurantContext.Provider
      value={{
        restaurantInfo: RESTAURANT_INFO,
        menu,
        orders,
        reviews,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartSubtotal,
        deliveryFee,
        gstTax,
        packagingFee,
        cartGrandTotal,
        deliveryDistanceKm: currentDistanceKm,
        isDeliveryAllowed,
        deliveryFeeCalc,
        customerInfo,
        setCustomerInfo,
        handleCheckoutOrder,
        handleOrderPayment,
        verifyOrderPayment,
        reorderPastOrder,
        activeTrackingOrder,
        setActiveTrackingOrder,
        isOwnerAuthenticated,
        ownerLogin,
        ownerLogout,
        authUser,
        profile,
        signIn,
        signUp,
        resendVerificationEmail,
        requestPasswordReset,
        updatePassword,
        isPasswordRecoveryMode,
        setIsPasswordRecoveryMode,
        signOut,
        isSupabaseConfigured: Boolean(supabase),
        viewMode,
        setViewMode,
        toast,
        showToast,
        // Owner actions
        handleSaveMenuItem,
        handleDeleteMenuItem,
        handleToggleAvailability,
        handleResetMenu,
        handleUpdateOrderStatus,
        handleAddReview,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurant must be used within a RestaurantProvider');
  }
  return context;
};
