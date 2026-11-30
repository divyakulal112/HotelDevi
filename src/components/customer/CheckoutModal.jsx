import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Clock,
  Phone,
  User,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Smartphone,
  Banknote,
  Navigation,
  AlertTriangle
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { loadRazorpayCheckout } from '../../services/paymentGateway';
import { isCashPaymentAllowed } from '../../services/paymentPolicy';
import {
  DELIVERY_TIERS,
  MAX_DELIVERY_DISTANCE_KM,
  calculateDeliveryCharge,
  calculateHaversineDistanceKm,
  estimateDistanceForAddress,
  RESTAURANT_COORDINATES
} from '../../services/deliveryDistance';

export const CheckoutModal = ({ isOpen, onClose, onOrderPlaced }) => {
  const {
    restaurantInfo,
    cart,
    cartSubtotal,
    deliveryFee,
    cartGrandTotal,
    customerInfo,
    setCustomerInfo,
    deliveryDistanceKm,
    isDeliveryAllowed,
    handleCheckoutOrder,
    handleOrderPayment,
    verifyOrderPayment,
    authUser,
    isSupabaseConfigured,
    showToast,
  } = useRestaurant();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [distanceStatusMessage, setDistanceStatusMessage] = useState('');
  const cashAllowed = isCashPaymentAllowed(cartGrandTotal);

  // Auto-estimate distance based on address text if user hasn't pinned with GPS
  useEffect(() => {
    if (customerInfo.orderType !== 'delivery') return;
    if (customerInfo.customerCoordinates) return; // User already used GPS

    const combined = `${customerInfo.deliveryAddress || ''} ${customerInfo.deliveryLandmark || ''}`.trim();
    if (combined.length >= 3) {
      const estimated = estimateDistanceForAddress(combined);
      if (estimated !== customerInfo.deliveryDistanceKm) {
        setCustomerInfo(prev => ({ ...prev, deliveryDistanceKm: estimated }));
      }
    }
  }, [customerInfo.deliveryAddress, customerInfo.deliveryLandmark, customerInfo.orderType, customerInfo.customerCoordinates]);

  // Handler for GPS detection
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }

    setGpsDetecting(true);
    setDistanceStatusMessage('Detecting your GPS location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const dist = calculateHaversineDistanceKm(
          RESTAURANT_COORDINATES.latitude,
          RESTAURANT_COORDINATES.longitude,
          latitude,
          longitude
        );

        setCustomerInfo(prev => ({
          ...prev,
          deliveryDistanceKm: dist,
          customerCoordinates: { latitude, longitude, accuracy }
        }));
        setGpsDetecting(false);
        setDistanceStatusMessage(
          dist <= MAX_DELIVERY_DISTANCE_KM
            ? `📍 GPS detected: ~${dist} km from hotel (Delivery charge: ₹${calculateDeliveryCharge(dist)})`
            : `📍 GPS detected: ~${dist} km from hotel (Exceeds maximum ${MAX_DELIVERY_DISTANCE_KM} km limit)`
        );
        showToast(`Location detected: ${dist} km away`, 'success');
      },
      (error) => {
        setGpsDetecting(false);
        setDistanceStatusMessage('');
        showToast(error.message || 'Unable to retrieve your location.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  if (!isOpen) return null;

  // Collection time slot options for pickup
  const pickupTimeSlots = [
    'ASAP (~15-20 mins)',
    'In 30 mins',
    'In 45 mins',
    'Today 8:00 PM',
    'Today 8:30 PM',
    'Today 9:00 PM',
  ];

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!authUser || !isSupabaseConfigured) {
        showToast('Sign in to a customer account before placing an order.', 'error');
        return;
      }
      const order = await handleCheckoutOrder({ paymentMethod });
      if (!order) return;
      if (paymentMethod === 'cash') {
        onClose();
        onOrderPlaced(order);
        return;
      }

      const payment = await handleOrderPayment(order.id);
      await loadRazorpayCheckout();
      let verified = false;
      const checkout = new window.Razorpay({
        key: payment.keyId,
        amount: payment.amount,
        currency: payment.currency,
        name: 'Sri Devi Hotel',
        description: `Order ${order.id}`,
        order_id: payment.gatewayOrderId,
        handler: async (gatewayResponse) => {
          try {
            const verifiedOrder = await verifyOrderPayment(order.id, {
              paymentId: gatewayResponse.razorpay_payment_id,
              signature: gatewayResponse.razorpay_signature,
            });
            verified = true;
            onClose();
            onOrderPlaced(verifiedOrder);
          } catch (error) {
            showToast(error.message || 'Payment is not verified yet. The order remains pending.', 'error');
          }
        },
        modal: {
          ondismiss: () => {
            if (!verified) {
              onClose();
              onOrderPlaced(order);
            }
          },
        },
        theme: { color: '#14452F' },
      });
      checkout.on('payment.failed', () => {
        showToast('Payment failed or cancelled. The order remains pending.', 'error');
      });
      checkout.open();
    } catch (error) {
      showToast(error.message || 'Could not start payment. Your order remains pending if it was created.', 'error');
      if (error?.message?.includes('script')) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="bg-[#14452F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🌿</span>
            <div>
              <h3 className="font-serif text-lg font-bold">
                Confirm Your Order
              </h3>
              <p className="text-xs text-amber-200/90">
                Sri Devi Hotel • South Indian Delicacies
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-emerald-950/60 hover:bg-emerald-950 flex items-center justify-center text-amber-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmitOrder} className="p-4 sm:p-5 lg:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          {/* Order Type Toggle */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Order Fulfillment:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCustomerInfo(prev => ({ ...prev, orderType: 'delivery' }))}
                className={`py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 border transition ${
                  customerInfo.orderType === 'delivery'
                    ? 'bg-[#14452F] text-amber-200 border-[#14452F] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <MapPin className="w-4 h-4" />
                <span>Home Delivery</span>
              </button>

              <button
                type="button"
                onClick={() => setCustomerInfo(prev => ({ ...prev, orderType: 'pickup' }))}
                className={`py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 border transition ${
                  customerInfo.orderType === 'pickup'
                    ? 'bg-[#14452F] text-amber-200 border-[#14452F] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Counter Pickup</span>
              </button>
            </div>
          </div>

          {/* Customer Personal Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                Your Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Iyer"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] focus:bg-white text-sm outline-none transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="e.g. 98401 23456"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] focus:bg-white text-sm outline-none transition"
              />
            </div>
          </div>

          {/* Conditional Delivery Address or Pickup Time Slot */}
          {customerInfo.orderType === 'delivery' ? (
            <div className="space-y-3 bg-amber-50/60 p-3 sm:p-4 rounded-2xl border border-amber-200/80">
              <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-800" />
                  Full Delivery Address <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={gpsDetecting}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-lg border border-emerald-300 transition shrink-0"
                  title="Detect distance using device GPS"
                >
                  <Navigation className={`w-3 h-3 ${gpsDetecting ? 'animate-spin' : ''}`} />
                  {gpsDetecting ? 'Detecting...' : 'Use GPS Location'}
                </button>
              </div>

              <textarea
                required
                rows={2}
                placeholder="Flat/House number, Apartment/Building, Street, Area in Tiptur..."
                value={customerInfo.deliveryAddress}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-amber-200 focus:border-[#14452F] text-xs sm:text-sm outline-none transition"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Near Aralikatte / Police Station"
                    value={customerInfo.deliveryLandmark}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, deliveryLandmark: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-amber-200 focus:border-[#14452F] text-xs sm:text-sm outline-none transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                    <span>Delivery Distance</span>
                    <span className="text-[11px] font-semibold text-emerald-800">
                      Charge: ₹{deliveryFee}
                    </span>
                  </label>
                  <select
                    value={customerInfo.deliveryDistanceKm || 0.5}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setCustomerInfo(prev => ({
                        ...prev,
                        deliveryDistanceKm: val,
                        customerCoordinates: null // manual selection overrides
                      }));
                      setDistanceStatusMessage('');
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-amber-200 focus:border-[#14452F] text-xs sm:text-sm font-semibold outline-none transition"
                  >
                    {DELIVERY_TIERS.map(tier => (
                      <option key={tier.maxKm} value={tier.maxKm}>
                        {tier.label} — ₹{tier.charge}
                      </option>
                    ))}
                    <option value="3.5">Above 3 km (Out of delivery area)</option>
                  </select>
                </div>
              </div>

              {distanceStatusMessage && (
                <p className="text-[11px] text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                  {distanceStatusMessage}
                </p>
              )}

              {!isDeliveryAllowed && (
                <div className="flex items-start gap-2 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <span className="font-bold">Outside delivery area: </span>
                    We only deliver within {MAX_DELIVERY_DISTANCE_KM} km of Sri Devi Hotel, Tiptur. Please select Counter Pickup or choose a closer delivery address.
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/80">
              <label className="text-xs font-bold text-emerald-950 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-800" />
                Select Collection / Pickup Time:
              </label>
              <select
                value={customerInfo.timeSlot}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, timeSlot: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 focus:border-[#14452F] text-xs sm:text-sm font-semibold outline-none transition"
              >
                {pickupTimeSlots.map(slot => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-emerald-900/80">
                📍 Counter Address: {restaurantInfo.address}
              </p>
            </div>
          )}

          {/* Chef / Delivery Special Instructions */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              Special Instructions to Chef / Delivery Partner
            </label>
            <input
              type="text"
              placeholder="e.g. Extra spicy sambar, less oil in dosa, ring doorbell"
              value={customerInfo.note}
              onChange={(e) => setCustomerInfo(prev => ({ ...prev, note: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] text-xs sm:text-sm outline-none transition"
            />
          </div>

          {/* Payment Method */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Payment • ₹{cartGrandTotal}:
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('razorpay')}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  paymentMethod === 'razorpay'
                    ? 'border-emerald-700 bg-emerald-50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <Smartphone className="h-5 w-5 shrink-0 text-emerald-700" />
                <span>
                  <strong className="block text-xs text-slate-900">UPI • Razorpay</strong>
                  <small className="text-[11px] text-slate-500">Secure gateway checkout (Test Mode)</small>
                </span>
                {paymentMethod === 'razorpay' && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-600" />}
              </button>

              <button
                type="button"
                disabled={!cashAllowed}
                onClick={() => setPaymentMethod('cash')}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  paymentMethod === 'cash'
                    ? 'border-emerald-700 bg-emerald-50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <Banknote className="h-5 w-5 shrink-0 text-emerald-700" />
                <span>
                  <strong className="block text-xs text-slate-900">
                    {customerInfo.orderType === 'delivery' ? 'Cash on Delivery (COD)' : 'Cash on Pickup'}
                  </strong>
                  <small className="text-[11px] text-slate-500">Pay cash upon delivery (up to ₹1,000)</small>
                </span>
                {paymentMethod === 'cash' && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-600" />}
              </button>
            </div>
            {!cashAllowed && <p className="text-xs font-semibold text-rose-700">Cash is unavailable for orders above ₹1,000. Please choose online UPI payment.</p>}
            <p className="flex items-center gap-1 text-[11px] text-slate-500"><ShieldCheck className="h-3.5 w-3.5" /> Payments are verified by the server. Gateway test mode is used until merchant live credentials are configured.</p>
            {!authUser && <p className="text-xs font-semibold text-amber-800">Sign in to your customer account to place an order.</p>}
          </div>

          {/* Order Summary & Total - strictly Subtotal, Delivery Charge, and Total */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Food Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-semibold text-slate-900">₹{cartSubtotal}</span>
            </div>
            {customerInfo.orderType === 'delivery' && (
              <div className="flex justify-between text-slate-600">
                <span className="flex items-center gap-1">
                  Delivery Charge
                  <span className="text-[10px] text-slate-400">
                    ({customerInfo.deliveryDistanceKm || 0.5} km)
                  </span>
                </span>
                <span className="font-semibold text-slate-900">
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline font-bold text-slate-900">
              <span className="text-sm">Total Amount</span>
              <span className="font-serif text-xl font-black text-[#14452F]">
                ₹{cartGrandTotal}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition text-center"
            >
              Back to Menu
            </button>
            <button
              type="submit"
              disabled={isSubmitting || (customerInfo.orderType === 'delivery' && !isDeliveryAllowed)}
              className="px-6 py-3 rounded-2xl bg-[#14452F] hover:bg-emerald-950 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span>Confirming Order...</span>
              ) : !isDeliveryAllowed && customerInfo.orderType === 'delivery' ? (
                <span>Distance Exceeds 3 km</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="truncate">{paymentMethod === 'cash' ? 'Place Cash Order' : 'Pay Securely'} • ₹{cartGrandTotal}</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
