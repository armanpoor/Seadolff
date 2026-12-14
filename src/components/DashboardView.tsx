import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Globe,
  HardDrive,
  Lock,
  Megaphone,
  MonitorPlay,
  PlayCircle,
  Search,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  COURSE_INFO,
  ORG_UNITS,
  ORG_UNIT_MAP,
  SOFTWARE_MAP,
  SOFTWARE_SYSTEMS,
} from '../data/seadulfOrg';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import type { SessionRecord } from '../types/lms';
import { formatPersianDate, formatStudyDuration, toPersianDigits } from '../utils/persian';
import { ComingSoonModal } from './ComingSoonModal';

export const DashboardView: React.FC = () => {
  const {
    currentUser,
    sessions,
    announcements,
    kpis,
    settings,
    presentationMode,
    setRoute,
    evaluateSessionGate,
  } = useLms();
  const { showToast } = useToast();

  const [previewSession, setPreviewSession] = useState<SessionRecord | null>(null);
  const [orgDirectoryOpen, setOrgDirectoryOpen] = useState(false);
  const [unitSearch, setUnitSearch] = useState('');
  const [softwareFilter, setSoftwareFilter] = useState<'all' | 'online' | 'offline'>('all');

  const userUnit = currentUser ? ORG_UNIT_MAP[currentUser.department_id] : undefined;

  const userSoftwareList = useMemo(() => {
    const ids = currentUser?.software_stack_json ?? [];
    return ids.map((id) => SOFTWARE_MAP[id]).filter(Boolean);
  }, [currentUser]);

  const phase1Sessions = useMemo(() => sessions.filter((s) => s.phase === 1), [sessions]);
  const phase2Sessions = useMemo(() => sessions.filter((s) => s.phase === 2), [sessions]);

  const filteredOrgUnits = useMemo(() => {
    const q = unitSearch.trim().toLowerCase();
    if (!q) return ORG_UNITS;
    return ORG_UNITS.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.domain.toLowerCase().includes(q) ||
        u.parentDivision.toLowerCase().includes(q)
    );
  }, [unitSearch]);

  const filteredSoftware = useMemo(() => {
    if (softwareFilter === 'all') return SOFTWARE_SYSTEMS;
    return SOFTWARE_SYSTEMS.filter((sw) => sw.category === softwareFilter);
  }, [softwareFilter]);

  if (!currentUser) return null;

  const handleSessionClick = (session: SessionRecord) => {
    if (session.status === 'coming_soon') {
      setPreviewSession(session);
      return;
    }

    const gate = evaluateSessionGate(session.session_number);
    if (!gate.isUnlocked) {
      showToast(gate.lockReason || 'این جلسه هنوز قفل است.', 'warning');
      return;
    }

    setRoute({ view: 'session', sessionNumber: session.session_number });
  };

  const renderSessionCard = (session: SessionRecord) => {
    const gate = evaluateSessionGate(session.session_number);
    const isComingSoon = session.status === 'coming_soon';
    const isPublishedLocked = session.status === 'published' && !gate.isUnlocked;
    const isCompleted = gate.isCompleted;
    const isActiveInProgress = session.status === 'published' && gate.isUnlocked && !isCompleted;

    const statusConfig = isComingSoon
      ? {
          label: 'به‌زودی منتشر می‌شود',
          textClass: 'text-slate-400',
          borderClass: 'border-slate-800/90 hover:border-slate-700',
          Icon: Clock,
        }
      : isCompleted
      ? {
          label: 'تکمیل‌شده',
          textClass: 'text-emerald-400',
          borderClass: 'border-emerald-500/35 hover:border-emerald-400/60',
          Icon: CheckCircle2,
        }
      : isPublishedLocked
      ? {
          label: 'قفل‌شده',
          textClass: 'text-rose-400',
          borderClass: 'border-rose-500/30 hover:border-rose-400/50',
          Icon: Lock,
        }
      : {
          label: 'در حال مطالعه',
          textClass: 'text-sky-400',
          borderClass: 'border-sky-500/40 hover:border-sky-400/80',
          Icon: PlayCircle,
        };

    const StatusIcon = statusConfig.Icon;

    return (
      <article
        key={session.id}
        onClick={() => handleSessionClick(session)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSessionClick(session);
          }
        }}
        className={`group glass-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all duration-200 cursor-pointer ${statusConfig.borderClass}`}
      >
        <div className="space-y-3.5">
          {/* Clean Unboxed Metadata Header */}
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-400 tabular-nums">
              <span className="font-bold text-slate-100">
                جلسه {toPersianDigits(session.session_number)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{toPersianDigits(session.duration_minutes)} دقیقه</span>
            </div>

            <div className={`inline-flex items-center gap-1.5 font-semibold ${statusConfig.textClass}`}>
              <StatusIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{statusConfig.label}</span>
            </div>
          </div>

          <h3 className="text-base font-bold text-slate-50 leading-relaxed group-hover:text-sky-300 transition-colors">
            {session.title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-3">
            {session.summary}
          </p>

          {/* Key topics preview for Sessions 3-8 or Module count for Sessions 1-2 */}
          {isComingSoon ? (
            <ul className="space-y-1.5 pt-1 text-xs text-slate-300">
              {session.topics_json.slice(0, 4).map((topic, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-sky-400/90 tabular-nums shrink-0">
                    {toPersianDigits(idx + 1)}.
                  </span>
                  <span className="line-clamp-1">{topic}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-300 tabular-nums">
                <span>
                  پیشرفت بخش‌ها: {toPersianDigits(gate.completedModules)} از{' '}
                  {toPersianDigits(gate.totalModules)}
                </span>
                <span>
                  آزمون:{' '}
                  {gate.bestQuizScore !== null
                    ? `${toPersianDigits(gate.bestQuizScore)}٪`
                    : 'شرکت نشده'}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isCompleted ? 'bg-emerald-400' : 'bg-sky-400'
                  }`}
                  style={{
                    width: `${
                      gate.totalModules > 0
                        ? Math.round((gate.completedModules / gate.totalModules) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 pt-3 border-t border-slate-800/80">
          {isPublishedLocked && gate.lockReason ? (
            <p className="text-xs text-rose-300/90 leading-relaxed">{gate.lockReason}</p>
          ) : (
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <Target className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed line-clamp-2">
                <strong className="font-semibold text-emerald-300">دستاورد عینی: </strong>
                {session.outcome}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs font-semibold pt-1">
            <span
              className={
                isComingSoon
                  ? 'text-slate-400 group-hover:text-slate-200'
                  : isPublishedLocked
                  ? 'text-rose-300'
                  : 'text-sky-400 group-hover:text-sky-300'
              }
            >
              {isComingSoon
                ? 'مشاهده سرفصل و دستاورد جلسه'
                : isPublishedLocked
                ? 'نیازمند تکمیل پیش‌نیاز جلسه ۱'
                : isActiveInProgress
                ? 'ورود به محیط کارگاهی جلسه'
                : 'مرور محتوا و تمرین‌های جلسه'}
            </span>
            <ArrowLeft className="h-4 w-4 text-slate-400 group-hover:text-sky-300 group-hover:-translate-x-1 transition-all" />
          </div>
        </div>
      </article>
    );
  };

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Classroom Presentation Mode Indicator */}
      {presentationMode && (
        <div className="rounded-2xl border border-cyan-500/40 bg-cyan-950/40 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm text-cyan-100">
          <div className="flex items-center gap-2.5">
            <MonitorPlay className="h-5 w-5 text-cyan-300 shrink-0" />
            <span>
              <strong>نمای ارائه کلاسی فعال است</strong> — چیدمان آماده نمایش روی ویدئوپروژکتور
              کارگاه حضوری (ابزارهای اسلاید و چاپ در مرحله ۵ متصل می‌شوند).
            </span>
          </div>
          <span className="text-xs text-cyan-300">{COURSE_INFO.organizerAndInstructor}</span>
        </div>
      )}

      {/* Executive Welcome Hero */}
      <section className="glass-surface rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="text-sky-400 font-semibold">{COURSE_INFO.client}</span>
              <span aria-hidden="true">·</span>
              <span>{COURSE_INFO.organizerAndInstructor}</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-300/90">{COURSE_INFO.supporter}</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-50 leading-snug [text-wrap:balance]">
              {COURSE_INFO.courseTitle}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              خوش آمدید، <strong className="text-slate-100">{currentUser.full_name}</strong> (
              {currentUser.job_title} — {currentUser.department_name}). مسیر کارگاهی شما بر اساس
              نظام گزارش‌دهی ۶ لایه، حکمرانی داده و ساخت ابزار اختصاصی متصل به نکسوس تنظیم شده است.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setRoute({ view: 'session', sessionNumber: 1 })}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm px-5 py-3 transition-colors whitespace-nowrap cursor-pointer"
            >
              <PlayCircle className="h-4 w-4" />
              <span>ادامه جلسه اول</span>
            </button>
            {settings.unlock_all_published_sessions && (
              <span className="text-xs text-emerald-300 font-medium">
                قفل جلسات منتشرشده توسط مدرس باز شده است
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Live Announcements Banner */}
      {announcements.length > 0 && (
        <section aria-label="اطلاعیه‌های کارگاهی" className="space-y-3">
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className={`rounded-2xl border px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                ann.priority === 'important'
                  ? 'bg-sky-950/40 border-sky-500/35'
                  : 'bg-slate-900/65 border-slate-800'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <Megaphone
                  className={`h-5 w-5 mt-0.5 shrink-0 ${
                    ann.priority === 'important' ? 'text-sky-400' : 'text-amber-400'
                  }`}
                />
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        ann.priority === 'important' ? 'text-sky-300' : 'text-amber-300'
                      }`}
                    >
                      {ann.priority === 'important' ? 'اطلاعیه مهم کارگاه' : 'یادآوری امنیتی'}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-400">{formatPersianDate(ann.created_at)}</span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-100">{ann.title}</h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{ann.content}</p>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Manager 4-KPI Summary Strip */}
      <section aria-label="شاخص‌های عملکرد آموزشی مدیر" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Course Progress */}
        <div className="glass-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">پیشرفت کلی دوره</span>
            <TrendingUp className="h-4 w-4 text-sky-400" />
          </div>
          <div className="flex items-baseline justify-between gap-2 tabular-nums">
            <p className="text-2xl font-bold text-slate-50">
              {toPersianDigits(kpis.completedSessionsCount)} از{' '}
              {toPersianDigits(kpis.totalSessionsCount)}{' '}
              <span className="text-sm font-medium text-slate-400">جلسه</span>
            </p>
            <span className="text-sm font-semibold text-sky-400">
              {toPersianDigits(kpis.overallProgressPercent)}٪
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-sky-400 to-cyan-300 transition-all duration-500"
              style={{ width: `${Math.max(kpis.overallProgressPercent, 4)}%` }}
            />
          </div>
        </div>

        {/* KPI 2: Average Scores */}
        <div className="glass-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">میانگین نمرات آزمون‌ها و تکالیف</span>
            <Sparkles className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-slate-50 tabular-nums">
            {kpis.averageScorePercent !== null
              ? `${toPersianDigits(kpis.averageScorePercent)}٪`
              : 'در انتظار ثبت'}
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            حد نصاب قبولی آزمون‌ها: {toPersianDigits(settings.quiz_pass_threshold)}٪
          </p>
        </div>

        {/* KPI 3: Studied Resources */}
        <div className="glass-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">منابع و فایل‌های مطالعه‌شده</span>
            <FileText className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-slate-50 tabular-nums">
            {toPersianDigits(kpis.studiedFilesCount)}{' '}
            <span className="text-sm font-medium text-slate-400">
              از {toPersianDigits(kpis.totalPublishedFilesCount)} منبع
            </span>
          </p>
          <p className="text-xs text-slate-400">اسلایدها، چک‌لیست‌ها و کاربرگ‌های کارگاهی</p>
        </div>

        {/* KPI 4: Total Study Time */}
        <div className="glass-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">زمان کل حضور و مطالعه در سامانه</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-slate-50 tabular-nums">
            {formatStudyDuration(kpis.totalStudySeconds)}
          </p>
          <p className="text-xs text-slate-400">ثبت خودکار هنگام حضور فعال در جلسات</p>
        </div>
      </section>

      {/* 8-Session Course Roadmap */}
      <section aria-label="نقشه راه ۸ جلسه دوره" className="space-y-8">
        {/* Phase 1 */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800/90 pb-3">
            <div>
              <p className="text-xs font-semibold text-sky-400">فاز اول · جلسات ۱ تا ۳ (۶ ساعت)</p>
              <h2 className="text-lg sm:text-xl font-bold text-slate-50 mt-0.5">
                حکمرانی داده، مهندسی دستورالعمل اجرایی و گزارش‌دهی ۶ لایه
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              جلسات ۱ و ۲ منتشرشده · جلسه ۳ به‌زودی
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {phase1Sessions.map(renderSessionCard)}
          </div>
        </div>

        {/* Phase 2 */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800/90 pb-3">
            <div>
              <p className="text-xs font-semibold text-cyan-400">فاز دوم · جلسات ۴ تا ۸ (۱۰ ساعت)</p>
              <h2 className="text-lg sm:text-xl font-bold text-slate-50 mt-0.5">
                دستیار دانش سازمانی، ساخت اپلیکیشن اختصاصی مدیران و اتصال امن به نکسوس
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              ساخت ابزار اختصاصی هر واحد + Demo Day نهایی
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {phase2Sessions.map(renderSessionCard)}
          </div>
        </div>
      </section>

      {/* Manager Unit Profile & Seadulf 23 Units / 14 Software Systems Explorer */}
      <section className="glass-surface rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-sky-400 font-semibold">
              <Building2 className="h-4 w-4" />
              <span>پروفایل سازمانی واحد شما و نقشه سامانه‌های سی‌دلف</span>
            </div>
            <h2 className="text-lg font-bold text-slate-50">
              {userUnit ? userUnit.name : currentUser.department_name}
            </h2>
            {userUnit && (
              <p className="text-xs text-slate-400">
                زیرمجموعه: {userUnit.parentDivision} · قلمرو: {userUnit.domain}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOrgDirectoryOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 hover:border-sky-400/60 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-sky-400" />
            <span>
              {orgDirectoryOpen
                ? 'بستن نقشه کل ۲۳ واحد و ۱۴ سامانه'
                : 'مشاهده کل ۲۳ واحد و ۱۴ سامانه سی‌دلف'}
            </span>
          </button>
        </div>

        {/* Current User's Unit Summary & Software Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {userUnit && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-200">
                وظایف و خروجی‌های کلیدی واحد (کاندیدای هوشمندسازی)
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                {userUnit.keyDuties.map((duty, i) => (
                  <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="text-sky-400 font-bold tabular-nums shrink-0">
                      {toPersianDigits(i + 1)}.
                    </span>
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-slate-800/70">
                <p className="text-xs text-slate-400">
                  <strong className="text-slate-200">خروجی‌های اصلی: </strong>
                  {userUnit.primaryOutputs.join(' · ')}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-200">
              سامانه‌های مورد استفاده واحد شما (مرزبندی آنلاین و آفلاین)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {userSoftwareList.map((sw) => (
                <div
                  key={sw.id}
                  className="rounded-xl bg-slate-950/60 border border-slate-800/90 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-100">{sw.name}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${
                        sw.category === 'online' ? 'text-sky-400' : 'text-amber-300'
                      }`}
                    >
                      {sw.category === 'online' ? (
                        <>
                          <Globe className="h-3 w-3" /> آنلاین
                        </>
                      ) : (
                        <>
                          <HardDrive className="h-3 w-3" /> آفلاین
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {sw.integrationPattern}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expandable Complete 23-Unit & 14-Software Directory */}
        {orgDirectoryOpen && (
          <div className="pt-6 border-t border-slate-800 space-y-6">
            {/* 14 Software Ecosystem */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-cyan-400" />
                  <span>اکوسیستم ۱۴ سامانه واقعی شرکت سی‌دلف</span>
                </h3>
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
                  {(
                    [
                      { key: 'all', label: `همه (${toPersianDigits(14)})` },
                      { key: 'online', label: `آنلاین / تحت وب (${toPersianDigits(7)})` },
                      { key: 'offline', label: `آفلاین / تخصصی (${toPersianDigits(7)})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setSoftwareFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        softwareFilter === tab.key
                          ? 'bg-sky-500 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredSoftware.map((sw) => (
                  <div
                    key={sw.id}
                    className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-100">{sw.name}</span>
                      <span
                        className={`text-[11px] font-semibold ${
                          sw.category === 'online' ? 'text-sky-400' : 'text-amber-300'
                        }`}
                      >
                        {sw.category === 'online' ? 'آنلاین · قابل اتصال IT' : 'آفلاین · خروجی امن'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{sw.description}</p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{sw.securityNote}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 23 Official Units */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-slate-100">
                  فهرست ۲۳ واحد رسمی سازمانی سی‌دلف ({toPersianDigits(filteredOrgUnits.length)} واحد)
                </h3>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={unitSearch}
                    onChange={(e) => setUnitSearch(e.target.value)}
                    placeholder="جستجوی نام واحد یا حوزه..."
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 pr-9 pl-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredOrgUnits.map((unit, idx) => (
                  <div
                    key={unit.id}
                    className="rounded-xl bg-slate-950/50 border border-slate-800/80 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-100">
                        {toPersianDigits(idx + 1)}. {unit.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-sky-300/85">{unit.parentDivision}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{unit.domain}</p>
                    <p className="text-[11px] text-slate-500">
                      سامانه‌ها:{' '}
                      {unit.softwareIds
                        .map((id) => SOFTWARE_MAP[id]?.name)
                        .filter(Boolean)
                        .join('، ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <ComingSoonModal session={previewSession} onClose={() => setPreviewSession(null)} />
    </main>
  );
};
