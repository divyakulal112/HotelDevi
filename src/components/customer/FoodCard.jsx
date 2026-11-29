import React from 'react';
import { Plus, Minus, Flame, Sparkles, Clock, AlertTriangle } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const FoodCard = ({ item }) => {
  const { cart, addToCart, updateQuantity } = useRestaurant();

  // Find if this item is currently in the cart
  const cartItem = cart.find((c) => c.id === item.id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  return (
    <div
      className={`group relative bg-white rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col justify-between ${
        item.isAvailable
          ? 'border-amber-100 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-amber-300'
          : 'border-slate-200 opacity-70 bg-slate-50'
      }`}
    >
      {/* Image & Status Badges Container */}
      <div>
        <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 ${
              item.isAvailable ? 'group-hover:scale-105' : 'grayscale filter'
            }`}
          />

          {/* Sold Out Overlay Banner */}
          {!item.isAvailable && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <span className="bg-rose-600 text-white text-xs font-black px-3 py-1.5 rounded-xl uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Sold Out for Today
              </span>
            </div>
          )}

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            {/* Veg / Non-Veg Icon */}
            <span
              className={`p-1 rounded-md bg-white/95 backdrop-blur-xs shadow-xs border ${
                item.isVeg ? 'border-emerald-600' : 'border-rose-600'
              }`}
              title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            >
              <span
                className={`block w-2.5 h-2.5 rounded-full ${
                  item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              />
            </span>

            {/* Bestseller Badge */}
            {item.isBestseller && (
              <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1 uppercase tracking-wide">
                <Sparkles className="w-3 h-3" /> Bestseller
              </span>
            )}

            {/* Spicy Badge */}
            {item.isSpicy && (
              <span className="bg-[#EA580C] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Flame className="w-3 h-3" /> Spicy
              </span>
            )}
          </div>

          {/* Category Tag bottom right of image */}
          <div className="absolute bottom-3 right-3 bg-slate-950/70 backdrop-blur-md text-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-lg">
            {item.category}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-[#14452F] transition leading-snug">
              {item.name}
            </h3>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          {/* Preparation Time & Rating */}
          <div className="flex items-center gap-3 mt-3 text-[11px] text-slate-500 font-medium">
            <span className="flex items-center gap-1 text-amber-600 font-semibold">
              ★ {item.rating || '4.8'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              {item.preparationTime || '15 mins'}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Action Footer (Price & Add to Cart) */}
      <div className="p-4 sm:p-5 pt-0 mt-2 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[11px] text-slate-400 block font-medium">Price</span>
          <span className="font-serif text-xl font-black text-[#14452F]">
            ₹{item.price}
          </span>
        </div>

        {/* Quantity Controls or Add Button */}
        <div>
          {!item.isAvailable ? (
            <button
              disabled
              className="px-4 py-2 rounded-xl bg-slate-200 text-slate-400 font-semibold text-xs cursor-not-allowed"
            >
              Unavailable
            </button>
          ) : quantityInCart > 0 ? (
            <div className="flex items-center gap-2 bg-[#14452F] text-white rounded-xl p-1 shadow-sm">
              <button
                onClick={() => updateQuantity(item.id, -1)}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-emerald-900/80 hover:bg-emerald-800 active:scale-95 transition"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold w-5 text-center text-amber-200">
                {quantityInCart}
              </span>
              <button
                onClick={() => updateQuantity(item.id, 1)}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-emerald-900/80 hover:bg-emerald-800 active:scale-95 transition"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => addToCart(item)}
              className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 active:scale-95 text-[#14452F] font-bold text-xs border border-amber-300/80 transition flex items-center gap-1.5 shadow-2xs group-hover:bg-[#14452F] group-hover:text-amber-100 group-hover:border-[#14452F]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
