import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Code2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  MessageSquare,
  MonitorPlay,
  Printer,
  Send,
  Sparkles,
  Target,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import { useSessionTimeTracker } from '../hooks/useSessionTimeTracker';
import { TRAINING_DAYS } from '../data/seadulfOrg';
import { SESSION_WRAPUP_META } from '../data/curriculumContent';
import { Session1Workspace } from './sessions/Session1Workspace';
import { Session2Workspace } from './sessions/Session2Workspace';
import { Session3To8Workspace } from './sessions/Session3To8Workspace';
import { SessionQuizView } from './SessionQuizView';
import { LiveClassroomPollWidget } from './executive/LiveClassroomPollWidget';
import type {
  AssignmentRecord,
  DiscussionRecord,
  QuizAttemptRecord,
  QuizQuestionRecord,
  SessionFileRecord,
} from '../types/lms';
import {
  formatPersianDate,
  formatPersianDateTime,
  formatStudyDuration,
  toPersianDigits,
} from '../utils/persian';

interface SessionWorkspaceProps {
  sessionNumber: number;
}

type ActivePane = 'step1' | 'step2' | 'step3' | 'assignment' | 'discussions';

export const SessionWorkspace: React.FC<SessionWorkspaceProps> = ({
  sessionNumber,
}) => {
  const {
    currentUser,
    userCluster,
    allUsers,
    sessions,
    visibleSessions,
    dataService,
    settings,
    moduleProgress,
    fileViews,
    sessionTimeLogs,
    quizAttempts,
    assignmentSubmissions,
    activeLivePoll,
    activeTrack,
    setActiveTrack,
    instructorUnlockedForSession,
    instructorPreviewAsManager,
    setRoute,
    setReportCardOpen,
    openCertificateModal,
    openPresentation,
    triggerHandoutPrint,
    evaluateSessionGate,
    toggleModule,
    recordFileAction,
    submitQuiz,
    submitAssignment,
  } = useLms();
  const { showToast } = useToast();

  // Active 30-second heartbeat tracker (pauses automatically when browser tab is hidden)
  useSessionTimeTracker(sessionNumber);

  const [activePane, setActivePane] = useState<ActivePane>('step1');
  const [pollOpen, setPollOpen] = useState(false);
  const [files, setFiles] = useState<SessionFileRecord[]>([]);
  const [questions, setQuestions] = useState<QuizQuestionRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [discussions, setDiscussions] = useState<DiscussionRecord[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [latestAttempt, setLatestAttempt] = useState<QuizAttemptRecord | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // Assignment state
  const [assignmentText, setAssignmentText] = useState('');
  const [assignmentFileName, setAssignmentFileName] = useState('');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);

  // Discussion state
  const [newMessage, setNewMessage] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [postingMessage, setPostingMessage] = useState(false);

  const session = useMemo(
    () => sessions.find((s) => s.session_number === sessionNumber) ?? null,
    [sessions, sessionNumber]
  );

  const dayMeta = useMemo(
    () =>
      TRAINING_DAYS.find((d) => d.sessionNumbers.includes(sessionNumber)) ??
      TRAINING_DAYS[0],
    [sessionNumber]
  );

  const gate = evaluateSessionGate(sessionNumber);
  const sessionTimeSpent = useMemo(
    () =>
      sessionTimeLogs.find((t) => t.session_number === sessionNumber)
        ?.seconds_spent ?? 0,
    [sessionTimeLogs, sessionNumber]
  );

  const userMap = useMemo(
    () => new Map(allUsers.map((u) => [u.id, u])),
    [allUsers]
  );

  useEffect(() => {
    setActivePane('step1');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [sessionNumber]);

  useEffect(() => {
    let active = true;
    if (!dataService) return;
    setLoadingData(true);
    setSelectedAnswers({});
    setLatestAttempt(null);

    Promise.all([
      dataService.getSessionFiles(sessionNumber),
      dataService.getQuizQuestions(sessionNumber),
      dataService.getAssignments(sessionNumber),
      dataService.getDiscussions(sessionNumber),
    ])
      .then(([fileList, qList, asgList, discList]) => {
        if (!active) return;
        setFiles(fileList);
        setQuestions(qList);
        setAssignments(asgList);
        setDiscussions(discList);
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [dataService, sessionNumber]);

  useEffect(() => {
    const existingSub = assignments[0]
      ? assignmentSubmissions.find((s) => s.assignment_id === assignments[0].id)
      : undefined;
    setAssignmentText(existingSub?.text_answer ?? '');
    setAssignmentFileName(existingSub?.file_name ?? '');
  }, [assignments, assignmentSubmissions]);

  if (!currentUser || !session) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center space-y-4">
        <p className="text-slate-300">جلسه درخواستی یافت نشد.</p>
        <button
          type="button"
          onClick={() => setRoute({ view: 'dashboard' })}
          className="rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm px-5 py-2.5 cursor-pointer"
        >
          بازگشت به داشبورد
        </button>
      </main>
    );
  }

  const isInstructorViewingAll =
    (currentUser.role === 'instructor' || instructorUnlockedForSession) &&
    !instructorPreviewAsManager;

  // Enforce visibility gate if a manager navigates directly to a hidden/locked session
  if (!gate.isUnlocked && !isInstructorViewingAll) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <div className="exec-surface rounded-2xl p-8 space-y-4">
          <p className="text-base font-bold text-slate-100">
            جلسه {toPersianDigits(sessionNumber)} هنوز برای ورود فعال نشده است
          </p>
          <p className="text-sm text-slate-400">
            {gate.lockReason ||
              'به‌محض بازگشایی این جلسه توسط مدرس دوره، دسترسی شما به آن فعال می‌شود.'}
          </p>
          <button
            type="button"
            onClick={() => setRoute({ view: 'dashboard' })}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm px-5 py-2.5 cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت به داشبورد</span>
          </button>
        </div>
      </main>
    );
  }

  const step1Id = `s${sessionNumber}_step1`;
  const step2Id = `s${sessionNumber}_step2`;
  const step3Id = `s${sessionNumber}_step3`;

  const completedModuleIds = new Set(
    moduleProgress
      .filter((m) => m.session_number === sessionNumber && m.is_completed)
      .map((m) => m.module_id.replace(/-/g, '_'))
  );

  const step1Done = completedModuleIds.has(step1Id);
  const step2Done = completedModuleIds.has(step2Id);
  const step3Done = completedModuleIds.has(step3Id);
  const completedStepsCount = [step1Done, step2Done, step3Done].filter(Boolean).length;
  const progressPct = Math.round((completedStepsCount / 3) * 100);

  const showAssignmentPill =
    settings.visibility_config.feature_visibility.show_assignment_tab ||
    isInstructorViewingAll;
  const showDiscussionsPill =
    settings.visibility_config.feature_visibility.show_discussions_tab ||
    isInstructorViewingAll;

  const showTechnical = activeTrack === 'technical';
  const sessionQuizHistory = quizAttempts.filter(
    (a) => a.session_number === sessionNumber
  );
  const currentAssignment = assignments[0] ?? null;
  const currentSubmission = currentAssignment
    ? assignmentSubmissions.find((s) => s.assignment_id === currentAssignment.id)
    : undefined;

  const wrapupMeta = SESSION_WRAPUP_META[sessionNumber] ?? SESSION_WRAPUP_META[1];

  // Find next visible unlocked session (if any)
  const nextVisibleSession = visibleSessions.find(
    (s) =>
      s.session_number > sessionNumber &&
      evaluateSessionGate(s.session_number).isUnlocked
  );

  const handleCompleteStepAndContinue = async (
    stepId: string,
    currentlyDone: boolean,
    nextPane?: ActivePane
  ) => {
    if (!currentlyDone) {
      await toggleModule(sessionNumber, stepId, true);
      showToast('پیشرفت این گام در کارنامه شما ثبت شد.', 'success');
    }
    if (nextPane) {
      setActivePane(nextPane);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleStep = async (stepId: string, currentlyDone: boolean) => {
    await toggleModule(sessionNumber, stepId, !currentlyDone);
    showToast(
      !currentlyDone
        ? 'تکمیل این گام در کارنامه ثبت شد.'
        : 'وضعیت گام به «در حال مطالعه» بازگشت.',
      'success'
    );
  };

  const handleFileAction = async (
    file: SessionFileRecord,
    action: 'view' | 'download'
  ) => {
    await recordFileAction(file.id, action);

    const url = file.file_url?.trim() ?? '';
    const isRealDownloadable =
      url.startsWith('http://') ||
      url.startsWith('https://') ||
      url.startsWith('data:') ||
      url.startsWith('blob:');

    if (isRealDownloadable) {
      const link = document.createElement('a');
      link.href = url;
      if (action === 'download') {
        link.download = file.title || 'seadulf-resource';
      } else {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    showToast(
      action === 'download'
        ? `دانلود «${file.title}» ثبت شد.`
        : `مطالعه «${file.title}» ثبت شد.`,
      'success'
    );
  };

  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(selectedAnswers).length < questions.length) {
      showToast('لطفاً به تمام پرسش‌های آزمون پاسخ دهید.', 'warning');
      return;
    }
    setSubmittingQuiz(true);
    try {
      const attempt = await submitQuiz(sessionNumber, selectedAnswers);
      if (attempt) {
        setLatestAttempt(attempt);
        if (attempt.passed) {
          if (!step3Done) {
            await toggleModule(sessionNumber, step3Id, true);
          }
          showToast(
            `تبریک! آزمون جلسه ${toPersianDigits(sessionNumber)} با نمره ${toPersianDigits(attempt.score)}٪ با موفقیت ثبت شد.`,
            'success'
          );
        } else {
          showToast(
            `نمره شما ${toPersianDigits(attempt.score)}٪ شد (حد نصاب ${toPersianDigits(settings.quiz_pass_threshold)}٪). می‌توانید مجدداً تلاش کنید.`,
            'warning'
          );
        }
      }
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentAssignment) return;
    if (!assignmentText.trim()) {
      showToast('لطفاً پاسخ عملیاتی خود را پیش از ثبت وارد کنید.', 'warning');
      return;
    }
    setSubmittingAssignment(true);
    try {
      await submitAssignment(
        currentAssignment.id,
        assignmentText.trim(),
        assignmentFileName.trim() || null
      );
      showToast('تکلیف میز کار شما با موفقیت ثبت شد.', 'success');
    } finally {
      setSubmittingAssignment(false);
    }
  };

  const handlePostDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataService || !newMessage.trim()) {
      showToast('لطفاً متن پرسش یا دیدگاه خود را بنویسید.', 'warning');
      return;
    }
    setPostingMessage(true);
    try {
      const created = await dataService.addDiscussion(
        sessionNumber,
        currentUser.id,
        newMessage,
        replyToId
      );
      setDiscussions((prev) => [...prev, created]);
      setNewMessage('');
      setReplyToId(null);
      showToast('پیام شما در تالار پرسش و پاسخ ثبت شد.', 'success');
    } finally {
      setPostingMessage(false);
    }
  };

  const rootDiscussions = discussions.filter((d) => !d.parent_id);
  const repliesByParent = new Map<string, DiscussionRecord[]>();
  for (const d of discussions) {
    if (d.parent_id) {
      const arr = repliesByParent.get(d.parent_id) ?? [];
      arr.push(d);
      repliesByParent.set(d.parent_id, arr);
    }
  }

  const STEP_ITEMS: Array<{
    id: 'step1' | 'step2' | 'step3';
    num: string;
    title: string;
    minutes: string;
    done: boolean;
  }> = [
    {
      id: 'step1',
      num: '۱',
      title: 'گام ۱: آموزش و دمو',
      minutes: '۲۰ دقیقه',
      done: step1Done,
    },
    {
      id: 'step2',
      num: '۲',
      title: 'گام ۲: کارگاه عملی میز شما',
      minutes: '۳۰ دقیقه',
      done: step2Done,
    },
    {
      id: 'step3',
      num: '۳',
      title: 'گام ۳: جمع‌بندی، فایل‌ها و ارزیابی',
      minutes: '۱۰ دقیقه',
      done: step3Done,
    },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-6">
      {/* ========================================================================
          CALM SESSION HEADER (Minimal Metadata + Discreet IT Technical Toggle)
         ======================================================================== */}
      <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
              <button
                type="button"
                onClick={() => setRoute({ view: 'dashboard' })}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-sky-400 transition-colors cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                <span>داشبورد</span>
              </button>
              <span aria-hidden="true">/</span>
              <span>{dayMeta.title}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-sky-400">
                جلسه {toPersianDigits(session.session_number)}
              </span>
              <span aria-hidden="true">·</span>
              <span>۶۰ دقیقه مفید</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>{formatStudyDuration(sessionTimeSpent)}</span>
              </span>
            </div>

            <h1 className="text-lg sm:text-2xl font-bold text-slate-50 leading-snug">
              {session.title}
            </h1>

            <p className="text-sm text-slate-400 leading-7 max-w-3xl">
              {session.summary}
            </p>
          </div>

          {/* Discreet Utility Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveTrack(showTechnical ? 'managerial' : 'technical')
              }
              title="نمایش یا مخفی‌سازی نکات معماری و فنی ویژه همکاران IT"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 h-9 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                showTechnical
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-[#0B111E] text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>دیدگاه فنی واحد IT</span>
            </button>

            <button
              type="button"
              onClick={() => triggerHandoutPrint(sessionNumber)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0B111E] hover:border-slate-700 text-slate-300 hover:text-slate-100 font-medium text-xs px-3 h-9 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-sky-400" />
              <span>جزوه</span>
            </button>

            {(sessionNumber === 1 || sessionNumber === 2) && (
              <button
                type="button"
                onClick={() => openPresentation(sessionNumber)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0B111E] hover:border-slate-700 text-slate-300 hover:text-slate-100 font-medium text-xs px-3 h-9 transition-colors whitespace-nowrap cursor-pointer"
              >
                <MonitorPlay className="h-3.5 w-3.5 text-sky-400" />
                <span>ارائه</span>
              </button>
            )}
          </div>
        </div>

        {/* Slim Session Progress Strip */}
        <div className="pt-4 border-t border-slate-800/80 space-y-2 tabular-nums">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                پیشرفت این جلسه:{' '}
                <strong className="text-slate-100">
                  {toPersianDigits(completedStepsCount)} از ۳ گام ({toPersianDigits(progressPct)}٪)
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className={userCluster.textClass}>{userCluster.badgeText}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-slate-400">
              <Target className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span className="truncate max-w-md">{session.outcome}</span>
            </div>
          </div>
          <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
            <div
              className="h-full rounded-full bg-sky-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Collapsible Live Classroom Poll (Only if active) */}
      {activeLivePoll && (
        <div className="exec-surface rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setPollOpen((prev) => !prev)}
            className="w-full px-5 py-3 flex items-center justify-between gap-3 text-right hover:bg-slate-800/35 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <BarChart3 className="h-4 w-4 text-sky-400 shrink-0" />
              <span className="text-xs font-semibold text-sky-400 shrink-0">
                نظرسنجی زنده کلاسی:
              </span>
              <span className="text-xs sm:text-sm text-slate-200 truncate">
                {activeLivePoll.question}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
              <span>{pollOpen ? 'بستن' : 'ثبت رأی'}</span>
              {pollOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </button>
          {pollOpen && (
            <div className="border-t border-slate-800/80 p-5">
              <LiveClassroomPollWidget compact />
            </div>
          )}
        </div>
      )}

      {/* ========================================================================
          CLEAN 3-STEP GUIDED STEPPER (20m Demo -> 30m Cluster Lab -> 10m Wrap-up)
         ======================================================================== */}
      <div className="space-y-3">
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          role="tablist"
          aria-label="گام‌های ۳گانه جلسه"
        >
          {STEP_ITEMS.map((step) => {
            const active = activePane === step.id;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActivePane(step.id)}
                className={`rounded-2xl border p-4 text-right transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  active
                    ? 'border-sky-400 bg-sky-500/12 text-slate-50 shadow-md shadow-sky-950/40'
                    : 'border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-8 w-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      step.done
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : active
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {step.done ? <CheckCircle2 className="h-4 w-4" /> : step.num}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold truncate">
                      {step.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {step.minutes}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Optional Lightweight Secondary Pills (Strictly Instructor-Controlled) */}
        {(showAssignmentPill || showDiscussionsPill) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {showAssignmentPill && (
              <button
                type="button"
                onClick={() => setActivePane('assignment')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  activePane === 'assignment'
                    ? 'border-sky-400/60 bg-sky-500/15 text-sky-200 font-semibold'
                    : 'border-slate-800 bg-[#0B111E] text-slate-400 hover:text-slate-200'
                }`}
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>تکلیف میز کار</span>
                {currentSubmission && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                )}
              </button>
            )}

            {showDiscussionsPill && (
              <button
                type="button"
                onClick={() => setActivePane('discussions')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                  activePane === 'discussions'
                    ? 'border-sky-400/60 bg-sky-500/15 text-sky-200 font-semibold'
                    : 'border-slate-800 bg-[#0B111E] text-slate-400 hover:text-slate-200'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>پرسش و پاسخ</span>
                {discussions.length > 0 && (
                  <span className="text-[11px] text-slate-400">
                    ({toPersianDigits(discussions.length)})
                  </span>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ========================================================================
          ACTIVE STEP / PANE CONTENT
         ======================================================================== */}
      {loadingData ? (
        <div className="exec-surface rounded-2xl p-8 space-y-4">
          <div className="h-5 w-48 rounded bg-slate-800/80 animate-pulse" />
          <div className="h-28 w-full rounded-xl bg-slate-800/50 animate-pulse" />
        </div>
      ) : activePane === 'step1' || activePane === 'step2' ? (
        <div className="space-y-6">
          {sessionNumber === 1 ? (
            <Session1Workspace
              activeStep={activePane === 'step1' ? 1 : 2}
              showTechnical={showTechnical}
            />
          ) : sessionNumber === 2 ? (
            <Session2Workspace
              activeStep={activePane === 'step1' ? 1 : 2}
              showTechnical={showTechnical}
            />
          ) : (
            <Session3To8Workspace
              sessionNumber={sessionNumber}
              activeStep={activePane === 'step1' ? 1 : 2}
              showTechnical={showTechnical}
            />
          )}

          {/* Calm Step Completion & Next-Step Footer Bar */}
          <div className="exec-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={() =>
                handleToggleStep(
                  activePane === 'step1' ? step1Id : step2Id,
                  activePane === 'step1' ? step1Done : step2Done
                )
              }
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 h-11 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                (activePane === 'step1' ? step1Done : step2Done)
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-[#0B111E] text-slate-200 hover:border-slate-600'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {(activePane === 'step1' ? step1Done : step2Done)
                  ? 'این گام تکمیل شده است'
                  : 'ثبت تکمیل این گام'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleCompleteStepAndContinue(
                  activePane === 'step1' ? step1Id : step2Id,
                  activePane === 'step1' ? step1Done : step2Done,
                  activePane === 'step1' ? 'step2' : 'step3'
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm px-6 h-11 transition-colors cursor-pointer"
            >
              <span>
                {activePane === 'step1'
                  ? 'تکمیل و ورود به گام ۲ (کارگاه میز شما)'
                  : 'تکمیل و ورود به گام ۳ (فایل‌ها و آزمون)'}
              </span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : activePane === 'step3' ? (
        /* ========================================================================
           STEP 3: WRAP-UP, TAKEAWAYS, INLINE FILES, EMBEDDED QUIZ & DESK MISSION
           ======================================================================== */
        <div className="space-y-8">
          {/* 1. Key Takeaways + 10-Minute Desk Mission */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="exec-surface rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
                <Sparkles className="h-4 w-4" />
                <span>۳ نکته طلایی برای به خاطر سپردن</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-200 leading-7">
                {wrapupMeta.takeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-1.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="exec-surface rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                <Target className="h-4 w-4" />
                <span>{wrapupMeta.deskMissionTitle}</span>
              </div>
              <ol className="space-y-3 text-sm text-slate-200 leading-7">
                {wrapupMeta.deskMissionSteps.map((ms, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="h-5 w-5 rounded-md bg-amber-500/15 text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 mt-1 tabular-nums">
                      {toPersianDigits(idx + 1)}
                    </span>
                    <span>{ms}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* 2. Session Files & Resources */}
          <section className="exec-surface rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-100">
                  فایل‌ها و چک‌لیست‌های جلسه {toPersianDigits(sessionNumber)}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  مطالعه یا دانلود هر فایل به‌صورت خودکار در کارنامه شما ثبت می‌شود.
                </p>
              </div>
              <span className="text-xs text-slate-400 tabular-nums">
                {toPersianDigits(files.length)} فایل
              </span>
            </div>

            {files.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                هنوز فایلی برای این جلسه منتشر نشده است.
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {files.map((file) => {
                  const userViews = fileViews.filter((v) => v.file_id === file.id);
                  const totalClicks = userViews.reduce(
                    (acc, v) => acc + v.view_count,
                    0
                  );
                  const Icon =
                    file.file_type === 'xlsx' ? FileSpreadsheet : FileText;

                  return (
                    <div
                      key={file.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/20 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="rounded-xl bg-[#0B111E] border border-slate-800 p-2.5 text-sky-400 shrink-0">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h3 className="text-sm font-semibold text-slate-100">
                            {file.title}
                          </h3>
                          <p className="text-xs text-slate-400 leading-6">
                            {file.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                            <span className="uppercase font-mono text-slate-400">
                              {file.file_type}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{file.file_size}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                totalClicks > 0
                                  ? 'text-emerald-400'
                                  : 'text-slate-500'
                              }
                            >
                              {totalClicks > 0
                                ? `مطالعه‌شده (${toPersianDigits(totalClicks)} بار)`
                                : 'مطالعه نشده'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleFileAction(file, 'view')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0B111E] hover:border-slate-600 px-3.5 h-9 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-sky-400" />
                          <span>مشاهده</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFileAction(file, 'download')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 h-9 text-xs font-semibold text-slate-950 transition-colors cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>دانلود</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. Embedded Short Session Quiz */}
          <section className="space-y-3">
            <SessionQuizView
              sessionNumber={sessionNumber}
              questions={questions}
              passThreshold={settings.quiz_pass_threshold}
              gate={gate}
              attemptCount={sessionQuizHistory.length}
              attempts={sessionQuizHistory}
              selectedAnswers={selectedAnswers}
              onSelectAnswer={(questionId, optIdx) =>
                setSelectedAnswers((prev) => ({ ...prev, [questionId]: optIdx }))
              }
              latestAttempt={latestAttempt}
              submittingQuiz={submittingQuiz}
              onSubmitQuiz={handleQuizSubmit}
              onResetQuiz={() => {
                setLatestAttempt(null);
                setSelectedAnswers({});
              }}
              examUnlocked={true}
              completedModulesCount={completedStepsCount}
              totalModulesCount={3}
              incompleteModules={[]}
              onJumpToModule={() => setActivePane('step1')}
              onBackToContent={() => setActivePane('step1')}
              onReturnDashboard={() => setRoute({ view: 'dashboard' })}
              onOpenReportCard={() => setReportCardOpen(true)}
              onGoToNextSession={
                nextVisibleSession
                  ? () =>
                      setRoute({
                        view: 'session',
                        sessionNumber: nextVisibleSession.session_number,
                      })
                  : undefined
              }
            />
          </section>

          {/* 4. Final Step 3 Completion & Navigation Bar */}
          <div className="exec-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleToggleStep(step3Id, step3Done)}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 h-11 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                step3Done
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-[#0B111E] text-slate-200 hover:border-slate-600'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {step3Done
                  ? 'گام جمع‌بندی تکمیل شده است'
                  : 'ثبت تکمیل جلسه در کارنامه'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {sessionNumber === 8 && (
                <button
                  type="button"
                  onClick={() =>
                    currentUser &&
                    openCertificateModal(currentUser.id, currentUser.role === 'instructor')
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm px-5 h-11 transition-colors cursor-pointer"
                >
                  <Award className="h-4 w-4" />
                  <span>مشاهده گواهینامه پایان دوره ۱۲ ساعته</span>
                </button>
              )}

              {nextVisibleSession ? (
                <button
                  type="button"
                  onClick={() =>
                    setRoute({
                      view: 'session',
                      sessionNumber: nextVisibleSession.session_number,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm px-5 h-11 transition-colors cursor-pointer"
                >
                  <span>
                    ورود به جلسه {toPersianDigits(nextVisibleSession.session_number)}
                  </span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setRoute({ view: 'dashboard' })}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm px-5 h-11 transition-colors cursor-pointer"
                >
                  <span>بازگشت به داشبورد</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : activePane === 'assignment' ? (
        /* ========================================================================
           OPTIONAL SECONDARY PANE: DESK ASSIGNMENT
           ======================================================================== */
        <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
          {!currentAssignment ? (
            <p className="text-sm text-slate-400">
              تکلیف میز کار برای این جلسه تعریف نشده است.
            </p>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                    <span className="text-sky-400 font-semibold">تکلیف میز کار واحد</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      حداکثر نمره: {toPersianDigits(currentAssignment.max_score)}
                    </span>
                    {currentAssignment.due_date && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          مهلت ارسال: {formatPersianDate(currentAssignment.due_date)}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-100">
                    {currentAssignment.title}
                  </h2>
                </div>

                {currentSubmission && (
                  <span className="text-xs font-semibold text-emerald-400 shrink-0 tabular-nums">
                    {currentSubmission.status === 'graded'
                      ? `ارزیابی شده (${toPersianDigits(currentSubmission.score ?? 0)})`
                      : currentSubmission.status === 'needs_revision'
                      ? 'نیازمند اصلاح'
                      : 'ارسال شده ✓'}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-300 leading-7">
                {currentAssignment.description}
              </p>

              <form onSubmit={handleAssignmentSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="assignment-answer"
                    className="block text-xs font-medium text-slate-300"
                  >
                    گزارش اقدام عملی شما در واحد
                  </label>
                  <textarea
                    id="assignment-answer"
                    rows={5}
                    value={assignmentText}
                    onChange={(e) => setAssignmentText(e.target.value)}
                    placeholder="نتیجه تمرین ناشناس‌شده یا فرمول/گزارش ساخته‌شده روی میز کار واحدتان را خلاصه بنویسید..."
                    className="exec-input w-full rounded-xl p-4 text-sm leading-7"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="assignment-file-label"
                    className="block text-xs font-medium text-slate-300"
                  >
                    نام فایل پیوست ناشناس‌شده (اختیاری)
                  </label>
                  <input
                    id="assignment-file-label"
                    type="text"
                    value={assignmentFileName}
                    onChange={(e) => setAssignmentFileName(e.target.value)}
                    placeholder="مثال: Gozaresh_Masked.xlsx"
                    className="exec-input w-full sm:max-w-md rounded-xl px-4 h-11 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                  <span className="text-xs text-slate-400 tabular-nums">
                    {currentSubmission
                      ? `آخرین ارسال: ${formatPersianDateTime(currentSubmission.submitted_at)}`
                      : 'هنوز پاسخی ثبت نشده است.'}
                  </span>
                  <button
                    type="submit"
                    disabled={submittingAssignment}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm px-6 h-11 transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {submittingAssignment
                        ? 'در حال ثبت...'
                        : currentSubmission
                        ? 'بروزرسانی پاسخ'
                        : 'ارسال برای مدرس'}
                    </span>
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      ) : (
        /* ========================================================================
           OPTIONAL SECONDARY PANE: Q&A DISCUSSIONS
           ======================================================================== */
        <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="border-b border-slate-800/80 pb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              پرسش و پاسخ جلسه {toPersianDigits(sessionNumber)}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              پرسش‌های عملیاتی واحد خود را مطرح کنید تا مدرس دوره و سایر مدیران پاسخ دهند.
            </p>
          </div>

          <form onSubmit={handlePostDiscussion} className="space-y-3">
            {replyToId && (
              <div className="flex items-center justify-between rounded-xl bg-sky-500/10 border border-sky-500/25 px-4 py-2 text-xs text-sky-300">
                <span>در حال ثبت پاسخ به یک دیدگاه</span>
                <button
                  type="button"
                  onClick={() => setReplyToId(null)}
                  className="hover:underline cursor-pointer"
                >
                  لغو پاسخ
                </button>
              </div>
            )}
            <textarea
              rows={3}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="پرسش یا تجربه عملی واحد خود را اینجا بنویسید..."
              className="exec-input w-full rounded-xl p-3.5 text-sm leading-7"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={postingMessage}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-xs sm:text-sm px-5 h-10 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{postingMessage ? 'در حال ارسال...' : 'ارسال پیام'}</span>
              </button>
            </div>
          </form>

          {rootDiscussions.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400 border-t border-slate-800/80">
              هنوز پرسشی در این جلسه ثبت نشده است.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80 border-t border-slate-800/80">
              {rootDiscussions.map((post) => {
                const author = userMap.get(post.user_id);
                const replies = repliesByParent.get(post.id) ?? [];

                return (
                  <div key={post.id} className="py-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-100">
                          {author?.full_name ?? 'کاربر سامانه'}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={
                            author?.role === 'instructor'
                              ? 'text-amber-300 font-medium'
                              : 'text-slate-400'
                          }
                        >
                          {author?.job_title ?? ''}
                          {author?.department_name
                            ? ` (${author.department_name})`
                            : ''}
                        </span>
                      </div>
                      <span className="text-slate-500 tabular-nums">
                        {formatPersianDateTime(post.created_at)}
                      </span>
                    </div>

                    <p className="text-sm text-slate-200 leading-7">{post.message}</p>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setReplyToId(post.id)}
                        className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                      >
                        ثبت پاسخ
                      </button>
                    </div>

                    {replies.length > 0 && (
                      <div className="space-y-3 pt-2 pr-5 border-r border-slate-800">
                        {replies.map((reply) => {
                          const replyAuthor = userMap.get(reply.user_id);
                          return (
                            <div key={reply.id} className="space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-medium text-slate-200">
                                  {replyAuthor?.full_name ?? 'کاربر'}{' '}
                                  <span
                                    className={
                                      replyAuthor?.role === 'instructor'
                                        ? 'text-amber-300'
                                        : 'text-slate-500'
                                    }
                                  >
                                    ({replyAuthor?.job_title ?? ''})
                                  </span>
                                </span>
                                <span className="text-[11px] text-slate-500 tabular-nums">
                                  {formatPersianDateTime(reply.created_at)}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-300 leading-7">
                                {reply.message}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
};
