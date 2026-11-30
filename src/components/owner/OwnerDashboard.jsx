import React, { useState } from 'react';
import {
  ChefHat,
  ShoppingBag,
  UtensilsCrossed,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  DollarSign,
  TrendingUp,
  Clock,
  LogOut,
  Sparkles
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { OrdersTable } from './OrdersTable';
import { MenuItemModal } from './MenuItemModal';

export const OwnerDashboard = ({ onOpenTracker }) => {
  const {
    restaurantInfo,
    menu,
    orders,
    reviews,
    ownerLogout,
    setViewMode,
    handleSaveMenuItem,
    handleDeleteMenuItem,
    handleToggleAvailability,
    handleResetMenu,
  } = useRestaurant();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'menu' | 'reviews'
  const [menuSearchQuery, setMenuSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingItem, setEditingItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Compute analytics
  const todayRevenue = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const activeOrdersCount = orders.filter((o) =>
    ['placed', 'accepted', 'cooking', 'out_for_delivery', 'ready_for_pickup'].includes(o.orderStatus)
  ).length;

  const totalSoldOutItems = menu.filter((i) => !i.isAvailable).length;

  // Filter menu items for management
  const filteredMenuItems = menu.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (menuSearchQuery.trim()) {
      const q = menuSearchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-slate-800 pb-20">
      
      {/* Top Owner Header Bar */}
      <header className="sticky top-0 z-40 bg-[#14452F] text-white shadow-md border-b border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode('customer')}
                className="p-2 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-amber-200 flex items-center gap-1.5 text-xs font-semibold transition"
                title="Return to Customer View"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Storefront View</span>
              </button>

              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-xl shadow-xs shrink-0">
                  👑
                </div>
                <div className="min-w-0">
                  <h1 className="font-serif text-sm sm:text-lg font-bold leading-tight truncate">
                    Sri Devi Hotel Owner Portal
                  </h1>
                  <span className="text-[10px] sm:text-[11px] text-amber-200/90 font-medium hidden xs:block">
                    Kitchen Management & Menu Publishing
                  </span>
                </div>
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={ownerLogout}
                className="px-3.5 py-2 rounded-xl bg-rose-900/60 hover:bg-rose-900 text-rose-200 text-xs font-bold border border-rose-800/80 transition flex items-center gap-1.5"
                title="Sign out of owner portal"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8">
        
        {/* Metric Cards Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-amber-200/80 shadow-2xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">
              Today's Orders
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-2xl sm:text-3xl font-black text-[#14452F]">
                {orders.length}
              </span>
              <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                Live
              </span>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-amber-200/80 shadow-2xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">
              Today's Revenue
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-2xl sm:text-3xl font-black text-emerald-700">
                ₹{todayRevenue}
              </span>
              <span className="text-xs text-slate-400 font-medium">Order total</span>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-amber-200/80 shadow-2xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">
              Kitchen Live Orders
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-2xl sm:text-3xl font-black text-[#EA580C]">
                {activeOrdersCount}
              </span>
              {activeOrdersCount > 0 && (
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping"></span>
              )}
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-amber-200/80 shadow-2xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">
              Active Menu Dishes
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-2xl sm:text-3xl font-black text-slate-900">
                {menu.length}
              </span>
              <span className="text-xs text-amber-700 font-bold">
                {totalSoldOutItems > 0 ? `${totalSoldOutItems} Sold Out` : 'All Available'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-amber-900/10 pb-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 ${
              activeTab === 'orders'
                ? 'bg-[#14452F] text-amber-200 shadow-md'
                : 'bg-white hover:bg-amber-100/60 text-slate-700 border border-amber-200/60'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="sm:hidden">Orders</span>
            <span className="hidden sm:inline">Manage Customer Orders</span>
            {activeOrdersCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#EA580C] text-white text-[11px] flex items-center justify-center font-black shrink-0">
                {activeOrdersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('menu')}
            className={`px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 ${
              activeTab === 'menu'
                ? 'bg-[#14452F] text-amber-200 shadow-md'
                : 'bg-white hover:bg-amber-100/60 text-slate-700 border border-amber-200/60'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span className="sm:hidden">Menu ({menu.length})</span>
            <span className="hidden sm:inline">Menu & Pricing Editor ({menu.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 ${
              activeTab === 'reviews'
                ? 'bg-[#14452F] text-amber-200 shadow-md'
                : 'bg-white hover:bg-amber-100/60 text-slate-700 border border-amber-200/60'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span className="sm:hidden">Reviews ({reviews.length})</span>
            <span className="hidden sm:inline">Guest Ratings ({reviews.length})</span>
          </button>
        </div>

        {/* Tab 1: Orders Management */}
        {activeTab === 'orders' && (
          <OrdersTable onTrackOrder={onOpenTracker} />
        )}

        {/* Tab 2: Menu Items & Pricing Management */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            
            {/* Menu Management Toolbar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-amber-200/80 shadow-2xs">
              
              {/* Search & Category Filter */}
              <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search dishes to edit..."
                    value={menuSearchQuery}
                    onChange={(e) => setMenuSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:border-[#14452F] focus:bg-white outline-none"
                  />
                </div>

                <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                  {['All', 'Breakfast', 'Meals', 'Snacks', 'Beverages', 'Specials'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                        selectedCategory === cat
                          ? 'bg-[#14452F] text-amber-200'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons: Add Item & Reset Menu */}
              <div className="flex items-center gap-2.5">
                <button
                  onClick={handleResetMenu}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
                  title="Restore Original South Indian Menu"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Reset to Defaults</span>
                </button>

                <button
                  onClick={() => {
                    setEditingItem(null);
                    setIsModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-[#14452F] hover:bg-emerald-950 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>Add New Dish</span>
                </button>
              </div>

            </div>

            {/* Menu Items Table / Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMenuItems.map((dish) => (
                <div
                  key={dish.id}
                  className={`bg-white rounded-3xl border p-4 flex flex-col justify-between shadow-2xs transition ${
                    dish.isAvailable ? 'border-amber-100' : 'border-slate-300 bg-slate-50/80 opacity-75'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-100"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                              dish.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                            }`}
                          />
                          <h4 className="font-serif text-sm font-bold text-slate-900 truncate">
                            {dish.name}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1">
                          <span className="bg-amber-100/70 text-amber-900 font-semibold px-2 py-0.5 rounded">
                            {dish.category}
                          </span>
                          <span className="font-serif font-black text-slate-900 text-sm">
                            ₹{dish.price}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {dish.description}
                    </p>
                  </div>

                  {/* Actions & In-Stock Switch */}
                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {/* Toggle In Stock / Sold Out */}
                    <button
                      onClick={() => handleToggleAvailability(dish.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                        dish.isAvailable
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                      }`}
                      title="Click to toggle availability"
                    >
                      <span className={`w-2 h-2 rounded-full ${dish.isAvailable ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                      <span>{dish.isAvailable ? 'In Stock' : 'Sold Out'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingItem(dish);
                          setIsModalOpen(true);
                        }}
                        className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                        title="Edit Dish"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteMenuItem(dish.id, dish.name)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        title="Delete Dish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* Tab 3: Customer Ratings & Feedback */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-3xl border border-amber-200/80 shadow-2xs flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#14452F]">
                  Customer Reviews & Ratings
                </h3>
                <p className="text-xs text-slate-500">
                  Reviews submitted by diners on the website storefront.
                </p>
              </div>
              <div className="bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200 text-center">
                <span className="font-serif text-2xl font-black text-[#14452F]">4.9★</span>
                <span className="block text-[10px] text-slate-500">Average Rating</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white p-5 rounded-3xl border border-amber-100 shadow-2xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{rev.name}</span>
                    <span className="text-amber-500 text-xs font-bold">
                      {'★'.repeat(rev.rating || 5)}
                    </span>
                  </div>
                  {rev.dish && (
                    <span className="inline-block text-[11px] font-semibold text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      Dish: {rev.dish}
                    </span>
                  )}
                  <p className="text-xs text-slate-600 italic">
                    "{rev.comment}"
                  </p>
                  <span className="block text-[10px] text-slate-400 pt-1">
                    Received: {rev.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Add / Edit Dish Modal */}
      <MenuItemModal
        isOpen={isModalOpen}
        item={editingItem}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveMenuItem}
      />

    </div>
  );
};
