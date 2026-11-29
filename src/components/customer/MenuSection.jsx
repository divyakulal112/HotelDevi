import React, { useState, useMemo } from 'react';
import { CategoryFilter } from './CategoryFilter';
import { FoodCard } from './FoodCard';
import { useRestaurant } from '../../context/RestaurantContext';
import { Sparkles, UtensilsCrossed } from 'lucide-react';

export const MenuSection = () => {
  const { menu } = useRestaurant();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDietFilter, setActiveDietFilter] = useState(null); // 'veg' | 'nonveg' | 'bestseller' | 'spicy' | null

  // Compute category counts
  const categoryDefinitions = useMemo(() => {
    const rawCategories = ['Breakfast', 'Meals', 'Snacks', 'Beverages', 'Specials'];
    const icons = {
      Breakfast: '🥞',
      Meals: '🍛',
      Snacks: '🥟',
      Beverages: '☕',
      Specials: '✨',
    };

    const allCount = menu.length;
    const catList = [
      { name: 'All', icon: '🍽️', count: allCount },
      ...rawCategories.map((cat) => ({
        name: cat,
        icon: icons[cat] || '🥘',
        count: menu.filter((item) => item.category === cat).length,
      })),
    ];

    return catList;
  }, [menu]);

  // Filter items
  const filteredItems = useMemo(() => {
    return menu.filter((item) => {
      // Category filter
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }

      // Search Query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description?.toLowerCase().includes(query);
        const matchesCat = item.category.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesCat) {
          return false;
        }
      }

      // Dietary & Special filters
      if (activeDietFilter === 'veg' && !item.isVeg) return false;
      if (activeDietFilter === 'nonveg' && item.isVeg) return false;
      if (activeDietFilter === 'bestseller' && !item.isBestseller) return false;
      if (activeDietFilter === 'spicy' && !item.isSpicy) return false;

      return true;
    });
  }, [menu, selectedCategory, searchQuery, activeDietFilter]);

  const handleToggleDietFilter = (type) => {
    setActiveDietFilter((prev) => (prev === type ? null : type));
  };

  return (
    <section id="menu" className="py-16 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C] bg-orange-100/70 px-3 py-1 rounded-full border border-orange-200">
            Freshly Prepared Everyday
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#14452F]">
            Our Authentic South Indian Menu
          </h2>
          <p className="text-sm text-slate-600">
            Handcrafted traditional recipes made with stone-ground batter, pure golden ghee, and regional spices. Select items to order for pickup or delivery.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="mb-10 bg-amber-50/70 p-4 sm:p-6 rounded-3xl border border-amber-200/70 shadow-xs">
          <CategoryFilter
            categories={categoryDefinitions}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeDietFilter={activeDietFilter}
            onToggleDietFilter={handleToggleDietFilter}
          />
        </div>

        {/* Food Items Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((dish) => (
              <FoodCard key={dish.id} item={dish} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-amber-300 max-w-lg mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto text-2xl">
              <UtensilsCrossed className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-slate-900">
              No matching dishes found
            </h3>
            <p className="text-xs text-slate-500">
              We couldn't find any dishes matching your current search or diet filter criteria.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setActiveDietFilter(null);
              }}
              className="px-5 py-2.5 rounded-xl bg-[#14452F] text-white text-xs font-bold hover:bg-emerald-900 transition"
            >
              Reset Filters
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
