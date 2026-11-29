import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const NotificationToast = () => {
  const { toast } = useRestaurant();

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-teal-600 shrink-0" />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'success':
        return 'border-emerald-200 bg-emerald-50/95 text-emerald-950';
      case 'error':
        return 'border-rose-200 bg-rose-50/95 text-rose-950';
      case 'warning':
        return 'border-amber-200 bg-amber-50/95 text-amber-950';
      default:
        return 'border-teal-200 bg-teal-50/95 text-teal-950';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md animate-bounce-short shadow-xl rounded-xl">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${getBorderColor()} shadow-lg backdrop-blur-md transition-all`}>
        {getIcon()}
        <p className="text-sm font-medium tracking-wide">{toast.message}</p>
      </div>
    </div>
  );
};
