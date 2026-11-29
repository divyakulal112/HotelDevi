import React from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ChefHat,
  Bike,
  Sparkles,
  ShoppingBag,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const OrderTrackerModal = ({ order, isOpen, onClose, onReorder }) => {
  const { restaurantInfo, handleUpdateOrderStatus } = useRestaurant();

  if (!isOpen || !order) return null;

  // Stages definition
  const stages = [
    { key: 'placed', label: 'Order Received', desc: 'Sent to the kitchen' },
    { key: 'cooking', label: 'Cooking with Desi Ghee', desc: 'Fresh on tawa & steaming' },
    {
      key: order.orderType === 'pickup' ? 'ready_for_pickup' : 'out_for_delivery',
      label: order.orderType === 'pickup' ? 'Ready for Pickup' : 'Out for Delivery',
      desc: order.orderType === 'pickup' ? 'Hot & waiting at counter' : 'Delivery rider on the way',
    },
    { key: 'completed', label: 'Delivered / Completed', desc: 'Enjoy your delicious meal!' },
  ];

  const getStageIndex = (status) => {
    switch (status) {
      case 'placed':
        return 0;
      case 'accepted':
      case 'cooking':
        return 1;
      case 'out_for_delivery':
      case 'ready_for_pickup':
        return 2;
      case 'completed':
        return 3;
      case 'cancelled':
        return -1;
      default:
        return 0;
    }
  };

  const currentStageIndex = getStageIndex(order.orderStatus);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="bg-[#14452F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-900/90 flex items-center justify-center text-amber-300">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest block">
                Live Order Tracking
              </span>
              <h3 className="font-serif text-lg font-bold">
                Order #{order.id}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-emerald-950/60 hover:bg-emerald-950 flex items-center justify-center text-amber-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Status Banner */}
          <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200/90 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs text-slate-500 font-medium">Estimated Status</span>
              <h4 className="font-serif text-base font-extrabold text-[#14452F] capitalize">
                {order.orderStatus === 'cancelled'
                  ? 'Order Cancelled'
                  : stages[currentStageIndex]?.label || 'Preparing'}
              </h4>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-500 font-medium">Fulfillment Type</span>
              <span className="block text-xs font-bold text-slate-800 uppercase">
                {order.orderType === 'pickup' ? '🛍️ Counter Pickup' : '🛵 Home Delivery'}
              </span>
            </div>
          </div>

          {/* Progress Timeline Tracker */}
          {order.orderStatus === 'cancelled' ? (
            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>This order was cancelled. Please contact Sri Devi Hotel reception if you have queries.</span>
            </div>
          ) : (
            <div className="py-2">
              <div className="relative flex items-center justify-between">
                {/* Connecting Line */}
                <div className="absolute left-6 right-6 top-4 h-1 bg-slate-200 -z-0">
                  <div
                    className="h-full bg-[#14452F] transition-all duration-700"
                    style={{
                      width: `${(Math.max(0, currentStageIndex) / (stages.length - 1)) * 100}%`,
                    }}
                  />
                </div>

                {stages.map((stage, idx) => {
                  const isDone = idx <= currentStageIndex;
                  const isCurrent = idx === currentStageIndex;

                  return (
                    <div key={stage.key} className="relative z-10 flex flex-col items-center text-center max-w-[80px]">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                          isDone
                            ? 'bg-[#14452F] text-amber-200 ring-4 ring-emerald-100'
                            : 'bg-white border-2 border-slate-300 text-slate-400'
                        } ${isCurrent ? 'animate-pulse scale-110' : ''}`}
                      >
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <span className={`text-[11px] font-bold mt-2 leading-tight ${isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                        {stage.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customer & Delivery / Collection Details */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-bold text-slate-800 block">{order.customerName}</span>
                <span className="text-slate-500">{order.customerPhone}</span>
              </div>
              <span className="bg-emerald-100 text-[#14452F] text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                {order.timeSlot || 'Standard Delivery'}
              </span>
            </div>

            {order.orderType === 'delivery' ? (
              <div className="pt-2 border-t border-slate-200 flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span className="text-slate-600">
                  {order.deliveryAddress}
                  {order.deliveryLandmark && ` (Landmark: ${order.deliveryLandmark})`}
                </span>
              </div>
            ) : (
              <div className="pt-2 border-t border-slate-200 flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span className="text-slate-600">
                  Collect at hotel counter: {restaurantInfo.address}
                </span>
              </div>
            )}

            {order.note && (
              <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-lg italic">
                Note to kitchen: "{order.note}"
              </p>
            )}
          </div>

          {/* Items Summary */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Ordered Items
            </span>
            <div className="divide-y divide-slate-100">
              {order.items?.map((item, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">
                      {item.quantity} ×
                    </span>
                    <span className="text-slate-700">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline font-bold">
              <span className="text-xs text-slate-600">Grand Total • Payment {(order.paymentStatus || 'pending').replace(/_/g, ' ')}</span>
              <span className="font-serif text-lg font-black text-[#14452F]">
                ₹{order.total}
              </span>
            </div>
          </div>

          {/* Demo Testing Progression Tool for User */}
          <div className="p-3 bg-amber-100/60 rounded-2xl border border-amber-300 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-950 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" /> Demo Kitchen Simulator:
              </span>
              <span className="text-[10px] text-amber-800">Test live order flow</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => handleUpdateOrderStatus(order.id, 'placed')}
                className={`py-1 px-1 rounded-lg text-[10px] font-bold border transition ${
                  order.orderStatus === 'placed' ? 'bg-[#14452F] text-white' : 'bg-white text-slate-700'
                }`}
              >
                1. Placed
              </button>
              <button
                type="button"
                onClick={() => handleUpdateOrderStatus(order.id, 'cooking')}
                className={`py-1 px-1 rounded-lg text-[10px] font-bold border transition ${
                  order.orderStatus === 'cooking' ? 'bg-[#14452F] text-white' : 'bg-white text-slate-700'
                }`}
              >
                2. Cooking
              </button>
              <button
                type="button"
                onClick={() => handleUpdateOrderStatus(order.id, order.orderType === 'pickup' ? 'ready_for_pickup' : 'out_for_delivery')}
                className={`py-1 px-1 rounded-lg text-[10px] font-bold border transition ${
                  (order.orderStatus === 'ready_for_pickup' || order.orderStatus === 'out_for_delivery')
                    ? 'bg-[#14452F] text-white'
                    : 'bg-white text-slate-700'
                }`}
              >
                3. {order.orderType === 'pickup' ? 'Ready' : 'Out'}
              </button>
              <button
                type="button"
                onClick={() => handleUpdateOrderStatus(order.id, 'completed')}
                className={`py-1 px-1 rounded-lg text-[10px] font-bold border transition ${
                  order.orderStatus === 'completed' ? 'bg-[#14452F] text-white' : 'bg-white text-slate-700'
                }`}
              >
                4. Done
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-between gap-3">
            <a
              href={`tel:${restaurantInfo.phone}`}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-800" />
              <span>Call Hotel Reception</span>
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onReorder(order);
              }}
              className="px-5 py-2.5 rounded-2xl bg-[#14452F] hover:bg-emerald-950 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
              <span>Reorder This Meal</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
