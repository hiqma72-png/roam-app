"use client";
import React, { useState } from 'react';
import { Home, Globe, ChevronDown, Check } from 'lucide-react';
import { translations } from './translations';
import UserMenu from './UserMenu';

interface NavbarProps {
  onOpenModal: () => void;
  lang: 'en' | 'ar';
  onToggleLang: () => void;
  user: any;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export default function Navbar({ onOpenModal, lang, onToggleLang, user, onOpenAuth, onSignOut }: NavbarProps) {
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const t = translations[lang];

  const selectLanguage = (targetLang: 'en' | 'ar') => {
    if (lang !== targetLang) onToggleLang();
    setIsLangMenuOpen(false);
  };

  return (
    <header className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="bg-blue-600 p-2 rounded-lg text-white"><Home size={20} /></div>
        <span className="text-xl font-bold tracking-tight">roam</span>
      </div>

      

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
            onBlur={() => setTimeout(() => setIsLangMenuOpen(false), 150)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition"
          >
            <Globe size={16} className="text-blue-600" />
            <span>{lang === 'en' ? 'Translate' : 'ترجمة'}</span>
            <ChevronDown size={14} className="text-slate-400" />
          </button>

          {isLangMenuOpen && (
            <div className="absolute end-0 mt-2 w-40 bg-white border border-slate-100 rounded-xl shadow-lg py-1.5 z-50">
              <button type="button" onMouseDown={() => selectLanguage('en')} className="w-full px-4 py-2 text-sm text-start flex items-center justify-between hover:bg-blue-50 text-slate-700">
                <span>English</span>
                {lang === 'en' && <Check size={14} className="text-blue-600" />}
              </button>
              <button type="button" onMouseDown={() => selectLanguage('ar')} className="w-full px-4 py-2 text-sm text-start flex items-center justify-between hover:bg-blue-50 text-slate-700">
                <span>العربية</span>
                {lang === 'ar' && <Check size={14} className="text-blue-600" />}
              </button>
            </div>
          )}
        </div>

        <button onClick={onOpenModal} className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium border border-slate-200 rounded-lg hover:bg-slate-50 transition">
          {t.nav.listBtn}
        </button>

        <UserMenu user={user} lang={lang} onOpenAuth={onOpenAuth} onSignOut={onSignOut} />
      </div>
    </header>
  );
}
