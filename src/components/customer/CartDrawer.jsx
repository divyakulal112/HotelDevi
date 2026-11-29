import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Clock,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Check,
  Utensils
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const CartDrawer = ({ isOpen, onClose, onProceedToCheckout }) => {
  const {
    restaurantInfo,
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
    customerInfo,
    setCustomerInfo,
  } = useRestaurant();

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs transition-opacity animate-fade-in">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FAF7F2] shadow-2xl flex flex-col justify-between border-l border-amber-900/10">
          
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 bg-white border-b border-amber-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#14452F] text-amber-200 flex items-center justify-center font-bold text-sm">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#14452F] leading-tight">
                  Your Order Cart
                </h3>
                <p className="text-[11px] text-slate-500">
                  {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'} selected
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-slate-400 hover:text-rose-600 text-xs font-semibold px-2 py-1 rounded transition"
                  title="Clear Cart"
                >
                  Clear
                </button>
              )}
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition"
                aria-label="Close cart"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Drawer Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            {/* Order Mode Selector (Delivery vs Express Pickup) */}
            <div className="bg-white p-3 rounded-2xl border border-amber-200/90 shadow-2xs space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Select Order Type:
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setCustomerInfo(prev => ({ ...prev, orderType: 'delivery' }))}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                    customerInfo.orderType === 'delivery'
                      ? 'bg-[#14452F] text-white border-[#14452F] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Home Delivery</span>
                </button>

                <button
                  onClick={() => setCustomerInfo(prev => ({ ...prev, orderType: 'pickup' }))}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                    customerInfo.orderType === 'pickup'
                      ? 'bg-[#14452F] text-white border-[#14452F] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Hotel Pickup</span>
                </button>
              </div>

              {/* Notice for pickup / delivery */}
              <p className="text-[11px] text-slate-500 pt-1">
                {customerInfo.orderType === 'pickup'
                  ? '🛍️ Collect warm and fresh directly from the hotel counter. Zero delivery fee!'
                  : `🛵 Delivered to your doorstep within ${restaurantInfo.deliveryRadius}. Free above ₹${restaurantInfo.freeDeliveryThreshold}.`}
              </p>
            </div>

            {/* Cart Items List */}
            {cart.length === 0 ? (
              <div className="text-center py-16 px-4 space-y-3">
                <div className="w-16 h-16 rounded-full bg-amber-100/80 text-amber-800 flex items-center justify-center mx-auto text-2xl">
                  🥣
                </div>
                <h4 className="font-serif text-base font-bold text-slate-800">
                  Your cart is hungry!
                </h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Explore our crispy dosas, steaming idlis, and traditional meals to add fresh South Indian tastes to your order.
                </p>
                <button
                  onClick={onClose}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-[#14452F] text-white text-xs font-bold shadow-xs hover:bg-emerald-900 transition"
                >
                  Browse Menu
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-1">
                  <span>ITEMS IN CART</span>
                  <span>{cart.length} unique</span>
                </div>

                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-3.5 rounded-2xl border border-amber-100 shadow-2xs flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Veg badge */}
                      <span
                        className={`p-0.5 rounded-sm border shrink-0 ${
                          item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                        }`}
                      >
                        <span
                          className={`block w-2 h-2 rounded-full ${
                            item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                          }`}
                        />
                      </span>

                      <div className="truncate">
                        <h4 className="text-xs font-bold text-slate-900 truncate">
                          {item.name}
                        </h4>
                        <span className="text-[11px] font-semibold text-slate-500">
                          ₹{item.price} each
                        </span>
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1.5 bg-[#FAF7F2] border border-amber-200/80 rounded-xl p-1">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-extrabold w-4 text-center text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition"
                          aria-label="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-serif font-black text-[#14452F] w-12 text-right">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Drawer Bottom Bill Breakdown & Checkout CTA */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 bg-white border-t border-amber-200/80 space-y-4">
              {/* Bill Details */}
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Item Subtotal</span>
                  <span className="font-semibold text-slate-900">₹{cartSubtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    Delivery Charges
                    {deliveryFee === 0 && (
                      <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 rounded">
                        FREE
                      </span>
                    )}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {deliveryFee === 0 ? '₹0' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Restaurant GST (5%)</span>
                  <span className="font-semibold text-slate-900">₹{gstTax}</span>
                </div>
                <div className="flex justify-between">
                  <span>Packaging & Container</span>
                  <span className="font-semibold text-slate-900">₹{packagingFee}</span>
                </div>

                <div className="border-t border-slate-100 pt-2 flex justify-between items-baseline font-bold text-slate-900">
                  <span className="text-sm">To Pay</span>
                  <span className="font-serif text-xl font-black text-[#14452F]">
                    ₹{cartGrandTotal}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#14452F] hover:bg-emerald-950 text-white font-bold text-sm shadow-md transition flex items-center justify-between group active:scale-98"
              >
                <span>Proceed to Checkout</span>
                <div className="flex items-center gap-1.5 text-amber-200">
                  <span className="font-serif">₹{cartGrandTotal}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
