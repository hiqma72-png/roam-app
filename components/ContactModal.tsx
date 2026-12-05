"use client";
import React, { useState } from 'react';
import { X, Send, CheckCircle2, Phone, User } from 'lucide-react';

interface ContactModalProps {
  item: any;
  onClose: () => void;
  lang: 'en' | 'ar';
}

export default function ContactModal({ item, onClose, lang }: ContactModalProps) {
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const isAr = lang === 'ar';

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setSent(false);
      onClose();
    }, 1800);
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
        <button 
          onClick={onClose} 
          className="absolute top-5 end-5 p-2 rounded-full hover:bg-slate-100 text-slate-500"
        >
          <X size={20} />
        </button>

        {sent ? (
          <div className="py-10 text-center">
            <CheckCircle2 size={52} className="text-green-500 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-slate-900">
              {isAr ? 'تم إرسال رسالتك بنجاح!' : 'Message Sent!'}
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {isAr ? `سيتواصل معك ${item.ownerName} قريباً.` : `${item.ownerName} will contact you soon.`}
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold text-slate-900">
              {isAr ? 'تواصل مع صاحب الإعلان' : 'Contact Owner'}
            </h2>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              {item.title} · <span className="font-semibold text-blue-600">{item.price} MAD</span>
            </p>

            {/* Ma3loumat moul l-milk */}
            <div className="bg-slate-50 p-3 rounded-xl mb-4 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <User size={15} className="text-blue-600" />
                <span>{item.ownerName}</span>
              </div>
              <a href={`tel:${item.phone}`} dir="ltr" className="flex items-center gap-1 font-bold text-blue-600 hover:underline">
                <Phone size={13} />
                <span>{item.phone}</span>
              </a>
            </div>

            <form onSubmit={handleSend} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'اسمك الكامل' : 'Your Name'}
                </label>
                <input 
                  type="text" 
                  required
                  placeholder={isAr ? 'أدخل اسمك' : 'Enter your name'}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'رقم هاتفك' : 'Your Phone Number'}
                </label>
                <input 
                  type="tel" 
                  required
                  placeholder="+212 6 00 00 00 00"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'رسالتك' : 'Message'}
                </label>
                <textarea 
                  rows={3}
                  required
                  placeholder={isAr ? 'مرحباً، هل هذا العرض متوفر؟' : 'Hi, is this still available?'}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <Send size={16} />
                <span>{isAr ? 'إرسال الرسالة' : 'Send Message'}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
