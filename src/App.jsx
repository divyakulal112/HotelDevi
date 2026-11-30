import React, { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';
import { Navbar } from './components/common/Navbar';
import { Hero } from './components/customer/Hero';
import { MenuSection } from './components/customer/MenuSection';
import { ReviewsSection } from './components/customer/ReviewsSection';
import { HotelGallery } from './components/customer/HotelGallery';
import { Footer } from './components/common/Footer';
import { CartDrawer } from './components/customer/CartDrawer';
import { CheckoutModal } from './components/customer/CheckoutModal';
import { OrderTrackerModal } from './components/customer/OrderTrackerModal';
import { OrderHistoryModal } from './components/customer/OrderHistoryModal';
import { RestaurantInfoModal } from './components/customer/RestaurantInfoModal';
import { OwnerLoginModal } from './components/owner/OwnerLoginModal';
import { OwnerDashboard } from './components/owner/OwnerDashboard';
import { NotificationToast } from './components/common/NotificationToast';
import { CustomerAccountModal } from './components/customer/CustomerAccountModal';
import { ResetPasswordModal } from './components/customer/ResetPasswordModal';

const HotelAppContent = () => {
  const {
    viewMode,
    setViewMode,
    cart,
    cartSubtotal,
    activeTrackingOrder,
    setActiveTrackingOrder,
    reorderPastOrder,
    isPasswordRecoveryMode,
    setIsPasswordRecoveryMode,
  } = useRestaurant();

  // Modal open states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isOwnerLoginOpen, setIsOwnerLoginOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [accountModalMode, setAccountModalMode] = useState('signin');
  const [accountModalEmail, setAccountModalEmail] = useState('');
  const [trackingModalOrder, setTrackingModalOrder] = useState(null);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Quick navigation handlers
  const handleExploreMenu = () => {
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleExploreSpecials = () => {
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenTracker = (order) => {
    setTrackingModalOrder(order);
  };

  const handleOrderConfirmed = (newOrder) => {
    setIsCheckoutOpen(false);
    setTrackingModalOrder(newOrder);
  };

  const handleReorder = (order) => {
    reorderPastOrder(order);
    setIsCartOpen(true);
  };

  // If in Owner Mode, render the Owner Dashboard
  if (viewMode === 'owner') {
    return (
      <div className="min-h-screen bg-[#FAF7F2]">
        <OwnerDashboard onOpenTracker={handleOpenTracker} />

        {/* Tracker modal available in owner view too */}
        {trackingModalOrder && (
          <OrderTrackerModal
            order={trackingModalOrder}
            isOpen={Boolean(trackingModalOrder)}
            onClose={() => setTrackingModalOrder(null)}
            onReorder={handleReorder}
          />
        )}

        <NotificationToast />
      </div>
    );
  }

  // Otherwise, render Customer Storefront
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FAF7F2] text-slate-800">
      
      {/* Top Navbar */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTracker={() => {
          if (activeTrackingOrder) setTrackingModalOrder(activeTrackingOrder);
          else setIsHistoryOpen(true);
        }}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenOwnerLogin={() => setIsOwnerLoginOpen(true)}
        onOpenAccount={() => {
          setAccountModalMode('signin');
          setIsAccountOpen(true);
        }}
      />

      {/* Main Page Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero
          onExploreMenu={handleExploreMenu}
          onExploreSpecials={handleExploreSpecials}
        />

        {/* Menu Section */}
        <MenuSection />

        {/* Customer Reviews Section */}
        <ReviewsSection />

        {/* Hotel Photo Gallery */}
        <HotelGallery />
      </main>

      {/* Footer */}
      <Footer onOpenOwnerLogin={() => setIsOwnerLoginOpen(true)} />

      {/* Floating Mobile Cart Bar (Sticky at bottom on small screens) */}
      {totalCartCount > 0 && !isCartOpen && (
        <div className="md:hidden fixed bottom-4 inset-x-4 z-40">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#14452F] text-white shadow-2xl flex items-center justify-between font-bold border border-emerald-800 animate-scale-up"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-xs flex items-center justify-center font-black">
                {totalCartCount}
              </span>
              <span className="text-sm">View Cart</span>
            </div>
            <div className="flex items-center gap-2 text-amber-200">
              <span className="font-serif text-base">₹{cartSubtotal}</span>
              <span className="text-xs bg-emerald-950 px-2 py-0.5 rounded-full font-semibold">
                Checkout →
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Customer Modals */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderPlaced={handleOrderConfirmed}
      />

      {trackingModalOrder && (
        <OrderTrackerModal
          order={trackingModalOrder}
          isOpen={Boolean(trackingModalOrder)}
          onClose={() => setTrackingModalOrder(null)}
          onReorder={handleReorder}
        />
      )}

      <OrderHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onTrackOrder={handleOpenTracker}
        onReorder={handleReorder}
      />

      <RestaurantInfoModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      <OwnerLoginModal
        isOpen={isOwnerLoginOpen}
        onClose={() => setIsOwnerLoginOpen(false)}
      />

      <CustomerAccountModal
        isOpen={isAccountOpen}
        initialMode={accountModalMode}
        initialEmail={accountModalEmail}
        onClose={() => setIsAccountOpen(false)}
      />

      <ResetPasswordModal
        isOpen={isPasswordRecoveryMode}
        onClose={() => setIsPasswordRecoveryMode(false)}
        onSuccess={(recoveredEmail) => {
          setIsPasswordRecoveryMode(false);
          setAccountModalMode('signin');
          if (recoveredEmail) setAccountModalEmail(recoveredEmail);
          setIsAccountOpen(true);
        }}
        onRequestNewLink={() => {
          setIsPasswordRecoveryMode(false);
          setAccountModalMode('forgot_password');
          setIsAccountOpen(true);
        }}
      />

      {/* Toast Notification Container */}
      <NotificationToast />

    </div>
  );
};

export default function App() {
  return (
    <RestaurantProvider>
      <HotelAppContent />
      <Analytics />
    </RestaurantProvider>
  );
}
