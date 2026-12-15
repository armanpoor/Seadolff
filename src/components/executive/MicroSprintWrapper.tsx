import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Lightbulb,
  MessageSquareHeart,
  Send,
  Star,
  Target,
  XCircle,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { MODULE_CRISIS_HOOKS } from '../../data/executiveStandardsData';
import type { SessionPulseIntent } from '../../types/lms';
import { toPersianDigits } from '../../utils/persian';

interface MerrillCrisisHookCardProps {
  moduleId: string;
}

export const MerrillCrisisHookCard: React.FC<MerrillCrisisHookCardProps> = ({ moduleId }) => {
  const { currentUser, actionCommitments, addActionCommitment } = useLms();
  const { showToast } = useToast();

  const hook = MODULE_CRISIS_HOOKS[moduleId];
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [committing, setCommitting] = useState(false);

  const alreadyCommitted = useMemo(() => {
    if (!hook || !currentUser) return false;
    return actionCommitments.some(
      (c) =>
        c.user_id === currentUser.id &&
        c.title.trim() === hook.suggestedCommitmentTitle.trim()
    );
  }, [actionCommitments, currentUser, hook]);

  if (!hook) return null;

  const selectedOption = selectedIdx !== null ? hook.options[selectedIdx] : null;

  const handleQuickCommit = async () => {
    if (alreadyCommitted) return;
    setCommitting(true);
    try {
      await addActionCommitment({
        session_number: hook.sessionNumber,
        title: hook.suggestedCommitmentTitle,
        software_used: hook.suggestedSoftware,
        weekly_minutes_saved: hook.suggestedWeeklyMinutes,
        status: 'in_progress',
      });
      showToast('تعهد اقدام ۷ روزه این ریزدرس برای واحد شما ثبت شد.', 'success');
    } finally {
      setCommitting(false);
    }
  };

  return (
    <section
      aria-label="چالش ۶۰ ثانیه‌ای شروع ریزدرس"
      className="exec-surface rounded-2xl p-5 sm:p-6 space-y-4"
    >
      {/* Clean Header */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1 font-medium text-amber-300">
            <Flame className="h-3.5 w-3.5" />
            <span>چالش عملیاتی قبل از درس (اصل مریل)</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{hook.badgeLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            <span>{toPersianDigits(hook.estimatedMinutes)} دقیقه</span>
          </span>
        </div>
        <h3 className="text-base font-semibold text-slate-50 leading-snug">
          {hook.scenarioTitle}
        </h3>
      </div>

      {/* Crisis Question + 3 Clean Choices */}
      <div className="space-y-3">
        <p className="text-xs sm:text-sm text-slate-300 leading-7">{hook.scenarioPrompt}</p>

        <div className="space-y-2">
          {hook.options.map((opt, idx) => {
            const isChosen = selectedIdx === idx;
            const showTone =
              selectedIdx !== null && isChosen
                ? opt.isOptimal
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-100'
                  : 'border-rose-500/50 bg-rose-500/10 text-rose-100'
                : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-600';

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full text-right rounded-xl border px-4 py-3 text-xs sm:text-sm transition-colors cursor-pointer flex items-start gap-3 ${showTone}`}
              >
                <span className="text-xs font-semibold text-slate-400 shrink-0 mt-0.5 tabular-nums">
                  {toPersianDigits(idx + 1)}.
                </span>
                <span className="leading-6">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {selectedOption && (
          <div
            className={`rounded-xl border px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm leading-6 ${
              selectedOption.isOptimal
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-100'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-100'
            }`}
          >
            {selectedOption.isOptimal ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-1" />
            ) : (
              <XCircle className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
            )}
            <p>{selectedOption.feedback}</p>
          </div>
        )}
      </div>

      {/* Progressive Disclosure: 60-Second Executive TL;DR & 1-Click 7-Day Commitment */}
      <div className="pt-3 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSummaryOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>خلاصه ۶۰ ثانیه‌ای و اقدام پیشنهادی هفته</span>
            {summaryOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            disabled={alreadyCommitted || committing}
            onClick={handleQuickCommit}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 h-8 text-xs font-medium transition-colors cursor-pointer ${
              alreadyCommitted
                ? 'text-emerald-400'
                : 'border border-slate-700/80 bg-slate-900/70 hover:border-sky-400/50 text-slate-200'
            }`}
          >
            <Target className="h-3.5 w-3.5 text-sky-400" />
            <span>
              {alreadyCommitted
                ? 'در تعهد ۷ روزه ثبت شد ✓'
                : committing
                ? 'در حال ثبت...'
                : 'افزودن به تعهد ۷ روزه'}
            </span>
          </button>
        </div>

        {summaryOpen && (
          <div className="mt-4 pt-4 border-t border-slate-800/70 grid grid-cols-1 lg:grid-cols-3 gap-5">
            <ul className="lg:col-span-2 space-y-2 text-xs text-slate-300">
              {hook.tldrPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2 leading-6">
                  <span className="text-sky-400 shrink-0">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 lg:border-r lg:border-slate-800/80 lg:pr-5">
              <p className="text-xs font-medium text-slate-400">اقدام پیشنهادی این هفته</p>
              <p className="text-xs text-slate-200 leading-6">{hook.suggestedCommitmentTitle}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

interface SessionPulseFeedbackCardProps {
  sessionNumber: number;
}

export const SessionPulseFeedbackCard: React.FC<SessionPulseFeedbackCardProps> = ({
  sessionNumber,
}) => {
  const { currentUser, sessionPulses, saveSessionPulse } = useLms();
  const { showToast } = useToast();

  const existing = useMemo(
    () =>
      sessionPulses.find(
        (p) => p.user_id === currentUser?.id && p.session_number === sessionNumber
      ),
    [sessionPulses, currentUser, sessionNumber]
  );

  const [expanded, setExpanded] = useState(false);
  const [relevance, setRelevance] = useState<number>(existing?.relevance_score ?? 5);
  const [engagement, setEngagement] = useState<number>(existing?.engagement_score ?? 5);
  const [intent, setIntent] = useState<SessionPulseIntent>(existing?.apply_intent ?? 'this_week');
  const [note, setNote] = useState<string>(existing?.feedback_note ?? '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSessionPulse({
        session_number: sessionNumber,
        relevance_score: relevance,
        engagement_score: engagement,
        apply_intent: intent,
        feedback_note: note.trim(),
      });
      showToast('نبض‌سنجی اجرایی جلسه (سطح ۱ کرک‌پاتریک) ثبت شد. سپاس از بازخورد شما!', 'success');
      setExpanded(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label="نبض‌سنجی ۲۰ ثانیه‌ای جلسه"
      className="exec-surface rounded-2xl overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-slate-800/25 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <MessageSquareHeart className="h-4 w-4 text-sky-400 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-100">
              نبض‌سنجی ۲۰ ثانیه‌ای جلسه (کرک‌پاتریک سطح ۱)
            </h3>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              این جلسه چقدر به کار واقعی امروز شما در سی‌دلف کمک کرد؟
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs">
          {existing ? (
            <span className="text-emerald-400 font-medium">ثبت شده ✓ · ویرایش</span>
          ) : (
            <span className="text-sky-400 font-medium">ثبت بازخورد</span>
          )}
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </div>
      </button>

      {expanded && (
        <form
          onSubmit={handleSubmit}
          className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-800/80 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Metric 1: Relevance */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-300">
                ۱. ارتباط با کار روزمره واحد (۱ تا ۵)
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRelevance(n)}
                    className={`flex-1 rounded-lg border h-9 text-xs font-semibold transition-colors tabular-nums cursor-pointer flex items-center justify-center gap-1 ${
                      relevance === n
                        ? 'bg-sky-500 border-sky-400 text-slate-950'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    <span>{toPersianDigits(n)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Metric 2: Engagement */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-300">
                ۲. جذابیت و وضوح ارائه (۱ تا ۵)
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setEngagement(n)}
                    className={`flex-1 rounded-lg border h-9 text-xs font-semibold transition-colors tabular-nums cursor-pointer flex items-center justify-center gap-1 ${
                      engagement === n
                        ? 'bg-sky-500 border-sky-400 text-slate-950'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    <span>{toPersianDigits(n)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Metric 3: Immediate Application Intent */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-300">
                ۳. زمان استفاده عملی در واحد
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'today', label: 'همین امروز' },
                    { id: 'this_week', label: 'این هفته' },
                    { id: 'need_help', label: 'نیاز به کمک' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setIntent(opt.id)}
                    className={`rounded-lg border h-9 px-1.5 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      intent === opt.id
                        ? 'bg-sky-500 border-sky-400 text-slate-950 font-semibold'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="پیشنهاد کوتاه برای کاربردی‌تر شدن جلسه بعدی (اختیاری)..."
              className="exec-input flex-1 rounded-xl px-4 h-10 text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-xs sm:text-sm px-5 h-10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {saving ? 'در حال ثبت...' : existing ? 'بروزرسانی بازخورد' : 'ثبت نبض‌سنجی'}
              </span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
