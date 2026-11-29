import React, { useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X, Upload } from 'lucide-react';

// ============================================================
// GALLERY CONFIGURATION
// To replace a placeholder with your real photo:
//   1. Copy your photo into: public/gallery/
//   2. Update the `src` field below to: '/gallery/your-filename.jpg'
//   3. Set `isPlaceholder: false`
// ============================================================
const GALLERY_ITEMS = [
  {
    id: 'exterior',
    label: 'Hotel Exterior',
    emoji: '🏨',
    description: 'Sri Devi Hotel – Aralikatte, Near Police Station, Tiptur',
    src: null, // Replace with: '/gallery/exterior.jpg'
    isPlaceholder: true,
    color: 'from-emerald-800 to-emerald-950',
  },
  {
    id: 'interior',
    label: 'Restaurant Interior',
    emoji: '🍽️',
    description: 'Our welcoming dining hall with traditional South Indian ambience',
    src: null, // Replace with: '/gallery/interior.jpg'
    isPlaceholder: true,
    color: 'from-amber-700 to-amber-950',
  },
  {
    id: 'reception',
    label: 'Reception Area',
    emoji: '🛎️',
    description: 'Warm and friendly reception – ready to serve you',
    src: null, // Replace with: '/gallery/reception.jpg'
    isPlaceholder: true,
    color: 'from-orange-700 to-orange-950',
  },
  {
    id: 'food',
    label: 'Food & Dishes',
    emoji: '🥘',
    description: 'Freshly prepared authentic South Indian delicacies with pure desi ghee',
    src: null, // Replace with: '/gallery/food.jpg'
    isPlaceholder: true,
    color: 'from-red-700 to-red-950',
  },
  {
    id: 'dining',
    label: 'Dining Area',
    emoji: '🌿',
    description: 'Comfortable seating for families and groups',
    src: null, // Replace with: '/gallery/dining.jpg'
    isPlaceholder: true,
    color: 'from-teal-700 to-teal-950',
  },
];

const PlaceholderCard = ({ item }) => (
  <div
    className={`w-full h-full bg-gradient-to-br ${item.color} flex flex-col items-center justify-center gap-3 rounded-2xl`}
  >
    <span className="text-5xl sm:text-6xl">{item.emoji}</span>
    <div className="text-center px-4">
      <p className="text-white font-bold text-sm sm:text-base">{item.label}</p>
      <p className="text-white/60 text-xs mt-1 leading-snug max-w-[200px] mx-auto">
        {item.description}
      </p>
    </div>
    <div className="flex items-center gap-1.5 mt-2 bg-white/10 border border-white/20 px-3 py-1.5 rounded-full">
      <Upload className="w-3.5 h-3.5 text-white/70" />
      <span className="text-white/70 text-xs font-medium">Photo coming soon</span>
    </div>
  </div>
);

export const HotelGallery = () => {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const openLightbox = (idx) => setLightboxIndex(idx);
  const closeLightbox = () => setLightboxIndex(null);
  const prevSlide = () => setLightboxIndex((i) => (i === 0 ? GALLERY_ITEMS.length - 1 : i - 1));
  const nextSlide = () => setLightboxIndex((i) => (i === GALLERY_ITEMS.length - 1 ? 0 : i + 1));

  // Handle keyboard navigation in lightbox
  React.useEffect(() => {
    if (lightboxIndex === null) return;
    const handler = (e) => {
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxIndex]);

  const current = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null;

  return (
    <section id="gallery" className="py-16 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 border border-amber-200">
            <Camera className="w-3.5 h-3.5" /> Hotel Gallery
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14452F] mb-3">
            A Glimpse of Sri Devi Hotel
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto leading-relaxed">
            Take a visual tour of our restaurant, dining spaces, and the authentic South Indian
            dishes we serve fresh every day at Tiptur.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {/* Featured large item */}
          <div
            className="col-span-2 sm:col-span-2 row-span-2 aspect-[4/3] rounded-2xl overflow-hidden shadow-lg cursor-pointer group border border-amber-200/50 relative"
            onClick={() => openLightbox(0)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && openLightbox(0)}
            aria-label={`View ${GALLERY_ITEMS[0].label}`}
          >
            {GALLERY_ITEMS[0].src ? (
              <img
                src={GALLERY_ITEMS[0].src}
                alt={GALLERY_ITEMS[0].label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <PlaceholderCard item={GALLERY_ITEMS[0]} />
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 rounded-2xl" />
            <span className="absolute bottom-3 left-3 bg-black/50 text-white text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm">
              {GALLERY_ITEMS[0].label}
            </span>
          </div>

          {/* Remaining 4 items */}
          {GALLERY_ITEMS.slice(1).map((item, idx) => (
            <div
              key={item.id}
              className="aspect-square rounded-2xl overflow-hidden shadow-md cursor-pointer group border border-amber-200/50 relative"
              onClick={() => openLightbox(idx + 1)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && openLightbox(idx + 1)}
              aria-label={`View ${item.label}`}
            >
              {item.src ? (
                <img
                  src={item.src}
                  alt={item.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <PlaceholderCard item={item} />
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 rounded-2xl" />
              <span className="absolute bottom-2 left-2 bg-black/50 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Upload hint */}
        <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center gap-1.5">
          <Camera className="w-3.5 h-3.5" />
          Real hotel photos will be displayed here. Placeholders shown until photos are uploaded.
        </p>
      </div>

      {/* Lightbox */}
      {current && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
            onClick={closeLightbox}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
            onClick={(e) => { e.stopPropagation(); prevSlide(); }}
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            className="relative max-w-2xl w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {current.src ? (
              <img src={current.src} alt={current.label} className="w-full h-full object-cover" />
            ) : (
              <PlaceholderCard item={current} />
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
              <p className="text-white font-bold text-sm">{current.label}</p>
              <p className="text-white/70 text-xs">{current.description}</p>
            </div>
          </div>

          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
            onClick={(e) => { e.stopPropagation(); nextSlide(); }}
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {GALLERY_ITEMS.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }}
                className={`w-2 h-2 rounded-full transition ${i === lightboxIndex ? 'bg-amber-400 scale-125' : 'bg-white/40'}`}
                aria-label={`Go to photo ${i + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
