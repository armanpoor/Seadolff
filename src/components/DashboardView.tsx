import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Lock,
  Megaphone,
  MonitorPlay,
  PlayCircle,
  Printer,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  X,
} from 'lucide-react';
import {
  COURSE_INFO,
  ORG_UNIT_MAP,
  SOFTWARE_MAP,
  TRAINING_DAYS,
} from '../data/seadulfOrg';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import type { SessionRecord } from '../types/lms';
import { formatPersianDate, toPersianDigits } from '../utils/persian';
import { LiveClassroomPollWidget } from './executive/LiveClassroomPollWidget';

const PHASE0_STORAGE_KEY = 'seadulf_phase0_readiness_v1';

interface Phase0State {
  dismissed: boolean;
  checks: {
    aiAccess: boolean;
    clusterFolder: boolean;
    bottleneckForm: boolean;
  };
}

const DEFAULT_PHASE0: Phase0State = {
  dismissed: false,
  checks: {
    aiAccess: false,
    clusterFolder: false,
    bottleneckForm: false,
  },
};

function loadPhase0State(): Phase0State {
  try {
    const raw = window.localStorage.getItem(PHASE0_STORAGE_KEY);
    if (!raw) return DEFAULT_PHASE0;
    const parsed = JSON.parse(raw) as Partial<Phase0State>;
    return {
      dismissed: Boolean(parsed.dismissed),
      checks: {
        aiAccess: Boolean(parsed.checks?.aiAccess),
        clusterFolder: Boolean(parsed.checks?.clusterFolder),
        bottleneckForm: Boolean(parsed.checks?.bottleneckForm),
      },
    };
  } catch {
    return DEFAULT_PHASE0;
  }
}

export const DashboardView: React.FC = () => {
  const {
    currentUser,
    userCluster,
    sessions,
    visibleSessions,
    getSessionVisibility,
    settings,
    announcements,
    kpis,
    activeLivePoll,
    instructorUnlockedForSession,
    instructorPreviewAsManager,
    setInstructorPreviewAsManager,
    setRoute,
    setReportCardOpen,
    openPresentation,
    triggerHandoutPrint,
    evaluateSessionGate,
  } = useLms();
  const { showToast } = useToast();

  const [phase0, setPhase0] = useState<Phase0State>(() => loadPhase0State());
  const [phase0Expanded, setPhase0Expanded] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const isInstructor =
    currentUser?.role === 'instructor' || instructorUnlockedForSession;
  const showInstructorHelper = isInstructor && !instructorPreviewAsManager;

  const userUnit = currentUser
    ? ORG_UNIT_MAP[currentUser.department_id]
    : undefined;

  const userSoftwareList = useMemo(() => {
    const ids = currentUser?.software_stack_json ?? [];
    return ids.map((id) => SOFTWARE_MAP[id]).filter(Boolean);
  }, [currentUser]);

  // Group strictly VISIBLE sessions under their Training Day headers
  const visibleDayGroups = useMemo(() => {
    return TRAINING_DAYS.map((day) => {
      const daySessions = visibleSessions.filter((s) =>
        day.sessionNumbers.includes(s.session_number)
      );
      return { day, sessions: daySessions };
    }).filter((group) => group.sessions.length > 0);
  }, [visibleSessions]);

  // Determine the single clearest active session for the Hero Card
  const activeSessionFocus = useMemo(() => {
    for (const s of visibleSessions) {
      const gate = evaluateSessionGate(s.session_number);
      if (gate.isUnlocked && !gate.isCompleted) {
        return { session: s, gate };
      }
    }
    const unlockedFallback = visibleSessions.find(
      (s) => evaluateSessionGate(s.session_number).isUnlocked
    );
    const chosen = unlockedFallback ?? visibleSessions[0] ?? null;
    return chosen
      ? { session: chosen, gate: evaluateSessionGate(chosen.session_number) }
      : null;
  }, [visibleSessions, evaluateSessionGate]);

  // Count how many sessions are currently visible to managers (for instructor helper strip)
  const managerVisibleCount = useMemo(() => {
    return sessions.filter(
      (s) =>
        (settings.visibility_config.session_visibility[s.session_number] ??
          'hidden') !== 'hidden'
    ).length;
  }, [sessions, settings.visibility_config]);

  if (!currentUser) return null;

  const savePhase0 = (next: Phase0State) => {
    setPhase0(next);
    try {
      window.localStorage.setItem(PHASE0_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const togglePhase0Check = (key: keyof Phase0State['checks']) => {
    savePhase0({
      ...phase0,
      checks: {
        ...phase0.checks,
        [key]: !phase0.checks[key],
      },
    });
  };

  const dismissPhase0 = () => {
    savePhase0({ ...phase0, dismissed: true });
  };

  const phase0CheckedCount = [
    phase0.checks.aiAccess,
    phase0.checks.clusterFolder,
    phase0.checks.bottleneckForm,
  ].filter(Boolean).length;

  const showPhase0Strip =
    settings.visibility_config.feature_visibility.show_phase0_checklist &&
    !phase0.dismissed;

  const activeDayMeta = activeSessionFocus
    ? TRAINING_DAYS.find((d) =>
        d.sessionNumbers.includes(activeSessionFocus.session.session_number)
      )
    : TRAINING_DAYS[0];

  const handleOpenSession = (session: SessionRecord) => {
    const gate = evaluateSessionGate(session.session_number);
    if (!gate.isUnlocked) {
      showToast(gate.lockReason || 'این جلسه هنوز برای ورود باز نشده است.', 'warning');
      return;
    }
    setRoute({ view: 'session', sessionNumber: session.session_number });
  };

  const handleGoVisibilityControl = () => {
    setRoute({ view: 'instructor' });
    window.setTimeout(() => {
      document
        .getElementById('instructor-visibility-control')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* ========================================================================
          INSTRUCTOR QUIET STATUS STRIP (Only visible to instructor outside preview)
         ======================================================================== */}
      {showInstructorHelper && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-950/15 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-100">
            <SlidersHorizontal className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              نمای مدرس: شما همه <strong className="tabular-nums">{toPersianDigits(sessions.length)} جلسه</strong> را
              می‌بینید؛ در حال حاضر{' '}
              <strong className="text-amber-300 tabular-nums">
                {toPersianDigits(managerVisibleCount)} جلسه
              </strong>{' '}
              برای مدیران قابل مشاهده است.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGoVisibilityControl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/35 px-3 py-1.5 font-semibold text-amber-200 transition-colors cursor-pointer"
            >
              <span>تنظیم دید مدیران</span>
            </button>
            <button
              type="button"
              onClick={() => setInstructorPreviewAsManager(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B111E] hover:border-sky-400/50 px-3 py-1.5 font-medium text-slate-200 transition-colors cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-sky-400" />
              <span>پیش‌نمایش دید مدیران</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================
          COMPACT COLLAPSIBLE PHASE 0 READINESS STRIP (Dismissible)
         ======================================================================== */}
      {showPhase0Strip && (
        <section
          aria-label="آمادگی پیش از شروع"
          className="rounded-xl border border-slate-800/90 bg-[#111827]/90 overflow-hidden"
        >
          <div className="px-5 py-3.5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setPhase0Expanded((prev) => !prev)}
              aria-expanded={phase0Expanded}
              className="flex flex-wrap items-center gap-2.5 text-right flex-1 min-w-0 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-sky-400 shrink-0" />
              <span className="text-sm font-semibold text-slate-100">
                آمادگی پیش از شروع (فاز صفر)
              </span>
              <span className="text-xs text-slate-400 tabular-nums">
                · {toPersianDigits(phase0CheckedCount)} از {toPersianDigits(3)} مورد آماده
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 mr-auto sm:mr-2">
                <span>{phase0Expanded ? 'بستن فهرست' : 'بررسی سریع'}</span>
                {phase0Expanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={dismissPhase0}
              title="دیگر نمایش نده"
              aria-label="بستن نوار آمادگی"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-200 hover:bg-slate-800/70 transition-colors shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {phase0Expanded && (
            <div className="border-t border-slate-800/80 px-5 py-4 grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#0B111E]/60">
              {(
                [
                  {
                    key: 'aiAccess' as const,
                    title: 'دسترسی پایدار به ابزار AI',
                    desc: 'مرورگر و حساب چت هوشمند روی لپ‌تاپ یا موبایل آماده است.',
                  },
                  {
                    key: 'clusterFolder' as const,
                    title: 'پوشه فایل تمرینی ناشناس‌شده',
                    desc: `فایل نمونه ${userCluster.shortTitle} بدون نام اشخاص و کد محرمانه.`,
                  },
                  {
                    key: 'bottleneckForm' as const,
                    title: 'فرم ۳ دقیقه‌ای گلوگاه واحد',
                    desc: 'یک کار زمان‌بر تکراری واحد خود را برای تمرین در نظر گرفته‌اید.',
                  },
                ] as const
              ).map((item) => {
                const checked = phase0.checks[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => togglePhase0Check(item.key)}
                    className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-right transition-colors cursor-pointer ${
                      checked
                        ? 'border-emerald-500/35 bg-emerald-950/20'
                        : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p
                        className={`text-xs font-semibold ${
                          checked ? 'text-emerald-200 line-through' : 'text-slate-100'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ========================================================================
          SINGLE FOCAL HERO CARD: «گام فعلی شما»
         ======================================================================== */}
      <section aria-label="گام فعلی شما">
        <div className="exec-surface rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-sky-400">گام فعلی شما</span>
                {activeDayMeta && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{activeDayMeta.title}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className={userCluster.textClass}>{userCluster.badgeText}</span>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-slate-50 leading-snug [text-wrap:balance]">
                {activeSessionFocus
                  ? `جلسه ${toPersianDigits(activeSessionFocus.session.session_number)}: ${activeSessionFocus.session.title}`
                  : `خوش آمدید، ${currentUser.full_name}`}
              </h1>

              <p className="text-[15px] text-slate-300 leading-7">
                {activeSessionFocus
                  ? activeSessionFocus.session.summary
                  : 'جلسات آموزشی به‌زودی توسط مدرس دوره برای شما فعال خواهد شد.'}
              </p>
            </div>

            {/* Single Primary CTA */}
            {activeSessionFocus && (
              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenSession(activeSessionFocus.session)}
                  className="inline-flex items-center justify-center gap-2.5 h-12 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm px-6 transition-colors whitespace-nowrap cursor-pointer shadow-lg shadow-sky-500/15"
                >
                  <PlayCircle className="h-4.5 w-4.5 shrink-0" />
                  <span>ورود به جلسه فعال</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReportCardOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-sky-300 transition-colors cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>مشاهده کارنامه و پیشرفت</span>
                </button>
              </div>
            )}
          </div>

          {/* Slim Progress Indicator (Computed strictly against currently visible sessions) */}
          <div className="pt-5 border-t border-slate-800/80 space-y-2 tabular-nums">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-300 font-medium">
                پیشرفت شما در جلسات فعال فعلی:{' '}
                <strong className="text-slate-50">
                  {toPersianDigits(kpis.completedSessionsCount)} از{' '}
                  {toPersianDigits(kpis.totalSessionsCount)} جلسه
                </strong>
                {kpis.averageScorePercent !== null && (
                  <span className="text-slate-400">
                    {' '}
                    · میانگین آزمون: {toPersianDigits(kpis.averageScorePercent)}٪
                  </span>
                )}
              </span>
              <span className="font-semibold text-sky-400">
                {toPersianDigits(kpis.overallProgressPercent)}٪
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-500"
                style={{ width: `${kpis.overallProgressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          LIVE CLASSROOM POLL (Only appears when instructor activates a live poll)
         ======================================================================== */}
      {activeLivePoll && (
        <section aria-label="نظرسنجی زنده کلاسی" className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
            <Radio className="h-4 w-4" />
            <span>نظرسنجی زنده کلاسی فعال است</span>
          </div>
          <LiveClassroomPollWidget />
        </section>
      )}

      {/* ========================================================================
          VISIBLE TRAINING DAYS & SESSIONS ONLY (Zero Hidden-Day Clutter!)
         ======================================================================== */}
      <section aria-label="جلسات فعال دوره" className="space-y-8">
        {visibleDayGroups.length === 0 ? (
          <div className="exec-surface rounded-2xl p-10 text-center space-y-2">
            <Clock className="h-6 w-6 text-slate-500 mx-auto" />
            <p className="text-base font-semibold text-slate-200">
              در حال حاضر جلسه‌ای برای نمایش فعال نشده است
            </p>
            <p className="text-sm text-slate-400">
              به‌محض آغاز کلاس و فعال‌سازی روز اول توسط مدرس، جلسات شما در همین بخش ظاهر می‌شوند.
            </p>
          </div>
        ) : (
          visibleDayGroups.map(({ day, sessions: daySessions }) => (
            <div key={day.dayNumber} className="space-y-4">
              {/* Calm Day Header */}
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-slate-800/70 pb-3">
                <div className="space-y-0.5">
                  <h2 className="text-base sm:text-lg font-bold text-slate-50">
                    {day.label}: {day.title}
                  </h2>
                  <p className="text-xs text-slate-400">{day.subtitle}</p>
                </div>
                <span className="text-xs text-slate-500 tabular-nums shrink-0">
                  {toPersianDigits(daySessions.length)} جلسه · هر جلسه ۶۰ دقیقه مفید
                </span>
              </div>

              {/* Clean 2-Column Session Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {daySessions.map((session) => {
                  const gate = evaluateSessionGate(session.session_number);
                  const vis = getSessionVisibility(session.session_number);
                  const isLocked = !gate.isUnlocked;
                  const isCompleted = gate.isCompleted;
                  const pct =
                    gate.totalModules > 0
                      ? Math.round((gate.completedModules / gate.totalModules) * 100)
                      : 0;

                  return (
                    <article
                      key={session.id}
                      onClick={() => handleOpenSession(session)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenSession(session);
                        }
                      }}
                      className={`group exec-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors cursor-pointer ${
                        isLocked
                          ? 'opacity-80 hover:border-slate-700'
                          : 'hover:border-sky-500/45'
                      }`}
                    >
                      <div className="space-y-3.5">
                        {/* Quiet Top Metadata */}
                        <div className="flex items-center justify-between gap-3 text-xs tabular-nums">
                          <div className="flex items-center gap-2 text-slate-400">
                            <span className="font-semibold text-slate-200">
                              جلسه {toPersianDigits(session.session_number)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{toPersianDigits(session.duration_minutes)} دقیقه</span>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 font-medium ${
                              isCompleted
                                ? 'text-emerald-400'
                                : isLocked
                                ? 'text-amber-300'
                                : 'text-sky-400'
                            }`}
                          >
                            {isCompleted ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>تکمیل‌شده</span>
                              </>
                            ) : isLocked ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                <span>
                                  {vis === 'locked_preview' ? 'به‌زودی باز می‌شود' : 'قفل‌شده'}
                                </span>
                              </>
                            ) : (
                              <>
                                <PlayCircle className="h-3.5 w-3.5" />
                                <span>آماده ورود</span>
                              </>
                            )}
                          </span>
                        </div>

                        {/* Session Title & Crisp Summary */}
                        <div className="space-y-2">
                          <h3 className="text-base sm:text-[17px] font-bold text-slate-50 leading-relaxed group-hover:text-sky-300 transition-colors">
                            {session.title}
                          </h3>
                          <p className="text-sm text-slate-400 leading-7 line-clamp-2">
                            {session.summary}
                          </p>
                        </div>

                        {/* 3-Step Progress Strip */}
                        {!isLocked && (
                          <div className="space-y-1.5 pt-1 tabular-nums">
                            <div className="flex items-center justify-between text-xs text-slate-400">
                              <span>
                                گام‌ها: {toPersianDigits(gate.completedModules)} از{' '}
                                {toPersianDigits(gate.totalModules)}
                              </span>
                              <span>
                                آزمون:{' '}
                                {gate.bestQuizScore !== null
                                  ? `${toPersianDigits(gate.bestQuizScore)}٪`
                                  : 'در انتظار'}
                              </span>
                            </div>
                            <div className="h-1 w-full rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isCompleted ? 'bg-emerald-400' : 'bg-sky-400'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Clean Card Footer */}
                      <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                            isLocked
                              ? 'text-slate-500'
                              : 'text-sky-400 group-hover:text-sky-300'
                          }`}
                        >
                          <span>
                            {isLocked
                              ? 'منتظر بازگشایی توسط مدرس'
                              : isCompleted
                              ? 'مرور و فایل‌های جلسه'
                              : 'ورود به جلسه'}
                          </span>
                          {!isLocked && (
                            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
                          )}
                        </span>

                        {!isLocked &&
                          (session.session_number === 1 || session.session_number === 2) && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  triggerHandoutPrint(session.session_number);
                                }}
                                title="چاپ / دانلود جزوه PDF جلسه"
                                className="inline-flex items-center gap-1 h-8 rounded-lg border border-slate-800 bg-[#0B111E] hover:border-slate-700 px-2.5 text-xs text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                              >
                                <Printer className="h-3.5 w-3.5 text-slate-400" />
                                <span>جزوه</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openPresentation(session.session_number);
                                }}
                                title="نمای ارائه کلاسی"
                                className="inline-flex items-center gap-1 h-8 rounded-lg border border-slate-800 bg-[#0B111E] hover:border-slate-700 px-2.5 text-xs text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                              >
                                <MonitorPlay className="h-3.5 w-3.5 text-slate-400" />
                                <span>ارائه</span>
                              </button>
                            </div>
                          )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>

      {/* ========================================================================
          QUIET COLLAPSIBLE DETAILS: Announcements & Your Cluster Desk Info
         ======================================================================== */}
      <section className="exec-surface rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setDetailsOpen((prev) => !prev)}
          aria-expanded={detailsOpen}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-slate-800/25 transition-colors cursor-pointer"
        >
          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <Megaphone className="h-4 w-4 text-sky-400 shrink-0" />
            <span className="font-semibold text-slate-200">
              اطلاعیه‌های دوره و مشخصات میز خوشه‌ای شما
            </span>
            {announcements.length > 0 && (
              <span className="text-xs text-slate-400 tabular-nums">
                · {toPersianDigits(announcements.length)} اطلاعیه
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
            <span>{detailsOpen ? 'بستن' : 'مشاهده'}</span>
            {detailsOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {detailsOpen && (
          <div className="border-t border-slate-800/80 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 bg-[#0B111E]/50">
            {/* Cluster & Unit Summary */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-100">
                  میز خوشه‌ای شما: {userCluster.name}
                </h3>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${userCluster.bgTintClass} ${userCluster.borderClass} ${userCluster.textClass}`}
                >
                  {userCluster.badgeText}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {userCluster.description}
              </p>
              <div className="text-xs text-slate-400 space-y-1.5 pt-2 border-t border-slate-800/70">
                <p>
                  <strong className="text-slate-200">واحد سازمانی شما:</strong>{' '}
                  {userUnit ? userUnit.name : currentUser.department_name}
                </p>
                <p>
                  <strong className="text-slate-200">سامانه‌های اصلی میز:</strong>{' '}
                  {userSoftwareList.length > 0
                    ? userSoftwareList.map((sw) => sw.name).join('، ')
                    : userCluster.systemsSummary}
                </p>
                <p>
                  <strong className="text-slate-200">ساختار دوره:</strong>{' '}
                  {COURSE_INFO.durationLabel}
                </p>
              </div>
            </div>

            {/* Announcements */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-100">اطلاعیه‌های مدرس</h3>
              {announcements.length === 0 ? (
                <p className="text-xs text-slate-400">
                  اطلاعیه‌ای ثبت نشده است.
                </p>
              ) : (
                <div className="space-y-3">
                  {announcements.slice(0, 3).map((ann) => (
                    <div
                      key={ann.id}
                      className="rounded-xl border border-slate-800/80 bg-[#111827] p-4 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span
                          className={
                            ann.priority === 'important'
                              ? 'text-sky-400 font-semibold'
                              : 'text-amber-300 font-semibold'
                          }
                        >
                          {ann.priority === 'important'
                            ? 'اطلاعیه مهم'
                            : 'یادآوری امنیتی'}
                        </span>
                        <span>{formatPersianDate(ann.created_at)}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-100">{ann.title}</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {ann.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
