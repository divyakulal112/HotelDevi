import React from 'react';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Heart, ChefHat, MessageCircle, Navigation } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const Footer = ({ onOpenOwnerLogin }) => {
  const { restaurantInfo, isOwnerAuthenticated, viewMode, setViewMode } = useRestaurant();

  return (
    <footer id="contact" className="bg-[#103826] text-amber-50/90 pt-16 pb-10 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Feature Badges Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pb-10 sm:pb-12 border-b border-emerald-800/60 text-sm">
          <div className="flex items-center gap-3.5 bg-emerald-950/40 p-4 rounded-2xl border border-emerald-800/40">
            <span className="text-3xl">🌿</span>
            <div>
              <h4 className="font-bold text-white">Pure Desi Ghee & Fresh Batter</h4>
              <p className="text-xs text-amber-200/80">Stone-ground daily without soda, artificial colors or preservatives</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 bg-emerald-950/40 p-4 rounded-2xl border border-emerald-800/40">
            <span className="text-3xl">☕</span>
            <div>
              <h4 className="font-bold text-white">Kumbakonam Degree Coffee</h4>
              <p className="text-xs text-amber-200/80">Freshly brewed brass filter decoction with rich frothy whole milk</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 bg-emerald-950/40 p-4 rounded-2xl border border-emerald-800/40">
            <span className="text-3xl">🛵</span>
            <div>
              <h4 className="font-bold text-white">Hot & Fast Delivery / Pickup</h4>
              <p className="text-xs text-amber-200/80">Packed in food-grade thermal containers to preserve crispy textures</p>
            </div>
          </div>
        </div>

        {/* Main Footer Information Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 py-12">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl">🌿</span>
              <span className="font-serif text-2xl font-bold text-white tracking-wide">
                Sri Devi Hotel
              </span>
            </div>
            <p className="text-xs text-amber-100/75 leading-relaxed">
              Serving soul-satisfying traditional South Indian culinary heritage since 1982. Every dosa is golden, every idli is fluffy, and every sambar is steeped in generational memories.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> FSSAI Certified Hygienic Kitchen
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider">Quick Menu</h4>
            <ul className="space-y-2 text-xs text-amber-100/80">
              <li><a href="#menu" className="hover:text-amber-300 transition">Morning Breakfast (Idli, Vada, Dosa)</a></li>
              <li><a href="#menu" className="hover:text-amber-300 transition">Traditional Banana Leaf Meals</a></li>
              <li><a href="#menu" className="hover:text-amber-300 transition">Chettinad Specials & Biryani</a></li>
              <li><a href="#menu" className="hover:text-amber-300 transition">Tea-Time Hot Bonda & Snacks</a></li>
              <li><a href="#menu" className="hover:text-amber-300 transition">Kumbakonam Filter Coffee</a></li>
            </ul>
          </div>

          {/* Timings */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider">Kitchen Timings</h4>
            <div className="space-y-1.5 text-xs text-amber-100/80">
              <div className="flex justify-between border-b border-emerald-800/40 pb-1">
                <span>Breakfast:</span>
                <span className="text-white font-medium">8:30 AM – 11:30 AM</span>
              </div>
              <div className="flex justify-between border-b border-emerald-800/40 pb-1">
                <span>Thali Meals:</span>
                <span className="text-white font-medium">12:00 PM – 3:30 PM</span>
              </div>
              <div className="flex justify-between border-b border-emerald-800/40 pb-1">
                <span>Snacks & Coffee:</span>
                <span className="text-white font-medium">3:30 PM – 7:00 PM</span>
              </div>
              <div className="flex justify-between pb-1">
                <span>Dinner:</span>
                <span className="text-white font-medium">7:00 PM – 10:00 PM</span>
              </div>
            </div>
          </div>

          {/* Address & Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider">Find Us</h4>
            <div className="space-y-2.5 text-xs text-amber-100/80">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="block">{restaurantInfo.address}</span>
                  <a
                    href={restaurantInfo.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-amber-300 hover:text-white transition font-medium"
                  >
                    <Navigation className="w-3 h-3" /> Get Directions
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <a href={`tel:${restaurantInfo.phone}`} className="hover:text-white transition block">
                    📞 {restaurantInfo.phone}
                  </a>
                  <a
                    href={restaurantInfo.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition text-green-400 flex items-center gap-1 mt-0.5"
                  >
                    <MessageCircle className="w-3 h-3" /> {restaurantInfo.whatsapp}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a
                  href={`mailto:${restaurantInfo.email}`}
                  className="hover:text-white transition"
                >
                  {restaurantInfo.email}
                </a>
              </div>
              {/* WhatsApp CTA */}
              <a
                href={restaurantInfo.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-1 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-semibold transition"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Owner Management Switch Banner */}
        <div className="mt-8 pt-8 border-t border-emerald-800/60 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-amber-200/70">
          <div className="flex items-center gap-2 text-center md:text-left">
            <span className="bg-emerald-700/40 text-amber-300 px-2.5 py-1 rounded-md font-semibold text-[11px] border border-emerald-600/40">
              🌿 Sri Devi Hotel
            </span>
            <p>
              Aralikatte, Near Police Station, Tiptur, Karnataka – 572201
            </p>
          </div>

          <button
            onClick={() => {
              if (isOwnerAuthenticated) {
                setViewMode(viewMode === 'owner' ? 'customer' : 'owner');
              } else {
                onOpenOwnerLogin();
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-amber-200 text-xs font-semibold border border-emerald-700 transition"
          >
            <ChefHat className="w-3.5 h-3.5 text-amber-400" />
            <span>{viewMode === 'owner' ? 'Back to Customer Site' : 'Restaurant Owner Dashboard (Login)'}</span>
          </button>
        </div>

        {/* Copyright */}
        <div className="mt-6 text-center text-xs text-emerald-500/80">
          © {new Date().getFullYear()} Sri Devi Hotel. All rights reserved. Handcrafted with traditional warmth.
        </div>
      </div>
    </footer>
  );
};
