import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BellRing,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Filter,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { ORG_UNITS } from '../../data/seadulfOrg';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard } from '../../utils/clipboard';
import { toPersianDigits } from '../../utils/persian';
import { TechnicalDeepDivePanel } from '../session1/TechnicalDeepDivePanel';
import { DEPARTMENT_PROMPT_BANK, type DepartmentPromptCard } from './session2Data';

interface Module4PromptBankAndTimerProps {
  showTechnical: boolean;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onSendPromptToBuilder: (card: DepartmentPromptCard) => void;
  onOpenQuizTab: () => void;
}

const TIMER_PRESETS_MINUTES = [5, 10, 15, 20] as const;

const CATEGORY_FILTERS = [
  { id: 'all', label: 'همه ۱۰ پرامپت' },
  { id: 'operations', label: 'عملیات بندری و گیت' },
  { id: 'technical_hsed', label: 'ایمنی (HSED) و فنی' },
  { id: 'finance_hr', label: 'مالی، اداری و منابع انسانی' },
  { id: 'governance_exec', label: 'قراردادها، IT و هیئت‌مدیره' },
] as const;

function playWebAudioChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 pleasant workshop chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.18);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + idx * 0.18 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.18 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.18);
      osc.stop(ctx.currentTime + idx * 0.18 + 0.6);
    });
  } catch {
    // Audio playback may be blocked if no user gesture yet
  }
}

export const WorkshopTimerWidget: React.FC<{ largeProjector?: boolean }> = ({
  largeProjector = false,
}) => {
  const { showToast } = useToast();

  // Classroom Countdown Timer state (default 15 minutes = 900s)
  const [selectedMinutes, setSelectedMinutes] = useState<number>(15);
  const [secondsLeft, setSecondsLeft] = useState<number>(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const chimePlayedRef = useRef(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          if (!chimePlayedRef.current) {
            chimePlayedRef.current = true;
            if (!isMuted) {
              playWebAudioChime();
            }
            showToast(
              `زمان کارگاه عملی ${toPersianDigits(selectedMinutes)} دقیقه‌ای به پایان رسید!`,
              'info'
            );
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, isMuted, selectedMinutes, showToast]);

  const handleSelectPreset = (minutes: number) => {
    setTimerRunning(false);
    setTimerFinished(false);
    chimePlayedRef.current = false;
    setSelectedMinutes(minutes);
    setSecondsLeft(minutes * 60);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    chimePlayedRef.current = false;
    setSecondsLeft(selectedMinutes * 60);
  };

  const totalDurationSeconds = selectedMinutes * 60;
  const remainingFraction =
    totalDurationSeconds > 0 ? secondsLeft / totalDurationSeconds : 0;
  const elapsedPercent =
    totalDurationSeconds > 0
      ? Math.round(((totalDurationSeconds - secondsLeft) / totalDurationSeconds) * 100)
      : 0;

  // SVG circular progress ring geometry
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - remainingFraction);

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      className={`rounded-2xl border transition-all ${
        largeProjector ? 'p-7 sm:p-10 space-y-7' : 'p-5 sm:p-6 space-y-4'
      } ${
        timerFinished
          ? 'bg-emerald-950/40 border-emerald-400 shadow-lg shadow-emerald-500/20 animate-pulse'
          : 'bg-gradient-to-l from-slate-900/95 via-slate-950/95 to-cyan-950/35 border-cyan-500/40'
      }`}
    >
      <div
        className={`flex flex-col ${
          largeProjector ? 'items-center text-center gap-6' : 'lg:flex-row lg:items-center justify-between gap-5'
        }`}
      >
        <div className="space-y-2">
          <div
            className={`flex items-center gap-2 font-bold text-cyan-300 ${
              largeProjector ? 'justify-center text-base sm:text-lg' : 'text-xs'
            }`}
          >
            <Timer className={largeProjector ? 'h-5 w-5' : 'h-4 w-4'} />
            <span>تایمر شمارش معکوس کارگاه عملی کلاسی (Web Audio API)</span>
          </div>
          <h3
            className={`font-extrabold text-slate-50 ${
              largeProjector ? 'text-xl sm:text-2xl' : 'text-sm sm:text-base'
            }`}
          >
            تمرین عملی: انتخاب پرامپت واحد، جایگذاری داده ناشناس‌شده و اجرای زنده
          </h3>
          <p
            className={`text-slate-400 leading-relaxed ${
              largeProjector ? 'text-sm sm:text-base max-w-2xl mx-auto' : 'text-xs'
            }`}
          >
            زمان تمرین را انتخاب کنید و تایمر را آغاز نمایید؛ در پایان شمارش معکوس زنگ ملایم پایان
            کارگاه و هشدار بصری فعال می‌شود.
          </p>
        </div>

        {/* Circular SVG Progress Ring + Controls */}
        <div
          className={`flex flex-col sm:flex-row items-center shrink-0 ${
            largeProjector ? 'gap-7' : 'gap-4'
          }`}
        >
          <div
            className={`relative flex items-center justify-center shrink-0 ${
              largeProjector ? 'h-44 w-44 sm:h-52 sm:w-52' : 'h-28 w-28'
            }`}
          >
            <svg
              className={`${largeProjector ? 'h-44 w-44 sm:h-52 sm:w-52' : 'h-28 w-28'} -rotate-90`}
              viewBox="0 0 112 112"
              aria-hidden="true"
            >
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-slate-800"
              />
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                className={`transition-all duration-500 ${
                  timerFinished
                    ? 'text-emerald-400'
                    : secondsLeft <= 60 && timerRunning
                    ? 'text-amber-400'
                    : 'text-cyan-400'
                }`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                dir="ltr"
                className={`font-mono font-black tabular-nums ${
                  largeProjector ? 'text-3xl sm:text-4xl' : 'text-xl'
                } ${
                  timerFinished
                    ? 'text-emerald-300'
                    : secondsLeft <= 60 && timerRunning
                    ? 'text-amber-300'
                    : 'text-slate-50'
                }`}
              >
                {toPersianDigits(minsDisplay)}:{toPersianDigits(secsDisplay)}
              </span>
              <span
                className={`text-slate-400 tabular-nums mt-1 ${
                  largeProjector ? 'text-xs sm:text-sm' : 'text-[10px]'
                }`}
              >
                {timerFinished ? 'پایان ✓' : `${toPersianDigits(elapsedPercent)}٪`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setTimerFinished(false);
                if (secondsLeft === 0) setSecondsLeft(selectedMinutes * 60);
                chimePlayedRef.current = false;
                setTimerRunning((prev) => !prev);
              }}
              className={`inline-flex items-center gap-2 rounded-xl font-bold transition-colors cursor-pointer ${
                largeProjector ? 'px-5 py-3 text-sm sm:text-base' : 'px-4 py-2.5 text-xs'
              } ${
                timerRunning
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              {timerRunning ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>توقف</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>شروع</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetTimer}
              className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-sky-400/60 font-semibold text-slate-200 transition-colors cursor-pointer ${
                largeProjector ? 'px-4 py-3 text-sm' : 'px-3.5 py-2.5 text-xs'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              <span>بازنشانی</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border font-semibold transition-colors cursor-pointer ${
                largeProjector ? 'px-4 py-3 text-sm' : 'px-3 py-2.5 text-xs'
              } ${
                isMuted
                  ? 'border-rose-500/50 bg-rose-950/30 text-rose-300'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/60'
              }`}
              aria-label={isMuted ? 'فعال‌سازی صدای زنگ' : 'بی‌صدا کردن زنگ'}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{isMuted ? 'بی‌صدا' : 'صدا فعال'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isMuted) {
                  showToast('تایمر در حالت بی‌صداست؛ برای شنیدن زنگ صدا را فعال کنید.', 'warning');
                  return;
                }
                playWebAudioChime();
                showToast('صدای زنگ پایان کارگاه پخش شد.', 'info');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-cyan-400/60 font-semibold text-cyan-300 transition-colors cursor-pointer ${
                largeProjector ? 'px-4 py-3 text-sm' : 'px-3 py-2.5 text-xs'
              }`}
            >
              <BellRing className="h-4 w-4" />
              <span>تست زنگ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Presets & Progress Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${largeProjector ? 'text-xs sm:text-sm' : 'text-[11px]'} text-slate-400 ml-1`}>
            انتخاب سریع زمان:
          </span>
          {TIMER_PRESETS_MINUTES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleSelectPreset(m)}
              className={`rounded-lg font-semibold transition-colors cursor-pointer tabular-nums ${
                largeProjector ? 'px-4 py-1.5 text-sm' : 'px-3 py-1 text-xs'
              } ${
                selectedMinutes === m
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-sky-400/50'
              }`}
            >
              {toPersianDigits(m)} دقیقه
            </button>
          ))}
        </div>

        <div className="flex-1 max-w-md h-2.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-cyan-400 transition-all duration-300"
            style={{ width: `${elapsedPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export const SeadulfPromptBank: React.FC<{
  onSendPromptToBuilder?: (card: DepartmentPromptCard) => void;
}> = ({ onSendPromptToBuilder }) => {
  const { currentUser, userCluster } = useLms();
  const { showToast } = useToast();

  const defaultClusterCategory =
    userCluster.id === 'blue'
      ? 'operations'
      : userCluster.id === 'green'
      ? 'finance_hr'
      : userCluster.id === 'orange'
      ? 'technical_hsed'
      : userCluster.id === 'purple'
      ? 'governance_exec'
      : 'all';

  // Prompt Bank state (defaults cleanly to manager's cluster to avoid visual overload)
  const [categoryFilter, setCategoryFilter] = useState<string>(defaultClusterCategory);
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [forMyUnitOnly, setForMyUnitOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedPromptIds, setExpandedPromptIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const userDepartmentId = currentUser?.department_id ?? '';
  const userDepartmentName = currentUser?.department_name ?? 'واحد سازمانی شما';

  const isRecommendedForUser = (card: DepartmentPromptCard) =>
    Boolean(userDepartmentId) && card.relatedUnitIds.includes(userDepartmentId);

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DEPARTMENT_PROMPT_BANK.filter((card) => {
      if (categoryFilter !== 'all' && card.category !== categoryFilter) return false;
      if (unitFilter !== 'all' && !card.relatedUnitIds.includes(unitFilter)) return false;
      if (forMyUnitOnly && userDepartmentId && !card.relatedUnitIds.includes(userDepartmentId)) {
        return false;
      }
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        card.unitName.toLowerCase().includes(q) ||
        card.softwareNames.some((s) => s.toLowerCase().includes(q)) ||
        card.fullPrompt.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, unitFilter, forMyUnitOnly, userDepartmentId, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedPromptIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPrompt = async (card: DepartmentPromptCard) => {
    const ok = await copyToClipboard(card.fullPrompt);
    if (ok) {
      setCopiedId(card.id);
      showToast(`کپی شد ✓ (پرامپت ${card.unitName})`, 'success');
      window.setTimeout(() => setCopiedId(null), 2000);
    } else {
      showToast('دسترسی به کلیپ‌بورد مسدود است؛ لطفاً متن را دستی کپی کنید.', 'warning');
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2">
              <BookMarked className="h-4 w-4 text-sky-400" />
              <span>
                بانک کپی سریع ۱۰ پرامپت تخصصی سی‌دلف ({toPersianDigits(filteredPrompts.length)} از ۱۰
                پرامپت)
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              تمامی پرامپت‌ها کامل و در ساختار R-C-T-F با جایگاه{' '}
              <code dir="ltr" className="font-mono text-cyan-300">
                [متن/داده ناشناس‌شده]
              </code>{' '}
              و گارد ضدتوهم آماده کپی یا ارسال به سازنده هستند.
            </p>
          </div>

          {userDepartmentId && (
            <button
              type="button"
              onClick={() => setForMyUnitOnly((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto ${
                forMyUnitOnly
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20'
                  : 'bg-emerald-950/35 border-emerald-500/45 text-emerald-300 hover:bg-emerald-950/55'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>پرامپت‌های پیشنهادی واحد من ({userDepartmentName})</span>
            </button>
          )}
        </div>

        {/* Search + Unit Dropdown Toolbar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-7">
            <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جست‌وجو در عنوان، واحد سازمانی یا نرم‌افزار (اسمارتک، تدبیر، پارسه، کسرا...)..."
              className="w-full rounded-xl bg-slate-950 border border-slate-800 pr-9 pl-3 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div className="relative md:col-span-5">
            <Filter className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              aria-label="فیلتر بر اساس واحد سازمانی"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 pr-9 pl-3 py-2.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              <option value="all">فیلتر واحد سازمانی: همه {toPersianDigits(ORG_UNITS.length)} واحد</option>
              {ORG_UNITS.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORY_FILTERS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryFilter(cat.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              categoryFilter === cat.id
                ? 'bg-sky-500 text-slate-950 font-bold'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-sky-400/50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 10 Prompt Cards */}
      {filteredPrompts.length === 0 ? (
        <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-8 text-center space-y-3 text-xs text-slate-400">
          <p>پرامپتی مطابق فیلترهای انتخاب‌شده یافت نشد.</p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setUnitFilter('all');
              setForMyUnitOnly(false);
              setSearchQuery('');
            }}
            className="rounded-lg bg-sky-500 text-slate-950 font-bold px-4 py-2 cursor-pointer"
          >
            نمایش همه ۱۰ پرامپت
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPrompts.map((card) => {
            const isExpanded = Boolean(expandedPromptIds[card.id]);
            const isCopied = copiedId === card.id;
            const recommended = isRecommendedForUser(card);

            return (
              <article
                key={card.id}
                className={`rounded-2xl transition-colors overflow-hidden border ${
                  recommended
                    ? 'bg-emerald-950/15 border-emerald-500/50 hover:border-emerald-400'
                    : 'bg-slate-950/75 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Card Top Summary */}
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                        <span className="font-extrabold text-sky-400">
                          پرامپت {toPersianDigits(card.order)} از ۱۰
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-cyan-300">{card.unitName}</span>
                        {recommended && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                              <Sparkles className="h-3 w-3" />
                              <span>پیشنهادی واحد شما</span>
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-300">
                          سامانه‌ها: {card.softwareNames.join('، ')}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-50 leading-relaxed">
                        {card.title}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onSendPromptToBuilder && (
                        <button
                          type="button"
                          onClick={() => onSendPromptToBuilder(card)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-cyan-400/60 px-3 py-2 text-xs font-semibold text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Wand2 className="h-3.5 w-3.5" />
                          <span>ارسال به سازنده پرامپت</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(card)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-3.5 py-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>کپی شد ✓</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>کپی پرامپت</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Input Hint & Anonymization Rule */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2.5 text-slate-300 leading-relaxed">
                      <strong className="text-sky-300">ورودی مورد نیاز: </strong>
                      {card.inputHint}
                    </div>
                    <div className="rounded-xl bg-amber-950/25 border border-amber-500/30 px-3.5 py-2.5 text-amber-100 leading-relaxed flex items-start gap-2">
                      <ShieldAlert className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-amber-200">الزام ناشناس‌سازی: </strong>
                        {card.anonymizationRule}
                      </span>
                    </div>
                  </div>

                  {/* Toggle Full Prompt View */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => toggleExpand(card.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          <span>بستن متن کامل پرامپت R-C-T-F</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          <span>مشاهده متن کامل پرامپت R-C-T-F (بدون خلاصه‌سازی)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Full Unabridged R-C-T-F Prompt Body */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-3">
                    <pre className="whitespace-pre-wrap text-xs sm:text-[13px] text-slate-100 leading-7 font-sans">
                      {card.fullPrompt}
                    </pre>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const Module4PromptBankAndTimer: React.FC<Module4PromptBankAndTimerProps> = ({
  showTechnical,
  isCompleted,
  onToggleComplete,
  onSendPromptToBuilder,
  onOpenQuizTab,
}) => {
  return (
    <section
      id="s2-module-4"
      className="scroll-mt-32 glass-surface rounded-2xl p-5 sm:p-7 space-y-7"
    >
      {/* Module Header */}
      <div className="space-y-2.5 border-b border-slate-800/90 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400 tabular-nums">
            <span className="font-bold text-sky-400">ماژول {toPersianDigits(4)} (کارگاه عملی)</span>
            <span aria-hidden="true">·</span>
            <span>مدت: {toPersianDigits(30)} دقیقه</span>
            <span aria-hidden="true">·</span>
            <span>بانک ۱۰ پرامپت طلایی تمام واحدهای سی‌دلف و تایمر کارگاه</span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-50 leading-relaxed">
          بانک جامع ۱۰ پرامپت طلایی تمام واحدهای سی‌دلف + تایمر کارگاه عملی + آزمون جلسه ۲
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-7">
          تمامی ۱۰ پرامپت زیر با فرمول کامل R-C-T-F و خط قرمز ضدتوهم ویژه نرم‌افزارهای واقعی سی‌دلف
          (نرم‌افزار حقوقی، اسمارتک، نکسوس، تدبیر، پارسه، کسرا، اتوماسیون اداری، اتوکد و Axxon-net)
          تدوین شده‌اند. با فیلتر هوشمند واحد خودتان پرامپت پیشنهادی را انتخاب کرده، تایمر کارگاه را
          روشن کنید و پس از تکمیل ماژول وارد آزمون جلسه دوم شوید.
        </p>
      </div>

      {/* 1. Classroom Live Countdown Timer with Circular SVG Progress Ring */}
      <WorkshopTimerWidget />

      {/* 2. Unabridged 10-Prompt Seadulf Department Bank */}
      <SeadulfPromptBank onSendPromptToBuilder={onSendPromptToBuilder} />

      {/* Technical Deep-Dive Panel */}
      <TechnicalDeepDivePanel
        visible={showTechnical}
        subtitle="دیدگاه معماری و فنی (ویژه واحد IT و مدیران فنی) — حاکمیت کتابخانه پرامپت سازمانی:"
        points={[
          {
            heading: '۱. نسخه‌گذاری پرامپت‌های تاییدشده (Prompt Versioning)',
            body: 'پرامپت‌های تاییدشده هر واحد با شناسه و نسخه (مثلاً v1.2) در مخزن مرکزی نگهداری می‌شوند تا با تغییر ساختار خروجی اسمارتک یا تدبیر به‌صورت یکپارچه بروزرسانی شوند.',
          },
          {
            heading: '۲. چک‌لیست و فیلتر پیش‌اجرا برای جلوگیری از نشت PII',
            body: 'پیش از ارسال متن به مدل، فیلتر خودکار DLP کدهای ملی ۱۰ رقمی، شماره تماس و اطلاعات بانکی را شناسایی و جایگزین کد ناشناس می‌کند.',
          },
          {
            heading: '۳. عرضه به‌عنوان ابزارهای یک‌کلیکی داخلی در نکسوس',
            body: 'این ۱۰ الگوی تاییدشده به‌صورت فرم‌های آماده یک‌کلیکی (Internal Tools) در میز کار نکسوس قرار می‌گیرند تا کارشناسان بدون نیاز به کپی دستی از آن استفاده کنند.',
          },
        ]}
        codeTitle="نمونه رجیستری نسخه‌گذاری‌شده پرامپت‌های مجاز در درگاه نکسوس"
        codeSnippet={`{
  "prompt_id": "seadulf.reefer.shift_anomaly",
  "version": "1.2.0",
  "owner_unit": "reefer_site",
  "pii_dlp_guard": ["national_id_10d", "mobile_ir", "iban_ir"],
  "temperature": 0.1,
  "approved_by_it": true
}`}
      />

      {/* Completion Button */}
      <div className="pt-2 space-y-4">
        <button
          type="button"
          onClick={onToggleComplete}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition-all cursor-pointer ${
            isCompleted
              ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/15'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده ✓ (ماژول ۴ جلسه ۲ در کارنامه شما ثبت شد)</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>مطالعه این ماژول را تکمیل کردم ✓</span>
            </>
          )}
        </button>

        {/* Direct CTA Card Below Module 4 Completion Button */}
        <div className="rounded-2xl bg-gradient-to-l from-sky-950/60 via-slate-900/95 to-emerald-950/50 border border-sky-400/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-cyan-300">گام پایانی جلسه دوم</p>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-50">
              آماده ارزیابی هستید؟ ورود به آزمون تعاملی جلسه دوم
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              پس از تکمیل ۴ ماژول، پاسخ به ۸ سوال سناریومحور جلسه دوم را ثبت کنید و کارنامه خود را
              بروزرسانی نمایید.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenQuizTab}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs sm:text-sm px-5 py-3 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-emerald-500/20"
          >
            <HelpCircle className="h-4 w-4" />
            <span>ورود به آزمون تعاملی جلسه دوم</span>
          </button>
        </div>
      </div>
    </section>
  );
};
