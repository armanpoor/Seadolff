import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  Plus,
  Power,
  Radio,
  Target,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import type { ActionCommitmentStatus, SessionPulseIntent } from '../../types/lms';
import { formatPersianDateTime, toPersianDigits } from '../../utils/persian';

function downloadCsvWithBom(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const COMMITMENT_STATUS_META: Record<
  ActionCommitmentStatus,
  { label: string; textClass: string }
> = {
  planned: { label: 'برنامه‌ریزی‌شده', textClass: 'text-slate-400' },
  in_progress: { label: 'در حال اجرا در واحد', textClass: 'text-amber-300' },
  completed: { label: 'اجرا و تثبیت شده', textClass: 'text-emerald-400' },
};

const INTENT_LABELS: Record<SessionPulseIntent, string> = {
  today: 'اجرا از همین امروز',
  this_week: 'اجرا تا پایان هفته',
  need_help: 'نیازمند راهنمایی تکمیلی',
};

export const InstructorKirkpatrickPanel: React.FC = () => {
  const {
    allUsers,
    kirkpatrickSummary,
    unitLeaderboard,
    actionCommitments,
    sessionPulses,
    livePolls,
    createLivePoll,
    setActiveLivePoll,
    deleteLivePoll,
  } = useLms();
  const { showToast } = useToast();

  // Live Poll Creation Slide-Over Drawer State
  const [pollDrawerOpen, setPollDrawerOpen] = useState(false);
  const [pollSession, setPollSession] = useState<number>(1);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOpt1, setPollOpt1] = useState('');
  const [pollOpt2, setPollOpt2] = useState('');
  const [pollOpt3, setPollOpt3] = useState('');
  const [pollOpt4, setPollOpt4] = useState('');
  const [pollTakeaway, setPollTakeaway] = useState('');
  const [pollAutoActivate, setPollAutoActivate] = useState(true);
  const [savingPoll, setSavingPoll] = useState(false);

  // Action Commitments Filter
  const [statusFilter, setStatusFilter] = useState<'all' | ActionCommitmentStatus>('all');

  const userMap = useMemo(() => {
    const map = new Map<string, { full_name: string; job_title: string; department_name: string }>();
    allUsers.forEach((u) => {
      map.set(u.id, {
        full_name: u.full_name,
        job_title: u.job_title,
        department_name: u.department_name,
      });
    });
    return map;
  }, [allUsers]);

  const filteredCommitments = useMemo(() => {
    if (statusFilter === 'all') return actionCommitments;
    return actionCommitments.filter((c) => c.status === statusFilter);
  }, [actionCommitments, statusFilter]);

  const handleTogglePollActive = async (pollId: string, currentlyActive: boolean) => {
    await setActiveLivePoll(currentlyActive ? null : pollId);
    showToast(
      currentlyActive
        ? 'نظرسنجی زنده از نمای مدیران غیرفعال شد.'
        : 'نظرسنجی زنده برای همه مدیران فعال شد ✓',
      currentlyActive ? 'info' : 'success'
    );
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const options = [pollOpt1, pollOpt2, pollOpt3, pollOpt4]
      .map((s) => s.trim())
      .filter(Boolean);
    if (!pollQuestion.trim() || options.length < 2) {
      showToast('متن پرسش و حداقل دو گزینه پاسخ را وارد کنید.', 'warning');
      return;
    }
    setSavingPoll(true);
    try {
      await createLivePoll({
        session_number: pollSession,
        question: pollQuestion.trim(),
        options_json: options,
        instructor_takeaway:
          pollTakeaway.trim() ||
          'اولویت‌بندی نتایج این نظرسنجی مبنای کارگاه عملی واحدها در جلسه بعدی خواهد بود.',
        is_active: pollAutoActivate,
      });
      setPollQuestion('');
      setPollOpt1('');
      setPollOpt2('');
      setPollOpt3('');
      setPollOpt4('');
      setPollTakeaway('');
      setPollDrawerOpen(false);
      showToast('چالش زنده کلاسی با موفقیت ثبت شد ✓', 'success');
    } finally {
      setSavingPoll(false);
    }
  };

  const handleDeletePoll = async (pollId: string) => {
    await deleteLivePoll(pollId);
    showToast('نظرسنجی حذف شد.', 'info');
  };

  const handleExportCommitmentsCsv = () => {
    const headers = [
      'مدیر',
      'سمت',
      'واحد سازمانی',
      'جلسه',
      'عنوان اقدام ۷ روزه',
      'سامانه/ابزار',
      'صرفه‌جویی هفتگی (دقیقه)',
      'صرفه‌جویی سالانه (ساعت)',
      'وضعیت اجرا',
      'گزارش نتیجه عملی',
      'آخرین بروزرسانی',
    ];
    const rows = actionCommitments.map((c) => {
      const mgr = userMap.get(c.user_id);
      const annualHrs = Math.round(((c.weekly_minutes_saved * 50) / 60) * 10) / 10;
      return [
        mgr?.full_name ?? c.user_id,
        mgr?.job_title ?? '—',
        c.department_name,
        `جلسه ${c.session_number}`,
        c.title,
        c.software_used,
        c.weekly_minutes_saved,
        annualHrs,
        COMMITMENT_STATUS_META[c.status].label,
        c.outcome_note || '—',
        formatPersianDateTime(c.updated_at),
      ];
    });
    downloadCsvWithBom('seadulf_kirkpatrick_action_commitments.csv', headers, rows);
    showToast('گزارش CSV تعهدهای اقدام عملی (سطح ۳ کرک‌پاتریک) دانلود شد ✓', 'success');
  };

  return (
    <div className="space-y-6">
      {/* 4-Level Kirkpatrick Flat KPI Bar */}
      <section className="exec-surface rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <Target className="h-4 w-4 text-sky-400" />
              <span>اثربخشی چهارسطحی کرک‌پاتریک (L1 تا L4)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              پایش واکنش مدیران، یادگیری، انتقال به محیط کار و صرفه‌جویی ساعتی واحدها
            </p>
          </div>
          <span className="text-xs text-slate-400 tabular-nums">
            {toPersianDigits(kirkpatrickSummary.level4ActiveUnitsCount)} واحد فعال در لیگ اثر
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-800/80 tabular-nums">
          <div className="p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>سطح ۱ · واکنش و کاربرد</span>
              <Activity className="h-4 w-4 text-sky-400" />
            </div>
            <p className="text-2xl font-bold text-slate-50">
              {kirkpatrickSummary.level1AvgRelevance !== null
                ? `${toPersianDigits(kirkpatrickSummary.level1AvgRelevance)} از ۵`
                : '—'}
            </p>
            <p className="text-xs text-slate-400">
              اجرای فوری: {toPersianDigits(kirkpatrickSummary.level1ImmediateApplyRate)}٪ (
              {toPersianDigits(kirkpatrickSummary.level1ResponseCount)} پاسخ)
            </p>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>سطح ۲ · یادگیری و آزمون</span>
              <Award className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-emerald-400">
              {kirkpatrickSummary.level2AvgScore !== null
                ? `${toPersianDigits(kirkpatrickSummary.level2AvgScore)}٪`
                : '—'}
            </p>
            <p className="text-xs text-slate-400">
              {toPersianDigits(kirkpatrickSummary.level2PassCount)} قبولی ثبت‌شده
            </p>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>سطح ۳ · تعهد اقدام ۷ روزه</span>
              <Flame className="h-4 w-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold text-slate-50">
              {toPersianDigits(kirkpatrickSummary.level3CompletedCommitments)} /{' '}
              {toPersianDigits(kirkpatrickSummary.level3TotalCommitments)}
            </p>
            <p className="text-xs text-slate-400">
              {toPersianDigits(kirkpatrickSummary.level3InProgressCommitments)} اقدام در حال اجرا
            </p>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>سطح ۴ · بازده کسب‌وکار</span>
              <Clock className="h-4 w-4 text-sky-400" />
            </div>
            <p className="text-2xl font-bold text-sky-400">
              {toPersianDigits(Math.round(kirkpatrickSummary.level4TotalAnnualHoursSaved))} ساعت/سال
            </p>
            <p className="text-xs text-slate-400">برآورد مجموع زمان آزادشده واحدها</p>
          </div>
        </div>
      </section>

      {/* Live Classroom Polls + Unit League */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Live Polls Control */}
        <section className="xl:col-span-7 exec-surface rounded-2xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
                <Radio className="h-4 w-4 text-sky-400" />
                <span>چالش‌ها و نظرسنجی زنده کلاسی</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                نظرسنجی فعال هم‌زمان در داشبورد، جلسه و ارائه کلاسی نمایش داده می‌شود.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPollDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 h-9 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>چالش زنده جدید</span>
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {livePolls.map((poll) => {
              const totalVotes = poll.votes_json.length;
              const unitCount = new Set(poll.votes_json.map((v) => v.department_name)).size;

              return (
                <div
                  key={poll.id}
                  className={`px-5 sm:px-6 py-4 space-y-3 ${
                    poll.is_active ? 'bg-sky-500/5' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                        <span className="font-medium text-sky-400">
                          جلسه {toPersianDigits(poll.session_number)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{toPersianDigits(totalVotes)} رأی</span>
                        <span aria-hidden="true">·</span>
                        <span>{toPersianDigits(unitCount)} واحد</span>
                        {poll.is_active && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-emerald-400">در حال پخش زنده</span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-100 leading-snug">
                        {poll.question}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTogglePollActive(poll.id, poll.is_active)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 h-8 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          poll.is_active
                            ? 'bg-amber-400 text-slate-950 font-semibold hover:bg-amber-300'
                            : 'border border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        <span>{poll.is_active ? 'توقف پخش' : 'فعال‌سازی'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePoll(poll.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/70 transition-colors cursor-pointer"
                        aria-label="حذف نظرسنجی"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Flat vote summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs tabular-nums pt-1">
                    {poll.options_json.map((opt, idx) => {
                      const count = poll.votes_json.filter((v) => v.option_index === idx).length;
                      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 text-slate-300"
                        >
                          <span className="truncate text-slate-400">{opt}</span>
                          <span className="font-medium text-sky-400 shrink-0">
                            {toPersianDigits(pct)}٪ ({toPersianDigits(count)})
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Unit Impact League Overview */}
        <section className="xl:col-span-5 exec-surface rounded-2xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80">
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span>رتبه‌بندی اثربخشی واحدها (سطح ۴)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              امتیاز ترکیبی از تعهدهای اجراشده، صرفه‌جویی سالانه و قبولی آزمون‌ها
            </p>
          </div>

          <div className="divide-y divide-slate-800/80 tabular-nums">
            {unitLeaderboard.slice(0, 7).map((unit) => (
              <div
                key={unit.department_name}
                className="px-5 sm:px-6 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 text-center text-xs font-bold shrink-0 ${
                      unit.rank <= 3 ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {toPersianDigits(unit.rank)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-100 truncate">
                      {unit.department_name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {toPersianDigits(unit.completedCommitments)} اقدام تثبیت‌شده ·{' '}
                      {toPersianDigits(Math.round(unit.annualHoursSaved))} ساعت/سال
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-sky-400 shrink-0">
                  {toPersianDigits(unit.impactPoints)} امتیاز
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Level 3: Action Commitments Audit Table + CSV Export */}
      <section className="exec-surface rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" />
              <span>تعهدهای اقدام ۷ روزه مدیران (سطح ۳)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              پایش انتقال یادگیری به محیط کار واقعی واحدها
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ActionCommitmentStatus)}
              aria-label="فیلتر وضعیت اقدام‌ها"
              className="exec-input rounded-xl px-3 h-9 text-xs"
            >
              <option value="all">
                همه وضعیت‌ها ({toPersianDigits(actionCommitments.length)})
              </option>
              <option value="completed">اجرا و تثبیت شده</option>
              <option value="in_progress">در حال اجرا در واحد</option>
              <option value="planned">برنامه‌ریزی‌شده</option>
            </select>

            <button
              type="button"
              onClick={handleExportCommitmentsCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-3.5 h-9 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-sky-400" />
              <span>خروجی CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800/80">
              <tr>
                <th className="px-5 py-3 font-medium">مدیر و واحد</th>
                <th className="px-5 py-3 font-medium">اقدام ۷ روزه</th>
                <th className="px-5 py-3 font-medium">ابزار / جلسه</th>
                <th className="px-5 py-3 font-medium">صرفه‌جویی</th>
                <th className="px-5 py-3 font-medium">وضعیت و نتیجه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 tabular-nums">
              {filteredCommitments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                    هیچ تعهد اقدامی با این فیلتر یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredCommitments.map((c) => {
                  const mgr = userMap.get(c.user_id);
                  const annualHrs = Math.round(((c.weekly_minutes_saved * 50) / 60) * 10) / 10;
                  const meta = COMMITMENT_STATUS_META[c.status];
                  return (
                    <tr key={c.id} className="hover:bg-slate-800/20 align-top">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-100">
                          {mgr?.full_name ?? 'مدیر واحد'}
                        </p>
                        <p className="text-[11px] text-slate-400">{c.department_name}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-200 max-w-xs">
                        <p className="leading-6">{c.title}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                        <p>{c.software_used}</p>
                        <p className="text-[11px] text-slate-500">
                          جلسه {toPersianDigits(c.session_number)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-sky-400">
                          {toPersianDigits(c.weekly_minutes_saved)} دقیقه/هفته
                        </p>
                        <p className="text-[11px] text-slate-500">
                          ≈ {toPersianDigits(annualHrs)} ساعت/سال
                        </p>
                      </td>
                      <td className="px-5 py-3.5 max-w-xs">
                        <p className={`font-medium ${meta.textClass}`}>{meta.label}</p>
                        {c.outcome_note && (
                          <p className="text-[11px] text-slate-400 mt-1 leading-5">
                            {c.outcome_note}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Level 1: Session Pulse Feedback Log */}
      <section className="exec-surface rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80">
          <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
            <Activity className="h-4 w-4 text-sky-400" />
            <span>نبض ۲۰ ثانیه‌ای جلسات و بازخورد مدیران (سطح ۱)</span>
          </h3>
        </div>

        {sessionPulses.length === 0 ? (
          <p className="text-xs text-slate-400 p-6">هنوز بازخورد نبض جلسه ثبت نشده است.</p>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {sessionPulses.map((p) => {
              const mgr = userMap.get(p.user_id);
              return (
                <div
                  key={p.id}
                  className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs tabular-nums"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-100">
                        {mgr?.full_name ?? 'مدیر سی‌دلف'}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-400">{mgr?.department_name ?? ''}</span>
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-sky-400 font-medium">
                        جلسه {toPersianDigits(p.session_number)}
                      </span>
                    </div>
                    {p.feedback_note && (
                      <p className="text-slate-400 leading-6">«{p.feedback_note}»</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-slate-300 shrink-0">
                    <span>
                      کاربرد: <strong className="text-emerald-400">{toPersianDigits(p.relevance_score)}/۵</strong>
                    </span>
                    <span className="text-slate-700" aria-hidden="true">·</span>
                    <span>
                      جذابیت: <strong className="text-slate-100">{toPersianDigits(p.engagement_score)}/۵</strong>
                    </span>
                    <span className="text-slate-700" aria-hidden="true">·</span>
                    <span className="text-sky-400">{INTENT_LABELS[p.apply_intent]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Slide-Over Drawer for Creating New Live Poll */}
      {pollDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-poll-drawer-title"
          onClick={() => setPollDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#0F172A] border-r border-slate-800 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 id="create-poll-drawer-title" className="text-base font-semibold text-slate-100">
                  ایجاد چالش و نظرسنجی زنده کلاسی
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  بلافاصله در نمای مدیران و ارائه ویدئوپروژکتور منتشر می‌شود.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPollDrawerOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
                aria-label="بستن کشو"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePoll} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">جلسه مرتبط</label>
                <select
                  value={pollSession}
                  onChange={(e) => setPollSession(Number(e.target.value))}
                  className="exec-input w-full rounded-xl px-3.5 h-11 text-xs sm:text-sm"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sn) => (
                    <option key={sn} value={sn}>
                      جلسه {toPersianDigits(sn)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  صورت پرسش یا چالش کلاسی
                </label>
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="مثلاً: اولین فرایندی که این هفته با AI ساده‌سازی می‌کنید چیست؟"
                  className="exec-input w-full rounded-xl px-3.5 h-11 text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-300">گزینه‌های پاسخ</label>
                <input
                  type="text"
                  value={pollOpt1}
                  onChange={(e) => setPollOpt1(e.target.value)}
                  placeholder="گزینه اول (الزامی)"
                  className="exec-input w-full rounded-xl px-3.5 h-10 text-xs"
                />
                <input
                  type="text"
                  value={pollOpt2}
                  onChange={(e) => setPollOpt2(e.target.value)}
                  placeholder="گزینه دوم (الزامی)"
                  className="exec-input w-full rounded-xl px-3.5 h-10 text-xs"
                />
                <input
                  type="text"
                  value={pollOpt3}
                  onChange={(e) => setPollOpt3(e.target.value)}
                  placeholder="گزینه سوم (اختیاری)"
                  className="exec-input w-full rounded-xl px-3.5 h-10 text-xs"
                />
                <input
                  type="text"
                  value={pollOpt4}
                  onChange={(e) => setPollOpt4(e.target.value)}
                  placeholder="گزینه چهارم (اختیاری)"
                  className="exec-input w-full rounded-xl px-3.5 h-10 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  جمع‌بندی مدیریتی مدرس (پس از ثبت رأی نمایش داده می‌شود)
                </label>
                <textarea
                  rows={3}
                  value={pollTakeaway}
                  onChange={(e) => setPollTakeaway(e.target.value)}
                  placeholder="نکته کلیدی اجرایی که پس از رأی‌گیری نمایان شود..."
                  className="exec-input w-full rounded-xl p-3.5 text-xs leading-6"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={pollAutoActivate}
                  onChange={(e) => setPollAutoActivate(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 accent-sky-400"
                />
                <span>فعال‌سازی فوری برای همه مدیران پس از ذخیره</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setPollDrawerOpen(false)}
                  className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 h-10 text-xs font-medium text-slate-300 hover:text-slate-100 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={savingPoll}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 px-5 h-10 text-xs font-semibold text-slate-950 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>ذخیره نظرسنجی</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
