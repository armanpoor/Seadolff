import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Lock,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Unlock,
  Users,
} from 'lucide-react';
import { SUPABASE_SCHEMA_SQL } from '../data/supabaseSchema';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import type { ModuleProgressRecord, QuizAttemptRecord } from '../types/lms';
import { copyToClipboard } from '../utils/clipboard';
import { formatPersianDateTime, formatStudyDuration, toPersianDigits } from '../utils/persian';

type InstructorTab = 'roster' | 'settings' | 'schema' | 'cms_hook';

export const InstructorPanelView: React.FC = () => {
  const {
    connectionMode,
    dataService,
    allUsers,
    settings,
    setRoute,
    updateSetting,
    resetPreviewDatabase,
  } = useLms();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<InstructorTab>('roster');
  const [searchQuery, setSearchQuery] = useState('');
  const [allProgress, setAllProgress] = useState<ModuleProgressRecord[]>([]);
  const [allAttempts, setAllAttempts] = useState<QuizAttemptRecord[]>([]);
  const [thresholdDraft, setThresholdDraft] = useState<number>(settings.quiz_pass_threshold);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setThresholdDraft(settings.quiz_pass_threshold);
  }, [settings.quiz_pass_threshold]);

  useEffect(() => {
    let active = true;
    if (!dataService) return;
    Promise.all([dataService.getAllModuleProgress(), dataService.getAllQuizAttempts()]).then(
      ([mp, qa]) => {
        if (!active) return;
        setAllProgress(mp);
        setAllAttempts(qa);
      }
    );
    return () => {
      active = false;
    };
  }, [dataService]);

  const managers = useMemo(
    () => allUsers.filter((u) => u.role === 'manager'),
    [allUsers]
  );

  const filteredManagers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return managers;
    return managers.filter(
      (m) =>
        m.full_name.toLowerCase().includes(q) ||
        m.job_title.toLowerCase().includes(q) ||
        m.department_name.toLowerCase().includes(q) ||
        m.username.toLowerCase().includes(q)
    );
  }, [managers, searchQuery]);

  const isLiveSupabase =
    connectionMode === 'supabase_proxy' || connectionMode === 'supabase_client';

  const handleToggleGlobalUnlock = async () => {
    setBusy(true);
    try {
      const nextValue = !settings.unlock_all_published_sessions;
      await updateSetting('unlock_all_published_sessions', nextValue);
      showToast(
        nextValue
          ? 'قفل تمامی جلسات منتشرشده برای همه ۳۰ مدیر باز شد.'
          : 'قفل مرحله‌ای جلسات (پیش‌نیاز جلسه ۱) مجدداً فعال شد.',
        'success'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveThreshold = async (e: React.FormEvent) => {
    e.preventDefault();
    const clamped = Math.max(40, Math.min(100, Number(thresholdDraft) || 70));
    setBusy(true);
    try {
      await updateSetting('quiz_pass_threshold', clamped);
      showToast(`حد نصاب قبولی آزمون روی ${toPersianDigits(clamped)}٪ ذخیره شد.`, 'success');
    } finally {
      setBusy(false);
    }
  };

  const handleCopySql = async () => {
    const ok = await copyToClipboard(SUPABASE_SCHEMA_SQL);
    showToast(ok ? 'کپی شد ✓' : 'خطا در کپی اسکریپت SQL.', ok ? 'success' : 'error');
  };

  const handleDownloadSql = () => {
    const blob = new Blob([SUPABASE_SCHEMA_SQL], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'supabase_schema.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('فایل supabase_schema.sql آماده دانلود شد.', 'success');
  };

  const handleResetPreview = async () => {
    setBusy(true);
    try {
      await resetPreviewDatabase();
      showToast('داده‌های پیش‌نمایش محلی به حالت اولیه بازنشانی شد.', 'info');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <section className="glass-surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setRoute({ view: 'dashboard' })}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به داشبورد دوره</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold">
            <Shield className="h-4 w-4" />
            <span>پنل راهبری مدرس (پایه مرحله ۱ — آماده اتصال ماژول‌های کامل مرحله ۴)</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-50">
            مدیریت دوره، قفل جلسات و پایگاه داده سی‌دلف
          </h1>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-2">
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
              isLiveSupabase
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                : 'bg-amber-950/50 border-amber-500/40 text-amber-300'
            }`}
          >
            <Database className="h-4 w-4 shrink-0" />
            <span>
              {isLiveSupabase
                ? connectionMode === 'supabase_proxy'
                  ? 'متصل به Supabase (پروکسی امن سرور)'
                  : 'متصل به Supabase (کلاینت مستقیم)'
                : 'حالت پیش‌نمایش محلی — آماده اتصال به Supabase'}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 tabular-nums">
            تعداد مدیران ثبت‌شده: {toPersianDigits(managers.length)} نفر
          </span>
        </div>
      </section>

      {/* Tabs */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/85 border border-slate-800">
          {(
            [
              { id: 'roster', label: 'فهرست ۳۰ مدیر و پایش اولیه', icon: Users },
              { id: 'settings', label: 'قفل جلسات و تنظیمات آزمون', icon: Settings },
              { id: 'schema', label: 'اسکریپت SQL پایگاه داده (۱۵ جدول)', icon: Database },
              { id: 'cms_hook', label: 'ماژول‌های مرحله ۴ (CMS و تحلیل)', icon: Shield },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Views */}
      {activeTab === 'roster' ? (
        <section className="glass-surface rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-100">
                فهرست ۳۰ مدیر و سرپرست شرکت خدمات دریایی و بندری سی‌دلف
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                رمز عبور پیش‌فرض مدیران: <span dir="ltr" className="font-mono text-sky-300">Seadulf@1405</span>
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی نام کاربری، سمت یا واحد..."
                className="w-full rounded-xl bg-slate-950 border border-slate-800 pr-9 pl-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">نام کاربری</th>
                  <th className="px-4 py-3 font-semibold">نام و سمت سازمانی</th>
                  <th className="px-4 py-3 font-semibold">واحد سازمانی</th>
                  <th className="px-4 py-3 font-semibold">بخش‌های جلسه ۱</th>
                  <th className="px-4 py-3 font-semibold">بهترین آزمون ۱</th>
                  <th className="px-4 py-3 font-semibold">زمان مطالعه</th>
                  <th className="px-4 py-3 font-semibold">آخرین ورود</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/35 tabular-nums">
                {filteredManagers.map((mgr, idx) => {
                  const s1Done = allProgress.filter(
                    (p) => p.user_id === mgr.id && p.session_number === 1 && p.is_completed
                  ).length;
                  const s1Attempts = allAttempts.filter(
                    (a) => a.user_id === mgr.id && a.session_number === 1
                  );
                  const bestS1 =
                    s1Attempts.length > 0 ? Math.max(...s1Attempts.map((a) => a.score)) : null;

                  return (
                    <tr key={mgr.id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 text-slate-500">{toPersianDigits(idx + 1)}</td>
                      <td className="px-4 py-3 font-mono text-sky-300" dir="ltr">
                        {mgr.username}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-100">{mgr.job_title}</p>
                        <p className="text-[11px] text-slate-400">{mgr.full_name}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{mgr.department_name}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            s1Done >= 4 ? 'text-emerald-400 font-semibold' : 'text-slate-300'
                          }
                        >
                          {toPersianDigits(s1Done)} از ۴
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {bestS1 !== null ? (
                          <span
                            className={
                              bestS1 >= settings.quiz_pass_threshold
                                ? 'text-emerald-400 font-semibold'
                                : 'text-amber-300'
                            }
                          >
                            {toPersianDigits(bestS1)}٪
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                        {formatStudyDuration(mgr.total_study_seconds)}
                      </td>
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                        {formatPersianDateTime(mgr.last_login)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : activeTab === 'settings' ? (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Global Session Unlock Control */}
          <div className="glass-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-100">
                  کنترل بازگشایی همگانی جلسات منتشرشده
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  به‌صورت پیش‌فرض، جلسه ۲ پس از تکمیل تمام بخش‌های جلسه ۱ و قبولی در آزمون باز
                  می‌شود. با فعال کردن این کلید (مثلاً هنگام کارگاه حضوری)، همه جلسات منتشرشده برای
                  کل مدیران آزاد می‌شوند.
                </p>
              </div>
              {settings.unlock_all_published_sessions ? (
                <Unlock className="h-6 w-6 text-emerald-400 shrink-0" />
              ) : (
                <Lock className="h-6 w-6 text-amber-400 shrink-0" />
              )}
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-950/60 border border-slate-800 p-4">
              <span className="text-xs font-semibold text-slate-200">
                وضعیت فعلی:{' '}
                <strong
                  className={
                    settings.unlock_all_published_sessions ? 'text-emerald-400' : 'text-amber-300'
                  }
                >
                  {settings.unlock_all_published_sessions
                    ? 'همه جلسات منتشرشده باز هستند'
                    : 'قفل پیش‌نیاز مرحله‌ای فعال است'}
                </strong>
              </span>

              <button
                type="button"
                disabled={busy}
                onClick={handleToggleGlobalUnlock}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  settings.unlock_all_published_sessions
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                }`}
              >
                {settings.unlock_all_published_sessions
                  ? 'بازگرداندن قفل مرحله‌ای'
                  : 'بازگشایی همه جلسات منتشرشده'}
              </button>
            </div>
          </div>

          {/* Quiz Threshold & Preview Reset */}
          <div className="glass-surface rounded-2xl p-6 space-y-5">
            <form onSubmit={handleSaveThreshold} className="space-y-3">
              <h2 className="text-base font-bold text-slate-100">حد نصاب قبولی آزمون‌ها</h2>
              <p className="text-xs text-slate-400">
                حداقل درصد نمره لازم برای عبور از آزمون هر جلسه و باز شدن جلسه بعدی (پیش‌فرض ۷۰٪).
              </p>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={thresholdDraft}
                  onChange={(e) => setThresholdDraft(Number(e.target.value))}
                  className="w-28 rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-slate-100 tabular-nums focus:border-sky-400 focus:outline-none"
                />
                <span className="text-sm text-slate-300">درصد</span>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2.5 cursor-pointer"
                >
                  ذخیره حد نصاب
                </button>
              </div>
            </form>

            {connectionMode === 'local_preview' && (
              <div className="pt-4 border-t border-slate-800 space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-200">
                  بازنشانی داده‌های پیش‌نمایش محلی
                </h3>
                <p className="text-xs text-slate-400">
                  تمام پیشرفت‌های آزمایشی ذخیره‌شده در مرورگر را به داده‌های نمونه اولیه بازمی‌گرداند.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResetPreview}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-rose-400/60 hover:text-rose-200 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>بازنشانی دیتابیس آزمایشی محلی</span>
                </button>
              </div>
            )}
          </div>
        </section>
      ) : activeTab === 'schema' ? (
        <section className="glass-surface rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-100">
                اسکریپت کامل ساخت ۱۵ جدول در Supabase (PostgreSQL)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                این اسکریپت را در بخش SQL Editor پروژه Supabase اجرا کنید و سپس کلیدهای{' '}
                <code className="text-sky-300 font-mono">SUPABASE_URL</code> و{' '}
                <code className="text-sky-300 font-mono">SUPABASE_ANON_KEY</code> را در Secrets وارد نمایید.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2.5 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>کپی اسکریپت SQL</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSql}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-sky-400/60 text-slate-200 font-semibold text-xs px-4 py-2.5 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>دانلود فایل .sql</span>
              </button>
            </div>
          </div>

          <pre
            dir="ltr"
            className="max-h-[460px] overflow-auto rounded-xl bg-slate-950 border border-slate-800 p-4 text-left text-xs font-mono text-sky-100/90 leading-relaxed"
          >
            {SUPABASE_SCHEMA_SQL}
          </pre>
        </section>
      ) : (
        <section className="glass-surface rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-100">
            ماژول‌های آماده اتصال در مراحل بعدی (Prompts 4 & 5)
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            ساختار داده‌ای و جداول هر یک از ماژول‌های زیر از همین مرحله در لایه سرویس داده و
            اسکریپت ۱۵ جدولی Supabase پیاده‌سازی شده‌اند تا بدون بازنویسی در مراحل بعدی متصل شوند:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: 'مدیریت فایل‌ها، آزمون و اطلاعیه‌ها (CMS)',
                desc: 'آپلود منابع در باکت course-files، انتشار اطلاعیه جدید و ویرایش پرسش‌های آزمون.',
              },
              {
                title: 'تصحیح تکالیف، حضوروغیاب و تحلیل گلوگاه‌ها',
                desc: 'نمره‌دهی به تکالیف مدیران، ثبت حضوروغیاب کارگاهی و گزارش تجمیعی ROI واحدها.',
              },
              {
                title: 'تنظیمات ۳ لوگو و چاپ گواهینامه رسمی',
                desc: 'بروزرسانی URL لوگوها در app_settings و خروجی چاپی/PDF کارنامه و گواهینامه.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 space-y-2"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>زیرساخت داده آماده</span>
                </div>
                <h3 className="text-sm font-bold text-slate-100">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
