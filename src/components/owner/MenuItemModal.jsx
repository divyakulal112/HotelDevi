import React, { useState, useEffect } from 'react';
import { X, Image, Sparkles, CheckCircle2 } from 'lucide-react';

// Preset realistic authentic South Indian food images for quick owner selection
const PRESET_DISH_IMAGES = [
  {
    name: 'Masala Dosa',
    url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Thatte Idli / Podi',
    url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Medu Vada',
    url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Grand Thali',
    url: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Chicken Biryani',
    url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Degree Filter Coffee',
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Crispy Pakoda / 65',
    url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Parotta & Salna',
    url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&auto=format&fit=crop&q=80',
  },
];

export const MenuItemModal = ({ item, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Breakfast',
    price: 80,
    description: '',
    image: PRESET_DISH_IMAGES[0].url,
    isVeg: true,
    isSpicy: false,
    isBestseller: false,
    isAvailable: true,
    preparationTime: '15 mins',
  });

  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      setFormData({
        name: '',
        category: 'Breakfast',
        price: 80,
        description: '',
        image: PRESET_DISH_IMAGES[0].url,
        isVeg: true,
        isSpicy: false,
        isBestseller: false,
        isAvailable: true,
        preparationTime: '15 mins',
      });
    }
  }, [item, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    onSave({
      ...formData,
      price: Number(formData.price),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="bg-[#14452F] text-white p-5 flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold">
            {item ? 'Edit Menu Item' : 'Add New Food Item to Menu'}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-emerald-950/60 hover:bg-emerald-950 flex items-center justify-center text-amber-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs sm:text-sm">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Dish Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Ghee Podi Roast Dosa"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] focus:bg-white outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] focus:bg-white outline-none font-medium"
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Meals">Meals</option>
                <option value="Snacks">Snacks</option>
                <option value="Beverages">Beverages</option>
                <option value="Specials">Specials</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Price in Rupees (₹) *</label>
              <input
                type="number"
                required
                min={5}
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] focus:bg-white outline-none font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Est. Prep Time</label>
              <input
                type="text"
                placeholder="e.g. 10-15 mins"
                value={formData.preparationTime}
                onChange={(e) => setFormData({ ...formData, preparationTime: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] focus:bg-white outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Dish Description & Accompaniments</label>
            <textarea
              rows={2}
              placeholder="e.g. Served with 3 coconut chutneys and hot sambar with drumsticks..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] focus:bg-white outline-none"
            />
          </div>

          {/* Image URL with Preset Picker */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Photo URL</span>
              <span className="text-[10px] text-slate-400 font-normal">Select preset or paste web link</span>
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#14452F] focus:bg-white outline-none text-xs"
            />

            {/* Quick Presets Selection */}
            <div className="space-y-1 pt-1">
              <span className="text-[11px] text-slate-500 font-medium">Quick Photo Presets:</span>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {PRESET_DISH_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFormData({ ...formData, image: preset.url })}
                    className={`relative rounded-xl overflow-hidden shrink-0 border-2 transition ${
                      formData.image === preset.url ? 'border-emerald-700 ring-2 ring-emerald-300' : 'border-slate-200 opacity-80'
                    }`}
                  >
                    <img src={preset.url} alt={preset.name} className="w-16 h-12 object-cover" />
                    <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[8px] text-white text-center font-bold truncate px-0.5">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Flags and Toggles */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-700 block uppercase tracking-wide">
              Dietary & Status Tags
            </span>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isVeg}
                  onChange={(e) => setFormData({ ...formData, isVeg: e.target.checked })}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-800">Pure Vegetarian</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isSpicy}
                  onChange={(e) => setFormData({ ...formData, isSpicy: e.target.checked })}
                  className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-800">Spicy Dish 🌶️</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isBestseller}
                  onChange={(e) => setFormData({ ...formData, isBestseller: e.target.checked })}
                  className="rounded text-amber-500 focus:ring-amber-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-800">Bestseller ⭐</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-800">In Stock / Available</span>
              </label>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#14452F] hover:bg-emerald-950 text-white font-bold text-xs shadow-md transition"
            >
              {item ? 'Save Changes' : 'Publish Dish to Menu'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
