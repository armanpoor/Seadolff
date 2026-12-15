import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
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
  const { login, settings } = useLms();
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

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-lg space-y-6">
        <div className="exec-surface rounded-xl p-6 sm:p-8 space-y-7">
          {/* 3-Logo Institutional Bar */}
          <BrandLogos variant="login" customLogos={settings.custom_logos} />

          {/* Course Title & Credits */}
          <div className="text-center space-y-2 border-b border-slate-800/80 pb-6">
            <p className="text-xs font-medium text-sky-400">
              {COURSE_INFO.client} · {COURSE_INFO.durationLabel}
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-slate-50 leading-relaxed [text-wrap:balance]">
              {COURSE_INFO.courseTitle}
            </h1>
            <p className="text-xs text-slate-400">
              {COURSE_INFO.organizerAndInstructor} · {COURSE_INFO.supporter}
            </p>
          </div>

          {/* Standard Username / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="login-identifier"
                className="block text-xs font-medium text-slate-300"
              >
                نام کاربری یا ایمیل سازمانی
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  dir="ltr"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="ceo یا ceo@seadulf.local"
                  className="exec-input w-full h-11 pr-10 pl-4 text-sm text-left"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-slate-300"
              >
                رمز عبور
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="exec-input w-full h-11 pr-10 pl-11 text-sm text-left"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg bg-rose-950/40 border border-rose-500/35 px-4 py-3 text-xs text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>{submitting ? 'در حال بررسی اطلاعات ورود...' : 'ورود به سامانه'}</span>
            </button>
          </form>

          {/* Collapsible Quick Demo Fill Drawer */}
          <div className="border-t border-slate-800/80 pt-4">
            <button
              type="button"
              onClick={() => setDemoDrawerOpen((prev) => !prev)}
              className="w-full flex items-center justify-between py-1.5 text-xs font-medium text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
              aria-expanded={demoDrawerOpen}
            >
              <span className="flex items-center gap-2">
                <KeyRound className="h-3.5 w-3.5 text-sky-400" />
                <span>راهنمای ورود سریع آزمایشی</span>
              </span>
              {demoDrawerOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500" />
              )}
            </button>

            {demoDrawerOpen && (
              <div className="pt-3 space-y-3">
                <p className="text-xs text-slate-400 leading-relaxed">
                  حساب‌های ۳۰ مدیر و سرپرست سی‌دلف پیشاپیش تعریف شده‌اند. روی هر نقش کلیک کنید تا
                  اطلاعات ورود در فرم قرار گیرد:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DEMO_LOGIN_PRESETS.map((preset) => (
                    <button
                      key={preset.username}
                      type="button"
                      onClick={() =>
                        handleQuickFill(preset.username, preset.password, preset.label)
                      }
                      className="flex flex-col items-start gap-1 rounded-lg border border-slate-800 bg-[#0B111E] hover:border-sky-400/50 px-3 py-2.5 text-right transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full gap-2">
                        <span className="text-xs font-semibold text-slate-100">{preset.label}</span>
                        <span className="text-[11px] text-sky-400 shrink-0">{preset.roleTag}</span>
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
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>دسترسی اختصاصی مدیران سی‌دلف — بدون ثبت‌نام عمومی</span>
        </div>
      </div>
    </div>
  );
};
