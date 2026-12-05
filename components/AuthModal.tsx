"use client";
import React, { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'ar';
}

export default function AuthModal({ isOpen, onClose, lang }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        },
      });
      if (error) {
        setMessage({ type: 'error', text: error.message });
      } else {
        setMessage({
          type: 'success',
          text: isAr
            ? 'تم إرسال رابط التفعيل إلى بريدك الإلكتروني! اضغط عليه للدخول مباشرة.'
            : 'Confirmation link sent to your email! Click it to sign in automatically.',
        });
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage({ type: 'error', text: error.message });
      else onClose();
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setMessage({
        type: 'error',
        text: isAr ? 'أدخل بريدك الإلكتروني أولاً.' : 'Please enter your email address first.',
      });
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
    });
    setLoading(false);
    if (error) setMessage({ type: 'error', text: error.message });
    else {
      setMessage({
        type: 'success',
        text: isAr ? 'تم إرسال رابط تغيير كلمة المرور إلى بريدك!' : 'Password reset link sent to your email!',
      });
    }
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-5 end-5 p-2 rounded-full hover:bg-slate-100 text-slate-500">
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold text-slate-900">
          {isSignUp ? (isAr ? 'إنشاء حساب جديد' : 'Create an Account') : (isAr ? 'تسجيل الدخول' : 'Welcome Back')}
        </h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          {isAr ? 'أدر إعلاناتك واحذفها في أي وقت.' : 'Manage your properties and cars easily.'}
        </p>

        {message && (
          <div className={`mb-4 p-3 rounded-xl text-xs font-medium ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? 'الاسم الكامل' : 'Full Name'}
              </label>
              <div className="relative">
                <User size={16} className="absolute top-3 start-3.5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isAr ? 'مثال: أحمد العلمي' : 'e.g. Ahmed Alami'}
                  className="w-full border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? 'البريد الإلكتروني' : 'Email'}
            </label>
            <div className="relative">
              <Mail size={16} className="absolute top-3 start-3.5 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                {isAr ? 'كلمة المرور' : 'Password'}
              </label>
              {!isSignUp && (
                <button type="button" onClick={handleForgotPassword} className="text-[11px] font-semibold text-blue-600 hover:underline">
                  {isAr ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                </button>
              )}
            </div>
            <div className="relative">
              <Lock size={16} className="absolute top-3 start-3.5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition"
          >
            {isSignUp ? <UserPlus size={18} /> : <LogIn size={18} />}
            <span>{loading ? '...' : isSignUp ? (isAr ? 'إنشاء حساب' : 'Sign Up') : (isAr ? 'دخول' : 'Sign In')}</span>
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-slate-500">
          {isSignUp ? (isAr ? 'لديك حساب بالفعل؟ ' : 'Already have an account? ') : (isAr ? 'ليس لديك حساب؟ ' : "Don't have an account? ")}
          <button
            type="button"
            onClick={() => { setIsSignUp(!isSignUp); setMessage(null); }}
            className="font-bold text-blue-600 hover:underline"
          >
            {isSignUp ? (isAr ? 'تسجيل الدخول' : 'Sign In') : (isAr ? 'إنشاء حساب' : 'Sign Up')}
          </button>
        </div>
      </div>
    </div>
  );
}
