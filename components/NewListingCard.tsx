"use client";
import React, { useState } from 'react';
import {
  MapPin, User, Phone, ExternalLink, MessageCircle,
  Send, Trash2, ChevronLeft, ChevronRight
} from 'lucide-react';
import { translations } from './translations';

interface NewListingCardProps {
  item: any;
  lang: 'en' | 'ar';
  onContact: (item: any) => void;
  onDelete: (id: number) => void;
  currentUserId?: string;
}

export default function NewListingCard({
  item, lang, onContact, onDelete, currentUserId
}: NewListingCardProps) {
  const [currentImg, setCurrentImg] = useState(0);
  const photos = item.images || [];
  const t = translations[lang];

  const nextImg = () => setCurrentImg((prev) => (prev + 1) % photos.length);
  const prevImg = () => setCurrentImg((prev) => (prev - 1 + photos.length) % photos.length);

  const owner = item.owner_name || item.ownerName || '';
  const cleanPhone = (item.phone || '').replace(/[^0-9]/g, '');
  const waPhone = cleanPhone.startsWith('0')
    ? `212${cleanPhone.slice(1)}`
    : cleanPhone;
  const waText = encodeURIComponent(
    `Salam ${owner}, I saw your listing on Roam: ${item.title}`
  );

  return (
    <div className="rounded-2xl border border-blue-200 bg-white overflow-hidden shadow-sm">
      <div className="relative h-56 w-full bg-slate-100 group">
        <img src={photos[currentImg]} alt={item.title} className="w-full h-full object-cover" />
        <span className="absolute top-3 start-3 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
          {item.category}
        </span>

        {currentUserId && item.user_id === currentUserId && (
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            title={lang === 'ar' ? 'حذف الإعلان' : 'Delete listing'}
            className="absolute top-3 end-3 bg-white/90 hover:bg-red-600 text-red-600 hover:text-white p-2 rounded-full shadow-sm transition"
          >
            <Trash2 size={15} />
          </button>
        )}

        {photos.length > 1 && (
          <>
            <button onClick={prevImg} className="absolute start-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-1.5 rounded-full shadow opacity-0 group-hover:opacity-100 transition">
              <ChevronLeft size={16} />
            </button>
            <button onClick={nextImg} className="absolute end-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-1.5 rounded-full shadow opacity-0 group-hover:opacity-100 transition">
              <ChevronRight size={16} />
            </button>
            <span className="absolute bottom-3 end-3 bg-black/60 text-white text-[11px] px-2 py-0.5 rounded-full">
              {currentImg + 1} / {photos.length}
            </span>
          </>
        )}

        {(item.vehicle_id || item.vehicleId) && (
          <span className="absolute bottom-3 start-3 bg-slate-900/85 backdrop-blur-sm text-white text-xs font-mono px-2.5 py-1 rounded-md">
            ID: {item.vehicle_id || item.vehicleId}
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
        <p className="flex items-center gap-1 text-xs text-slate-500 mt-1">
          <MapPin size={13} className="text-blue-600 shrink-0" />
          <span>{item.location}</span>
        </p>

        <div className="mt-3 p-2.5 bg-slate-50 rounded-xl space-y-1 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-slate-700">
            <User size={13} className="text-slate-400" />
            <span>{owner}</span>
          </p>
          <a href={`tel:${item.phone}`} dir="ltr" className="flex items-center gap-1.5 font-bold text-blue-600 hover:underline w-fit">
            <Phone size={13} />
            <span>{item.phone}</span>
          </a>
          {(item.social_link || item.socialLink) && (
            <a
              href={item.social_link || item.socialLink}
              onClick={(e) => { if (!currentUserId) { e.preventDefault(); onContact(item); } }} target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-semibold text-purple-600 hover:underline w-fit pt-0.5"
            >
              <ExternalLink size={13} />
              <span>{lang === 'ar' ? 'حساب التواصل الاجتماعي' : 'Social Media Profile'}</span>
            </a>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-50 flex items-baseline gap-1">
          <span className="text-lg font-bold text-slate-900">{item.price} MAD</span>
          <span className="text-xs text-slate-500">
            {(item.rental_period || item.rentalPeriod) === 'month' ? t.sections.perMonth : t.sections.perDay}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <a
            href={`https://wa.me/${waPhone}?text=${waText}`}
            onClick={(e) => { if (!currentUserId) { e.preventDefault(); onContact(item); } }} target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-2.5 rounded-xl transition"
          >
            <MessageCircle size={14} />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => onContact(item)}
            className="flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold py-2.5 rounded-xl transition"
          >
            <Send size={14} />
            <span>{lang === 'ar' ? 'رسالة' : 'Message'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

