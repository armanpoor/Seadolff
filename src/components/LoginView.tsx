import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  User,
} from 'lucide-react';
import { BrandLogos } from './BrandLogos';
import { COURSE_INFO, DEMO_LOGIN_PRESETS } from '../data/seadulfOrg';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';

export const LoginView: React.FC = () => {
  const { login, connectionMode, settings } = useLms();
  const { showToast } = useToast();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await login(identifier, password);
      if (!result.ok) {
        setErrorMsg(result.error || 'ورود ناموفق بود.');
      } else {
        showToast('خوش آمدید؛ ورود با موفقیت انجام شد.', 'success');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickFill = (presetUsername: string, presetPassword: string, label: string) => {
    setIdentifier(presetUsername);
    setPassword(presetPassword);
    setErrorMsg(null);
    showToast(`اطلاعات ورود «${label}» در فرم قرار گرفت.`, 'info');
  };

  const isLiveSupabase = connectionMode === 'supabase_proxy' || connectionMode === 'supabase_client';

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-2xl my-auto">
        <div className="glass-surface rounded-2xl p-6 sm:p-8 shadow-2xl space-y-7">
          {/* 3-Logo Institutional Bar */}
          <BrandLogos variant="login" customLogos={settings.custom_logos} />

          {/* Course Title & Unified Credits */}
          <div className="text-center space-y-2.5 border-b border-slate-800/80 pb-6">
            <p className="text-xs font-medium text-sky-400">
              {COURSE_INFO.client} · {COURSE_INFO.durationLabel}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-50 leading-relaxed [text-wrap:balance]">
              {COURSE_INFO.courseTitle}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300">
              <span>{COURSE_INFO.organizerAndInstructor}</span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-emerald-300/90">{COURSE_INFO.supporter}</span>
            </div>
          </div>

          {/* Standard Username / Password Form (Strictly No OTP / No Public Sign-up) */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="login-identifier"
                className="block text-sm font-medium text-slate-200"
              >
                نام کاربری یا ایمیل سازمانی
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  dir="ltr"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="ceo یا ceo@seadulf.local"
                  className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 pr-10 pl-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 text-left focus:border-sky-400 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-200"
              >
                رمز عبور
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 pr-10 pl-11 py-3 text-sm text-slate-100 placeholder:text-slate-500 text-left focus:border-sky-400 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                  aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-rose-950/60 border border-rose-500/40 px-4 py-3 text-sm text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-bold text-sm py-3.5 px-6 transition-colors cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>{submitting ? 'در حال بررسی اطلاعات ورود...' : 'ورود به سامانه'}</span>
            </button>
          </form>

          {/* Collapsible Quick Demo Fill Drawer */}
          <div className="rounded-xl border border-slate-700/70 bg-slate-950/50 overflow-hidden">
            <button
              type="button"
              onClick={() => setDemoDrawerOpen((prev) => !prev)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800/40 transition-colors cursor-pointer"
              aria-expanded={demoDrawerOpen}
            >
              <span className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-sky-400" />
                <span>راهنمای ورود سریع آزمایشی</span>
              </span>
              {demoDrawerOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {demoDrawerOpen && (
              <div className="border-t border-slate-800/80 p-4 space-y-3">
                <p className="text-xs text-slate-400 leading-relaxed">
                  حساب‌های ۳۰ مدیر و سرپرست سی‌دلف پیشاپیش تعریف شده‌اند (ثبت‌نام عمومی غیرفعال
                  است). برای آزمایش سریع، روی هر نقش کلیک کنید تا نام کاربری و رمز عبور به‌صورت
                  خودکار در فرم قرار گیرد:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {DEMO_LOGIN_PRESETS.map((preset) => (
                    <button
                      key={preset.username}
                      type="button"
                      onClick={() =>
                        handleQuickFill(preset.username, preset.password, preset.label)
                      }
                      className="flex flex-col items-start gap-1 rounded-lg border border-slate-700/70 bg-slate-900/70 hover:border-sky-400/70 hover:bg-slate-800/70 px-3.5 py-2.5 text-right transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full gap-2">
                        <span className="text-xs font-semibold text-slate-100">{preset.label}</span>
                        <span className="text-[11px] text-sky-300 shrink-0">{preset.roleTag}</span>
                      </div>
                      <span
                        dir="ltr"
                        className="text-[11px] font-mono text-slate-400 tabular-nums"
                      >
                        {preset.username} / {preset.password}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Security & Persistence Footer Notice */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-sky-400 shrink-0" />
              <span>دسترسی اختصاصی مدیران سی‌دلف — بدون ثبت‌نام عمومی</span>
            </div>
            <div
              className={`flex items-center gap-1.5 font-medium ${
                isLiveSupabase ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              <Database className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isLiveSupabase
                  ? 'متصل به Supabase'
                  : 'حالت پیش‌نمایش محلی — آماده اتصال به Supabase'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
