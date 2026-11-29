import React, { useState } from 'react';
import {
  Clock,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
  ChefHat,
  Bike,
  AlertCircle,
  Filter,
  Eye
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const OrdersTable = ({ onTrackOrder }) => {
  const { orders, handleUpdateOrderStatus } = useRestaurant();
  const [statusFilter, setStatusFilter] = useState('active'); // 'all' | 'active' | 'completed' | 'cancelled'

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'active') {
      return ['placed', 'accepted', 'cooking', 'out_for_delivery', 'ready_for_pickup'].includes(o.orderStatus);
    }
    if (statusFilter === 'completed') return o.orderStatus === 'completed';
    if (statusFilter === 'cancelled') return o.orderStatus === 'cancelled';
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Sub-toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-amber-200/80 shadow-2xs">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#14452F]">
            Incoming & Kitchen Orders
          </h3>
          <p className="text-xs text-slate-500">
            Accept, prepare, and update status for customer pickup and delivery orders.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              statusFilter === 'active'
                ? 'bg-[#14452F] text-amber-200 shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Live / Active</span>
          </button>

          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              statusFilter === 'all'
                ? 'bg-[#14452F] text-amber-200 shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            All Orders ({orders.length})
          </button>

          <button
            onClick={() => setStatusFilter('completed')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              statusFilter === 'completed'
                ? 'bg-[#14452F] text-amber-200 shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            Completed
          </button>

          <button
            onClick={() => setStatusFilter('cancelled')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              statusFilter === 'cancelled'
                ? 'bg-[#14452F] text-amber-200 shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            Cancelled
          </button>
        </div>
      </div>

      {/* Orders Cards Grid */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-3xl border border-dashed border-amber-300 space-y-2">
          <span className="text-3xl block">🛎️</span>
          <h4 className="font-serif text-base font-bold text-slate-800">
            No orders found under "{statusFilter}"
          </h4>
          <p className="text-xs text-slate-500">
            Customer orders placed on the frontend will appear here instantly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredOrders.map((ord) => {
            const isLive = ['placed', 'accepted', 'cooking', 'out_for_delivery', 'ready_for_pickup'].includes(ord.orderStatus);

            return (
              <div
                key={ord.id}
                className={`bg-white p-5 rounded-3xl border shadow-sm transition space-y-4 ${
                  isLive ? 'border-amber-200 ring-1 ring-amber-100' : 'border-slate-200 opacity-80'
                }`}
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-base font-black text-[#14452F]">
                        #{ord.id}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {ord.customerName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                      <Phone className="w-3 h-3 text-emerald-700" />
                      <a href={`tel:${ord.customerPhone}`} className="hover:underline">
                        {ord.customerPhone}
                      </a>
                      <span>•</span>
                      <span>{new Date(ord.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                      ord.orderStatus === 'placed'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                        : ord.orderStatus === 'cooking'
                        ? 'bg-orange-100 text-orange-900 border border-orange-300'
                        : ord.orderStatus === 'out_for_delivery' || ord.orderStatus === 'ready_for_pickup'
                        ? 'bg-blue-100 text-blue-900 border border-blue-300'
                        : ord.orderStatus === 'completed'
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : 'bg-rose-100 text-rose-900 border border-rose-300'
                    }`}
                  >
                    {ord.orderStatus.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Fulfillment Details */}
                <div className="bg-[#FAF7F2] p-3 rounded-2xl border border-amber-200/60 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      {ord.orderType === 'pickup' ? '🛍️ Hotel Counter Pickup' : '🛵 Doorstep Delivery'}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                      {ord.timeSlot || 'Standard Delivery'}
                    </span>
                  </div>

                  {ord.orderType === 'delivery' && ord.deliveryAddress && (
                    <p className="text-[11px] text-slate-600 flex items-start gap-1 pt-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                      <span>{ord.deliveryAddress} {ord.deliveryLandmark && `(${ord.deliveryLandmark})`}</span>
                    </p>
                  )}

                  {ord.note && (
                    <p className="text-[11px] text-amber-900 bg-amber-100/70 p-1.5 rounded-lg italic">
                      Customer Note: "{ord.note}"
                    </p>
                  )}
                </div>

                {/* Items List */}
                <div className="space-y-1 text-xs">
                  {ord.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700 py-0.5">
                      <span>
                        <strong className="text-slate-900">{item.quantity}×</strong> {item.name}
                      </span>
                      <span className="font-semibold text-slate-900">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline font-bold">
                    <span className="text-slate-600">Total Bill</span>
                    <span className="font-serif text-base font-black text-[#14452F]">
                      ₹{ord.total}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-500">Payment status</span>
                    <span className="capitalize text-emerald-800">{(ord.paymentStatus || 'pending').replace(/_/g, ' ')}</span>
                  </div>
                </div>

                {/* Status Action Workflow Buttons */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => onTrackOrder(ord)}
                    className="p-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Live Tracker
                  </button>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {/* If placed: Accept or Start Cooking */}
                    {ord.orderStatus === 'placed' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord.id, 'cooking')}
                        className="px-3 py-1.5 rounded-xl bg-[#14452F] hover:bg-emerald-950 text-white font-bold text-xs transition flex items-center gap-1 shadow-2xs"
                      >
                        <ChefHat className="w-3.5 h-3.5 text-amber-300" />
                        <span>Start Cooking</span>
                      </button>
                    )}

                    {/* If cooking: Mark ready/out */}
                    {ord.orderStatus === 'cooking' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord.id, ord.orderType === 'pickup' ? 'ready_for_pickup' : 'out_for_delivery')}
                        className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs transition flex items-center gap-1 shadow-2xs"
                      >
                        {ord.orderType === 'pickup' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Ready for Pickup</span>
                          </>
                        ) : (
                          <>
                            <Bike className="w-3.5 h-3.5" />
                            <span>Dispatch Delivery</span>
                          </>
                        )}
                      </button>
                    )}

                    {/* If ready/out: Mark completed */}
                    {(ord.orderStatus === 'ready_for_pickup' || ord.orderStatus === 'out_for_delivery') && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord.id, 'completed')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Delivered / Handed Over</span>
                      </button>
                    )}

                    {/* Reject / Cancel option if not completed */}
                    {isLive && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord.id, 'cancelled')}
                        className="px-2.5 py-1.5 rounded-xl text-rose-700 hover:bg-rose-50 text-xs font-semibold border border-rose-200 transition"
                        title="Cancel Order"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
