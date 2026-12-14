import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Code2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  Layers,
  MessageSquare,
  Send,
  Sparkles,
  Target,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import { useSessionTimeTracker } from '../hooks/useSessionTimeTracker';
import type {
  AssignmentRecord,
  DiscussionRecord,
  QuizAttemptRecord,
  QuizQuestionRecord,
  SessionFileRecord,
  SessionWorkspaceTab,
} from '../types/lms';
import { formatPersianDate, formatPersianDateTime, formatStudyDuration, toPersianDigits } from '../utils/persian';

interface SessionWorkspaceProps {
  sessionNumber: number;
}

const TABS: Array<{ id: SessionWorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'content', label: 'محتوای تعاملی جلسه', icon: Layers },
  { id: 'files', label: 'فایل‌ها و منابع', icon: FileText },
  { id: 'quiz', label: 'آزمون جلسه', icon: HelpCircle },
  { id: 'assignment', label: 'تکلیف عملی', icon: ClipboardCheck },
  { id: 'discussions', label: 'پرسش و پاسخ', icon: MessageSquare },
];

export const SessionWorkspace: React.FC<SessionWorkspaceProps> = ({ sessionNumber }) => {
  const {
    currentUser,
    allUsers,
    sessions,
    dataService,
    settings,
    moduleProgress,
    fileViews,
    sessionTimeLogs,
    quizAttempts,
    assignmentSubmissions,
    activeTrack,
    setActiveTrack,
    setRoute,
    evaluateSessionGate,
    toggleModule,
    recordFileAction,
    submitQuiz,
    submitAssignment,
  } = useLms();
  const { showToast } = useToast();

  // Active 30-second heartbeat tracker (pauses automatically when browser tab is hidden)
  useSessionTimeTracker(sessionNumber);

  const [activeTab, setActiveTab] = useState<SessionWorkspaceTab>('content');
  const [files, setFiles] = useState<SessionFileRecord[]>([]);
  const [questions, setQuestions] = useState<QuizQuestionRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [discussions, setDiscussions] = useState<DiscussionRecord[]>([]);
  const [loadingTabData, setLoadingTabData] = useState(true);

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

  const gate = evaluateSessionGate(sessionNumber);
  const sessionTimeSpent = useMemo(
    () => sessionTimeLogs.find((t) => t.session_number === sessionNumber)?.seconds_spent ?? 0,
    [sessionTimeLogs, sessionNumber]
  );

  const userMap = useMemo(
    () => new Map(allUsers.map((u) => [u.id, u])),
    [allUsers]
  );

  useEffect(() => {
    let active = true;
    if (!dataService) return;
    setLoadingTabData(true);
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

        const existingSub = asgList[0]
          ? assignmentSubmissions.find((s) => s.assignment_id === asgList[0].id)
          : undefined;
        setAssignmentText(existingSub?.text_answer ?? '');
        setAssignmentFileName(existingSub?.file_name ?? '');
      })
      .finally(() => {
        if (active) setLoadingTabData(false);
      });

    return () => {
      active = false;
    };
  }, [dataService, sessionNumber, assignmentSubmissions]);

  if (!currentUser || !session) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 text-center space-y-4">
        <p className="text-slate-300">جلسه درخواستی یافت نشد.</p>
        <button
          type="button"
          onClick={() => setRoute({ view: 'dashboard' })}
          className="rounded-xl bg-sky-500 text-slate-950 font-bold text-sm px-5 py-2.5 cursor-pointer"
        >
          بازگشت به داشبورد
        </button>
      </main>
    );
  }

  const completedModuleIds = new Set(
    moduleProgress
      .filter((m) => m.session_number === sessionNumber && m.is_completed)
      .map((m) => m.module_id)
  );

  const sessionQuizHistory = quizAttempts.filter((a) => a.session_number === sessionNumber);
  const currentAssignment = assignments[0] ?? null;
  const currentSubmission = currentAssignment
    ? assignmentSubmissions.find((s) => s.assignment_id === currentAssignment.id)
    : undefined;

  const handleToggleModule = async (moduleId: string, currentlyDone: boolean) => {
    await toggleModule(sessionNumber, moduleId, !currentlyDone);
    showToast(
      !currentlyDone ? 'تکمیل این بخش ثبت شد.' : 'وضعیت بخش به «در حال مطالعه» تغییر یافت.',
      'success'
    );
  };

  const handleFileAction = async (file: SessionFileRecord, action: 'view' | 'download') => {
    await recordFileAction(file.id, action);
    showToast(
      action === 'download'
        ? `دانلود «${file.title}» ثبت شد.`
        : `مطالعه «${file.title}» در کارنامه شما ثبت شد.`,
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
          showToast(
            sessionNumber === 1
              ? `تبریک! نمره شما ${toPersianDigits(attempt.score)}٪ شد. با تکمیل ۴ بخش جلسه ۱، دسترسی جلسه ۲ فعال می‌شود.`
              : `تبریک! آزمون جلسه ${toPersianDigits(sessionNumber)} با نمره ${toPersianDigits(attempt.score)}٪ با موفقیت ثبت شد.`,
            'success'
          );
        } else {
          showToast(
            `نمره شما ${toPersianDigits(attempt.score)}٪ شد (حد نصاب قبولی ${toPersianDigits(settings.quiz_pass_threshold)}٪). می‌توانید مجدداً تلاش کنید.`,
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
      showToast('پاسخ تکلیف عملی شما با موفقیت ثبت و برای مدرس ارسال شد.', 'success');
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

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Breadcrumb & Dual-Level Track Switch */}
      <section className="glass-surface rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setRoute({ view: 'dashboard' })}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>بازگشت به نقشه راه ۸ جلسه</span>
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
              <span className="font-bold text-sky-400">
                جلسه {toPersianDigits(session.session_number)}
              </span>
              <span aria-hidden="true">·</span>
              <span>فاز {toPersianDigits(session.phase)}</span>
              <span aria-hidden="true">·</span>
              <span>مدت کارگاه: {toPersianDigits(session.duration_minutes)} دقیقه</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                مطالعه شما در این جلسه: {formatStudyDuration(sessionTimeSpent)}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-50 leading-relaxed">
              {session.title}
            </h1>
          </div>

          {/* Dual-Level Toggle Mounted in Session Header */}
          <div className="flex flex-col items-start lg:items-end gap-1.5 shrink-0">
            <span className="text-[11px] text-slate-400">انتخاب سطح نمایش مطالب جلسه</span>
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-700/80"
              role="group"
              aria-label="انتخاب مسیر آموزشی"
            >
              <button
                type="button"
                onClick={() => setActiveTrack('managerial')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTrack === 'managerial'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>مسیر مدیریتی</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTrack('technical')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTrack === 'technical'
                    ? 'bg-sky-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>مسیر فنی و پیشرفته</span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">{session.summary}</p>

        {/* Session Progress Summary Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-800/80 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300 tabular-nums">
            <span>
              بخش‌های تکمیل‌شده:{' '}
              <strong className="text-sky-300">
                {toPersianDigits(gate.completedModules)} از {toPersianDigits(gate.totalModules)}
              </strong>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>
              وضعیت آزمون:{' '}
              <strong className={gate.quizPassed ? 'text-emerald-400' : 'text-amber-300'}>
                {gate.bestQuizScore !== null
                  ? `${toPersianDigits(gate.bestQuizScore)}٪ (${gate.quizPassed ? 'قبول' : 'نیازمند تلاش مجدد'})`
                  : 'شرکت نشده'}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2 text-emerald-300">
            <Target className="h-4 w-4 shrink-0" />
            <span>دستاورد جلسه: {session.outcome}</span>
          </div>
        </div>
      </section>

      {/* 5-Tab Workspace Navigation */}
      <div className="overflow-x-auto pb-1">
        <div
          className="inline-flex min-w-full sm:min-w-0 items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/85 border border-slate-800"
          role="tablist"
          aria-label="بخش‌های محیط کارگاهی جلسه"
        >
          {TABS.map((tab) => {
            const TabIcon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-sky-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <TabIcon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Panel */}
      {loadingTabData ? (
        <div className="glass-surface rounded-2xl p-8 space-y-4">
          <div className="h-5 w-48 rounded bg-slate-800 animate-pulse" />
          <div className="h-24 w-full rounded-xl bg-slate-800/70 animate-pulse" />
          <div className="h-24 w-full rounded-xl bg-slate-800/70 animate-pulse" />
        </div>
      ) : activeTab === 'content' ? (
        /* TAB 1: Interactive Content Outlines (Stage 1 Shell ready for Prompt 2 Simulators) */
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                ساختار ۴ بخشی کارگاه ({activeTrack === 'managerial' ? 'تمرکز مدیریتی' : 'تمرکز فنی و پیشرفته'})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                با مطالعه هر بخش، تیک تکمیل آن را فعال کنید. شبیه‌سازهای تعاملی کامل این ۴ بخش در
                گام دوم توسعه بدون نیاز به تغییر ساختار در همین ماژول متصل می‌شوند.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {(session.modules ?? []).map((mod) => {
              const isDone = completedModuleIds.has(mod.id);
              return (
                <article
                  key={mod.id}
                  className={`glass-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors ${
                    isDone ? 'border-emerald-500/40' : 'border-slate-700/60'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-sky-400 font-bold tabular-nums">
                        بخش {toPersianDigits(mod.order)} · {toPersianDigits(mod.durationMinutes)} دقیقه
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isDone ? 'text-emerald-400' : 'text-slate-400'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> تکمیل‌شده
                          </>
                        ) : (
                          <>
                            <Circle className="h-3.5 w-3.5" /> در انتظار تکمیل
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-50 leading-relaxed">
                      {mod.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {mod.summary}
                    </p>

                    <div
                      className={`rounded-xl border p-3.5 space-y-1 text-xs leading-relaxed ${
                        activeTrack === 'managerial'
                          ? 'bg-emerald-950/35 border-emerald-500/25 text-emerald-100'
                          : 'bg-sky-950/40 border-sky-500/25 text-sky-100'
                      }`}
                    >
                      <p className="font-semibold flex items-center gap-1.5">
                        {activeTrack === 'managerial' ? (
                          <>
                            <Briefcase className="h-3.5 w-3.5 text-emerald-400" />
                            <span>زاویه دید مسیر مدیریتی</span>
                          </>
                        ) : (
                          <>
                            <Code2 className="h-3.5 w-3.5 text-sky-400" />
                            <span>زاویه دید مسیر فنی و پیشرفته</span>
                          </>
                        )}
                      </p>
                      <p className="opacity-90">
                        {activeTrack === 'managerial' ? mod.managerialFocus : mod.technicalFocus}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                      <span>آماده اتصال شبیه‌ساز تعاملی</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleModule(mod.id, isDone)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        isDone
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                          : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isDone ? 'تکمیل شده ✓' : 'ثبت تکمیل این بخش'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : activeTab === 'files' ? (
        /* TAB 2: Files & Resources */
        <section className="glass-surface rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                فایل‌ها، اسلایدها و کاربرگ‌های جلسه {toPersianDigits(sessionNumber)}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                مشاهده یا دانلود هر منبع به‌صورت خودکار در کارنامه آموزشی شما ثبت می‌شود.
              </p>
            </div>
            <span className="text-xs text-slate-400 tabular-nums">
              {toPersianDigits(files.length)} منبع منتشرشده
            </span>
          </div>

          {files.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-8 text-center text-sm text-slate-400">
              هنوز فایلی برای این جلسه منتشر نشده است.
            </div>
          ) : (
            <div className="space-y-3">
              {files.map((file) => {
                const userViews = fileViews.filter((v) => v.file_id === file.id);
                const totalClicks = userViews.reduce((acc, v) => acc + v.view_count, 0);
                const Icon = file.file_type === 'xlsx' ? FileSpreadsheet : FileText;

                return (
                  <div
                    key={file.id}
                    className="rounded-xl bg-slate-950/60 border border-slate-800/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="rounded-lg bg-sky-500/10 border border-sky-500/20 p-2.5 text-sky-400 shrink-0">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-sm font-bold text-slate-100">{file.title}</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">{file.description}</p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                          <span className="uppercase font-mono text-sky-400/90">
                            {file.file_type}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{file.file_size}</span>
                          <span aria-hidden="true">·</span>
                          <span className={totalClicks > 0 ? 'text-emerald-400' : 'text-slate-500'}>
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
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:border-sky-400/60 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 text-sky-400" />
                        <span>مشاهده</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFileAction(file, 'download')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors cursor-pointer"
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
      ) : activeTab === 'quiz' ? (
        /* TAB 3: Interactive Quiz (Drives Progression Gate!) */
        <section className="glass-surface rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                آزمون ارزیابی تسلط جلسه {toPersianDigits(sessionNumber)}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                حد نصاب قبولی: {toPersianDigits(settings.quiz_pass_threshold)}٪ · تعداد پرسش‌ها:{' '}
                {toPersianDigits(questions.length)}
              </p>
            </div>

            {sessionQuizHistory.length > 0 && (
              <div className="text-xs text-slate-300 tabular-nums">
                بهترین نمره ثبت‌شده:{' '}
                <strong
                  className={
                    gate.quizPassed ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'
                  }
                >
                  {toPersianDigits(gate.bestQuizScore ?? 0)}٪
                </strong>{' '}
                ({toPersianDigits(sessionQuizHistory.length)} تلاش)
              </div>
            )}
          </div>

          {latestAttempt && (
            <div
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                latestAttempt.passed
                  ? 'bg-emerald-950/45 border-emerald-500/40 text-emerald-100'
                  : 'bg-amber-950/45 border-amber-500/40 text-amber-100'
              }`}
            >
              <div className="space-y-1">
                <p className="text-sm font-bold tabular-nums">
                  نتیجه آزمون: {toPersianDigits(latestAttempt.score)}٪ —{' '}
                  {latestAttempt.passed ? 'قبول شدید ✓' : 'نیازمند مرور و تلاش مجدد'}
                </p>
                <p className="text-xs opacity-90">
                  {latestAttempt.passed
                    ? 'نتیجه در کارنامه آموزشی شما ذخیره شد و شرط آزمون این جلسه برقرار گردید.'
                    : `برای قبولی باید حداقل ${toPersianDigits(settings.quiz_pass_threshold)}٪ امتیاز را کسب نمایید.`}
                </p>
              </div>
              {sessionNumber === 1 && latestAttempt.passed && (
                <button
                  type="button"
                  onClick={() => setRoute({ view: 'dashboard' })}
                  className="rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs px-4 py-2 whitespace-nowrap cursor-pointer"
                >
                  بازگشت به نقشه راه
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleQuizSubmit} className="space-y-5">
            {questions.map((q, qIndex) => {
              const selectedIdx = selectedAnswers[q.id];
              const showFeedback = latestAttempt !== null;
              return (
                <div
                  key={q.id}
                  className="rounded-xl bg-slate-950/60 border border-slate-800/90 p-5 space-y-3.5"
                >
                  <p className="text-sm font-bold text-slate-100 leading-relaxed">
                    {toPersianDigits(qIndex + 1)}. {q.question_text}
                  </p>

                  <div className="space-y-2">
                    {q.options_json.map((opt, optIdx) => {
                      const isPicked = selectedIdx === optIdx;
                      const isCorrect = optIdx === q.correct_option_index;
                      let optionStyle =
                        'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-600';

                      if (showFeedback) {
                        if (isCorrect) {
                          optionStyle =
                            'border-emerald-500/60 bg-emerald-950/50 text-emerald-100';
                        } else if (isPicked && !isCorrect) {
                          optionStyle = 'border-rose-500/60 bg-rose-950/50 text-rose-100';
                        }
                      } else if (isPicked) {
                        optionStyle = 'border-sky-400 bg-sky-500/15 text-sky-100';
                      }

                      return (
                        <label
                          key={optIdx}
                          className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm cursor-pointer transition-colors ${optionStyle}`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={isPicked}
                            onChange={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className="mt-1 accent-sky-400"
                          />
                          <span className="leading-relaxed">{opt}</span>
                        </label>
                      );
                    })}
                  </div>

                  {showFeedback && q.explanation && (
                    <p className="rounded-lg bg-slate-900/90 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-300 leading-relaxed">
                      <strong className="text-sky-300">توضیح آموزشی: </strong>
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            <div className="flex items-center justify-end gap-3 pt-2">
              {latestAttempt && (
                <button
                  type="button"
                  onClick={() => {
                    setLatestAttempt(null);
                    setSelectedAnswers({});
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold px-4 py-2.5 cursor-pointer"
                >
                  پاک‌سازی و تلاش مجدد
                </button>
              )}
              <button
                type="submit"
                disabled={submittingQuiz || questions.length === 0}
                className="rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-bold text-sm px-6 py-2.5 transition-colors cursor-pointer"
              >
                {submittingQuiz ? 'در حال ثبت نتیجه...' : 'ثبت پاسخ و محاسبه نمره'}
              </button>
            </div>
          </form>
        </section>
      ) : activeTab === 'assignment' ? (
        /* TAB 4: Practical Assignment */
        <section className="glass-surface rounded-2xl p-6 space-y-5">
          {!currentAssignment ? (
            <p className="text-sm text-slate-400">تکلیف عملی برای این جلسه تعریف نشده است.</p>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                    <span className="text-sky-400 font-semibold">تکلیف عملی واحد</span>
                    <span aria-hidden="true">·</span>
                    <span>حداکثر نمره: {toPersianDigits(currentAssignment.max_score)}</span>
                    {currentAssignment.due_date && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>مهلت ارسال: {formatPersianDate(currentAssignment.due_date)}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-100">
                    {currentAssignment.title}
                  </h2>
                </div>

                {currentSubmission && (
                  <span className="text-xs font-semibold text-emerald-400 shrink-0">
                    وضعیت:{' '}
                    {currentSubmission.status === 'graded'
                      ? `ارزیابی شده (${toPersianDigits(currentSubmission.score ?? 0)})`
                      : currentSubmission.status === 'needs_revision'
                      ? 'نیازمند اصلاح'
                      : 'ارسال شده ✓'}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                {currentAssignment.description}
              </p>

              <form onSubmit={handleAssignmentSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="assignment-answer"
                    className="block text-sm font-medium text-slate-200"
                  >
                    پاسخ اجرایی و شرح فرآیند واحد شما
                  </label>
                  <textarea
                    id="assignment-answer"
                    rows={6}
                    value={assignmentText}
                    onChange={(e) => setAssignmentText(e.target.value)}
                    placeholder="نام فرآیند تکراری، نرم‌افزار منبع (مثلاً تدبیر، اسمارتک، پارسه یا کسرا)، زمان صرف‌شده و ملاحظات ناشناس‌سازی داده‌ها را اینجا بنویسید..."
                    className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 p-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="assignment-file-label"
                    className="block text-xs font-medium text-slate-300"
                  >
                    نام فایل پیوست یا مرجع خروجی ناشناس‌شده (اختیاری)
                  </label>
                  <input
                    id="assignment-file-label"
                    type="text"
                    value={assignmentFileName}
                    onChange={(e) => setAssignmentFileName(e.target.value)}
                    placeholder="مثال: Gozaresh_Namoneh_Masked.xlsx"
                    className="w-full sm:max-w-md rounded-xl bg-slate-950/80 border border-slate-700/80 px-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-slate-400">
                    {currentSubmission
                      ? `آخرین ارسال: ${formatPersianDateTime(currentSubmission.submitted_at)}`
                      : 'هنوز پاسخی ثبت نشده است.'}
                  </span>
                  <button
                    type="submit"
                    disabled={submittingAssignment}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-bold text-sm px-6 py-2.5 transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {submittingAssignment
                        ? 'در حال ثبت...'
                        : currentSubmission
                        ? 'بروزرسانی پاسخ تکلیف'
                        : 'ارسال تکلیف برای مدرس'}
                    </span>
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      ) : (
        /* TAB 5: Q&A Discussions */
        <section className="glass-surface rounded-2xl p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              تالار پرسش و پاسخ جلسه {toPersianDigits(sessionNumber)}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              پرسش‌های عملیاتی واحد خود را مطرح کنید تا مدرس دوره و سایر مدیران پاسخ دهند.
            </p>
          </div>

          <form onSubmit={handlePostDiscussion} className="space-y-3">
            {replyToId && (
              <div className="flex items-center justify-between rounded-lg bg-sky-950/50 border border-sky-500/30 px-3.5 py-2 text-xs text-sky-200">
                <span>در حال ثبت پاسخ به یک دیدگاه</span>
                <button
                  type="button"
                  onClick={() => setReplyToId(null)}
                  className="text-sky-300 hover:underline cursor-pointer"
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
              className="w-full rounded-xl bg-slate-950/80 border border-slate-700/80 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={postingMessage}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-bold text-xs sm:text-sm px-5 py-2.5 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{postingMessage ? 'در حال ارسال...' : 'ارسال پیام'}</span>
              </button>
            </div>
          </form>

          {rootDiscussions.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-8 text-center text-sm text-slate-400">
              هنوز پرسشی در این جلسه ثبت نشده است؛ اولین پرسش را مطرح کنید.
            </div>
          ) : (
            <div className="space-y-4">
              {rootDiscussions.map((post) => {
                const author = userMap.get(post.user_id);
                const replies = repliesByParent.get(post.id) ?? [];

                return (
                  <div
                    key={post.id}
                    className="rounded-xl bg-slate-950/60 border border-slate-800/90 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-100">
                          {author?.full_name ?? 'کاربر سامانه'}
                        </span>
                        <span className="text-slate-500" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={
                            author?.role === 'instructor' ? 'text-amber-300 font-semibold' : 'text-sky-300'
                          }
                        >
                          {author?.job_title ?? ''}
                          {author?.department_name ? ` (${author.department_name})` : ''}
                        </span>
                      </div>
                      <span className="text-slate-500 tabular-nums">
                        {formatPersianDateTime(post.created_at)}
                      </span>
                    </div>

                    <p className="text-sm text-slate-200 leading-relaxed">{post.message}</p>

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
                      <div className="space-y-2.5 pt-3 border-t border-slate-800/80 pr-4">
                        {replies.map((reply) => {
                          const replyAuthor = userMap.get(reply.user_id);
                          return (
                            <div
                              key={reply.id}
                              className="rounded-lg bg-slate-900/80 border border-slate-800 p-3.5 space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-slate-100">
                                  {replyAuthor?.full_name ?? 'کاربر'}{' '}
                                  <span
                                    className={
                                      replyAuthor?.role === 'instructor'
                                        ? 'text-amber-300'
                                        : 'text-slate-400'
                                    }
                                  >
                                    ({replyAuthor?.job_title ?? ''})
                                  </span>
                                </span>
                                <span className="text-[11px] text-slate-500 tabular-nums">
                                  {formatPersianDateTime(reply.created_at)}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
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

      {/* Stage 1 Architectural Hook Footer Note */}
      <div className="flex items-center justify-between gap-3 text-xs text-slate-500 px-1">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-slate-500" />
          ثبت خودکار زمان حضور فعال هر ۳۰ ثانیه (توقف خودکار در صورت خروج از تب مرورگر)
        </span>
      </div>
    </main>
  );
};
