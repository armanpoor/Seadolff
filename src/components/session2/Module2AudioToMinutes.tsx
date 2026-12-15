import React, { useEffect, useMemo, useState } from 'react';
import {
  AudioLines,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Edit3,
  FileText,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard } from '../../utils/clipboard';
import { toPersianDigits } from '../../utils/persian';
import { GlossaryTerm } from '../session1/GlossaryTerm';
import { TechnicalDeepDivePanel } from '../session1/TechnicalDeepDivePanel';
import {
  AUDIO_MINUTES_MASTER_PROMPT,
  AUDIO_MINUTES_SCENARIOS,
  type AudioMinutesScenario,
} from './session2Data';

interface Module2AudioToMinutesProps {
  showTechnical: boolean;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

type MinutesOutputTab = 'minutes' | 'nexus';

interface ExtractedDecision {
  id: string;
  title: string;
  ownerUnitId: string;
  ownerUnitName: string;
  dueDate: string;
  priority: 'فوری' | 'بالا' | 'متوسط';
  status: string;
}

const PROCESSING_STEPS = [
  'تفکیک سخنگویان و حذف محاورات پراکنده',
  'استخراج مصوبات، مسئولان و مهلت‌ها',
  'قالب‌بندی صورت‌جلسه و وظایف نکسوس',
] as const;

export const AudioToMinutesWorkflowStrip: React.FC = () => (
  <div className="space-y-4">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {[
        {
          step: '۱',
          title: 'ضبط صوت جلسه',
          desc: 'ضبط صوت جلسه یا ویس سرپرست با گوشی یا رکوردر جلسه (با اطلاع حاضران).',
          color: 'border-sky-500/35 bg-sky-950/25 text-sky-300',
        },
        {
          step: '۲',
          title: 'تبدیل دقیق گفتار به متن (ASR)',
          desc: 'پیاده‌سازی گفتار فارسی به متن خوانا همراه با زمان و تفکیک گویندگان.',
          color: 'border-cyan-500/35 bg-cyan-950/25 text-cyan-300',
        },
        {
          step: '۳',
          title: 'پردازش با پرامپت اختصاصی',
          desc: 'حذف حاشیه‌ها، استخراج تصمیمات قطعی، واحد مسئول، مهلت و ریسک‌ها بدون حدس.',
          color: 'border-amber-500/35 bg-amber-950/25 text-amber-300',
        },
        {
          step: '۴',
          title: 'خروجی دوگانه + تأیید انسانی',
          desc: 'تولید هم‌زمان «صورت‌جلسه رسمی» + «چک‌لیست وظایف نکسوس» با بازبینی مدیر جلسه.',
          color: 'border-emerald-500/35 bg-emerald-950/25 text-emerald-300',
        },
      ].map((item) => (
        <div key={item.step} className={`rounded-2xl border p-4 space-y-1.5 ${item.color}`}>
          <p className="text-xs font-extrabold tabular-nums">
            گام {toPersianDigits(item.step)} · {item.title}
          </p>
          <p className="text-xs text-slate-200 leading-relaxed">{item.desc}</p>
        </div>
      ))}
    </div>

    <div className="rounded-xl bg-amber-950/30 border border-amber-500/40 px-4 py-3 flex items-start gap-3 text-xs text-amber-100 leading-relaxed">
      <ShieldAlert className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
      <div>
        <strong className="text-amber-200">هشدار امنیتی و الزام تأیید انسانی: </strong>
        پیش از ارسال متن جلسه به ابزارهای عمومی، نام واقعی مشتریان، کد ملی و ارقام محرمانه
        قرارداد را ناشناس‌سازی کنید. همچنین ارسال صوت جلسات محرمانه در پیام‌رسان‌های عمومی ممنوع
        است و ابلاغ نهایی مصوبات حتماً پس از بازبینی انسانی در{' '}
        <strong className="text-sky-300">نکسوس</strong> انجام می‌شود.
      </div>
    </div>
  </div>
);

export const MeetingMinutesDemo: React.FC = () => {
  const { currentUser } = useLms();
  const { showToast } = useToast();

  const [activeScenarioId, setActiveScenarioId] = useState(AUDIO_MINUTES_SCENARIOS[0].id);
  const [editableTranscript, setEditableTranscript] = useState(
    AUDIO_MINUTES_SCENARIOS[0].rawTranscript
  );
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  // 3-step animated pipeline state (~1.4s)
  const [processingStep, setProcessingStep] = useState<number>(0); // 0=idle, 1..3 running
  const [generatedFromTranscript, setGeneratedFromTranscript] = useState(
    AUDIO_MINUTES_SCENARIOS[0].rawTranscript
  );

  const [activeOutputTab, setActiveOutputTab] = useState<MinutesOutputTab>('minutes');
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});
  const [minutesFinalized, setMinutesFinalized] = useState(false);
  const [dispatchedToNexus, setDispatchedToNexus] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const scenario: AudioMinutesScenario =
    AUDIO_MINUTES_SCENARIOS.find((s) => s.id === activeScenarioId) ?? AUDIO_MINUTES_SCENARIOS[0];

  const approverLabel = currentUser?.full_name || 'مدیر واحد';

  // Parse any extra custom lines added by user beyond the preset rawTranscript
  const { effectiveBullets, effectiveDecisions } = useMemo(() => {
    const baseLines = new Set(
      scenario.rawTranscript
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    );
    const customLines = generatedFromTranscript
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 3 && !baseLines.has(l));

    const bullets = [...scenario.minutesSummaryBullets];
    const decisions: ExtractedDecision[] = scenario.decisions.map((d) => ({
      ...d,
      status: minutesFinalized ? `تأییدشده توسط ${approverLabel} ✓` : d.status,
    }));

    customLines.forEach((line, idx) => {
      const cleanLine = line.replace(/^\[[^\]]+\]\s*/, '');
      const colonIdx = cleanLine.indexOf(':');
      const speakerPart = colonIdx > 0 && colonIdx < 32 ? cleanLine.slice(0, colonIdx).trim() : '';
      const contentPart = colonIdx > 0 && colonIdx < 32 ? cleanLine.slice(colonIdx + 1).trim() : cleanLine;

      bullets.push(`بند افزوده‌شده از ویرایش متن جلسه: ${contentPart}`);
      decisions.push({
        id: `custom-${idx + 1}`,
        title: contentPart,
        ownerUnitId: 'custom_unit',
        ownerUnitName: speakerPart || 'واحد مسئول (نیازمند تعیین مدیر جلسه)',
        dueDate: 'مطابق متن ویرایش‌شده / نامشخص',
        priority: 'بالا',
        status: minutesFinalized
          ? `تأییدشده توسط ${approverLabel} ✓`
          : 'افزوده‌شده از متن کاربر (در انتظار تأیید)',
      });
    });

    return { effectiveBullets: bullets, effectiveDecisions: decisions };
  }, [scenario, generatedFromTranscript, minutesFinalized, approverLabel]);

  // Reset when switching scenario preset
  useEffect(() => {
    setEditableTranscript(scenario.rawTranscript);
    setGeneratedFromTranscript(scenario.rawTranscript);
    const initial: Record<string, boolean> = {};
    for (const d of scenario.decisions) {
      initial[d.id] = true;
    }
    setCheckedTasks(initial);
    setMinutesFinalized(false);
    setDispatchedToNexus(false);
    setIsPlayingAudio(false);
    setAudioProgress(0);
    setProcessingStep(0);
  }, [scenario]);

  // Simulated waveform playback timer
  useEffect(() => {
    if (!isPlayingAudio) return;
    const interval = window.setInterval(() => {
      setAudioProgress((prev) => {
        if (prev >= 100) {
          setIsPlayingAudio(false);
          return 100;
        }
        return prev + 4;
      });
    }, 180);
    return () => window.clearInterval(interval);
  }, [isPlayingAudio]);

  const handleRunPipeline = () => {
    setProcessingStep(1);
    setMinutesFinalized(false);
    setDispatchedToNexus(false);

    window.setTimeout(() => setProcessingStep(2), 450);
    window.setTimeout(() => setProcessingStep(3), 900);
    window.setTimeout(() => {
      setGeneratedFromTranscript(editableTranscript);
      setProcessingStep(0);
      // Ensure any custom task IDs default to checked
      const baseLines = new Set(
        scenario.rawTranscript
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
      );
      const customCount = editableTranscript
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 3 && !baseLines.has(l)).length;
      setCheckedTasks((prev) => {
        const next = { ...prev };
        for (let i = 0; i < customCount; i++) {
          next[`custom-${i + 1}`] = true;
        }
        return next;
      });
      showToast('صورت‌جلسه رسمی و چک‌لیست وظایف نکسوس با موفقیت تولید شد.', 'success');
    }, 1400);
  };

  // Group tasks by ownerUnitName for Tab 2
  const groupedNexusTasks = useMemo(() => {
    const groups = new Map<string, ExtractedDecision[]>();
    for (const item of effectiveDecisions) {
      const list = groups.get(item.ownerUnitName) ?? [];
      list.push(item);
      groups.set(item.ownerUnitName, list);
    }
    return Array.from(groups.entries());
  }, [effectiveDecisions]);

  const selectedTasksList = effectiveDecisions.filter((d) => checkedTasks[d.id] !== false);

  const formattedMinutesText = useMemo(() => {
    return `صورت‌جلسه رسمی استاندارد سی‌دلف
موضوع: ${scenario.title}
تاریخ و زمان: ${scenario.dateLabel}
حاضران و سمت‌ها: ${scenario.attendees.join(' | ')}

۱) خلاصه مدیریتی مباحث:
${effectiveBullets.map((b) => `- ${b}`).join('\n')}

۲) جدول مصوبات قطعی:
${effectiveDecisions
  .map(
    (d, i) =>
      `${toPersianDigits(i + 1)}. ${d.title} | مسئول: ${d.ownerUnitName} | مهلت: ${d.dueDate} | اولویت: ${d.priority} | وضعیت: ${d.status}`
  )
  .join('\n')}

۳) ریسک‌های شناسایی‌شده:
${scenario.risks.map((r) => `- ${r}`).join('\n')}`;
  }, [scenario, effectiveBullets, effectiveDecisions]);

  const formattedNexusChecklistText = useMemo(() => {
    const lines: string[] = [`چک‌لیست مصوبات آماده درج در ماژول وظایف نکسوس — ${scenario.title}`];
    groupedNexusTasks.forEach(([unitName, items]) => {
      const activeItems = items.filter((item) => checkedTasks[item.id] !== false);
      if (activeItems.length === 0) return;
      lines.push(`\n@${unitName}`);
      activeItems.forEach((t) => {
        lines.push(`- [${t.priority}] ${t.title} (مهلت: ${t.dueDate})`);
      });
    });
    return lines.join('\n');
  }, [scenario.title, groupedNexusTasks, checkedTasks]);

  const handleCopy = async (key: string, text: string, label: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      showToast(`کپی شد ✓ (${label})`, 'success');
      window.setTimeout(() => setCopiedKey(null), 2000);
    } else {
      showToast('دسترسی خودکار به کلیپ‌بورد مسدود است.', 'warning');
    }
  };

  const handleFinalizeMinutes = () => {
    setMinutesFinalized(true);
    showToast(`صورت‌جلسه با تأیید انسانی (${approverLabel}) نهایی‌سازی شد ✓`, 'success');
  };

  const handleDispatchNexus = () => {
    if (!minutesFinalized) {
      showToast('ابتدا تأیید انسانی و نهایی‌سازی صورت‌جلسه را انجام دهید.', 'warning');
      return;
    }
    if (selectedTasksList.length === 0) {
      showToast('حداقل یک اقدام برای درج در نکسوس انتخاب کنید.', 'warning');
      return;
    }
    setDispatchedToNexus(true);
    showToast(
      `${toPersianDigits(selectedTasksList.length)} مصوبه تأییدشده آماده درج در کارتابل نکسوس شد.`,
      'success'
    );
  };

  return (
    <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2">
              <Mic className="h-4 w-4 text-cyan-400" />
              <span>دمو تعاملی زنده: تبدیل متن خام جلسه به صورت‌جلسه رسمی و وظایف نکسوس</span>
            </h3>
            <p className="text-xs text-slate-400">
              یک نمونه جلسه واقعی را انتخاب کنید، متن پیاده‌شده را ویرایش یا خط جدیدی به آن اضافه کنید و
              خروجی دوگانه را بسازید:
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {AUDIO_MINUTES_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setActiveScenarioId(sc.id)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  scenario.id === sc.id
                    ? 'bg-sky-500 text-slate-950 font-bold'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-sky-400/50'
                }`}
              >
                {sc.unitLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Simulated Audio Player Bar */}
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsPlayingAudio((prev) => !prev)}
              className="h-11 w-11 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label={isPlayingAudio ? 'توقف پخش شبیه‌ساز ویس' : 'پخش شبیه‌ساز ویس'}
            >
              {isPlayingAudio ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </button>
            <div className="min-w-0 space-y-1">
              <p className="text-xs sm:text-sm font-bold text-slate-100 truncate">
                {scenario.title}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                <span className="inline-flex items-center gap-1 text-cyan-300">
                  <AudioLines className="h-3.5 w-3.5" />
                  <span>مدت فایل صوتی: {scenario.durationLabel}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{scenario.dateLabel}</span>
              </div>
            </div>
          </div>

          {/* Visual Waveform Bars + Progress */}
          <div className="flex-1 max-w-md space-y-1.5">
            <div className="flex items-end gap-1 h-7 px-1" aria-hidden="true">
              {[35, 60, 85, 45, 95, 70, 50, 88, 65, 40, 78, 92, 55, 70, 48, 82, 60, 90, 52, 68].map(
                (h, idx) => {
                  const barPct = ((idx + 1) / 20) * 100;
                  const active = audioProgress >= barPct;
                  return (
                    <span
                      key={idx}
                      className={`flex-1 rounded-full transition-colors ${
                        active ? 'bg-cyan-400' : 'bg-slate-700'
                      }`}
                      style={{ height: `${h}%` }}
                    />
                  );
                }
              )}
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
              <span>{isPlayingAudio ? 'در حال پخش ویس شبیه‌سازی‌شده...' : 'فایل صوتی آماده پردازش'}</span>
              <span>{toPersianDigits(audioProgress)}٪</span>
            </div>
          </div>
        </div>

        {/* Editable Raw Transcript Textarea + Generate CTA */}
        <div className="space-y-3 rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="raw-transcript-editor"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>متن خام پیاده‌شده از ویس (قابل ویرایش یا افزودن بند/مصوبه جدید توسط شما):</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setEditableTranscript(scenario.rawTranscript);
                setGeneratedFromTranscript(scenario.rawTranscript);
              }}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>بازگردانی متن نمونه</span>
            </button>
          </div>

          <textarea
            id="raw-transcript-editor"
            rows={5}
            value={editableTranscript}
            onChange={(e) => setEditableTranscript(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-700/80 p-3.5 text-xs sm:text-[13px] text-slate-100 leading-7 focus:border-cyan-400 focus:outline-none"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400">
              نکته آزمایشی: یک سطر جدید در انتهای متن بنویسید (مثلاً «مدیر IT: تا فردا ساعت ۱۶ لنز گیت
              ۲ کالیبره شود») و دکمه تولید را بزنید.
            </span>
            <button
              type="button"
              disabled={processingStep > 0}
              onClick={handleRunPipeline}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-70 text-slate-950 font-extrabold text-xs px-5 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-emerald-500/15"
            >
              {processingStep > 0 ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>در حال پردازش هوشمند...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>تولید خودکار صورت‌جلسه رسمی و وظایف نکسوس</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Animated 3-Step Processing State (~1.4s) OR Two-Tab Generated Output */}
        {processingStep > 0 ? (
          <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/40 p-5 space-y-3">
            <p className="text-xs font-bold text-cyan-300">
              در حال اجرای زنجیره تبدیل متن خام جلسه به صورت‌جلسه و وظایف نکسوس:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {PROCESSING_STEPS.map((label, idx) => {
                const stepNum = idx + 1;
                const active = processingStep === stepNum;
                const done = processingStep > stepNum;
                return (
                  <div
                    key={label}
                    className={`rounded-xl border px-3.5 py-3 text-xs flex items-center gap-2 transition-all ${
                      done
                        ? 'bg-emerald-950/35 border-emerald-500/45 text-emerald-200'
                        : active
                        ? 'bg-sky-950/45 border-sky-400 text-sky-100 animate-pulse'
                        : 'bg-slate-950/60 border-slate-800 text-slate-500'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : active ? (
                      <Loader2 className="h-4 w-4 text-sky-400 animate-spin shrink-0" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-slate-700 shrink-0" />
                    )}
                    <span className="font-semibold">{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Two-Tab Switcher */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 w-fit">
              <button
                type="button"
                onClick={() => setActiveOutputTab('minutes')}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeOutputTab === 'minutes'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                تب ۱ — صورت‌جلسه رسمی استاندارد سی‌دلف
              </button>
              <button
                type="button"
                onClick={() => setActiveOutputTab('nexus')}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeOutputTab === 'nexus'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                تب ۲ — چک‌لیست آماده درج در ماژول وظایف نکسوس (
                {toPersianDigits(effectiveDecisions.length)})
              </button>
            </div>

            {activeOutputTab === 'minutes' ? (
              <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 sm:p-5 space-y-5">
                {/* Official Header */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300 tabular-nums">
                      <span className="font-bold">هدر رسمی صورت‌جلسه سی‌دلف</span>
                      <span aria-hidden="true">·</span>
                      <span>تاریخ و ساعت: {scenario.dateLabel}</span>
                    </div>
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-50">
                      موضوع: {scenario.title}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-slate-100">حاضران و سمت‌ها: </strong>
                      {scenario.attendees.join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('minutes', formattedMinutesText, 'کل صورت‌جلسه رسمی')
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 hover:border-sky-400/60 text-slate-200 font-bold text-xs px-3.5 py-2 transition-colors cursor-pointer"
                    >
                      {copiedKey === 'minutes' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-400">کپی شد ✓</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-sky-400" />
                          <span>کپی کل صورت‌جلسه</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleFinalizeMinutes}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        minutesFinalized
                          ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      }`}
                    >
                      <UserCheck className="h-4 w-4" />
                      <span>
                        {minutesFinalized
                          ? `نهایی‌شده توسط ${approverLabel} ✓`
                          : `تأیید انسانی و نهایی‌سازی (توسط ${approverLabel})`}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Executive Bullets (3-4 bullets) */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-sky-300">خلاصه مدیریتی مباحث:</p>
                  <ul className="space-y-1.5 rounded-xl bg-slate-950/75 border border-slate-800 p-4 text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                    {effectiveBullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-sky-400 font-bold shrink-0">•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 6-Column Resolutions Table */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-emerald-300">
                    جدول مصوبات ({toPersianDigits(effectiveDecisions.length)} مصوبه استخراج‌شده):
                  </p>
                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">ردیف</th>
                          <th className="px-3 py-2.5 font-semibold">شرح دقیق مصوبه</th>
                          <th className="px-3 py-2.5 font-semibold">واحد / مسئول اقدام</th>
                          <th className="px-3 py-2.5 font-semibold">مهلت انجام</th>
                          <th className="px-3 py-2.5 font-semibold">اولویت</th>
                          <th className="px-3 py-2.5 font-semibold">وضعیت</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 bg-slate-950/50">
                        {effectiveDecisions.map((dec, idx) => (
                          <tr key={dec.id} className="hover:bg-slate-900/50">
                            <td className="px-3 py-3 text-slate-400 tabular-nums">
                              {toPersianDigits(idx + 1)}
                            </td>
                            <td className="px-3 py-3 text-slate-100 font-medium leading-relaxed min-w-[220px]">
                              {dec.title}
                            </td>
                            <td className="px-3 py-3 text-sky-300 whitespace-nowrap">
                              {dec.ownerUnitName}
                            </td>
                            <td className="px-3 py-3 text-slate-300 whitespace-nowrap tabular-nums">
                              {dec.dueDate}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap">
                              <span
                                className={`font-bold ${
                                  dec.priority === 'فوری'
                                    ? 'text-rose-400'
                                    : dec.priority === 'بالا'
                                    ? 'text-amber-300'
                                    : 'text-sky-300'
                                }`}
                              >
                                {dec.priority}
                              </span>
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap">
                              <span
                                className={`text-[11px] font-semibold ${
                                  minutesFinalized ? 'text-emerald-300' : 'text-amber-200'
                                }`}
                              >
                                {dec.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Risks */}
                <div className="rounded-xl bg-amber-950/20 border border-amber-500/30 p-3.5 space-y-1.5">
                  <p className="text-xs font-bold text-amber-300">ریسک‌ها و نکات کنترلی مطرح‌شده:</p>
                  <ul className="space-y-1 text-xs text-slate-200">
                    {scenario.risks.map((r, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-amber-400 shrink-0">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              /* Tab 2: Nexus Task Checklist Grouped by Unit + One-Click Copy */
              <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <ClipboardCheck className="h-4 w-4 text-emerald-400" />
                      <span>چک‌لیست آماده درج در ماژول وظایف نکسوس (گروه‌بندی‌شده به تفکیک واحد)</span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      کارهای هر مسئول با تگ <code dir="ltr" className="font-mono text-cyan-300">@واحد</code>{' '}
                      جدا شده و با یک کلیک آماده درج در کارتابل نکسوس است.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('nexus-tasks', formattedNexusChecklistText, 'چک‌لیست وظایف نکسوس')
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2 transition-colors cursor-pointer"
                  >
                    {copiedKey === 'nexus-tasks' ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>کپی شد ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>کپی برای درج مستقیم در نکسوس</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Unit-Grouped Checklists */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {groupedNexusTasks.map(([unitName, items]) => (
                    <div
                      key={unitName}
                      className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                        <span className="text-xs font-extrabold text-cyan-300">@{unitName}</span>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {toPersianDigits(items.length)} اقدام
                        </span>
                      </div>

                      <div className="space-y-2">
                        {items.map((item) => {
                          const checked = checkedTasks[item.id] !== false;
                          return (
                            <label
                              key={item.id}
                              className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-xs cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-slate-900/80 border-slate-700/80 text-slate-100'
                                  : 'bg-slate-950 border-slate-800/60 text-slate-500'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setCheckedTasks((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.checked,
                                  }))
                                }
                                className="mt-0.5 h-4 w-4 accent-emerald-400 shrink-0"
                              />
                              <div className="space-y-1">
                                <p className="font-semibold leading-relaxed">{item.title}</p>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                                  <span>مهلت: {item.dueDate}</span>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={
                                      item.priority === 'فوری'
                                        ? 'text-rose-400 font-bold'
                                        : item.priority === 'بالا'
                                        ? 'text-amber-300 font-bold'
                                        : 'text-sky-300'
                                    }
                                  >
                                    اولویت: {item.priority}
                                  </span>
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Human-in-the-Loop Gate */}
                <div className="rounded-xl bg-slate-950/90 border border-emerald-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <label className="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer leading-relaxed">
                    <input
                      type="checkbox"
                      checked={minutesFinalized}
                      onChange={(e) => {
                        setMinutesFinalized(e.target.checked);
                        if (!e.target.checked) setDispatchedToNexus(false);
                      }}
                      className="mt-0.5 h-4 w-4 accent-emerald-400 shrink-0"
                    />
                    <span>
                      <strong className="text-emerald-300">دروازه تأیید انسانی ({approverLabel}): </strong>
                      صحت متن مصوبات، واحدهای مسئول و مهلت‌های اجرا پیش از درج در کارتابل نکسوس
                      بررسی و تأیید شد.
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={handleDispatchNexus}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      dispatchedToNexus
                        ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {dispatchedToNexus ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        <span>ثبت‌شده در صف نکسوس ✓</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>ارسال مصوبات تأییدشده به نکسوس</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
  );
};

export const Module2AudioToMinutes: React.FC<Module2AudioToMinutesProps> = ({
  showTechnical,
  isCompleted,
  onToggleComplete,
}) => {
  const { showToast } = useToast();
  const [copiedMaster, setCopiedMaster] = useState(false);

  const handleCopyMaster = async () => {
    const ok = await copyToClipboard(AUDIO_MINUTES_MASTER_PROMPT);
    if (ok) {
      setCopiedMaster(true);
      showToast('کپی شد ✓ (پرامپت طلایی صورت‌جلسه)', 'success');
      window.setTimeout(() => setCopiedMaster(false), 2000);
    } else {
      showToast('دسترسی خودکار به کلیپ‌بورد مسدود است.', 'warning');
    }
  };

  return (
    <section
      id="s2-module-2"
      className="scroll-mt-32 glass-surface rounded-2xl p-5 sm:p-7 space-y-7"
    >
      {/* Module Header */}
      <div className="space-y-2.5 border-b border-slate-800/90 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400 tabular-nums">
            <span className="font-bold text-sky-400">ماژول {toPersianDigits(2)}</span>
            <span aria-hidden="true">·</span>
            <span>مدت: {toPersianDigits(35)} دقیقه</span>
            <span aria-hidden="true">·</span>
            <span>ویس جلسه ◀ صورت‌جلسه و نکسوس</span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-50 leading-relaxed">
          کارگاه کاربردی ۱ — «تبدیل ویس جلسات به صورت‌جلسه رسمی و استخراج خودکار مصوبات»
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-7">
          مدیران سی‌دلف روزانه در جلسات عملیاتی محوطه، هیئت‌مدیره، هماهنگی با خطوط کشتیرانی،
          پیمانکاران عمرانی/خدماتی و کمیته HSED شرکت می‌کنند و نوشتن صورت‌جلسه و پیگیری مصوبات
          زمان‌بر است. با ترکیب{' '}
          <GlossaryTerm term="ASR / Speech-to-Text" label="تبدیل دقیق گفتار فارسی به متن (ASR)" /> و
          پرامپت اختصاصی R-C-T-F، فایل صوتی جلسه هم‌زمان به «صورت‌جلسه رسمی» و «چک‌لیست آماده
          کپی در ماژول وظایف <strong className="text-sky-300">نکسوس (Nexus)</strong>» تبدیل می‌شود؛
          مشروط به عبور از دروازه <GlossaryTerm term="Human-in-the-Loop" label="تأیید انسانی" />.
        </p>
      </div>

      <AudioToMinutesWorkflowStrip />
      <MeetingMinutesDemo />

      {/* 3. Master Prompt Box */}
      <div className="rounded-2xl bg-slate-950/75 border border-sky-500/35 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-sky-400" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-100">
              پرامپت طلایی تبدیل ویس پیاده‌شده به صورت‌جلسه رسمی و وظایف نکسوس
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCopyMaster}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-3.5 py-2 transition-colors cursor-pointer"
          >
            {copiedMaster ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>کپی شد ✓</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>کپی مستر پرامپت</span>
              </>
            )}
          </button>
        </div>

        <pre className="whitespace-pre-wrap p-4 sm:p-5 text-xs text-slate-200 leading-7 font-sans">
          {AUDIO_MINUTES_MASTER_PROMPT}
        </pre>
      </div>

      {/* Technical Deep-Dive Panel */}
      <TechnicalDeepDivePanel
        visible={showTechnical}
        subtitle="دیدگاه معماری و فنی (ویژه واحد IT و مدیران فنی) — خط لوله Audio-to-Minutes:"
        points={[
          {
            heading: '۱. تشخیص گفتار فارسی (Persian ASR) و تفکیک گوینده',
            body: 'فایل صوتی ابتدا توسط موتور ASR سازمانی (مانند Whisper با مدل بهینه‌شده فارسی یا سرویس استقرار داخلی) به متن تبدیل و با Speaker Diarization گویندگان تفکیک می‌شوند.',
          },
          {
            heading: '۲. استخراج JSON مصوبات با LLM',
            body: 'متن پیاده‌شده با Temperature پایین (0.1) به مدل ارسال شده و خروجی JSON شامل {title, owner_unit, due_date, priority} تولید می‌شود.',
          },
          {
            heading: '۳. دروازه Human-in-the-Loop پیش از Webhook نکسوس',
            body: 'پیش‌نویس وظایف هرگز خودکار در کارتابل پرسنل ثبت نمی‌شود؛ پس از تأیید مدیر جلسه، سرویس با Webhook احراز هویت‌شده وظایف را به نکسوس می‌فرستد.',
          },
        ]}
        codeTitle="نمونه Payload ارسال مصوبات تأییدشده به Webhook نکسوس"
        codeSnippet={`POST https://nexus.seadulf.local/api/v1/tasks/batch
Authorization: Bearer <NEXUS_BOT_TOKEN>
{
  "meeting_id": "MTG-1405-0924-REEFER",
  "approved_by": "reefer_mgr",
  "tasks": [
    { "title": "ثبت دستورکار تعمیر ژنراتور سایت یخچالی در پارسه", "owner_unit": "tech_machinery", "due_date": "1405-09-25T14:00", "priority": "urgent" }
  ]
}`}
      />

      {/* Completion Button */}
      <div className="pt-2">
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
              <span>تکمیل شده ✓ (ماژول ۲ جلسه ۲ در کارنامه شما ثبت شد)</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>مطالعه این ماژول را تکمیل کردم ✓</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
};
