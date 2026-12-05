"use client";
import React from 'react';
import { ShieldCheck, FileText, Headphones, Home, Globe } from 'lucide-react';
import { translations } from './translations';

export default function FooterSection({ lang, onToggleLang }: { lang: 'en' | 'ar'; onToggleLang: () => void }) {
  const t = translations[lang];

  return (
    <div className="mt-24">
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-bold text-slate-900">{t.footer.peaceTitle}</h2>
          <p className="text-sm text-slate-500 mt-2">{t.footer.peaceSub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="flex items-start gap-4">
            <div className="bg-blue-50 text-blue-600 p-3 rounded-xl shrink-0"><ShieldCheck size={22} /></div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{t.footer.f1Title}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t.footer.f1Desc}</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-blue-50 text-blue-600 p-3 rounded-xl shrink-0"><FileText size={22} /></div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{t.footer.f2Title}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t.footer.f2Desc}</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-blue-50 text-blue-600 p-3 rounded-xl shrink-0"><Headphones size={22} /></div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{t.footer.f3Title}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t.footer.f3Desc}</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 bg-white pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-slate-100">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <div className="bg-blue-600 p-2 rounded-lg text-white"><Home size={20} /></div>
                <span className="text-xl font-bold tracking-tight text-slate-900">roam</span>
              </div>
              <p className="text-sm text-slate-500 mt-4">{t.footer.tagline}</p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-4">{t.footer.discover}</h4>
              <ul className="space-y-3 text-sm text-slate-500">
                <li><a href="#" className="hover:text-slate-900 transition">{t.nav.homes}</a></li>
                <li><a href="#" className="hover:text-slate-900 transition">{t.nav.cars}</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-4">{t.footer.hostWithRoam}</h4>
              <ul className="space-y-3 text-sm text-slate-500">
                <li><a href="#" className="hover:text-slate-900 transition">{t.footer.listHome}</a></li>
                <li><a href="#" className="hover:text-slate-900 transition">{t.footer.listCar}</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-4">{t.footer.support}</h4>
              <ul className="space-y-3 text-sm text-slate-500">
                <li><a href="#" className="hover:text-slate-900 transition">{t.footer.helpCenter}</a></li>
                <li><a href="#" className="hover:text-slate-900 transition">{t.footer.contactUs}</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>{t.footer.rights}</p>
            <div className="flex items-center gap-6 text-slate-500">
              <a href="#" className="hover:text-slate-900">{t.footer.privacy}</a>
              <span>·</span>
              <a href="#" className="hover:text-slate-900">{t.footer.terms}</a>
            </div>
            <div className="flex items-center gap-4 text-slate-600 font-medium">
              <button onClick={onToggleLang} className="flex items-center gap-1.5 hover:text-blue-600 transition">
                <Globe size={14} /> {lang === 'en' ? 'English (US) → العربية' : 'العربية → English'}
              </button>
              <span>MAD / USD</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
