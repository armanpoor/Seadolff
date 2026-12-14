import React, { useState } from 'react';
import {
  Award,
  LayoutDashboard,
  LogOut,
  Menu,
  MonitorPlay,
  Shield,
  X,
} from 'lucide-react';
import { BrandLogos } from './BrandLogos';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';

export const AppHeader: React.FC = () => {
  const {
    currentUser,
    settings,
    route,
    setRoute,
    presentationMode,
    setPresentationMode,
    setReportCardOpen,
    instructorUnlockedForSession,
    logout,
  } = useLms();
  const { showToast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const canAccessInstructor =
    currentUser.role === 'instructor' || instructorUnlockedForSession;

  const handleTogglePresentation = () => {
    const next = !presentationMode;
    setPresentationMode(next);
    showToast(
      next
        ? 'حالت نمای ارائه کلاسی فعال شد (آماده برای ابزارهای ارائه مرحله ۵).'
        : 'نمای ارائه کلاسی غیرفعال شد.',
      'info'
    );
  };

  const handleGoDashboard = () => {
    setRoute({ view: 'dashboard' });
    setMobileMenuOpen(false);
  };

  const handleGoInstructor = () => {
    setRoute({ view: 'instructor' });
    setMobileMenuOpen(false);
  };

  const handleOpenReportCard = () => {
    setReportCardOpen(true);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    showToast('با موفقیت از سامانه خارج شدید.', 'info');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#0B1120]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Zone 1: Brand 3-Logo Strip */}
          <button
            type="button"
            onClick={handleGoDashboard}
            className="flex items-center gap-3 text-right hover:opacity-95 transition-opacity shrink-0 cursor-pointer"
            title="بازگشت به داشبورد دوره"
          >
            <BrandLogos variant="header" customLogos={settings.custom_logos} />
          </button>

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-300"
            aria-label="ناوبری اصلی"
          >
            <button
              type="button"
              onClick={handleGoDashboard}
              className={`inline-flex items-center gap-1.5 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'dashboard'
                  ? 'border-sky-400 text-sky-300'
                  : 'border-transparent hover:text-slate-100'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>داشبورد دوره</span>
            </button>

            <button
              type="button"
              onClick={handleOpenReportCard}
              className="inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="h-4 w-4" />
              <span>کارنامه من</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePresentation}
              className={`inline-flex items-center gap-1.5 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                presentationMode
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent hover:text-slate-100'
              }`}
              aria-pressed={presentationMode}
            >
              <MonitorPlay className="h-4 w-4" />
              <span>نمای ارائه کلاسی</span>
            </button>

            {canAccessInstructor && (
              <button
                type="button"
                onClick={handleGoInstructor}
                className={`inline-flex items-center gap-1.5 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  route.view === 'instructor'
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-amber-300/90 hover:text-amber-200'
                }`}
              >
                <Shield className="h-4 w-4" />
                <span>پنل مدرس</span>
              </button>
            )}
          </nav>

          {/* Zone 3: User Identity & Logout */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex flex-col items-end text-left max-w-[230px]">
              <span className="text-xs font-semibold text-slate-100 truncate max-w-full">
                {currentUser.full_name}
              </span>
              <span className="text-[11px] text-slate-400 truncate max-w-full">
                {currentUser.job_title} · {currentUser.department_name}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 hover:border-rose-500/50 hover:text-rose-200 px-3 py-2 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 p-2 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#0B1120]/98 px-4 py-4 space-y-3">
          <div className="rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2.5">
            <p className="text-sm font-semibold text-slate-100">{currentUser.full_name}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              {currentUser.job_title} · {currentUser.department_name}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={handleGoDashboard}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-right ${
                route.view === 'dashboard'
                  ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                  : 'text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>داشبورد دوره</span>
            </button>

            <button
              type="button"
              onClick={handleOpenReportCard}
              className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800/70 text-right"
            >
              <Award className="h-4 w-4 text-sky-400" />
              <span>کارنامه من</span>
            </button>

            <button
              type="button"
              onClick={() => {
                handleTogglePresentation();
                setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-right ${
                presentationMode
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <MonitorPlay className="h-4 w-4" />
              <span>نمای ارائه کلاسی ({presentationMode ? 'فعال' : 'غیرفعال'})</span>
            </button>

            {canAccessInstructor && (
              <button
                type="button"
                onClick={handleGoInstructor}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-right ${
                  route.view === 'instructor'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'text-amber-300 hover:bg-slate-800/70'
                }`}
              >
                <Shield className="h-4 w-4" />
                <span>پنل مدرس</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-950/50 text-right"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج از سامانه</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
