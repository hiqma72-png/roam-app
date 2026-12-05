"use client";
import React, { useState, useEffect } from "react";
import { Home, Lock, User, Eye, EyeOff, ArrowRight, Check, MapPin, Globe, Calendar } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface AuthPageProps {
  lang: "en" | "ar";
  onToggleLang: () => void;
  initialStep?: "auth" | "setup";
  onCompleteSetup?: () => void;
  onBrowseGuest?: () => void;
}

export default function AuthPage({ lang, onToggleLang, initialStep = "auth", onCompleteSetup, onBrowseGuest }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(true);
  const [step, setStep] = useState<"auth" | "setup">(initialStep);
  const [username, setUsername] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  useEffect(() => { setStep(initialStep); }, [initialStep]);
  const isAr = lang === "ar";

  const handleGoogleSignUp = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) setMessage({ type: "error", text: error.message });
  };

  const handleCompleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (password !== confirmPassword) {
      setMessage({ type: "error", text: isAr ? "كلمتا المرور غير متطابقتين!" : "Passwords do not match!" });
      return;
    }
    setLoading(true);
    const cleanUsername = username.trim().toLowerCase();

    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", cleanUsername)
      .maybeSingle();

    const { data: userData } = await supabase.auth.getUser();
    const currentUser = userData?.user;

    if (existing && existing.id !== currentUser?.id) {
      setLoading(false);
      setMessage({ type: "error", text: isAr ? "هذا الاسم مستعمل من قبل، اختر اسماً آخر." : "This name is already taken, choose another one." });
      return;
    }

    if (currentUser?.id) {
      const { error: profErr } = await supabase.from("profiles").upsert({
        id: currentUser.id,
        full_name: username.trim(),
        username: cleanUsername,
        birth_date: birthDate,
        email: currentUser.email,
        updated_at: new Date().toISOString(),
      });
      if (profErr) {
        setLoading(false);
        setMessage({ type: "error", text: profErr.message });
        return;
      }
    }

    const { error } = await supabase.auth.updateUser({
      password,
      data: { full_name: username.trim(), username: cleanUsername, birth_date: birthDate, setup_done: true },
    });
    setLoading(false);
    if (error) setMessage({ type: "error", text: error.message });
    else if (onCompleteSetup) onCompleteSetup();
  };

  const handleSignInWithName = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    const cleanUsername = username.trim().toLowerCase();

    const { data: profile, error: lookupErr } = await supabase
      .from("profiles")
      .select("email")
      .eq("username", cleanUsername)
      .maybeSingle();

    if (lookupErr || !profile?.email) {
      setLoading(false);
      setMessage({ type: "error", text: isAr ? "لم يتم العثور على حساب بهذا الاسم." : "No account found with this name." });
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: profile.email,
      password,
    });
    setLoading(false);
    if (error) {
      setMessage({ type: "error", text: isAr ? "كلمة المرور غير صحيحة!" : "Incorrect password!" });
    }
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="min-h-screen bg-white flex flex-col justify-between font-sans text-slate-900">
      <header className="max-w-7xl w-full mx-auto px-6 py-4 flex items-center justify-between border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg text-white"><Home size={20} /></div>
          <span className="text-xl font-bold tracking-tight">roam</span>
        </div>
        <button onClick={onToggleLang} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition">
          <Globe size={16} className="text-blue-600" />
          <span>{isAr ? "English" : "العربية"}</span>
        </button>
      </header>

      <main className="max-w-6xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 relative rounded-3xl overflow-hidden min-h-[480px] lg:min-h-[600px] p-8 flex flex-col justify-between text-white shadow-xl">
          <img src="/auth-bg.jpg" alt="Roam Morocco" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/80" />
          <div className="relative z-10">
            <span className="inline-block bg-white/20 backdrop-blur-md text-xs font-medium px-3 py-1.5 rounded-full mb-4">
              {isAr ? "قليل من الحرية. الكثير لاكتشافه." : "A little freedom. A lot to discover."}
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{isAr ? "فصلك القادم يبدأ من هنا." : "Your next chapter starts here."}</h1>
            <p className="text-sm text-white/85 mt-3 max-w-xs">{isAr ? "اعثر على مكان تشعر فيه وكأنك في بيتك، وسيارة تناسب رحلتك." : "Find a place to feel at home. And a ride to make it yours."}</p>
          </div>
          <div className="relative z-10 space-y-4">
            <p className="flex items-center gap-1.5 text-xs text-white/80"><MapPin size={14} className="text-blue-400" /><span>{isAr ? "اجعل نفسك في بيتك أينما ذهبت." : "Make yourself at home, wherever you go."}</span></p>
            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4 space-y-2">
              <p className="font-semibold text-sm">{isAr ? "حساب واحد. إمكانيات لا حدود لها." : "One account. Endless possibilities."}</p>
              <ul className="space-y-1.5 text-xs text-white/90">
                <li className="flex items-center gap-2"><Check size={14} className="text-blue-400" /><span>{isAr ? "تصفح المنازل والسيارات المتاحة" : "Browse verified stays and cars"}</span></li>
                <li className="flex items-center gap-2"><Check size={14} className="text-blue-400" /><span>{isAr ? "انشر وأدر إعلاناتك في مكان واحد" : "Manage all your listings in one place"}</span></li>
                <li className="flex items-center gap-2"><Check size={14} className="text-blue-400" /><span>{isAr ? "تواصل مباشر عبر واتساب" : "Direct contact via WhatsApp"}</span></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 max-w-md w-full mx-auto">
          <p className="text-xs font-bold tracking-wider text-blue-600 uppercase">{isAr ? "رحلتك تبدأ هنا" : "YOUR ROAM STARTS HERE"}</p>
          <h2 className="text-3xl font-bold text-slate-900 mt-1">
            {step === "setup" ? (isAr ? "أكمل إعداد حسابك" : "Complete your account") : (isAr ? "عالم من الإمكانيات." : "A world of possibilities.")}
          </h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            {step === "setup"
              ? (isAr ? "أدخل اسمك وتاريخ ميلادك وكلمة المرور للدخول مستقبلاً." : "Set your name, birth date, and password for future sign-ins.")
              : isSignUp
              ? (isAr ? "أنشئ حساباً عبر Google ثم اختر اسمك وكلمة المرور." : "Sign up with Google, then set your name and password.")
              : (isAr ? "أدخل اسمك وكلمة المرور للدخول." : "Enter your name and password to sign in.")}
          </p>

          {message && (
            <div className={`mb-4 p-3 rounded-xl text-xs font-medium ${message.type === "error" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}>{message.text}</div>
          )}

          {step === "setup" ? (
            <form onSubmit={handleCompleteAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{isAr ? "الاسم (يُستعمل لتسجيل الدخول)" : "Name (used to sign in)"}</label>
                <div className="relative">
                  <User size={16} className="absolute top-3 start-3.5 text-slate-400" />
                  <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder={isAr ? "أدخل اسمك" : "Enter your name"} className="w-full border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{isAr ? "تاريخ الميلاد" : "Date of Birth"}</label>
                <div className="relative">
                  <Calendar size={16} className="absolute top-3 start-3.5 text-slate-400" />
                  <input type="date" required value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
                </div>
              </div>
          
                              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? "كلمة المرور" : "Password"}
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute top-3 start-3.5 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isAr ? "أنشئ كلمة مرور (6 أحرف على الأقل)" : "Create password (min 6 chars)"}
                    className="w-full border border-slate-200 rounded-xl ps-10 pe-10 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-3 end-3.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? "تأكيد كلمة المرور" : "Confirm Password"}
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute top-3 start-3.5 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={isAr ? "أعد كتابة كلمة المرور" : "Re-enter your password"}
                    className="w-full border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition">

                <span>{loading ? "..." : isAr ? "حفظ والدخول للموقع" : "Save & Enter Roam"}</span><ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <>
              <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-6">
                <button type="button" onClick={() => { setIsSignUp(false); setMessage(null); }} className={`py-2 text-sm font-semibold rounded-lg transition ${!isSignUp ? "bg-white text-blue-600 shadow-sm" : "text-slate-600"}`}>{isAr ? "تسجيل الدخول" : "Sign in"}</button>
                <button type="button" onClick={() => { setIsSignUp(true); setMessage(null); }} className={`py-2 text-sm font-semibold rounded-lg transition ${isSignUp ? "bg-white text-blue-600 shadow-sm" : "text-slate-600"}`}>{isAr ? "إنشاء حساب" : "Sign up"}</button>
              </div>

              {isSignUp ? (
                <div className="space-y-4">
                  <button type="button" onClick={handleGoogleSignUp} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl flex items-center justify-center gap-3 text-sm font-semibold transition shadow-sm">
                    <span className="bg-white text-blue-600 font-bold w-6 h-6 rounded-full flex items-center justify-center text-xs">G</span>
                    <span>{isAr ? "إنشاء حساب باستخدام Google" : "Sign up with Google"}</span>
                  </button>
                  <p className="text-xs text-center text-slate-400">
                    {isAr ? "بعد اختيار حسابك في Google، ستقوم بتعيين اسمك وكلمة المرور الخاصة بك." : "After choosing your Google account, you will set your name, birth date, and password."}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSignInWithName} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">{isAr ? "الاسم" : "Name"}</label>
                    <div className="relative">
                      <User size={16} className="absolute top-3 start-3.5 text-slate-400" />
                      <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder={isAr ? "أدخل اسمك" : "Enter your name"} className="w-full border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">{isAr ? "كلمة المرور" : "Password"}</label>
                    <div className="relative">
                      <Lock size={16} className="absolute top-3 start-3.5 text-slate-400" />
                      <input type={showPassword ? "text" : "password"} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full border border-slate-200 rounded-xl ps-10 pe-10 py-2.5 text-sm focus:outline-none focus:border-blue-600" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-3 end-3.5 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition shadow-sm">
                    <span>{loading ? "..." : isAr ? "تسجيل الدخول" : "Sign in"}</span><ArrowRight size={16} />
                  </button>
                </form>
              )}
            </>
          )}
          {onBrowseGuest && step === "auth" && (
            <button
              type="button"
              onClick={onBrowseGuest}
              className="mt-6 w-full py-2.5 text-xs font-semibold text-slate-500 hover:text-blue-600 border border-slate-200 hover:border-blue-200 rounded-xl transition"
            >
              {isAr ? "تصفح المنازل والسيارات كزائر ←" : "Browse stays & cars as guest →"}
            </button>
          )}
        </div>
      </main>

      <footer className="max-w-7xl w-full mx-auto px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
        <span>© 2026 roam. All rights reserved.</span>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-600">Privacy policy</a>
          <a href="#" className="hover:text-slate-600">Terms of service</a>
          <a href="#" className="hover:text-slate-600">Need help?</a>
        </div>
      </footer>
    </div>
  );
}
