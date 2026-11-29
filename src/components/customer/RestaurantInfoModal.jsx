import React from 'react';
import {
  X,
  Clock,
  MapPin,
  Phone,
  Mail,
  Navigation,
  MessageCircle,
  Sunrise,
  Sun,
  Coffee,
  Moon,
  Sparkles,
  PhoneCall,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const RestaurantInfoModal = ({ isOpen, onClose }) => {
  const { restaurantInfo } = useRestaurant();

  if (!isOpen) return null;

  const kitchenHours = [
    {
      title: 'Breakfast',
      timing: '8:30 AM – 11:30 AM',
      icon: Sunrise,
      badge: 'Morning Specials',
      accent: 'border-amber-200 bg-amber-50/60 text-amber-900',
      iconColor: 'text-amber-600 bg-amber-100',
    },
    {
      title: 'Thali Meals',
      timing: '12:00 PM – 3:30 PM',
      icon: Sun,
      badge: 'Traditional Lunch',
      accent: 'border-emerald-200 bg-emerald-50/60 text-emerald-950',
      iconColor: 'text-emerald-700 bg-emerald-100',
    },
    {
      title: 'Snacks & Coffee',
      timing: '3:30 PM – 7:00 PM',
      icon: Coffee,
      badge: 'Filter Coffee & Bites',
      accent: 'border-orange-200 bg-orange-50/60 text-orange-950',
      iconColor: 'text-[#EA580C] bg-orange-100',
    },
    {
      title: 'Dinner',
      timing: '7:00 PM – 10:00 PM',
      icon: Moon,
      badge: 'Evening Service',
      accent: 'border-slate-200 bg-stone-50/80 text-slate-900',
      iconColor: 'text-indigo-600 bg-indigo-100',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-amber-200/80 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
      >
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#14452F] via-[#1b553b] to-[#14452F] text-white p-5 sm:p-6 flex items-center justify-between border-b border-emerald-900">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-900/80 border border-emerald-700/60 flex items-center justify-center text-2xl shadow-inner">
              🌿
            </div>
            <div>
              <h3 id="about-modal-title" className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-amber-50">
                About Sri Devi Hotel
              </h3>
              <p className="text-xs sm:text-sm text-amber-200/90 font-medium">
                A Tradition of Taste & Hospitality
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/40 text-amber-200 hover:text-white flex items-center justify-center transition border border-white/10"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="p-5 sm:p-7 space-y-6 max-h-[80vh] overflow-y-auto text-slate-700 text-sm">
          
          {/* Section 1: The Story / About */}
          <div className="bg-[#FAF7F2] p-5 sm:p-6 rounded-2xl border border-amber-200/70 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#14452F]">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Our Heritage & Hospitality</span>
            </div>
            <h4 className="font-serif text-lg sm:text-xl font-bold text-[#14452F] leading-snug">
              A Tradition of Taste & Hospitality
            </h4>
            <div className="space-y-3 text-slate-700 leading-relaxed text-xs sm:text-sm">
              <p>
                Sri Devi Hotel is dedicated to serving delicious South Indian food with traditional flavours and warm hospitality.
              </p>
              <p>
                Our focus is on quality ingredients, authentic preparation, and the taste of homemade South Indian cooking. From breakfast favourites to satisfying meals and evening snacks, every dish is prepared with care to give our guests a memorable dining experience.
              </p>
            </div>
          </div>

          {/* Section 2: Kitchen Service Hours */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-serif text-base sm:text-lg font-bold text-[#14452F] flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                Kitchen Service Hours
              </h4>
              <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Freshly Prepared Daily
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {kitchenHours.map((slot) => {
                const IconComponent = slot.icon;
                return (
                  <div
                    key={slot.title}
                    className={`p-3.5 rounded-2xl border transition hover:shadow-md ${slot.accent}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${slot.iconColor}`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {slot.title}
                          </span>
                          <span className="text-[10px] uppercase font-semibold opacity-75">
                            {slot.badge}
                          </span>
                        </div>
                        <p className="font-semibold text-xs sm:text-sm tracking-tight mt-0.5">
                          {slot.timing}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Hotel Contact & Address */}
          <div className="bg-white p-5 rounded-2xl border border-amber-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-amber-100 pb-3">
              <h4 className="font-serif text-base sm:text-lg font-bold text-[#14452F] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-800" />
                Hotel Contact & Address
              </h4>
              <span className="text-xs text-amber-800 font-medium">Tiptur, Karnataka</span>
            </div>

            {/* Address */}
            <div className="flex items-start gap-3 text-xs sm:text-sm">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="space-y-1 flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Location Address
                </span>
                <p className="font-medium text-slate-900 leading-snug">
                  {restaurantInfo.address}
                </p>
              </div>
            </div>

            {/* Contact Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Reception */}
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-stone-50 border border-slate-200/70">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#14452F] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Reception Desk
                  </span>
                  <a
                    href={`tel:${restaurantInfo.phone}`}
                    className="font-bold text-xs sm:text-sm text-[#14452F] hover:underline"
                  >
                    {restaurantInfo.phone}
                  </a>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-green-50/60 border border-green-200/70">
                <div className="w-8 h-8 rounded-lg bg-green-100 text-green-700 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-green-800 block">
                    WhatsApp Orders
                  </span>
                  <a
                    href={restaurantInfo.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-xs sm:text-sm text-green-700 hover:underline"
                  >
                    {restaurantInfo.whatsapp}
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-stone-50 border border-slate-200/70 sm:col-span-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Official Contact Email
                  </span>
                  <a
                    href={`mailto:${restaurantInfo.email}`}
                    className="font-bold text-xs sm:text-sm text-slate-900 hover:text-emerald-800 hover:underline break-all"
                  >
                    {restaurantInfo.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
              <a
                href={`tel:${restaurantInfo.phone}`}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#14452F] hover:bg-[#103826] text-white text-xs font-bold transition shadow-xs hover:shadow-md"
              >
                <PhoneCall className="w-3.5 h-3.5" /> Call Reception
              </a>

              <a
                href={restaurantInfo.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-green-600 hover:bg-green-500 text-white text-xs font-bold transition shadow-xs hover:shadow-md"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>

              <a
                href={`mailto:${restaurantInfo.email}`}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold transition shadow-xs hover:shadow-md"
              >
                <Mail className="w-3.5 h-3.5" /> Email Us
              </a>

              <a
                href={restaurantInfo.mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-xs hover:shadow-md"
              >
                <Navigation className="w-3.5 h-3.5" /> Get Directions
              </a>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-[#FAF7F2] px-5 py-3.5 border-t border-amber-200/80 flex items-center justify-between text-xs text-slate-600">
          <span className="font-medium text-[#14452F] flex items-center gap-1">
            🌿 Sri Devi Hotel • Tiptur
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-200 font-semibold text-slate-700 transition"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
