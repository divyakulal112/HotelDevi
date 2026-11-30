
import React, { useState } from 'react';
import {
  ShoppingBag,
  Clock,
  History,
  PhoneCall,
  Menu as MenuIcon,
  X,
  Sparkles,
  Info,
  ChefHat,
  UserRound,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const Navbar = ({
  onOpenCart,
  onOpenTracker,
  onOpenHistory,
  onOpenAbout,
  onOpenOwnerLogin,
  onOpenAccount,
}) => {
  const {
    restaurantInfo,
    cart,
    cartSubtotal,
    viewMode,
    setViewMode,
    isOwnerAuthenticated,
    activeTrackingOrder,
    authUser,
  } = useRestaurant();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-amber-900/10 shadow-sm transition-all">

      {/* Top Heritage Notice Bar */}
      <div className="bg-[#14452F] text-amber-100 text-xs py-1.5 px-3 sm:py-2 sm:px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">

          {/* Left: Hotel Tagline — hidden on very small screens */}
          <span className="hidden xs:flex sm:flex items-center gap-1 text-amber-200 text-[10px] sm:text-xs font-medium tracking-wide whitespace-nowrap shrink-0">
            🌿 Authentic South Indian Flavours
          </span>

          {/* Center: Opening Hours */}
          <span className="flex items-center gap-1 opacity-90 text-[10px] sm:text-xs whitespace-nowrap mx-auto sm:mx-0">
            <Clock className="w-3 h-3 text-amber-400 shrink-0" />
            {restaurantInfo.hours}
          </span>

          {/* Right: Reception Number */}
          <a
            href={`tel:${restaurantInfo.phone}`}
            className="flex items-center gap-1 hover:text-white transition text-[10px] sm:text-xs whitespace-nowrap shrink-0"
          >
            <PhoneCall className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="hidden sm:inline">{restaurantInfo.phone}</span>
            <span className="sm:hidden">Call</span>
          </a>

        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">

          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <a href="#home" className="flex items-center gap-2 sm:gap-3 group min-w-0">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#14452F] to-[#225e42] flex items-center justify-center text-xl sm:text-2xl shadow-md border border-emerald-800/30 group-hover:scale-105 transition-transform shrink-0">
                🌿
              </div>

              <div className="flex flex-col min-w-0">
                <span className="font-serif text-lg sm:text-2xl font-bold tracking-tight text-[#14452F] leading-tight whitespace-nowrap">
                  Sri Devi Hotel
                </span>

                <span className="text-[9px] sm:text-[11px] font-medium tracking-wider text-amber-800 uppercase hidden xs:block">
                  South Indian Pure Taste
                </span>
              </div>
            </a>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-700">

            <a
              href="#menu"
              className="hover:text-[#14452F] transition flex items-center gap-1.5 py-1 border-b-2 border-transparent hover:border-[#14452F]"
            >
              Today's Menu
            </a>

            <a
              href="#specials"
              className="hover:text-[#14452F] transition flex items-center gap-1.5 py-1 text-amber-800 hover:text-amber-900"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              Daily Specials
            </a>

            <button
              onClick={onOpenAbout}
              className="hover:text-[#14452F] transition flex items-center gap-1 text-slate-700"
            >
              <Info className="w-4 h-4 text-slate-400" />
              About & Timings
            </button>

            <a
              href="#reviews"
              className="hover:text-[#14452F] transition"
            >
              Guest Reviews
            </a>

          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">

            {/* Live Track Order — desktop only */}
            {activeTrackingOrder && (
              <button
                onClick={() => onOpenTracker(activeTrackingOrder)}
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse hover:bg-amber-200 transition"
                title="Track Active Order"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping"></span>
                <span>Track #{activeTrackingOrder.id}</span>
              </button>
            )}

            {/* Past Orders */}
            <button
              onClick={onOpenHistory}
              className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-700 hover:text-[#14452F] hover:bg-amber-100/60 rounded-xl transition flex items-center gap-1.5 min-h-[40px]"
              title="My Orders & Quick Reorder"
            >
              <History className="w-4 h-4 text-[#14452F]" />
              <span className="hidden sm:inline">My Orders</span>
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-[#14452F] text-white hover:bg-[#103826] active:scale-95 transition shadow-sm font-medium text-xs group min-h-[40px]"
              aria-label="View Shopping Cart"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-amber-300" />

                {totalCartCount > 0 && (
                  <span className="absolute -top-2.5 -right-2.5 bg-[#EA580C] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#14452F]">
                    {totalCartCount}
                  </span>
                )}
              </div>

              <span className="hidden sm:inline">Cart</span>

              {totalCartCount > 0 && (
                <span className="hidden sm:inline bg-emerald-900/60 text-amber-200 text-xs px-1.5 py-0.5 rounded font-semibold">
                  ₹{cartSubtotal}
                </span>
              )}
            </button>

            {/* Customer Account */}
            <button
              onClick={onOpenAccount}
              className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-amber-200/80 bg-white text-slate-700 hover:bg-amber-50 min-h-[40px]"
              title={authUser ? 'Customer account' : 'Sign in or create a customer account'}
            >
              <UserRound className="w-4 h-4 text-emerald-800" />
              <span className="hidden lg:inline">
                {authUser ? 'Account' : 'Sign in'}
              </span>
            </button>

            {/* Owner Portal */}
            <button
              onClick={() => {
                if (isOwnerAuthenticated) {
                  setViewMode(viewMode === 'owner' ? 'customer' : 'owner');
                } else {
                  onOpenOwnerLogin();
                }
              }}
              className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition min-h-[40px] ${viewMode === 'owner'
                  ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                  : 'bg-white hover:bg-amber-50 text-slate-700 border-amber-200/80 shadow-xs'
                }`}
              title="Hotel Owner / Kitchen Staff Portal"
            >
              <ChefHat
                className={`w-4 h-4 ${viewMode === 'owner' ? 'text-slate-950' : 'text-amber-700'
                  }`}
              />

              <span className="hidden md:inline">
                {viewMode === 'owner' ? 'Owner Active' : 'Owner Portal'}
              </span>
            </button>

            {/* Mobile Hamburger Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <MenuIcon className="w-5 h-5" />
              )}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/95 border-b border-amber-900/10 px-4 pt-3 pb-5 space-y-3 shadow-lg">

          <a
            href="#menu"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
          >
            📋 Today's Menu
          </a>

          <a
            href="#specials"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-amber-800 hover:bg-amber-50 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            Daily Specials
          </a>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAbout();
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50 flex items-center gap-2"
          >
            <Info className="w-4 h-4 text-slate-500" />
            About & Timings
          </button>

          <a
            href="#reviews"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
          >
            ⭐ Guest Reviews
          </a>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenHistory();
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50 flex items-center gap-2"
          >
            <History className="w-4 h-4 text-slate-500" />
            Past Orders & Reorder
          </button>

          {activeTrackingOrder && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTracker(activeTrackingOrder);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-base font-medium bg-amber-100 text-amber-950 flex items-center justify-between"
            >
              <span>Track Live Order #{activeTrackingOrder.id}</span>

              <span className="text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                Active
              </span>
            </button>
          )}

        </div>
      )}

    </header>
  );
};
