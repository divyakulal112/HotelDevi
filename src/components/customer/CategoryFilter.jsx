import React from 'react';
import { Search, X, Flame, Sparkles, Filter, Leaf } from 'lucide-react';

export const CategoryFilter = ({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  activeDietFilter,
  onToggleDietFilter,
}) => {
  return (
    <div className="space-y-4">
      {/* Search Bar & Dietary Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search dosas, idli, thali, coffee, biryani..."
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white border border-amber-200/90 focus:border-[#14452F] focus:ring-2 focus:ring-emerald-900/15 outline-none text-sm transition placeholder:text-slate-400 shadow-2xs"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dietary and Special Preference Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {/* Veg Filter */}
          <button
            onClick={() => onToggleDietFilter('veg')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition shrink-0 ${
              activeDietFilter === 'veg'
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            <span className="w-3 h-3 border border-current flex items-center justify-center p-0.5 rounded-xs">
              <span className="w-1.5 h-1.5 bg-current rounded-full"></span>
            </span>
            <span>Pure Veg</span>
          </button>

          {/* Non-Veg Filter */}
          <button
            onClick={() => onToggleDietFilter('nonveg')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition shrink-0 ${
              activeDietFilter === 'nonveg'
                ? 'bg-rose-700 text-white border-rose-700 shadow-xs'
                : 'bg-white text-rose-800 border-rose-200 hover:bg-rose-50'
            }`}
          >
            <span className="w-3 h-3 border border-current flex items-center justify-center p-0.5 rounded-xs">
              <span className="w-1.5 h-1.5 bg-current rounded-full"></span>
            </span>
            <span>Non-Veg</span>
          </button>

          {/* Bestseller Filter */}
          <button
            onClick={() => onToggleDietFilter('bestseller')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition shrink-0 ${
              activeDietFilter === 'bestseller'
                ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Bestsellers</span>
          </button>

          {/* Spicy Filter */}
          <button
            onClick={() => onToggleDietFilter('spicy')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition shrink-0 ${
              activeDietFilter === 'spicy'
                ? 'bg-[#EA580C] text-white border-[#EA580C] shadow-xs'
                : 'bg-white text-orange-800 border-orange-200 hover:bg-orange-50'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-orange-600" />
            <span>Spicy</span>
          </button>
        </div>
      </div>

      {/* Main Categories Tab Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-amber-900/10">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              onClick={() => onSelectCategory(cat.name)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold tracking-wide transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-[#14452F] text-amber-200 shadow-md scale-102'
                  : 'bg-white/80 hover:bg-amber-100/70 text-slate-700 border border-amber-200/60'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
              {cat.count !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                    isSelected ? 'bg-emerald-950 text-amber-300' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {cat.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
