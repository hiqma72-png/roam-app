
"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Home, BedDouble, Building2, Castle, Car, Truck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import HeroSearch from '@/components/HeroSearch';
import HomesSection from '@/components/HomesSection';
import CarsSection from '@/components/CarsSection';
import FooterSection from '@/components/FooterSection';
import ListModal from '@/components/ListModal';
import AuthPage from '@/components/AuthPage';
import AccountSettingsPage from '@/components/AccountSettingsPage';
import ListingDetailsModal from '@/components/ListingDetailsModal';
import AuthModal from '@/components/AuthModal';
import NewListingCard from '@/components/NewListingCard';
import { translations } from '@/components/translations';
import { supabase } from '@/lib/supabase';

export default function RoamHome() {
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [contactItem, setContactItem] = useState<any>(null);
  const [extraListings, setExtraListings] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All rentals');
  const [activeTab, setActiveTab] = useState<'homes' | 'cars'>('homes');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [carQuery, setCarQuery] = useState<string>('');
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');

  const resultsRef = useRef<HTMLDivElement>(null);
  const t = translations[lang];

  useEffect(() => {
    const fetchListings = async () => {
      const { data } = await supabase
        .from('listings')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setExtraListings(data);
    };
    fetchListings();

    if (typeof window !== "undefined" && window.location.hash.includes("access_token=")) {
      const params = new URLSearchParams(window.location.hash.slice(1));
      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");
      if (access_token && refresh_token) {
        supabase.auth.setSession({ access_token, refresh_token }).then(({ data }) => {
          if (data.session?.user) setUser(data.session.user);
          window.history.replaceState(null, "", window.location.pathname);
        });
      }
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user && window.location.hash.includes("access_token")) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setIsAuthOpen(false);
        if (window.location.hash.includes("access_token")) {
          window.history.replaceState(null, "", window.location.pathname);
        }
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ar' : 'en'));

  const handleAddListing = async (newItem: any) => {
    const { data, error } = await supabase
      .from('listings')
      .insert([{
        category: newItem.category,
        owner_name: newItem.ownerName,
        phone: newItem.phone,
        social_link: newItem.socialLink,
        title: newItem.title,
        vehicle_id: newItem.vehicleId,
        location: newItem.location,
        rental_period: newItem.rentalPeriod,
        price: newItem.price,
        images: newItem.images,
        user_id: user?.id || null,
      }])
      .select();

    if (error) {
      alert(error.message);
      return;
    }
    if (data) setExtraListings((prev) => [data[0], ...prev]);
  };

  const handleDeleteListing = async (id: number) => {
    const confirmMsg = lang === 'ar' ? 'هل تريد حذف هذا الإعلان؟' : 'Delete this listing?';
    if (!window.confirm(confirmMsg)) return;

    const { error } = await supabase.from('listings').delete().eq('id', id);
    if (!error) setExtraListings((prev) => prev.filter((item) => item.id !== id));
  };

  const handleTabChange = (tab: 'homes' | 'cars') => {
    setActiveTab(tab);
    setCarQuery('');
    setSelectedCategory(tab === 'cars' ? 'Cars' : 'All rentals');
  };

  const handleSearch = () => resultsRef.current?.scrollIntoView({ behavior: 'smooth' });

  const categories = [
    { id: 'All rentals', label: t.categories.all, icon: Home },
    { id: 'Room', label: t.categories.room, icon: BedDouble },
    { id: 'Apartments', label: t.categories.apartments, icon: Building2 },
    { id: 'Villas', label: t.categories.villas, icon: Castle },
    { id: 'Cars', label: t.categories.cars, icon: Car },
    { id: 'Van/pickup', label: t.categories.van, icon: Truck },
  ];

  const locQ = searchQuery.toLowerCase().trim();
  const vehQ = carQuery.toLowerCase().trim();

  const filteredExtraListings = extraListings.filter((item) => {
    const matchesCat = selectedCategory === 'All rentals' || item.category === selectedCategory;
    const itemText = `${item.location} ${item.title} ${item.category} ${item.vehicle_id || item.vehicleId || ''}`.toLowerCase();
    return matchesCat && (!locQ || itemText.includes(locQ)) && (!vehQ || itemText.includes(vehQ));
  });
    if (isAuthOpen && user) return <AccountSettingsPage user={user} lang={lang} onToggleLang={toggleLang} onBack={() => setIsAuthOpen(false)} onSignOut={async () => { await supabase.auth.signOut(); setIsAuthOpen(false); }} />;
  if (isAuthOpen && !user) {
    return <AuthPage lang={lang} onToggleLang={toggleLang} onBrowseGuest={() => setIsAuthOpen(false)} />;
  }
  if (user && !user.user_metadata?.setup_done) {
    return <AuthPage lang={lang} onToggleLang={toggleLang} initialStep="setup" onCompleteSetup={() => window.location.reload()} />;
  }

  return (
    <div dir={t.dir} className="min-h-screen bg-white font-sans text-slate-900">
      <Navbar
        onOpenModal={() => { if (!user) setIsAuthOpen(true); else setIsModalOpen(true); }}
        lang={lang}
        onToggleLang={toggleLang}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onSignOut={() => supabase.auth.signOut()}
      />

      <main className="max-w-7xl mx-auto px-6 mt-2">
        <HeroSearch
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          carQuery={carQuery}
          setCarQuery={setCarQuery}
          checkIn={checkIn}
          setCheckIn={setCheckIn}
          checkOut={checkOut}
          setCheckOut={setCheckOut}
          onSearch={handleSearch}
          lang={lang}
        />

        <section ref={resultsRef} className="mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border text-sm font-medium transition ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/60 text-blue-600'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <Icon size={18} className={isSelected ? 'text-blue-600' : 'text-slate-500'} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </section>

        {(searchQuery || carQuery) && (
          <div className="mt-6 flex items-center justify-between bg-blue-50/70 border border-blue-100 px-4 py-3 rounded-xl text-sm">
            <span>
              {t.sections.showingResults}{' '}
              {searchQuery && <strong className="text-blue-700">"{searchQuery}" </strong>}
              {carQuery && <strong className="text-blue-700">"{carQuery}" </strong>}
            </span>
            <button
              onClick={() => { setSearchQuery(''); setCarQuery(''); setCheckIn(''); setCheckOut(''); }}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              {t.sections.clearSearch}
            </button>
          </div>
        )}

        {filteredExtraListings.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.sections.newlyListed}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredExtraListings.map((item) => (
                <NewListingCard
                  key={item.id}
                  item={item}
                  lang={lang}
                  onContact={(selectedItem) => { if (!user) setIsAuthOpen(true); else setContactItem(selectedItem); }}
                  onDelete={handleDeleteListing}
                  currentUserId={user?.id}
                />
              ))}
            </div>
          </section>
        )}

        <HomesSection selectedCategory={selectedCategory} searchQuery={searchQuery} lang={lang} />
        <CarsSection selectedCategory={selectedCategory} searchQuery={searchQuery} carQuery={carQuery} lang={lang} />
      </main>

      <FooterSection lang={lang} onToggleLang={toggleLang} />

      <ListModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddListing={handleAddListing}
        lang={lang}
      />

      {contactItem && (
        <ListingDetailsModal
          item={contactItem}
          onClose={() => setContactItem(null)}
          lang={lang}
        />
      )}

      <AuthModal
        isOpen={false}
        onClose={() => setIsAuthOpen(false)}
        lang={lang}
      />
    </div>
  );
}
