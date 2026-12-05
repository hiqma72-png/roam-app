"use client";
import React, { useState, useEffect } from "react";
import { Home, User, Shield, Camera, LogOut, ArrowLeft, Check, Globe, LayoutList, Trash2, MapPin } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface AccountSettingsPageProps {
  user: any;
  lang: "en" | "ar";
  onToggleLang: () => void;
  onBack: () => void;
  onSignOut: () => void;
}

export default function AccountSettingsPage({ user, lang, onToggleLang, onBack, onSignOut }: AccountSettingsPageProps) {
  const [activeSection, setActiveSection] = useState<"profile" | "security" | "listings">("profile");
  const [myListings, setMyListings] = useState<any[]>([]);
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url || "");

  useEffect(() => {
    if (!user?.id) return;
    supabase.from("profiles").select("*").eq("id", user.id).single().then(({ data }) => {
      if (data?.full_name) setFullName(data.full_name);
      if (data?.avatar_url) setAvatarUrl(data.avatar_url);
    });
    supabase.from("listings").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).then(({ data }) => {
      if (data) setMyListings(data);
    });
  }, [user?.id]);
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const isAr = lang === "ar";
  const initials = (fullName || user?.email || "U").slice(0, 2).toUpperCase();

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 200;
        canvas.height = 200;
        canvas.getContext("2d")?.drawImage(img, 0, 0, 200, 200);
        setAvatarUrl(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName.trim(),
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    });
    const { error } = await supabase.auth.updateUser({
      data: { full_name: fullName.trim(), setup_done: true },
    });
    setLoading(false);
    if (error) setMsg({ type: "err", text: error.message });
    else setMsg({ type: "ok", text: isAr ? "تم حفظ التغييرات بنجاح!" : "Profile changes saved!" });
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);
    if (error) setMsg({ type: "err", text: error.message });
    else {
      setNewPassword("");
      setMsg({ type: "ok", text: isAr ? "تم تحديث كلمة المرور بنجاح!" : "Password updated successfully!" });
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    const ok = window.confirm(isAr ? "هل تريد حذف هذا الإعلان؟" : "Delete this listing?");
    if (!ok) return;
    const { error } = await supabase.from("listings").delete().eq("id", listingId);
    if (error) { alert(error.message); return; }
    setMyListings((prev) => prev.filter((item) => item.id !== listingId));
    setMsg({ type: "ok", text: isAr ? "تم حذف الإعلان بنجاح!" : "Listing deleted!" });
  };

  const handleDeleteAccount = async () => {
    const confirmMsg = isAr
      ? "هل أنت متأكد من حذف حسابك وجميع إعلاناتك نهائياً؟"
      : "Permanently remove your profile and all associated listings? This action cannot be undone.";
    if (!window.confirm(confirmMsg)) return;
    const { error } = await supabase.rpc("delete_user");
    if (error) { alert(error.message); return; }
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="min-h-screen bg-slate-50/60 font-sans text-slate-900">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition">
              <ArrowLeft size={16} />
              <span>{isAr ? "رجوع" : "Back"}</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-1.5 rounded-lg text-white"><Home size={18} /></div>
              <span className="text-lg font-bold tracking-tight">roam</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={onToggleLang} className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:bg-slate-100 px-2.5 py-1.5 rounded-lg">
              <Globe size={14} className="text-blue-600" />
              <span>{isAr ? "English" : "العربية"}</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="text-end hidden sm:block">
                <p className="text-xs font-bold text-slate-900">{fullName || user?.email?.split("@")[0]}</p>
                <p className="text-[11px] text-slate-400">{user?.email}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center overflow-hidden">
                {avatarUrl ? <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" /> : initials}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
        <aside className="md:col-span-3 space-y-1">
          <p className="px-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-2">
            {isAr ? "الحساب" : "ACCOUNT"}
          </p>
          <button
            onClick={() => { setActiveSection("profile"); setMsg(null); }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${activeSection === "profile" ? "bg-white text-slate-900 shadow-sm border border-slate-200/70" : "text-slate-600 hover:bg-white/60"}`}
          >
            <User size={16} />
            <span>{isAr ? "الملف الشخصي" : "Profile"}</span>
          </button>
          <button
            onClick={() => { setActiveSection("security"); setMsg(null); }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${activeSection === "security" ? "bg-white text-slate-900 shadow-sm border border-slate-200/70" : "text-slate-600 hover:bg-white/60"}`}
          >
            <Shield size={16} />
            <span>{isAr ? "الأمان وكلمة المرور" : "Security"}</span>
          </button>
          <button
            onClick={() => { setActiveSection("listings"); setMsg(null); }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${activeSection === "listings" ? "bg-white text-slate-900 shadow-sm border border-slate-200/70" : "text-slate-600 hover:bg-white/60"}`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutList size={16} />
              <span>{isAr ? "إعلاناتي" : "My listings"}</span>
            </span>
            <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{myListings.length}</span>
          </button>
          <div className="pt-4 mt-4 border-t border-slate-200/70">
            <button
              onClick={onSignOut}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
            >
              <LogOut size={16} />
              <span>{isAr ? "تسجيل الخروج" : "Sign out"}</span>
            </button>
          </div>
        </aside>

        <div className="md:col-span-9 space-y-6">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">{isAr ? "إعدادات الحساب" : "ACCOUNT SETTINGS"}</p>
            <h1 className="text-3xl font-bold text-slate-900 mt-0.5">
              {activeSection === "profile" ? (isAr ? "ملفك الشخصي" : "Your profile") : activeSection === "listings" ? (isAr ? "إعلاناتي المنشورة" : "My listings") : (isAr ? "الأمان" : "Security")}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {activeSection === "profile"
                ? (isAr ? "تحكم في كيفية ظهور معلوماتك الشخصية في حسابك." : "Manage how your personal information appears across your account.")
                : (isAr ? "قم بتحديث كلمة المرور الخاصة بحسابك." : "Update your account password.")}
            </p>
          </div>

          {msg && (
            <div className={`p-3.5 rounded-xl text-xs font-medium ${msg.type === "ok" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200"}`}>
              {msg.text}
            </div>
          )}

          {activeSection === "profile" ? (
            <>
              <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-8">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{isAr ? "صورة الملف الشخصي" : "Profile photo"}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{isAr ? "ستظهر هذه الصورة في ملفك الشخصي والقائمة." : "This will be displayed on your profile and account menu."}</p>
                  <div className="mt-4 flex items-center gap-5">
                    <div className="w-20 h-20 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xl flex items-center justify-center overflow-hidden shrink-0">
                      {avatarUrl ? <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" /> : initials}
                    </div>
                    <div>
                      <label className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer transition">
                        <Camera size={15} />
                        <span>{isAr ? "تغيير الصورة" : "Change photo"}</span>
                        <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                      </label>
                      <p className="text-[11px] text-slate-400 mt-1.5">JPG, PNG or WEBP. Max 5MB.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <h2 className="text-base font-bold text-slate-900 mb-4">{isAr ? "المعلومات الشخصية" : "Personal information"}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">{isAr ? "الاسم الكامل" : "Full name"}</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                      />
                <div className="pt-6 border-t border-slate-100">
                  <h2 className="text-base font-bold text-slate-900 mb-4">{isAr ? "المعلومات الشخصية" : "Personal information"}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">{isAr ? "الاسم الكامل" : "Full name"}</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">{isAr ? "البريد الإلكتروني" : "Email address"}</label>
                      <input
                        type="text"
                        disabled
                        value={user?.email || ""}
                        className="w-full border border-slate-100 bg-slate-50 text-slate-400 rounded-xl px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end">
                    <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-6 py-2.5 rounded-xl flex items-center gap-2 transition">
                      <Check size={15} />
                      <span>{loading ? "..." : isAr ? "حفظ التغييرات" : "Save changes"}</span>
                    </button>
                  </div>
                </div>
              </div> 
            </div>
            </div>
              </form>


              <div className="bg-red-50/50 border border-red-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{isAr ? "حذف الحساب" : "Delete account"}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAr ? "حذف ملفك الشخصي وجميع إعلاناتك نهائياً. لا يمكن التراجع عن هذا الإجراء." : "Permanently remove your profile and all associated data. This action cannot be undone."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 bg-white border border-red-200 hover:bg-red-600 text-red-600 hover:text-white text-xs font-semibold rounded-xl transition shrink-0"
                >
                  {isAr ? "حذف الحساب" : "Delete account"}
                </button>
              </div>
            </>
          ) : activeSection === "security" ? (
            <form onSubmit={handleUpdatePassword} className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-900">{isAr ? "تغيير كلمة المرور" : "Change password"}</h2>
              <div className="max-w-md">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">{isAr ? "كلمة المرور الجديدة" : "New password"}</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
              <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-6 py-2.5 rounded-xl transition">
                {loading ? "..." : isAr ? "تحديث كلمة المرور" : "Update password"}
              </button>
            </form>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-900">{isAr ? "إعلاناتك النشطة" : "Your active listings"}</h2>
              {myListings.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">{isAr ? "لم تقم بنشر أي إعلان بعد." : "You have not posted any listings yet."}</p>
              ) : (
                <div className="space-y-3">
                  {myListings.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-4 p-3.5 border border-slate-100 rounded-xl hover:bg-slate-50/70 transition">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img src={(item.images && item.images[0]) || item.image || "/auth-bg.jpg"} alt={item.title} className="w-16 h-16 rounded-xl object-cover shrink-0 bg-slate-100" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{item.title}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={12} /><span>{item.location || item.city}</span></p>
                          <p className="text-xs font-bold text-blue-600 mt-1">{item.price} DH / day</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteListing(item.id)}
                        className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition shrink-0"
                        title={isAr ? "حذف الإعلان" : "Delete listing"}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
