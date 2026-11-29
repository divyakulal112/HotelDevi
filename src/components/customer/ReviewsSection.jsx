import React, { useState } from 'react';
import { Star, MessageSquarePlus, CheckCircle2, X } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const ReviewsSection = () => {
  const { reviews, handleAddReview, authUser } = useRestaurant();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [dish, setDish] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    handleAddReview({
      name: name.trim(),
      rating,
      dish: dish.trim() || 'South Indian Specialties',
      comment: comment.trim(),
    });

    setName('');
    setComment('');
    setDish('');
    setModalOpen(false);
  };

  return (
    <section id="reviews" className="py-16 bg-white border-y border-amber-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
          <div className="text-center md:text-left space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C] bg-orange-100/70 px-3 py-1 rounded-full border border-orange-200">
              Private Customer Feedback
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#14452F]">
              Your Account Feedback
            </h2>
            <p className="text-sm text-slate-600 max-w-xl">
              Reviews are visible only to the customer who submitted them and the hotel owner.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Overall Rating Box */}
            <div className="bg-[#FAF7F2] px-5 py-3 rounded-2xl border border-amber-200 flex items-center gap-3">
              <span className="font-serif text-3xl font-black text-[#14452F]">{reviews.length}</span>
              <div>
                <div className="flex items-center text-amber-500">
                  {'★★★★★'.split('').map((s, i) => (
                    <span key={i} className="text-sm">★</span>
                  ))}
                </div>
                <span className="text-[11px] text-slate-500 font-medium">private reviews</span>
              </div>
            </div>

            {/* Write a review button */}
            <button
              onClick={() => setModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-[#14452F] text-white hover:bg-emerald-900 active:scale-95 font-bold text-xs sm:text-sm flex items-center gap-2 transition shadow-xs"
            >
              <MessageSquarePlus className="w-4 h-4 text-amber-300" />
              <span>{authUser ? 'Leave a Review' : 'Sign in to Review'}</span>
            </button>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#FAF7F2] p-5 rounded-3xl border border-amber-100 flex flex-col justify-between shadow-2xs hover:shadow-md transition"
            >
              <div className="space-y-3">
                {/* Stars and date */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-amber-500 text-sm">
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">{rev.date}</span>
                </div>

                {/* Dish ordered tag */}
                {rev.dish && (
                  <span className="inline-block text-[11px] font-bold text-emerald-900 bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
                    {rev.dish}
                  </span>
                )}

                {/* Comment */}
                <p className="text-xs text-slate-700 leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-4 mt-4 border-t border-amber-200/60 flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900">{rev.name}</span>
                <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified Guest
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Write a Review Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden animate-scale-up">
            <div className="bg-[#14452F] text-white p-5 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">Write a Guest Review</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-emerald-950/60 hover:bg-emerald-950 flex items-center justify-center text-amber-200 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Meenakshi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#14452F]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Dishes Ordered</label>
                <input
                  type="text"
                  placeholder="e.g. Ghee Podi Thatte Idli & Filter Coffee"
                  value={dish}
                  onChange={(e) => setDish(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#14452F]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition ${
                        star <= rating ? 'text-amber-500 scale-110' : 'text-slate-300'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Feedback / Review *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Tell us about the flavor, crunch of dosas, coffee aroma, or service..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#14452F]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#14452F] text-white text-xs font-bold hover:bg-emerald-950 transition"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
