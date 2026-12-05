"use client";
import React from 'react';
import { Settings } from 'lucide-react';
import { translations } from './translations';

interface UserMenuProps {
  user: any;
  lang: 'en' | 'ar';
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export default function UserMenu({ user, lang, onOpenAuth }: UserMenuProps) {
  const t = translations[lang];

  if (!user) {
    return (
      <button onClick={onOpenAuth} className="px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        {t.nav.signIn}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenAuth}
      title={lang === 'ar' ? 'إعدادات الحساب' : 'Account Settings'}
      className="p-2.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 rounded-xl transition"
    >
      <Settings size={18} />
    </button>
  );
}
