"use client";
import React, { useState, useEffect } from "react";
import { X, MapPin, ChevronLeft, ChevronRight, MessageCircle, User, Calendar } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface ListingDetailsModalProps {
  item: any;
  lang: "en" | "ar";
  onClose: () => void;
}

export default function ListingDetailsModal({ item, lang, onClose }: ListingDetailsModalProps) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [owner, setOwner] = useState<{ full_name?: string; avatar_url?: string } | null>(null);

  useEffect(() => {
    setPhotoIdx(0);
    if (item?.user_id) {
      supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", item.user_id)
        .maybeSingle()
        .then(({ data }) => { if (data) setOwner(data); });
    } else {
      setOwner(null);
    }
  }, [item]);

  if (!item) return null;
  const isAr = lang === "ar";
  const photos: string[] = item.images && item.images.length > 0 ? item.images : item.image ? [item.image] : ["/auth-bg.jpg"];
  const phone = (item.whatsapp || item.phone || "").replace(/[^0-9]/g, "");
  const waText = encodeURIComponent(
    isAr
      ? `مرحباً، أنا مهتم بإعلانك على Roam: ${item.title}`
      : `Hello! I am interested in your Roam listing: ${item.title}`
  );

  return (
    <div onClick={onClose} dir={isAr ? "rtl" : "ltr"} className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl relative my-8">
        <button
          onClick={onClose}
          aria-label="Close"
          className="fixed top-5 end-5 sm:top-6 sm:end-8 z-50 p-3 rounded-full bg-white hover:bg-slate-100 text-slate-900 shadow-xl border border-slate-200 transition cursor-pointer"
        >
          <X size={24} />
        </button>

        <div className="relative h-72 sm:h-96 bg-slate-100">
          <img src={photos[photoIdx]} alt={item.title} className="w-full h-full object-cover" />
          {photos.length > 1 && (
            <>
              <button
                onClick={() => setPhotoIdx((photoIdx - 1 + photos.length) % photos.length)}
                className="absolute top-1/2 start-3 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-slate-800 shadow"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => setPhotoIdx((photoIdx + 1) % photos.length)}
                className="absolute top-1/2 end-3 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-slate-800 shadow"
              >
                <ChevronRight size={20} />
              </button>
              <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                {photos.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPhotoIdx(idx)}
                    className={`h-2 rounded-full transition-all ${idx === photoIdx ? "w-6 bg-white" : "w-2 bg-white/60"}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                {item.category}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">{item.title}</h2>
              <p className="flex items-center gap-1.5 text-sm text-slate-500 mt-1">
                <MapPin size={15} className="text-blue-600" />
                <span>{item.location || item.city || "Morocco"}</span>
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl px-5 py-3 text-end shrink-0">
              <p className="text-2xl font-extrabold text-blue-600">{item.price} <span className="text-sm font-semibold">DH</span></p>
              <p className="text-xs text-slate-400">{isAr ? "لليوم الواحد" : "per day"}</p>
            </div>
          </div>

          {item.description && (
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{isAr ? "الوصف والتفاصيل" : "Description"}</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{item.description}</p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center overflow-hidden">
                {owner?.avatar_url ? (
                  <img src={owner.avatar_url} alt="Owner" className="w-full h-full object-cover" />
                ) : (
                  <User size={20} />
                )}
              </div>
              <div>
                <p className="text-xs text-slate-400">{isAr ? "المعلن" : "Listed by"}</p>
                <p className="text-sm font-bold text-slate-900">{owner?.full_name || item.owner_name || "Roam Host"}</p>
              </div>
            </div>

            <a
              href={`https://wa.me{phone}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition shadow-sm"
            >
              <MessageCircle size={18} />
              <span>{isAr ? "تواصل عبر واتساب" : "Contact on WhatsApp"}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
