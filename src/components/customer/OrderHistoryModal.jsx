import React from 'react';
import { X, History, RotateCcw, Clock, MapPin, Eye, CheckCircle2 } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const OrderHistoryModal = ({ isOpen, onClose, onTrackOrder, onReorder }) => {
  const { orders, authUser } = useRestaurant();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="bg-[#14452F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-900/90 flex items-center justify-center text-amber-300">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold">
                My Orders & Reorder
              </h3>
              <p className="text-xs text-amber-200/90">
                Track previous orders and reorder your favorites in 1 click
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

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {!authUser ? (
            <div className="py-12 text-center">
              <span className="mb-3 block text-4xl">🔐</span>
              <h4 className="font-serif text-base font-bold text-slate-800">Sign in to see your private orders</h4>
              <p className="mt-1 text-xs text-slate-500">Each customer account can access only its own order history.</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <span className="text-4xl block">🥣</span>
              <h4 className="font-serif text-base font-bold text-slate-800">
                No orders placed yet
              </h4>
              <p className="text-xs text-slate-500">
                Place your first order to track it live and enjoy instant reordering anytime.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => {
                const isLive = ['placed', 'accepted', 'cooking', 'out_for_delivery', 'ready_for_pickup'].includes(ord.orderStatus);

                return (
                  <div
                    key={ord.id}
                    className="bg-[#FAF7F2] p-4 sm:p-5 rounded-2xl border border-amber-200/80 shadow-2xs space-y-3 transition hover:border-amber-300"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-black text-sm text-[#14452F]">
                          #{ord.id}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs text-slate-500 font-medium">
                          {new Date(ord.placedAt).toLocaleDateString()} {new Date(ord.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                          isLive
                            ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                            : ord.orderStatus === 'completed'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : 'bg-rose-100 text-rose-900 border border-rose-300'
                        }`}
                      >
                        {ord.orderStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {/* Order Details Preview */}
                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="font-medium text-slate-800">
                        {ord.items?.map((item) => `${item.quantity}x ${item.name}`).join(', ')}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span>{ord.orderType === 'pickup' ? '🛍️ Pickup' : '🛵 Delivery'}</span>
                        <span>•</span>
                        <span className="font-serif font-bold text-slate-900">₹{ord.total}</span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-600">
                        Payment: <span className="capitalize text-emerald-800">{(ord.paymentStatus || 'pending').replace(/_/g, ' ')}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          onClose();
                          onTrackOrder(ord);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-[#14452F] text-xs font-bold border border-slate-200 flex items-center gap-1.5 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Track Details</span>
                      </button>

                      <button
                        onClick={() => {
                          onClose();
                          onReorder(ord);
                        }}
                        className="px-4 py-1.5 rounded-xl bg-[#14452F] hover:bg-emerald-950 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-2xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                        <span>Reorder</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
