"use client";
import React, { useState } from 'react';
import { Heart, Star, ArrowRight } from 'lucide-react';
import { translations } from './translations';

const CARS = [
  { id: 1, name: "Fiat 500", subtitle: "Economy · Small car, big possibilities", specs: "Automatic · 4 Seats · A/C", price: 35, rating: "4.9", badge: "City favorite", category: "Cars", image: "https://pexels.com" },
  { id: 2, name: "Toyota Corolla", subtitle: "Comfort · An effortless everyday ride", specs: "Automatic · 5 Seats · A/C", price: 45, rating: "4.95", badge: null, category: "Cars", image: "https://pexels.com" },
  { id: 3, name: "Honda / Van Pickup", subtitle: "Van / Pickup · Heavy duty & transport", specs: "Manual · 3 Seats · Large Cargo", price: 60, rating: "4.98", badge: "Transport", category: "Van/pickup", image: "https://pexels.com" },
  { id: 4, name: "Tesla Model 3", subtitle: "Electric · A little more extraordinary", specs: "Automatic · 5 Seats · A/C", price: 89, rating: "4.97", badge: "Electric", category: "Cars", image: "https://pexels.com" }
];

export default function CarsSection({ selectedCategory, searchQuery, carQuery = '', lang }: { selectedCategory: string; searchQuery: string; carQuery?: string; lang: 'en' | 'ar'; }) {
  const [favorites, setFavorites] = useState<number[]>([]);
  const t = translations[lang];

  const toggleFavorite = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  if (selectedCategory === 'Room' || selectedCategory === 'Apartments' || selectedCategory === 'Villas') return null;

  const combinedQ = `${searchQuery} ${carQuery}`.toLowerCase().trim();
  const keywords = combinedQ.split(/\s+/).filter(Boolean);

  const filteredCars = CARS.filter((car) => {
    const matchesCat = selectedCategory === 'All rentals' || car.category === selectedCategory;
    const text = `${car.name} ${car.subtitle} ${car.category} ${car.specs}`.toLowerCase();
    const matchesSearch = keywords.length === 0 || keywords.some((kw) => text.includes(kw));
    return matchesCat && matchesSearch;
  });

  if (filteredCars.length === 0) return null;

  return (
    <section className="mt-16">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{t.sections.carsTitle}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.sections.carsSub}</p>
        </div>
        <a href="#" className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
          {t.sections.exploreCars} <ArrowRight size={16} className={lang === 'ar' ? 'rotate-180' : ''} />
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredCars.map((car) => {
          const isFav = favorites.includes(car.id);
          return (
            <div key={car.id} className="group rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm hover:shadow-md transition">
              <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                <img src={car.image} alt={car.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <button onClick={() => toggleFavorite(car.id)} className="absolute top-3 end-3 bg-white/90 hover:bg-white p-2 rounded-full shadow-sm transition">
                  <Heart size={16} className={isFav ? 'fill-red-500 text-red-500' : 'text-slate-700'} />
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-base">{car.name}</h3>
                  <div className="flex items-center gap-1 text-xs font-semibold text-slate-800">
                    <Star size={13} className="fill-slate-900 text-slate-900" />
                    <span>{car.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-600 mt-1">{car.subtitle}</p>
                <p className="text-xs text-slate-400 mt-1">{car.specs}</p>
                <div className="mt-4 pt-3 border-t border-slate-50 flex items-baseline gap-1">
                  <span className="text-lg font-bold text-slate-900">${car.price}</span>
                  <span className="text-xs text-slate-500">{t.sections.perDay}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
