import React from 'react';
import { X, Clock, MapPin, Phone, Mail, Award, CheckCircle2 } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const RestaurantInfoModal = ({ isOpen, onClose }) => {
  const { restaurantInfo } = useRestaurant();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="bg-[#14452F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🌿</span>
            <div>
              <h3 className="font-serif text-lg font-bold">About Sri Devi Hotel</h3>
              <p className="text-xs text-amber-200/90">Our Generational Heritage Since {restaurantInfo.founded}</p>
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
        <div className="p-5 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs sm:text-sm">
          
          <div className="space-y-2 text-slate-700 leading-relaxed">
            <h4 className="font-serif text-base font-bold text-[#14452F]">
              The Story of Pure Desi Ghee & Generational Batters
            </h4>
            <p>
              Founded in 1982 near the ancient temples of Chennai, Sri Devi Hotel began with one simple pledge: to prepare South Indian food with uncompromised integrity.
            </p>
            <p>
              We soak organic urad dal and ponni raw rice overnight, grind our batters in natural wet stone grinders, and churn pure country cow ghee for our dosas and thatte idlis. We never use artificial colors, baking soda, or preservatives.
            </p>
          </div>

          {/* Kitchen Hours */}
          <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-amber-200/80 space-y-2">
            <h4 className="font-bold text-[#14452F] flex items-center gap-1.5 uppercase tracking-wide text-xs">
              <Clock className="w-4 h-4 text-amber-600" /> Kitchen Service Hours
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
              <div className="p-2 bg-white rounded-xl border border-slate-100">
                <span className="font-bold block text-slate-900">Breakfast</span>
                <span>6:30 AM – 11:30 AM</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-slate-100">
                <span className="font-bold block text-slate-900">Thali Meals</span>
                <span>12:00 PM – 3:30 PM</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-slate-100">
                <span className="font-bold block text-slate-900">Snacks & Coffee</span>
                <span>3:30 PM – 7:00 PM</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-slate-100">
                <span className="font-bold block text-slate-900">Dinner</span>
                <span>7:00 PM – 10:30 PM</span>
              </div>
            </div>
          </div>

          {/* Location & Contact Details */}
          <div className="space-y-2 text-xs text-slate-700">
            <h4 className="font-bold text-[#14452F] uppercase tracking-wide">
              Hotel Contact & Address
            </h4>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
              <span>{restaurantInfo.address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-800 shrink-0" />
              <span>{restaurantInfo.phone} / WhatsApp: {restaurantInfo.whatsapp}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-800 shrink-0" />
              <span>{restaurantInfo.email}</span>
            </p>
          </div>

          {/* Quality Standards */}
          <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-950 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>FSSAI Certified Commercial Kitchen • Clean packaging & contactless hand-off.</span>
          </div>

        </div>

      </div>
    </div>
  );
};
