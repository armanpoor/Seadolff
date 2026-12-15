import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  ChevronDown,
  Eye,
  EyeOff,
  LogOut,
  Menu,
  MonitorPlay,
  Shield,
  SlidersHorizontal,
  Wrench,
  X,
} from 'lucide-react';
import { BrandLogos } from './BrandLogos';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import { toPersianDigits } from '../utils/persian';

export const AppHeader: React.FC = () => {
  const {
    currentUser,
    userCluster,
    visibleSessions,
    settings,
    route,
    setRoute,
    presentationMode,
    setPresentationMode,
    openPresentation,
    setReportCardOpen,
    setInstructorGateOpen,
    instructorUnlockedForSession,
    instructorPreviewAsManager,
    setInstructorPreviewAsManager,
    logout,
  } = useLms();
  const { showToast } = useToast();

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen]);

  if (!currentUser) return null;

  const isInstructor =
    currentUser.role === 'instructor' || instructorUnlockedForSession;

  const handleGoDashboard = () => {
    setRoute({ view: 'dashboard' });
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  };

  const handleGoSession = (sessionNumber: number) => {
    setRoute({ view: 'session', sessionNumber });
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  };

  const handleOpenInstructor = () => {
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
    if (isInstructor) {
      setInstructorPreviewAsManager(false);
      setRoute({ view: 'instructor' });
    } else {
      setInstructorGateOpen(true);
    }
  };

  const handleOpenVisibilityControl = () => {
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
    setInstructorPreviewAsManager(false);
    setRoute({ view: 'instructor' });
    window.setTimeout(() => {
      document
        .getElementById('instructor-visibility-control')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const handleToggleManagerPreview = () => {
    const next = !instructorPreviewAsManager;
    setInstructorPreviewAsManager(next);
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
    if (next) {
      setRoute({ view: 'dashboard' });
      showToast('پیش‌نمایش دقیق صفحه مدیران فعال شد.', 'info');
    } else {
      showToast('بازگشت به نمای کامل مدرس.', 'info');
    }
  };

  const handleOpenReportCard = () => {
    setReportCardOpen(true);
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const handleTogglePresentation = () => {
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
    if (presentationMode) {
      setPresentationMode(false);
    } else {
      openPresentation();
    }
  };

  const handleLogout = () => {
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
    logout();
    showToast('با موفقیت از سامانه خارج شدید.', 'info');
  };

  // Show direct session links only when <= 4 visible sessions so header stays calm and uncluttered
  const inlineNavSessions = visibleSessions.length <= 4 ? visibleSessions : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090E1A]/95 backdrop-blur-md">
      {/* Slim Preview Mode Indicator for Instructor */}
      {isInstructor && instructorPreviewAsManager && (
        <div className="border-b border-sky-500/30 bg-sky-950/50 px-4 py-2">
          <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-sky-200">
              <Eye className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span>
                در حال مشاهده <strong className="text-sky-100">پیش‌نمایش دقیق دید مدیران</strong> —
                فقط روزها و جلسات فعال برای مدیران نمایش داده می‌شوند.
              </span>
            </div>
            <button
              type="button"
              onClick={handleToggleManagerPreview}
              className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-3 py-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>بازگشت به نمای مدرس</span>
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Zone 1: Compact 3-Logo Corporate Strip */}
          <button
            type="button"
            onClick={handleGoDashboard}
            className="flex items-center gap-2.5 text-right hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
            title="بازگشت به داشبورد دوره"
          >
            <BrandLogos variant="header" customLogos={settings.custom_logos} />
          </button>

          {/* Zone 2: Calm Primary Navigation (Strictly Visible Sessions Only) */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
            aria-label="ناوبری اصلی"
          >
            <button
              type="button"
              onClick={handleGoDashboard}
              className={`relative py-5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'dashboard'
                  ? 'text-slate-50 font-semibold'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <span>داشبورد</span>
              {route.view === 'dashboard' && (
                <span
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-400 rounded-full"
                  aria-hidden="true"
                />
              )}
            </button>

            {inlineNavSessions.map((session) => {
              const active =
                route.view === 'session' &&
                route.sessionNumber === session.session_number;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => handleGoSession(session.session_number)}
                  className={`relative py-5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'text-slate-50 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <span>جلسه {toPersianDigits(session.session_number)}</span>
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-400 rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}

            {isInstructor && !instructorPreviewAsManager && (
              <button
                type="button"
                onClick={handleOpenInstructor}
                className={`relative py-5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  route.view === 'instructor'
                    ? 'text-amber-300 font-semibold'
                    : 'text-slate-400 hover:text-amber-200'
                }`}
              >
                <span>پنل مدرس</span>
                {route.view === 'instructor' && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-amber-400 rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            )}
          </nav>

          {/* Zone 3: Manager Identity + Cluster Badge + Subtle Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Instructor Quick Visibility & Preview Controls */}
            {isInstructor && !instructorPreviewAsManager && (
              <div className="hidden xl:flex items-center gap-1.5 pl-2 border-l border-slate-800/80">
                <button
                  type="button"
                  onClick={handleOpenVisibilityControl}
                  className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 px-3 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap cursor-pointer"
                  title="مدیریت نمایش یا مخفی‌سازی روزها و جلسات برای مدیران"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>تنظیم دید مدیران</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleManagerPreview}
                  className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-slate-700/80 bg-[#111827] hover:border-sky-400/50 px-2.5 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
                  title="مشاهده دقیق صفحه از نگاه مدیران"
                >
                  <Eye className="h-3.5 w-3.5 text-sky-400" />
                  <span>دید مدیران</span>
                </button>
              </div>
            )}

            {/* Desktop Manager Identity + Cluster Badge */}
            <div className="hidden md:flex items-center gap-2.5">
              <div className="flex items-center gap-2 text-right">
                <span className="text-xs font-semibold text-slate-100 max-w-[130px] truncate">
                  {currentUser.full_name}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${userCluster.bgTintClass} ${userCluster.borderClass} ${userCluster.textClass}`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: userCluster.hexColor }}
                    aria-hidden="true"
                  />
                  <span>{userCluster.badgeText}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleOpenReportCard}
                className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-slate-800 bg-[#111827] hover:border-slate-700 px-3 text-xs font-medium text-slate-200 hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Award className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span>کارنامه من</span>
              </button>

              {/* Quiet Overflow Menu (Presentation, Workbench, Instructor, etc.) */}
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMoreMenuOpen((prev) => !prev)}
                  aria-expanded={moreMenuOpen}
                  aria-haspopup="menu"
                  aria-label="گزینه‌های بیشتر"
                  className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-800 bg-[#111827] hover:border-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-150 ${
                      moreMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {moreMenuOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 mt-2 w-64 rounded-xl border border-slate-800 bg-[#111827] shadow-2xl shadow-black/50 p-2 space-y-1 z-50"
                  >
                    <div className="px-3 py-2 border-b border-slate-800/80 space-y-0.5">
                      <p className="text-xs font-semibold text-slate-100 truncate">
                        {currentUser.full_name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {currentUser.department_name}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setRoute({ view: 'workbench' });
                        setMoreMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/70 transition-colors text-right cursor-pointer"
                    >
                      <Wrench className="h-4 w-4 text-sky-400 shrink-0" />
                      <span>ابزارهای سریع میز کار</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleTogglePresentation}
                      className="w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/70 transition-colors text-right cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <MonitorPlay className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>نمای ارائه کلاسی</span>
                      </span>
                      {presentationMode && (
                        <span className="text-[11px] text-sky-400 font-semibold">فعال</span>
                      )}
                    </button>

                    {isInstructor && (
                      <>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleOpenVisibilityControl}
                          className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-amber-200 hover:bg-slate-800/70 transition-colors text-right cursor-pointer"
                        >
                          <SlidersHorizontal className="h-4 w-4 text-amber-400 shrink-0" />
                          <span>تنظیم دید مدیران (مخفی/نمایش)</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleToggleManagerPreview}
                          className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-sky-200 hover:bg-slate-800/70 transition-colors text-right cursor-pointer"
                        >
                          {instructorPreviewAsManager ? (
                            <EyeOff className="h-4 w-4 text-sky-400 shrink-0" />
                          ) : (
                            <Eye className="h-4 w-4 text-sky-400 shrink-0" />
                          )}
                          <span>
                            {instructorPreviewAsManager
                              ? 'خروج از پیش‌نمایش دید مدیران'
                              : 'پیش‌نمایش دقیق دید مدیران'}
                          </span>
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleOpenInstructor}
                      className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/70 transition-colors text-right cursor-pointer"
                    >
                      <Shield className="h-4 w-4 text-amber-400 shrink-0" />
                      <span>
                        {isInstructor ? 'پنل فرماندهی مدرس' : 'ورود به پنل مدرس'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="خروج از سامانه"
                className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-slate-800 bg-[#111827] hover:border-rose-500/40 hover:text-rose-300 px-3 text-xs font-medium text-slate-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span>خروج</span>
              </button>
            </div>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg border border-slate-800 bg-[#111827] text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Clean Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0D1322] px-4 py-4 space-y-4">
          <div className="pb-3 border-b border-slate-800/80 space-y-1.5">
            <p className="text-sm font-semibold text-slate-100">{currentUser.full_name}</p>
            <p className="text-xs text-slate-400">{currentUser.department_name}</p>
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${userCluster.bgTintClass} ${userCluster.borderClass} ${userCluster.textClass}`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: userCluster.hexColor }}
              />
              <span>{userCluster.badgeText}</span>
            </span>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={handleGoDashboard}
              className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-right transition-colors ${
                route.view === 'dashboard'
                  ? 'bg-sky-500/15 text-sky-300 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <span>داشبورد دوره</span>
            </button>

            {visibleSessions.map((session) => {
              const active =
                route.view === 'session' &&
                route.sessionNumber === session.session_number;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => handleGoSession(session.session_number)}
                  className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-right transition-colors tabular-nums ${
                    active
                      ? 'bg-sky-500/15 text-sky-300 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <span>
                    جلسه {toPersianDigits(session.session_number)} — {session.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-800/80 space-y-1">
            <button
              type="button"
              onClick={handleOpenReportCard}
              className="w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 hover:bg-slate-800/60 text-right"
            >
              <Award className="h-4 w-4 text-sky-400" />
              <span>کارنامه من و گواهینامه</span>
            </button>

            {isInstructor && (
              <>
                <button
                  type="button"
                  onClick={handleOpenVisibilityControl}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm text-amber-200 hover:bg-slate-800/60 text-right"
                >
                  <SlidersHorizontal className="h-4 w-4 text-amber-400" />
                  <span>تنظیم دید مدیران</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleManagerPreview}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm text-sky-200 hover:bg-slate-800/60 text-right"
                >
                  <Eye className="h-4 w-4 text-sky-400" />
                  <span>
                    {instructorPreviewAsManager
                      ? 'بازگشت به نمای مدرس'
                      : 'پیش‌نمایش دید مدیران'}
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleOpenInstructor}
              className="w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm text-amber-300 hover:bg-slate-800/60 text-right"
            >
              <Shield className="h-4 w-4" />
              <span>{isInstructor ? 'پنل فرماندهی مدرس' : 'ورود به پنل مدرس'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm text-rose-300 hover:bg-rose-950/40 text-right"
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
