"use client";
import React, { useState, useEffect } from 'react';
import { Home, Car, MapPin, Calendar, Search, X } from 'lucide-react';
import { translations } from './translations';

interface HeroSearchProps {
  activeTab: 'homes' | 'cars';
  setActiveTab: (tab: 'homes' | 'cars') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  carQuery: string;
  setCarQuery: (q: string) => void;
  checkIn: string;
  setCheckIn: (d: string) => void;
  checkOut: string;
  setCheckOut: (d: string) => void;
  onSearch: () => void;
  lang: 'en' | 'ar';
}

const HERO_SLIDES = [
  {
    src: "/villa.jpg",
    label: "Villa & House"
  },
  {
    src: "/Studio.jpg",
    label: "Modern Studio"
  },
  {
    src: "/car.jpg",
    label: "Cars & Vans"
  }
];


const CITY_SUGGESTIONS = ["Temara", "Rabat", "Casablanca", "Marrakech", "Tangier", "Agadir", "Fes"];
const HOME_SUGGESTIONS = ["Temara", "Rabat", "Casablanca", "Room", "Apartment", "Villa"];
const CAR_SUGGESTIONS = ["Dacia", "Dacia Logan", "Honda", "Van / Pickup", "Toyota Corolla", "Fiat 500", "Tesla Model 3"];

export default function HeroSearch({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  carQuery,
  setCarQuery,
  checkIn,
  setCheckIn,
  checkOut,
  setCheckOut,
  onSearch,
  lang,
}: HeroSearchProps) {
  const [showLocationSug, setShowLocationSug] = useState(false);
  const [showCarSug, setShowCarSug] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const t = translations[lang];

  // Switch automatique bin Villa, Studio, w Tomobila koul 4 tawani
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Melli y-khtar user Cars, n-diroh directement f tswira dyal tomobila
  const handleTabClick = (tab: 'homes' | 'cars') => {
    setActiveTab(tab);
    if (tab === 'cars') {
      setCurrentSlide(2);
    } else {
      setCurrentSlide(0);
    }
  };

  const locationList = activeTab === 'homes' ? HOME_SUGGESTIONS : CITY_SUGGESTIONS;

  const matchingLocations = searchQuery.trim().length > 0
    ? locationList.filter((item) => item.toLowerCase().includes(searchQuery.toLowerCase().trim()))
    : [];

  const matchingCars = carQuery.trim().length > 0
    ? CAR_SUGGESTIONS.filter((item) => item.toLowerCase().includes(carQuery.toLowerCase().trim()))
    : [];

  return (
    <div className="relative rounded-3xl overflow-visible h-[560px] flex flex-col justify-between p-8 md:p-12 bg-slate-900">
      {/* Background Images m3a Switch (Fade transition) */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden">
        {HERO_SLIDES.map((slide, index) => (
          <img
            key={slide.label}
            src={slide.src}
            alt={slide.label}
            className={`absolute inset-0 w-full h-full object-cover brightness-75 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Noqat sghar l-fouq 3la l-limen bach y-switchi b yeddo */}
        <div className="absolute top-6 end-6 z-20 flex items-center gap-2 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.label}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === currentSlide ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
              title={slide.label}
            />
          ))}
        </div>
      </div>

      {/* Main Title */}
      <div className="relative z-10 max-w-xl mt-4">
        <span className="inline-block bg-white/20 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full mb-6">
          {t.hero.badge}
        </span>
        <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-4">
          {t.hero.title}
        </h1>
        <p className="text-slate-200 text-base md:text-lg">
          {t.hero.subtitle1}<br />
          {t.hero.subtitle2}
        </p>
      </div>

      {/* Search Box Container */}
      <div className="relative z-20 bg-white rounded-2xl p-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 sm:pb-3 mb-2.5 sm:mb-4">
          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={() => handleTabClick('homes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'homes' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Home size={16} /> {t.hero.tabHomes}
            </button>
            <button 
              type="button"
              onClick={() => handleTabClick('cars')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'cars' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Car size={16} /> {t.hero.tabCars}
            </button>
          </div>
          <span className="hidden sm:block text-xs text-slate-400">
            {t.hero.sorted}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 items-center">
          <div className="col-span-2 md:col-span-1 relative flex items-center gap-2.5 p-1.5 md:p-2 border-b md:border-b-0 border-slate-100 md:border-e">
            <MapPin className="text-slate-400 shrink-0" size={20} />
            <div className="w-full relative">
              <label className="block text-xs font-bold text-slate-800">{t.hero.location}</label>
              <input 
                type="text" 
                value={searchQuery}
                onFocus={() => setShowLocationSug(true)}
                onBlur={() => setTimeout(() => setShowLocationSug(false), 150)}
                onChange={(e) => { setSearchQuery(e.target.value); setShowLocationSug(true); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { setShowLocationSug(false); onSearch(); } }}
                placeholder={activeTab === 'homes' ? t.hero.whereGoing : t.hero.cityPlaceholder} 
                className="w-full text-sm text-slate-700 focus:outline-none pe-6"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} className="absolute end-0 bottom-0.5 text-slate-400 hover:text-slate-700">
                  <X size={15} />
                </button>
              )}
            </div>

            {showLocationSug && matchingLocations.length > 0 && (
              <div className="absolute start-0 top-full mt-3 w-full bg-white border border-slate-100 rounded-xl shadow-lg py-1.5 z-50">
                {matchingLocations.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onMouseDown={() => { setSearchQuery(sug); setShowLocationSug(false); onSearch(); }}
                    className="w-full text-start px-4 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2 transition"
                  >
                    <MapPin size={14} className="text-slate-400" />
                    <span>{sug}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeTab === 'homes' ? (
            <div className="flex items-center gap-3 p-2 border-slate-100 md:border-e">
              <Calendar className="text-slate-400 shrink-0" size={20} />
              <div className="w-full">
                <label className="block text-xs font-bold text-slate-800">{t.hero.checkIn}</label>
                <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full text-sm text-slate-500 focus:outline-none" />
              </div>
            </div>
          ) : (
            <div className="col-span-2 md:col-span-1 relative flex items-center gap-2.5 p-1.5 md:p-2 border-b md:border-b-0 border-slate-100 md:border-e">
              <Car className="text-slate-400 shrink-0" size={20} />
              <div className="w-full relative">
                <label className="block text-xs font-bold text-slate-800">{t.hero.carModel}</label>
                <input 
                  type="text" 
                  value={carQuery}
                  onFocus={() => setShowCarSug(true)}
                  onBlur={() => setTimeout(() => setShowCarSug(false), 150)}
                  onChange={(e) => { setCarQuery(e.target.value); setShowCarSug(true); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') { setShowCarSug(false); onSearch(); } }}
                  placeholder={t.hero.carPlaceholder} 
                  className="w-full text-sm text-slate-700 focus:outline-none pe-6"
                />
                {carQuery && (
                  <button type="button" onClick={() => setCarQuery('')} className="absolute end-0 bottom-0.5 text-slate-400 hover:text-slate-700">
                    <X size={15} />
                  </button>
                )}
              </div>

              {showCarSug && matchingCars.length > 0 && (
                <div className="absolute start-0 top-full mt-3 w-full bg-white border border-slate-100 rounded-xl shadow-lg py-1.5 z-50">
                  {matchingCars.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                                          onMouseDown={() => { setCarQuery(sug); setShowCarSug(false); onSearch(); }}
                    className="w-full text-start px-4 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2 transition"
                  >
                    <Car size={14} className="text-slate-400" />
                    <span>{sug}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="col-span-1 flex items-center gap-2 p-1.5 md:p-2">
          <Calendar className="text-slate-400 shrink-0" size={20} />
          <div className="w-full">
            <label className="block text-xs font-bold text-slate-800">
              {activeTab === 'homes' ? t.hero.checkOut : t.hero.pickUpDate}
            </label>
            <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full text-sm text-slate-500 focus:outline-none" />
          </div>
        </div>

        <div>
          <button 
            type="button"
            onClick={onSearch}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 md:py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition w-full"
          >
            <Search size={18} /> {t.hero.searchBtn}
          </button>
        </div>
      </div>
    </div>
  </div>
  );
}
