import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Eye,
  FileCode2,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  ORG_UNITS,
  ORG_UNIT_MAP,
  SOFTWARE_MAP,
  SOFTWARE_SYSTEMS,
} from '../../data/seadulfOrg';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard } from '../../utils/clipboard';
import { toPersianDigits } from '../../utils/persian';
import { GlossaryTerm } from '../session1/GlossaryTerm';
import { TechnicalDeepDivePanel } from '../session1/TechnicalDeepDivePanel';
import { PROMPT_COMPARISON_SCENARIOS } from './session2Data';

export interface PromptDraft {
  unitId: string;
  role: string;
  context: string;
  task: string;
  format: string;
  title: string;
}

interface Module1PromptEngineeringProps {
  showTechnical: boolean;
  isCompleted: boolean;
  onToggleComplete: () => void;
  externalPromptDraft?: PromptDraft | null;
}

export const RctfPillarsAndTechniques: React.FC = () => (
  <div className="space-y-4">
    <h3 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2">
      <Layers className="h-4 w-4 text-sky-400" />
      <span>۴ رکن فرمول طلایی R-C-T-F</span>
    </h3>

    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {[
        {
          letter: 'R',
          title: 'نقش (Role)',
          accent: 'text-sky-300 border-sky-500/35 bg-sky-950/25',
          desc: 'تعیین جایگاه تخصصی مدل تا با ادبیات و دغدغه مدیریتی همان واحد پاسخ دهد.',
          example: '«مدیر ارشد عملیات بندری» یا «ممیز مالی مسلط به خروجی تدبیر»',
        },
        {
          letter: 'C',
          title: 'زمینه و داده (Context)',
          accent: 'text-cyan-300 border-cyan-500/35 bg-cyan-950/25',
          desc: 'تشریح شرایط واقعی، واحد سازمانی، نرم‌افزار مبدأ و مخاطب گزارش در نظام ۶ لایه.',
          example: '«برای ارائه به مدیرعامل در نظام گزارش ۶ لایه از سامانه اسمارتک»',
        },
        {
          letter: 'T',
          title: 'وظیفه دقیق (Task)',
          accent: 'text-amber-300 border-amber-500/35 bg-amber-950/25',
          desc: 'تعریف گام‌به‌گام کار مورد انتظار همراه با خط قرمز سخت‌گیرانه ضدتوهم.',
          example: '«اگر عددی در متن نبود، حدس نزن و بنویس نامشخص»',
        },
        {
          letter: 'F',
          title: 'قالب خروجی (Format)',
          accent: 'text-emerald-300 border-emerald-500/35 bg-emerald-950/25',
          desc: 'تعیین ساختار دقیق خروجی تا بدون ویرایش اضافه در نکسوس یا اتوماسیون ثبت شود.',
          example: '«جدول، نامه رسمی سی‌دلف، چک‌لیست وظایف نکسوس یا ایمیل دوزبانه»',
        },
      ].map((pillar) => (
        <div
          key={pillar.letter}
          className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${pillar.accent}`}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold">{pillar.title}</span>
              <span
                dir="ltr"
                className="h-8 w-8 rounded-xl bg-slate-950/80 border border-slate-700/80 flex items-center justify-center font-mono text-sm font-black"
              >
                {pillar.letter}
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{pillar.desc}</p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-2.5 text-[11px] text-slate-300 leading-relaxed">
            <strong className="text-slate-100">مثال سی‌دلف: </strong>
            {pillar.example}
          </div>
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-2xl bg-slate-950/65 border border-slate-800 p-4 sm:p-5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs sm:text-sm font-bold text-cyan-300">
            تکنیک مثال‌دهی (<GlossaryTerm term="Few-shot" label="Few-shot" />)
          </h4>
          <span className="text-[11px] text-slate-400">تثبیت لحن و سبک سازمانی</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          ارائه ۱ تا ۲ نمونه از لحن یا جدول مطلوب تا مدل دقیقاً همان سبک سازمانی سی‌دلف را تقلید
          کند و از نگارش جملات کلیشه‌ای خودداری نماید.
        </p>
      </div>

      <div className="rounded-2xl bg-slate-950/65 border border-slate-800 p-4 sm:p-5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs sm:text-sm font-bold text-emerald-300">
            تکنیک چندمرحله‌ای (<GlossaryTerm term="Multi-step" label="Multi-step" />)
          </h4>
          <span className="text-[11px] text-slate-400">حذف خطا در اسناد طولانی</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          شکستن کار پیچیده به گام‌های متوالی:{' '}
          <strong className="text-slate-100">
            گام ۱: استخراج داده‌ها ◀ گام ۲: کشف مغایرت/ریسک ◀ گام ۳: نگارش خلاصه مدیریتی
          </strong>{' '}
          برای جلوگیری از خطا و حذف جزییات.
        </p>
      </div>
    </div>
  </div>
);

export const PromptComparisonWidget: React.FC = () => {
  const { showToast } = useToast();
  const [activeScenarioId, setActiveScenarioId] = useState(PROMPT_COMPARISON_SCENARIOS[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeComparison =
    PROMPT_COMPARISON_SCENARIOS.find((s) => s.id === activeScenarioId) ??
    PROMPT_COMPARISON_SCENARIOS[0];

  const handleCopy = async (key: string, text: string, label: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      showToast(`کپی شد ✓ (${label})`, 'success');
      window.setTimeout(() => setCopiedKey(null), 2000);
    } else {
      showToast('امکان دسترسی خودکار به کلیپ‌بورد وجود نداشت.', 'warning');
    }
  };

  return (
    <div className="rounded-2xl bg-slate-950/65 border border-slate-800 p-5 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-bold text-slate-100">
            مقایسه تعاملی: پرامپت ضعیف در برابر پرامپت حرفه‌ای مدیریتی
          </h3>
          <p className="text-xs text-slate-400">
            یک سناریوی واقعی سی‌دلف را انتخاب کنید و تفاوت خروجی را مقایسه نمایید:
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PROMPT_COMPARISON_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setActiveScenarioId(sc.id)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeComparison.id === sc.id
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-sky-400/50'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-rose-950/20 border border-rose-500/35 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              <span>پرامپت تک‌خطی ضعیف</span>
            </span>
            <span className="text-slate-400">{activeComparison.unitTag}</span>
          </div>

          <div className="rounded-xl bg-slate-950/85 border border-rose-500/25 p-3.5 text-xs text-rose-100 leading-relaxed">
            «{activeComparison.weakPrompt}»
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-rose-300">
              خروجی کلی، مبهم و غیرقابل ارائه به مدیرعامل:
            </p>
            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 text-xs text-slate-300 leading-relaxed">
              {activeComparison.weakOutput}
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] font-bold text-rose-300">۳ دلیل شکست این پرامپت:</p>
            <ul className="space-y-1.5 text-xs text-rose-100/90">
              {activeComparison.weakFlaws.map((flaw, i) => (
                <li key={i} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-rose-400 font-bold tabular-nums shrink-0">
                    {toPersianDigits(i + 1)}.
                  </span>
                  <span>{flaw}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-2xl bg-emerald-950/20 border border-emerald-500/35 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>پرامپت حرفه‌ای (R-C-T-F + Multi-step + Few-shot)</span>
            </span>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  'cmp-golden',
                  `[R] ${activeComparison.goldenPrompt.role}\n[C] ${activeComparison.goldenPrompt.context}\n[T] ${activeComparison.goldenPrompt.task}\n[F] ${activeComparison.goldenPrompt.format}\n[ضدتوهم] ${activeComparison.goldenPrompt.antiHallucination}`,
                  'پرامپت حرفه‌ای مقایسه'
                )
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer shrink-0"
            >
              {copiedKey === 'cmp-golden' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>کپی شد ✓</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>کپی این پرامپت حرفه‌ای</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-2 rounded-xl bg-slate-950/85 border border-emerald-500/25 p-3.5 text-xs leading-relaxed">
            <p>
              <span className="inline-block rounded bg-sky-500/20 border border-sky-400/35 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300 ml-1.5">
                [R]
              </span>
              <span className="text-slate-200">{activeComparison.goldenPrompt.role}</span>
            </p>
            <p>
              <span className="inline-block rounded bg-cyan-500/20 border border-cyan-400/35 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300 ml-1.5">
                [C]
              </span>
              <span className="text-slate-200">{activeComparison.goldenPrompt.context}</span>
            </p>
            <p>
              <span className="inline-block rounded bg-amber-500/20 border border-amber-400/35 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 ml-1.5">
                [T]
              </span>
              <span className="text-slate-200">{activeComparison.goldenPrompt.task}</span>
            </p>
            <p>
              <span className="inline-block rounded bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300 ml-1.5">
                [F]
              </span>
              <span className="text-slate-200">{activeComparison.goldenPrompt.format}</span>
            </p>
            <p>
              <span className="inline-block rounded bg-rose-500/20 border border-rose-400/35 px-1.5 py-0.5 text-[10px] font-bold text-rose-300 ml-1.5">
                [ضدتوهم]
              </span>
              <span className="text-rose-100">
                {activeComparison.goldenPrompt.antiHallucination}
              </span>
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-emerald-300">
              خروجی ساختاریافته، جدولی و آماده تصمیم‌گیری (با Audit Trail):
            </p>
            <pre className="whitespace-pre-wrap rounded-xl bg-slate-900/85 border border-slate-800 p-3.5 text-[11px] sm:text-xs text-slate-200 leading-relaxed font-sans">
              {activeComparison.goldenOutput}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface InteractivePromptBuilderProps {
  showTechnical: boolean;
  externalPromptDraft?: PromptDraft | null;
}

export const InteractivePromptBuilder: React.FC<InteractivePromptBuilderProps> = ({
  showTechnical,
  externalPromptDraft,
}) => {
  const { currentUser } = useLms();
  const { showToast } = useToast();

const TASK_PRESETS = [
  {
    id: 'bottleneck',
    label: '۱. تحلیل و کشف گلوگاه عملیاتی',
    text: 'شناسایی گلوگاه‌های تکرارشونده عملیاتی، تفکیک علل توقف یا تأخیر و پیشنهاد ۳ اقدام اصلاحی اولویت‌دار برای شیفت بعدی',
  },
  {
    id: 'reconciliation',
    label: '۲. مغایرت‌گیری و کنترل کیفیت داده (با گارد تفکیک محاسبات دقیق از LLM)',
    text: 'دسته‌بندی علل مغایرت‌ها و ردیف‌های نیازمند بررسی با استناد به کد سند مبدأ (تمامی جمع‌ها قبلاً با اکسل محاسبه شده‌اند؛ هیچ محاسبه ریاضی جدیدی انجام نده)',
  },
  {
    id: 'report6',
    label: '۳. خلاصه‌سازی و ترجمه عمودی برای سطح بالاتر (نظام گزارش ۶ لایه)',
    text: 'تجمیع گزارش‌های خام واحد و ترجمه عمودی آن‌ها به زبان شاخص‌های تصمیم‌محور (KPI)، ریسک‌ها و موارد نیازمند تصمیم مدیرعامل/معاونت',
  },
  {
    id: 'official_letter',
    label: '۴. نگارش مکاتبه یا ایمیل رسمی سازمانی',
    text: 'استخراج محورهای کلیدی مکاتبه ورودی و تنظیم پیش‌نویس نامه یا ایمیل رسمی مستند مطابق لحن اداری سی‌دلف برای ثبت در اتوماسیون اداری',
  },
  {
    id: 'capa',
    label: '۵. استخراج ریسک و تدوین اقدام اصلاحی (CAPA)',
    text: 'استخراج توالی رویداد و شرایط ناایمن، تحلیل ریشه‌ای بدون حدس‌زنی و تدوین جدول اقدامات اصلاحی و پیشگیرانه (CAPA) آماده ثبت در نکسوس',
  },
  {
    id: 'minutes',
    label: '۶. تبدیل متن خام جلسه به صورت‌جلسه و مصوبات',
    text: 'تفکیک حاضران، خلاصه اجرایی مباحث و استخراج جدول مصوبات قطعی همراه با واحد مسئول، مهلت اجرا و اولویت جهت ثبت در نکسوس',
  },
] as const;

const OUTPUT_FORMAT_OPTIONS = [
  { id: 'comp_table', label: 'جدول مقایسه‌ای ساختاریافته' },
  { id: 'official_letter', label: 'نامه رسمی اداری با لحن سازمانی سی‌دلف' },
  { id: 'ceo_onepager', label: 'خلاصه اجرایی یک‌صفحه‌ای ویژه مدیرعامل' },
  { id: 'nexus_checklist', label: 'چک‌لیست وظایف آماده درج در ماژول وظایف نکسوس' },
  { id: 'bilingual_email', label: 'ایمیل دوزبانه حرفه‌ای (فارسی + انگلیسی تجاری-دریایی)' },
] as const;

const AUDIENCE_OPTIONS = [
  { id: 'ceo', label: 'مدیرعامل و هیئت‌مدیره (لایه ۶)' },
  { id: 'vp', label: 'معاونت ذی‌ربط (لایه ۵)' },
  { id: 'unit_mgr', label: 'مدیر یا سرپرست واحد در نکسوس (لایه ۳ و ۴)' },
  { id: 'external', label: 'خط کشتیرانی / سازمان بنادر / پیمانکار / بیمه' },
] as const;

type PreviewTab = 'prompt' | 'expected' | 'technical_json';

function estimatePersianTokens(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  // Persian token-to-word ratio is typically ~2.1x
  return Math.max(12, Math.round(words * 2.1));
}

  // Live Prompt Builder state
  const defaultUnitId =
    currentUser?.department_id && ORG_UNIT_MAP[currentUser.department_id]
      ? currentUser.department_id
      : 'reefer_site';

  const defaultSoftwareIds =
    ORG_UNIT_MAP[defaultUnitId]?.softwareIds ?? ['smartec', 'nexus', 'ms_office'];

  const [selectedUnitId, setSelectedUnitId] = useState<string>(defaultUnitId);
  const [selectedSoftwareIds, setSelectedSoftwareIds] = useState<string[]>(defaultSoftwareIds);
  const [contextTopicNote, setContextTopicNote] = useState<string>(
    'خروجی شیفت/دوره جاری پس از ناشناس‌سازی اسامی مشتریان و ارقام محرمانه'
  );
  const [audience, setAudience] = useState<string>(AUDIENCE_OPTIONS[1].id);
  const [taskPresetId, setTaskPresetId] = useState<string>(TASK_PRESETS[0].id);
  const [customTaskNote, setCustomTaskNote] = useState<string>(TASK_PRESETS[0].text);
  const [outputFormat, setOutputFormat] = useState<string>(OUTPUT_FORMAT_OPTIONS[0].id);

  // 5 Prompt 3 Checkboxes
  const [includeAntiHallucination, setIncludeAntiHallucination] = useState(true);
  const [includeFormalTone, setIncludeFormalTone] = useState(true);
  const [includeMultiStep, setIncludeMultiStep] = useState(false);
  const [includeFewShot, setIncludeFewShot] = useState(false);
  const [includeAnonymizationGuard, setIncludeAnonymizationGuard] = useState(true);

  const [previewTab, setPreviewTab] = useState<PreviewTab>('prompt');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  React.useEffect(() => {
    if (externalPromptDraft) {
      const nextUnitId = ORG_UNIT_MAP[externalPromptDraft.unitId]
        ? externalPromptDraft.unitId
        : defaultUnitId;
      setSelectedUnitId(nextUnitId);
      const unitSoftwares = ORG_UNIT_MAP[nextUnitId]?.softwareIds;
      if (unitSoftwares && unitSoftwares.length > 0) {
        setSelectedSoftwareIds(unitSoftwares);
      }
      setContextTopicNote(externalPromptDraft.context);
      setCustomTaskNote(externalPromptDraft.task);
      setPreviewTab('prompt');
    }
  }, [externalPromptDraft, defaultUnitId]);

  React.useEffect(() => {
    if (!showTechnical && previewTab === 'technical_json') {
      setPreviewTab('prompt');
    }
  }, [showTechnical, previewTab]);

  const selectedUnit = ORG_UNIT_MAP[selectedUnitId] ?? ORG_UNITS[0];

  const handleChangeUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    const unit = ORG_UNIT_MAP[unitId];
    if (unit && unit.softwareIds.length > 0) {
      setSelectedSoftwareIds(unit.softwareIds);
    }
  };

  const toggleSoftwareId = (swId: string) => {
    setSelectedSoftwareIds((prev) =>
      prev.includes(swId) ? prev.filter((id) => id !== swId) : [...prev, swId]
    );
  };

  const handleSelectTaskPreset = (presetId: string) => {
    setTaskPresetId(presetId);
    const found = TASK_PRESETS.find((t) => t.id === presetId);
    if (found) setCustomTaskNote(found.text);
  };

  const handleResetBuilder = () => {
    setSelectedUnitId(defaultUnitId);
    setSelectedSoftwareIds(ORG_UNIT_MAP[defaultUnitId]?.softwareIds ?? ['smartec', 'nexus']);
    setContextTopicNote('خروجی شیفت/دوره جاری پس از ناشناس‌سازی اسامی مشتریان و ارقام محرمانه');
    setAudience(AUDIENCE_OPTIONS[1].id);
    setTaskPresetId(TASK_PRESETS[0].id);
    setCustomTaskNote(TASK_PRESETS[0].text);
    setOutputFormat(OUTPUT_FORMAT_OPTIONS[0].id);
    setIncludeAntiHallucination(true);
    setIncludeFormalTone(true);
    setIncludeMultiStep(false);
    setIncludeFewShot(false);
    setIncludeAnonymizationGuard(true);
    setPreviewTab('prompt');
    showToast('تنظیمات سازنده پرامپت به حالت پیش‌فرض بازنشانی شد.', 'info');
  };

  const selectedSoftwareNames = useMemo(() => {
    const names = selectedSoftwareIds
      .map((id) => SOFTWARE_MAP[id]?.name)
      .filter((n): n is string => Boolean(n));
    return names.length > 0 ? names.join('، ') : 'Microsoft Office و نکسوس';
  }, [selectedSoftwareIds]);

  const audienceLabel =
    AUDIENCE_OPTIONS.find((a) => a.id === audience)?.label ?? AUDIENCE_OPTIONS[1].label;
  const formatLabel =
    OUTPUT_FORMAT_OPTIONS.find((o) => o.id === outputFormat)?.label ?? OUTPUT_FORMAT_OPTIONS[0].label;

  const builtPromptSections = useMemo(() => {
    const roleText = `تو به‌عنوان «مدیر ارشد و کارشناس خبره ${selectedUnit.name} در شرکت خدمات دریایی و بندری سی‌دلف» مسلط به فرآیندهای ${selectedUnit.domain}${
      includeFormalTone ? ' و با لحن رسمی، موجز و سازمانی سی‌دلف' : ''
    } عمل کن.`;

    const contextText = `موضوع و شرایط: ${
      contextTopicNote.trim() || 'پردازش گزارش عملیاتی واحد'
    }. داده ورودی از سامانه‌های (${selectedSoftwareNames}) استخراج شده و مخاطب نهایی خروجی «${audienceLabel}» در نظام گزارش ۶ لایه و کارتابل نکسوس است.`;

    const taskSteps: string[] = [];
    const mainTask = customTaskNote.trim() || selectedUnit.primaryOutputs[0];
    if (includeMultiStep) {
      taskSteps.push(`گام ۱ (استخراج): نکات کلیدی، ارقام قطعی و رویدادهای مهم مرتبط با «${mainTask}» را بدون حذف جزئیات استخراج کن.`);
      taskSteps.push(
        'گام ۲ (تحلیل و تفکیک ریسک): موارد دارای مغایرت، تأخیر یا نیازمند تصمیم فوری را دسته‌بندی و اولویت‌بندی کن (محاسبات دقیق عددی صرفاً از فایل اکسل/کد پذیرفته می‌شوند).'
      );
      taskSteps.push(
        'گام ۳ (تدوین نهایی): پیش‌نویس آماده تصمیم‌گیری را متناسب با سطح مخاطب تنظیم کن تا پس از تأیید انسانی مدیر واحد در نکسوس منتشر شود.'
      );
    } else {
      taskSteps.push(`وظیفه اصلی: ${mainTask} را صرفاً بر اساس داده پیوست و به‌صورت دقیق انجام بده.`);
    }

    if (includeAntiHallucination) {
      taskSteps.push(
        'خط قرمز ضدتوهم: هرگز عدد، تاریخ، شماره سند یا نام مسئولی را حدس نزن. همیشه به ردیف/کد سند مبدأ ارجاع بده و اگر اطلاعاتی در متن نبود صراحتاً بنویس «اطلاعات در متن مبدأ موجود نیست».'
      );
    }

    if (includeAnonymizationGuard) {
      taskSteps.push(
        'یادآوری خط قرمز امنیتی: داده‌های ورودی پیش از ارسال از نظر حذف نام واقعی مشتریان، کد ملی پرسنل و ارقام محرمانه قرارداد کنترل و ناشناس‌سازی شده‌اند؛ هرگز داده هویتی بازتولید نکن.'
      );
    }

    const formatParts: string[] = [`خروجی را دقیقاً در قالب «${formatLabel}» تنظیم کن:`];
    if (outputFormat === 'comp_table') {
      formatParts.push(
        '۱) خلاصه مدیریتی ۳ سطری، ۲) جدول مقایسه‌ای ساختاریافته با ستون‌های [کد/ردیف مبدأ | وضعیت فعلی | شاخص یا مغایرت | اقدام پیشنهادی و واحد مسئول].'
      );
    } else if (outputFormat === 'official_letter') {
      formatParts.push(
        '۱) موضوع نامه رسمی، ۲) مقدمه محترمانه، بدنه مستند به ردیف سند و جمع‌بندی اجرایی با لحن اداری سی‌دلف جهت ثبت در اتوماسیون اداری.'
      );
    } else if (outputFormat === 'ceo_onepager') {
      formatParts.push(
        '۱) تیتر وضعیت کلان، ۲) ۳ بولت دستاوردها، ۳) ۳ بولت گلوگاه‌ها و ریسک‌ها، ۴) مصوبات یا تصمیمات مورد نیاز مدیرعامل (حداکثر ۲۵۰ کلمه).'
      );
    } else if (outputFormat === 'nexus_checklist') {
      formatParts.push(
        '۱) خلاصه ۲ سطری جلسه/موضوع، ۲) چک‌لیست وظایف نکسوس با فرمت [@واحد مسئول | شرح دقیق اقدام | مهلت | اولویت].'
      );
    } else {
      formatParts.push(
        '۱) خلاصه نکات کلیدی، ۲) متن ایمیل رسمی انگلیسی با Subject استاندارد بندری-دریایی، ۳) رونوشت رسمی فارسی جهت ثبت در کارتابل نکسوس.'
      );
    }

    if (includeFewShot) {
      formatParts.push(
        'جایگاه مثال نمونه (Few-shot Template):\n[نمونه استاندارد واحد خود را به صورت ناشناس‌شده اینجا قرار دهید تا مدل دقیقاً از همین سبک و جدول پیروی کند]'
      );
    }

    return {
      role: roleText,
      context: contextText,
      task: taskSteps.join('\n'),
      format: formatParts.join('\n'),
    };
  }, [
    selectedUnit,
    includeFormalTone,
    contextTopicNote,
    selectedSoftwareNames,
    audienceLabel,
    customTaskNote,
    includeMultiStep,
    includeAntiHallucination,
    includeAnonymizationGuard,
    formatLabel,
    outputFormat,
    includeFewShot,
  ]);

  const fullBuiltPrompt = useMemo(() => {
    return `[R] نقش (Role):
${builtPromptSections.role}

[C] زمینه و داده (Context):
${builtPromptSections.context}

[T] وظیفه دقیق و خطوط قرمز (Task):
${builtPromptSections.task}

[F] قالب خروجی (Format):
${builtPromptSections.format}

داده ورودی ناشناس‌شده (${selectedUnit.name}):
"""
[متن گزارش، خروجی جدول اکسل محاسبه‌شده یا متن خام واحد را پس از حذف کد ملی و اطلاعات محرمانه اینجا قرار دهید]
"""`;
  }, [builtPromptSections, selectedUnit.name]);

  const estimatedTokens = useMemo(
    () => estimatePersianTokens(fullBuiltPrompt),
    [fullBuiltPrompt]
  );

  const technicalSystemJson = useMemo(() => {
    const payload = {
      model: 'seadulf-enterprise-gateway',
      temperature: outputFormat === 'official_letter' || outputFormat === 'bilingual_email' ? 0.25 : 0.1,
      system_prompt: `${builtPromptSections.role}\n\nقوانین ثابت و غیرقابل تغییر:\n- ${
        includeAntiHallucination
          ? 'صرفاً به داده مبدأ استناد کن؛ در نبود داده بنویس «اطلاعات در متن مبدأ موجود نیست».'
          : 'خروجی دقیق و مستند ارائه کن.'
      }\n- هرگز PII، کد ملی یا اطلاعات محرمانه مشتریان را بازتولید نکن.`,
      response_format: {
        type: 'json_schema',
        schema: {
          unit_id: selectedUnit.id,
          audience_layer: audience,
          output_format: outputFormat,
          executive_summary: 'string',
          source_findings: [
            {
              source_ref: 'string',
              observation: 'string',
              risk_level: 'low | medium | high | urgent',
            },
          ],
          nexus_action_items: [
            {
              title: 'string',
              owner_unit_id: 'string',
              due_date: 'string',
              priority: 'فوری | بالا | متوسط',
            },
          ],
          human_review_required: true,
        },
      },
      user_prompt_template: `[C] ${builtPromptSections.context}\n[T] ${builtPromptSections.task}\n[F] ${builtPromptSections.format}`,
    };
    return JSON.stringify(payload, null, 2);
  }, [
    audience,
    builtPromptSections,
    includeAntiHallucination,
    outputFormat,
    selectedUnit.id,
  ]);

  const handleCopy = async (key: string, text: string, label: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      showToast(`کپی شد ✓ (${label})`, 'success');
      window.setTimeout(() => setCopiedKey(null), 2000);
    } else {
      showToast('امکان دسترسی خودکار به کلیپ‌بورد وجود نداشت.', 'warning');
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-bl from-slate-900/95 via-slate-950/95 to-sky-950/35 border border-sky-500/40 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-50 flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-sky-400" />
              <span>سازنده تعاملی پرامپت مدیریتی سی‌دلف (R-C-T-F Prompt Builder)</span>
            </h3>
            <p className="text-xs text-slate-400">
              واحد سازمانی (به‌طور خودکار روی واحد شما تنظیم شده)، سامانه‌های مبدأ، وظیفه و قالب خروجی
              را انتخاب کنید تا پرامپت حرفه‌ای شما به‌صورت زنده ساخته شود:
            </p>
          </div>
          {externalPromptDraft && (
            <span className="text-xs font-semibold text-cyan-300">
              بارگذاری‌شده از بانک پرامپت: {externalPromptDraft.title}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-4">
            {/* 1. Role */}
            <div className="space-y-1.5">
              <label htmlFor="pb-unit" className="block text-xs font-semibold text-slate-200">
                ۱. نقش و واحد سازمانی (Role — از میان {toPersianDigits(ORG_UNITS.length)} واحد رسمی)
              </label>
              <select
                id="pb-unit"
                value={selectedUnitId}
                onChange={(e) => handleChangeUnit(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                {ORG_UNITS.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name} ({unit.parentDivision})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Context & All 14 Software Systems */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                ۲. زمینه و نرم‌افزار مبدأ (انتخاب از {toPersianDigits(SOFTWARE_SYSTEMS.length)}{' '}
                سامانه سی‌دلف)
              </label>
              <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-950/70 border border-slate-800 p-2.5">
                {SOFTWARE_SYSTEMS.map((sw) => {
                  const selected = selectedSoftwareIds.includes(sw.id);
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => toggleSoftwareId(sw.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {sw.name}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={contextTopicNote}
                  onChange={(e) => setContextTopicNote(e.target.value)}
                  placeholder="توضیح تکمیلی موضوع/مخاطب (مثلاً: شیفت صبح دکل C یا صورت‌وضعیت ماه قبل)..."
                  aria-label="توضیح تکمیلی موضوع یا مخاطب"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <select
                  id="pb-audience"
                  aria-label="مخاطب گزارش در نظام ۶ لایه"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                >
                  {AUDIENCE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      مخاطب گزارش: {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Main Task Preset + Custom Editable Task */}
            <div className="space-y-1.5">
              <label htmlFor="pb-task-preset" className="block text-xs font-semibold text-slate-200">
                ۳. وظیفه اصلی (Task — انتخاب الگو و ویرایش آزاد)
              </label>
              <select
                id="pb-task-preset"
                value={taskPresetId}
                onChange={(e) => handleSelectTaskPreset(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                {TASK_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
              <textarea
                id="pb-task"
                rows={3}
                value={customTaskNote}
                onChange={(e) => setCustomTaskNote(e.target.value)}
                placeholder="شرح دقیق وظیفه مورد انتظار واحد..."
                className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none leading-relaxed"
              />
            </div>

            {/* 4. Output Format */}
            <div className="space-y-1.5">
              <label htmlFor="pb-output" className="block text-xs font-semibold text-slate-200">
                ۴. قالب خروجی (Format)
              </label>
              <select
                id="pb-output"
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                {OUTPUT_FORMAT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Guardrail Checkboxes */}
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-slate-200">۵. تنظیمات تکمیلی و خطوط قرمز:</p>
              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={includeAntiHallucination}
                  onChange={(e) => setIncludeAntiHallucination(e.target.checked)}
                  className="accent-emerald-400 h-4 w-4 mt-0.5 shrink-0"
                />
                <span>
                  تأکید بر عدم حدس‌زنی، ارجاع به ردیف سند مبدأ و گارد ضدتوهم (Hallucination Guard)
                </span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={includeFormalTone}
                  onChange={(e) => setIncludeFormalTone(e.target.checked)}
                  className="accent-sky-400 h-4 w-4 mt-0.5 shrink-0"
                />
                <span>لحن رسمی، موجز و سازمانی سی‌دلف</span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={includeMultiStep}
                  onChange={(e) => setIncludeMultiStep(e.target.checked)}
                  className="accent-cyan-400 h-4 w-4 mt-0.5 shrink-0"
                />
                <span>اعمال ساختار تفکر چندمرحله‌ای (Multi-step)</span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={includeFewShot}
                  onChange={(e) => setIncludeFewShot(e.target.checked)}
                  className="accent-cyan-400 h-4 w-4 mt-0.5 shrink-0"
                />
                <span>درج جایگاه مثال نمونه (Few-shot Template)</span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={includeAnonymizationGuard}
                  onChange={(e) => setIncludeAnonymizationGuard(e.target.checked)}
                  className="accent-amber-400 h-4 w-4 mt-0.5 shrink-0"
                />
                <span>یادآوری خط قرمز ناشناس‌سازی داده‌های محرمانه پیش از ارسال</span>
              </label>
            </div>
          </div>

          {/* Live Assembled Prompt Output */}
          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/90">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300">
                    <FileCode2 className="h-4 w-4" />
                    <span>پیش‌نمایش زنده — {selectedUnit.name}</span>
                  </span>
                  <span className="rounded-lg bg-slate-800 border border-slate-700 px-2 py-0.5 text-[11px] font-semibold text-cyan-300 tabular-nums">
                    تخمین حجم: ~{toPersianDigits(estimatedTokens)} توکن فارسی
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetBuilder}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 hover:border-slate-500 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>بازنشانی تنظیمات</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        'builder-prompt',
                        previewTab === 'technical_json' ? technicalSystemJson : fullBuiltPrompt,
                        previewTab === 'technical_json' ? 'خروجی JSON فنی' : 'پرامپت آماده'
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-3.5 py-1.5 transition-colors cursor-pointer"
                  >
                    {copiedKey === 'builder-prompt' ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>کپی شد ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>کپی پرامپت آماده</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Preview Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 px-4 pt-3 border-b border-slate-800/80 pb-2.5 bg-slate-900/40">
                <button
                  type="button"
                  onClick={() => setPreviewTab('prompt')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    previewTab === 'prompt'
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:text-slate-100'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  <span>پرامپت R-C-T-F آماده</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('expected')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    previewTab === 'expected'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:text-slate-100'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>پیش‌نمایش خروجی مورد انتظار</span>
                </button>
                {showTechnical && (
                  <button
                    type="button"
                    onClick={() => setPreviewTab('technical_json')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      previewTab === 'technical_json'
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-cyan-950/40 border border-cyan-500/40 text-cyan-200 hover:bg-cyan-950/60'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>خروجی System Prompt + JSON Schema</span>
                  </button>
                )}
              </div>

              {previewTab === 'prompt' ? (
                <div className="p-4 sm:p-5 space-y-3 text-xs sm:text-sm leading-7">
                  <div className="rounded-xl bg-sky-950/30 border border-sky-500/25 p-3">
                    <span className="font-bold text-sky-300">[R] نقش (Role): </span>
                    <span className="text-slate-100">{builtPromptSections.role}</span>
                  </div>
                  <div className="rounded-xl bg-cyan-950/30 border border-cyan-500/25 p-3">
                    <span className="font-bold text-cyan-300">[C] زمینه و داده (Context): </span>
                    <span className="text-slate-100">{builtPromptSections.context}</span>
                  </div>
                  <div className="rounded-xl bg-amber-950/25 border border-amber-500/25 p-3 whitespace-pre-line">
                    <span className="font-bold text-amber-300 block mb-1">
                      [T] وظیفه دقیق و خط قرمز (Task):
                    </span>
                    <span className="text-slate-100">{builtPromptSections.task}</span>
                  </div>
                  <div className="rounded-xl bg-emerald-950/25 border border-emerald-500/25 p-3 whitespace-pre-line">
                    <span className="font-bold text-emerald-300 block mb-1">
                      [F] قالب خروجی (Format):
                    </span>
                    <span className="text-slate-100">{builtPromptSections.format}</span>
                  </div>
                  <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 text-xs text-slate-400">
                    <strong className="text-slate-200">داده ورودی ناشناس‌شده: </strong>
                    [متن گزارش یا جدول اکسل محاسبه‌شده واحد {selectedUnit.name} پس از حذف اطلاعات
                    هویتی اینجا قرار می‌گیرد]
                  </div>
                </div>
              ) : previewTab === 'expected' ? (
                <div className="p-4 sm:p-5 space-y-3 text-xs leading-relaxed">
                  <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 text-emerald-200">
                    این خروجی شبیه‌سازی‌شده نشان می‌دهد مدل زبانی با دریافت پرامپت فوق چگونه ساختار{' '}
                    <strong>{formatLabel}</strong> را رعایت می‌کند:
                  </div>
                  <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5 text-slate-200">
                    <p className="font-bold text-sky-300">
                      {formatLabel} — {selectedUnit.name} (مخاطب: {audienceLabel})
                    </p>
                    <p>
                      <strong className="text-slate-100">خلاصه مدیریتی: </strong>
                      بر اساس داده ورودی سامانه‌های ({selectedSoftwareNames})، وضعیت کلی استخراج و
                      موارد نیازمند پیگیری جهت «{customTaskNote.slice(0, 75)}...» به تفکیک اولویت و
                      کد سند مبدأ ثبت شدند.
                    </p>
                    <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-cyan-200">
                      | کد/ردیف مبدأ | یافته یا مغایرت | اقدام پیشنهادی | واحد مسئول و مهلت |
                      <br />| سند/ردیف ۰۱ | مطابق خروجی مبدأ | پیگیری اصلاحی | {selectedUnit.name} —
                      امروز ۱۶:۰۰ |
                      <br />| سند/ردیف ۰۲ | اطلاعات در متن مبدأ موجود نیست | استعلام تکمیلی | در انتظار
                      تأیید انسانی |
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="rounded-xl bg-cyan-950/30 border border-cyan-500/35 p-3 text-xs text-cyan-100 leading-relaxed">
                    خروجی API-Ready مخصوص واحد IT جهت استقرار پرامپت همین واحد در درگاه نکسوس با{' '}
                    <code dir="ltr" className="font-mono text-cyan-300">
                      Structured Outputs
                    </code>{' '}
                    و قفل شدن خط قرمزها در <code dir="ltr" className="font-mono text-cyan-300">System Prompt</code>:
                  </div>
                  <pre
                    dir="ltr"
                    className="overflow-x-auto rounded-xl bg-slate-900 border border-slate-800 p-4 font-mono text-[11px] sm:text-xs text-cyan-200 leading-relaxed text-left"
                  >
                    {technicalSystemJson}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
    </div>
  );
};

export const Module1PromptEngineering: React.FC<Module1PromptEngineeringProps> = ({
  showTechnical,
  isCompleted,
  onToggleComplete,
  externalPromptDraft,
}) => {
  return (
    <section
      id="s2-module-1"
      className="scroll-mt-32 glass-surface rounded-2xl p-5 sm:p-7 space-y-7"
    >
      {/* Module Header */}
      <div className="space-y-2.5 border-b border-slate-800/90 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400 tabular-nums">
            <span className="font-bold text-sky-400">ماژول {toPersianDigits(1)}</span>
            <span aria-hidden="true">·</span>
            <span>مدت: {toPersianDigits(25)} دقیقه</span>
            <span aria-hidden="true">·</span>
            <span>فرمول طلایی R-C-T-F و سازنده پرامپت</span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-50 leading-relaxed">
          فرمول طلایی پرامپت‌نویسی مدیریتی (R-C-T-F) + تکنیک‌های Few-shot و Multi-step
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-7">
          تفاوت یک خروجی عمومی و پرخطا با یک گزارش دقیق در سطح مدیران سی‌دلف، نه در «هوش مدل»، بلکه در{' '}
          <GlossaryTerm term="Prompt Engineering" label="مهندسی پرامپت" /> است. با ساختار ۴ رکنی{' '}
          <GlossaryTerm term="R-C-T-F" label="فرمول R-C-T-F" /> و افزودن دو تکنیک{' '}
          <GlossaryTerm term="Few-shot" label="مثال‌دهی (Few-shot)" /> و{' '}
          <GlossaryTerm term="Multi-step" label="چندمرحله‌ای (Multi-step)" /> — و در استقرار فنی با قفل
          کردن قواعد در <GlossaryTerm term="System Prompt" label="System Prompt" /> و تنظیم{' '}
          <GlossaryTerm term="Temperature" label="Temperature" /> پایین — خروجی مدل کاملاً قابل اتکا،
          رسمی و سازگار با کارتابل نکسوس می‌شود.
        </p>
      </div>

      {/* 1. Visual 4 Pillars of R-C-T-F + 2 Techniques */}
      <RctfPillarsAndTechniques />

      {/* 2. Interactive Comparison: Weak Prompt vs Professional R-C-T-F Prompt */}
      <PromptComparisonWidget />

      {/* 3. Interactive Live Seadulf Prompt Builder */}
      <InteractivePromptBuilder
        showTechnical={showTechnical}
        externalPromptDraft={externalPromptDraft}
      />

      {/* Technical Deep-Dive Panel */}
      <TechnicalDeepDivePanel
        visible={showTechnical}
        subtitle="دیدگاه معماری و فنی (ویژه واحد IT و مدیران فنی) — استقرار پرامپت‌های سازمانی:"
        points={[
          {
            heading: 'جداسازی System Prompt از User Prompt',
            body: 'هویت دستیار، قوانین امنیتی سی‌دلف و ساختار خروجی در System Prompt سمت سرور قفل می‌شوند تا کاربر فقط متن گزارش (User Prompt) را وارد کند و امکان دور زدن خط قرمزها وجود نداشته باشد.',
          },
          {
            heading: 'اجبار خروجی ساختاریافته (Structured Outputs / JSON Schema)',
            body: 'برای ثبت مستقیم مصوبات در میز کار نکسوس، مدل با JSON Schema ملزم به تولید خروجی معتبر با فیلدهای مشخص (unit_id, owner_unit_id, priority, due_date) می‌شود.',
          },
          {
            heading: 'تنظیم Temperature (۰٫۰ تا ۰٫۲) و Grounding',
            body: 'برای استخراج داده و تحلیل اسناد سی‌دلف مقدار Temperature بین ۰٫۰ تا ۰٫۲ تنظیم می‌شود (در برابر دمای بالاتر برای پیش‌نویس مکاتبات) تا توهم حذف و پاسخ به سند مبدأ مقید بماند.',
          },
        ]}
        codeTitle="نمونه پیکربندی System Prompt + JSON Schema برای دستیار واحدهای سی‌دلف"
        codeSnippet={`{
  "model": "enterprise-llm-gateway",
  "temperature": 0.1,
  "system_prompt": "You are a Seadulf executive assistant. Rely ONLY on provided text. If a metric is missing, output 'اطلاعات در متن مبدأ موجود نیست'. Never output PII.",
  "response_format": {
    "type": "json_schema",
    "schema": {
      "summary": "string",
      "action_items": [{ "title": "string", "owner_unit": "string", "due_date": "string" }]
    }
  }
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
              <span>تکمیل شده ✓ (ماژول ۱ جلسه ۲ در کارنامه شما ثبت شد)</span>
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
