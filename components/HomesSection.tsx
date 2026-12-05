"use client";
import React, { useState } from 'react';
import { Heart, Star, ArrowRight } from 'lucide-react';
import { translations } from './translations';

const LISTINGS = [
  { id: 1, location: "Lisbon, Portugal", title: "Sunlit loft in Alfama", specs: "2 Beds · 1 Bath · 4 Guests", price: 65, rating: "4.9", badge: "Guest favorite", category: "Apartments", image: "https://pexels.com" },
  { id: 2, location: "Bali, Indonesia", title: "A private tropical hideaway", specs: "3 Beds · 2 Baths · 6 Guests", price: 120, rating: "4.98", badge: "Guest favorite", category: "Villas", image: "https://pexels.com" },
  { id: 3, location: "Barcelona, Spain", title: "Cozy private room in city center", specs: "1 Bed · 1 Shared Bath · 2 Guests", price: 45, rating: "4.92", badge: null, category: "Room", image: "https://pexels.com" },
  { id: 4, location: "Joshua Tree, USA", title: "Desert days, starry nights", specs: "1 Bed · 1 Bath · 2 Guests", price: 145, rating: "4.96", badge: null, category: "Villas", image: "https://pexels.com" }
];

export default function HomesSection({ selectedCategory, searchQuery, lang }: { selectedCategory: string; searchQuery: string; lang: 'en' | 'ar'; }) {
  const [favorites, setFavorites] = useState<number[]>([]);
  const t = translations[lang];

  const toggleFavorite = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  if (selectedCategory === 'Cars' || selectedCategory === 'Van/pickup') return null;

  const q = searchQuery.toLowerCase().trim();
  const filteredListings = LISTINGS.filter((item) => {
    const matchesCat = selectedCategory === 'All rentals' || item.category === selectedCategory;
    const matchesSearch = !q || item.location.toLowerCase().includes(q) || item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  if (filteredListings.length === 0) return null;

  return (
    <section className="mt-12">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{t.sections.homesTitle}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.sections.homesSub}</p>
        </div>
        <a href="#" className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
          {t.sections.exploreHomes} <ArrowRight size={16} className={lang === 'ar' ? 'rotate-180' : ''} />
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredListings.map((item) => {
          const isFav = favorites.includes(item.id);
          return (
            <div key={item.id} className="group rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm hover:shadow-md transition">
              <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <button onClick={() => toggleFavorite(item.id)} className="absolute top-3 end-3 bg-white/90 hover:bg-white p-2 rounded-full shadow-sm transition">
                  <Heart size={16} className={isFav ? 'fill-red-500 text-red-500' : 'text-slate-700'} />
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-base">{item.location}</h3>
                  <div className="flex items-center gap-1 text-xs font-semibold text-slate-800">
                    <Star size={13} className="fill-slate-900 text-slate-900" />
                    <span>{item.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-600 mt-1">{item.title}</p>
                <p className="text-xs text-slate-400 mt-1">{item.specs}</p>
                <div className="mt-4 pt-3 border-t border-slate-50 flex items-baseline gap-1">
                  <span className="text-lg font-bold text-slate-900">${item.price}</span>
                  <span className="text-xs text-slate-500">{t.sections.perNight}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
