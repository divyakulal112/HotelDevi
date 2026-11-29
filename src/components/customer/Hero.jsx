import React from 'react';
import { Sparkles, ArrowDown, Clock, ShieldCheck, Flame, Star, Award } from 'lucide-react';

export const Hero = ({ onExploreMenu, onExploreSpecials }) => {
  return (
    <section id="home" className="relative overflow-hidden bg-[#FAF7F2] pt-8 pb-16 lg:py-20 border-b border-amber-900/10">
      {/* Decorative Warm Ambient Glows */}
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-96 h-96 bg-[#14452F]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Column: Brand Story & Call to Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Heritage Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-300 text-amber-950 text-xs font-bold tracking-wide shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-700 animate-spin-slow" />
              <span>AUTHENTIC SOUTH INDIAN FLAVOURS • SINCE 1982</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#14452F] tracking-tight leading-[1.12]">
              Crispy Dosas, Steaming Idlis & <span className="text-[#EA580C] italic">Pure Desi Ghee</span> Delights.
            </h1>

            {/* Description Subtitle */}
            <p className="text-base sm:text-lg text-slate-700 max-w-2xl leading-relaxed">
              Experience the genuine warmth of Chennai & Madurai kitchens. Stone-ground fermented batters, fragrant drumstick sambars, roasted podis, and Kumbakonam degree filter coffee prepared fresh to your order.
            </p>

            {/* Key Value Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1 text-xs font-semibold text-slate-800">
              <span className="flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-xl border border-amber-200/80 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                Pure Cow Ghee
              </span>
              <span className="flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-xl border border-amber-200/80 shadow-xs">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Fast 20-30 min Pickup & Delivery
              </span>
              <span className="flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-xl border border-amber-200/80 shadow-xs">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                4.9★ Customer Loved
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-3">
              <button
                onClick={onExploreMenu}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-[#14452F] text-white hover:bg-[#0f3625] active:scale-95 transition shadow-lg shadow-emerald-950/20 font-bold text-sm sm:text-base flex items-center justify-center gap-2 group"
              >
                <span>Order Online Now</span>
                <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              </button>

              <button
                onClick={onExploreSpecials}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 border border-amber-400/50 font-bold text-sm sm:text-base transition flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4 text-[#EA580C]" />
                <span>Today's Specials</span>
              </button>
            </div>
          </div>

          {/* Right Hero Column: Featured Dish Showcase Card with Banana Leaf Texture */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Back card glow */}
              <div className="absolute inset-0 bg-gradient-to-tr from-amber-600 to-emerald-700 rounded-3xl transform rotate-2 scale-102 opacity-20 filter blur-lg"></div>

              {/* Main Card */}
              <div className="relative bg-white rounded-3xl p-4 sm:p-5 shadow-2xl border border-amber-100 overflow-hidden">
                <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden group">
                  <img
                    src="https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&auto=format&fit=crop&q=80"
                    alt="Crispy Golden South Indian Masala Dosa with Chutneys"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  
                  {/* Floating Badges */}
                  <div className="absolute top-3 left-3 bg-[#14452F]/90 backdrop-blur-md text-amber-200 text-xs font-bold px-3 py-1 rounded-full border border-emerald-700 shadow-md flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span>#1 Customer Favorite</span>
                  </div>

                  <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md text-slate-900 text-xs font-extrabold px-3 py-1.5 rounded-xl shadow-lg border border-amber-200">
                    <span className="text-[#EA580C] font-black text-sm">₹95</span> Special
                  </div>
                </div>

                {/* Card Info */}
                <div className="mt-4 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-emerald-600 flex items-center justify-center p-0.5 rounded-xs" title="100% Pure Vegetarian">
                        <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full"></span>
                      </span>
                      <h3 className="font-serif text-lg font-bold text-slate-900">
                        Crispy Ghee Masala Dosa
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Served with coconut, tomato-garlic & coriander chutneys + piping hot drumstick sambar.
                    </p>
                  </div>
                </div>

                {/* Sub features bar */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1">
                    <span className="text-amber-500 font-bold">★ 4.9</span> (340+ orders)
                  </span>
                  <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md">
                    Fresh from Tawa
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
