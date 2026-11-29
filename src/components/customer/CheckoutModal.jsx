import React, { useState } from 'react';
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
  Banknote
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { loadRazorpayCheckout } from '../../services/paymentGateway';
import { isCashPaymentAllowed } from '../../services/paymentPolicy';

export const CheckoutModal = ({ isOpen, onClose, onOrderPlaced }) => {
  const {
    restaurantInfo,
    cart,
    cartSubtotal,
    deliveryFee,
    gstTax,
    packagingFee,
    cartGrandTotal,
    customerInfo,
    setCustomerInfo,
    handleCheckoutOrder,
    handleOrderPayment,
    verifyOrderPayment,
    authUser,
    isSupabaseConfigured,
    showToast,
  } = useRestaurant();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const cashAllowed = isCashPaymentAllowed(cartGrandTotal);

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
        <form onSubmit={handleSubmitOrder} className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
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
            <div className="space-y-3 bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-800" />
                  Full Delivery Address <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Flat/House number, Apartment/Building, Street, Area..."
                  value={customerInfo.deliveryAddress}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-amber-200 focus:border-[#14452F] text-xs sm:text-sm outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Opposite Post Office or Near Temple"
                  value={customerInfo.deliveryLandmark}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, deliveryLandmark: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-amber-200 focus:border-[#14452F] text-xs sm:text-sm outline-none transition"
                />
              </div>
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

          {/* Order Summary & Total */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Items Total ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-semibold text-slate-900">₹{cartSubtotal}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span className="font-semibold text-slate-900">
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST & Packaging</span>
              <span className="font-semibold text-slate-900">₹{gstTax + packagingFee}</span>
            </div>
            <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline font-bold text-slate-900">
              <span className="text-sm">Final Amount</span>
              <span className="font-serif text-xl font-black text-[#14452F]">
                ₹{cartGrandTotal}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Back to Menu
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 rounded-2xl bg-[#14452F] hover:bg-emerald-950 text-white font-bold text-sm shadow-md transition flex items-center gap-2 active:scale-98 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Confirming Order...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>{paymentMethod === 'cash' ? 'Place Cash Order' : 'Pay Securely'} • ₹{cartGrandTotal}</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
