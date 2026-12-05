"use client";
import React, { useState } from 'react';
import { X, Upload, CheckCircle2, Trash2 } from 'lucide-react';
import { translations } from './translations';

interface ListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddListing: (newItem: any) => void;
  lang: 'en' | 'ar';
}

export default function ListModal({ isOpen, onClose, onAddListing, lang }: ListModalProps) {
  const [category, setCategory] = useState('Room');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [socialLink, setSocialLink] = useState('');
  const [title, setTitle] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [exactLocation, setExactLocation] = useState('');
  const [rentalPeriod, setRentalPeriod] = useState<'day' | 'month'>('day');
  const [price, setPrice] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;
  const t = translations[lang];
  const isVehicle = category === 'Cars' || category === 'Van/pickup';

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 5 - images.length;
    if (remainingSlots <= 0) return;

    const selectedFiles = files.slice(0, remainingSlots);
    selectedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => setImages((prev) => [...prev, reader.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      alert(lang === 'ar' ? "يرجى إضافة صورة واحدة على الأقل" : "Please upload at least 1 picture.");
      return;
    }

    let formattedLink = socialLink.trim();
    if (formattedLink && !formattedLink.startsWith('http://') && !formattedLink.startsWith('https://')) {
      formattedLink = `https://${formattedLink}`;
    }

    onAddListing({
      id: Date.now(),
      ownerName,
      phone,
      socialLink: formattedLink || null,
      location: exactLocation,
      title,
      vehicleId: isVehicle ? vehicleId : null,
      rentalPeriod,
      price: Number(price),
      category,
      images
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setOwnerName(''); setPhone(''); setSocialLink(''); setTitle(''); setVehicleId('');
      setExactLocation(''); setPrice(''); setImages([]);
      onClose();
    }, 1500);
  };

  return (
    <div dir={t.dir} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 end-5 p-2 rounded-full hover:bg-slate-100 text-slate-500">
          <X size={20} />
        </button>

        {submitted ? (
          <div className="py-12 text-center">
            <CheckCircle2 size={56} className="text-green-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-slate-900">{t.modal.successTitle}</h3>
            <p className="text-sm text-slate-500 mt-2">{t.modal.successSub}</p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-slate-900">{t.modal.title}</h2>
            <p className="text-sm text-slate-500 mt-1 mb-5">{t.modal.subtitle}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.modal.category}</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600">
                  <option value="Room">{t.categories.room}</option>
                  <option value="Apartments">{t.categories.apartments}</option>
                  <option value="Villas">{t.categories.villas}</option>
                  <option value="Cars">{t.categories.cars}</option>
                  <option value="Van/pickup">{t.categories.van}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.modal.fullName}</label>
                  <input type="text" required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.modal.phone}</label>
                  <input type="tel" required placeholder="+212 6 00 00 00 00" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.modal.socialLink}</label>
                <input 
                  type="text" 
                  placeholder="https://instagram.com or Facebook / TikTok..." 
                  value={socialLink} 
                  onChange={(e) => setSocialLink(e.target.value)} 
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isVehicle ? t.modal.vehicleTitle : t.modal.listingTitle}
                </label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
              </div>

              {isVehicle && (
                <div>
                  <label className="block text-xs font-bold text-blue-700 mb-1">{t.modal.vehicleId}</label>
                  <input type="text" required placeholder="12345-A-1" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className="w-full border border-blue-200 bg-blue-50/30 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.modal.location}</label>
                <input type="text" required value={exactLocation} onChange={(e) => setExactLocation(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.modal.period}</label>
                  <select value={rentalPeriod} onChange={(e) => setRentalPeriod(e.target.value as 'day' | 'month')} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600">
                    <option value="day">{t.modal.perDayOpt}</option>
                    <option value="month">{t.modal.perMonthOpt}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.modal.price}</label>
                  <input type="number" required value={price} onChange={(e) => setPrice(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">{t.modal.photos}</label>
                  <span className="text-xs font-semibold text-blue-600">{images.length} / 5 {t.modal.selected}</span>
                </div>

                {images.length < 5 && (
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-4 cursor-pointer hover:border-blue-500 transition">
                    <Upload className="mx-auto text-slate-400 mb-1" size={22} />
                    <span className="text-xs text-slate-500">{t.modal.clickSelect} ({5 - images.length} {t.modal.remaining})</span>
                    <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
                  </label>
                )}

                {images.length > 0 && (
                  <div className="grid grid-cols-5 gap-2 mt-3">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative group h-16 rounded-lg overflow-hidden border border-slate-200">
                        <img src={img} alt="Preview" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removeImage(idx)} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition mt-2">
                {t.modal.publish}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

