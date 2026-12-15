import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileSpreadsheet,
  Layers,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import {
  UNIT_QUICK_WIN_TEMPLATES,
  matchUnitQuickWinTemplate,
} from '../data/executiveStandardsData';
import { copyToClipboard } from '../utils/clipboard';
import { toPersianDigits } from '../utils/persian';

type WorkbenchTool = 'sanitizer' | 'playbook' | 'six_layer';

interface SanitizerSample {
  id: string;
  label: string;
  unitTag: string;
  text: string;
}

const SANITIZER_SAMPLES: SanitizerSample[] = [
  {
    id: 'sample-finance',
    label: 'مغایرت مالی تدبیر',
    unitTag: 'مالی و حسابداری',
    text: 'گزارش مغایرت روزانه: شرکت کشتیرانی خلیج پارس با شناسه حساب IR450170000000123456789012 مبلغ 148,500,000 ریال اختلاف تعرفه انبارداری کانتینر MSCU4829104 دارد. لطفاً آقای رضا محمدی (کد ملی 2291847362، همراه 09173614820) تا فردا پیگیری نماید.',
  },
  {
    id: 'sample-hr',
    label: 'گزارش تردد کسرا',
    unitTag: 'امور اداری و منابع انسانی',
    text: 'خلاصه اضافه‌کاری شیفت: خانم مریم رضایی با کد ملی 3390128471 (شماره تماس 09178223109) جمعاً 38 ساعت اضافه‌کاری ثبت کرده و مجوز تردد بندری آقای سعید کریمی (کد ملی 2549182736) در تاریخ 1405/10/02 منقضی می‌شود. مبلغ پاداش پیشنهادی 42,000,000 ریال است.',
  },
  {
    id: 'sample-ops',
    label: 'شیفت اسمارتک و یخچالی',
    unitTag: 'عملیات بندری و یخچالی',
    text: 'هشدار سایت یخچالی: کانتینر TEMU9031442 متعلق به شرکت بازرگانی دریاساحل با تماس نماینده 09123458891 دچار نوسان دمایی +2 درجه شد. مهندس علی حیدری هماهنگی تعمیر ریچ‌استاکر را در پارسه ثبت کرد. خسارت احتمالی تاخیر 280,000,000 ریال برآورد شد.',
  },
  {
    id: 'sample-hsed',
    label: 'بازرسی HSED و پیمانکار',
    unitTag: 'ایمنی و HSED',
    text: 'گزارش شبه‌حادثه محوطه شرقی: راننده شرکت پیمانکاری اطلس بندر (آقای جواد حسینی، کد ملی 3398811223، موبایل 09171619988) بدون جلیقه ایمنی وارد لاین لیفتراک شد. جریمه قراردادی 25,000,000 ریال برای بررسی کمیته ثبت شد.',
  },
];

interface SanitizationMapping {
  token: string;
  original: string;
  category: string;
}

function normalizePersianDigitsToAscii(text: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return text.replace(/[۰-۹٠-٩]/g, (ch) => {
    const pIdx = persian.indexOf(ch);
    if (pIdx >= 0) return String(pIdx);
    const aIdx = arabic.indexOf(ch);
    if (aIdx >= 0) return String(aIdx);
    return ch;
  });
}

function runDeterministicSanitizer(
  rawText: string,
  rules: {
    maskIban: boolean;
    maskPhones: boolean;
    maskNationalId: boolean;
    maskAmounts: boolean;
    maskEntities: boolean;
  }
): { sanitized: string; mappings: SanitizationMapping[] } {
  let working = normalizePersianDigitsToAscii(rawText);
  const mappings: SanitizationMapping[] = [];
  const seenOriginal = new Map<string, string>();
  const counters: Record<string, number> = {};

  const registerToken = (original: string, prefix: string, category: string): string => {
    const trimmed = original.trim();
    const existing = seenOriginal.get(trimmed);
    if (existing) return existing;
    counters[prefix] = (counters[prefix] ?? 0) + 1;
    const token = `[${prefix}-${String(counters[prefix]).padStart(2, '0')}]`;
    seenOriginal.set(trimmed, token);
    mappings.push({ token, original: trimmed, category });
    return token;
  };

  if (rules.maskIban) {
    working = working.replace(/\bIR\d{22,24}\b/gi, (m) =>
      registerToken(m, 'IBAN', 'شماره شبا / بانکی')
    );
    working = working.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, (m) =>
      registerToken(m, 'CARD', 'شماره کارت / حساب')
    );
  }

  if (rules.maskPhones) {
    working = working.replace(/(?:\+98|0098|0)9\d{9}\b/g, (m) =>
      registerToken(m, 'TEL', 'شماره موبایل')
    );
  }

  if (rules.maskNationalId) {
    working = working.replace(/\b\d{10}\b/g, (m) =>
      registerToken(m, 'NID', 'کد ملی / شناسه ۱۰ رقمی')
    );
  }

  if (rules.maskAmounts) {
    working = working.replace(
      /\b\d{1,3}(?:,\d{3})+(?:\s*(?:ریال|تومان|دلار|یورو))?/g,
      (m) => registerToken(m, 'AMT', 'مبلغ مالی')
    );
  }

  if (rules.maskEntities) {
    working = working.replace(/\b[A-Z]{4}\d{7}\b/g, (m) =>
      registerToken(m, 'CONT', 'شماره کانتینر')
    );
    working = working.replace(
      /(?:شرکت\s+(?:کشتیرانی|بازرگانی|پیمانکاری|حمل‌ونقل|خدمات)?\s*[\u0600-\u06FF]+(?:\s+[\u0600-\u06FF]+)?)/g,
      (m) => registerToken(m, 'CUST', 'نام شرکت / مشتری')
    );
    working = working.replace(
      /(?:آقای|خانم|مهندس|دکتر)\s+[\u0600-\u06FF]+\s+[\u0600-\u06FF]+/g,
      (m) => registerToken(m, 'PERSON', 'نام فرد')
    );
  }

  return { sanitized: working, mappings };
}

export const ExecutiveWorkbenchView: React.FC = () => {
  const { currentUser, setRoute, addActionCommitment } = useLms();
  const { showToast } = useToast();

  const [activeTool, setActiveTool] = useState<WorkbenchTool>('sanitizer');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mappingOpen, setMappingOpen] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);

  // Tool 1: Deterministic Auto PII Sanitizer
  const [rawInput, setRawInput] = useState<string>(SANITIZER_SAMPLES[0].text);
  const [maskRules, setMaskRules] = useState({
    maskIban: true,
    maskPhones: true,
    maskNationalId: true,
    maskAmounts: true,
    maskEntities: true,
  });

  const sanitizerResult = useMemo(
    () => runDeterministicSanitizer(rawInput, maskRules),
    [rawInput, maskRules]
  );

  // Tool 2: Unit 2-Minute Quick-Win Playbook
  const defaultTemplate = useMemo(
    () => matchUnitQuickWinTemplate(currentUser?.department_name ?? ''),
    [currentUser]
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(defaultTemplate.id);
  const activeTemplate = useMemo(
    () =>
      UNIT_QUICK_WIN_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? defaultTemplate,
    [selectedTemplateId, defaultTemplate]
  );

  const [playbookValues, setPlaybookValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const tpl of UNIT_QUICK_WIN_TEMPLATES) {
      for (const f of tpl.fields) {
        init[`${tpl.id}::${f.key}`] = f.defaultValue;
      }
    }
    return init;
  });

  const generatedPlaybookPrompt = useMemo(() => {
    const vals: Record<string, string> = {};
    for (const f of activeTemplate.fields) {
      vals[f.key] = playbookValues[`${activeTemplate.id}::${f.key}`] ?? f.defaultValue;
    }
    return activeTemplate.buildPrompt(
      vals,
      currentUser?.department_name ?? 'واحد سازمانی',
      currentUser?.job_title ?? 'مدیر واحد'
    );
  }, [activeTemplate, playbookValues, currentUser]);

  // Tool 3: 6-Layer Executive Brief Builder
  const [briefForm, setBriefForm] = useState({
    layerTitle: 'گزارش وضعیت روزانه / هفتگی واحد',
    executiveSummary:
      'عملیات جاری واحد بدون توقف بحرانی در جریان است؛ دو مغایرت عملیاتی شناسایی و در دست اقدام اصلاحی قرار گرفت.',
    kpiHighlights:
      'نرخ انجام به‌موقع کارها: ۹۴٪ · موارد معوق: ۲ فقره · صرفه‌جویی زمانی این هفته: ۲.۵ ساعت',
    risksAndGaps:
      'تأخیر در تطبیق خروجی اکسل با نکسوس در شیفت عصر؛ نیازمند استانداردسازی الگوی ورود داده.',
    decisionNeeded:
      'تأیید ابلاغ الگوی یکپارچه گزارش ۶ لایه به کارشناسان واحد و تخصیص دسترسی پایلوت نکسوس.',
    nextSteps:
      'اجرای آزمایشی چک‌لیست ناشناس‌سازی تا پایان هفته و ارائه گزارش نتیجه در جلسه بعدی.',
  });

  const formattedSixLayerBrief = useMemo(() => {
    const unit = currentUser?.department_name ?? 'واحد سازمانی';
    const mgr = currentUser?.full_name ?? 'مدیر واحد';
    const role = currentUser?.job_title ?? '';
    return [
      `گزارش ساختاری نظام ۶ لایه سی‌دلف — ${briefForm.layerTitle}`,
      `واحد ارسال‌کننده: ${unit} | مسئول گزارش: ${mgr} (${role})`,
      `────────────────────────────────────────`,
      `لایه ۶ · خلاصه تصمیم‌ساز برای مدیریت ارشد:`,
      briefForm.executiveSummary.trim() || 'نامشخص',
      ``,
      `لایه ۴ و ۵ · شاخص‌های کلیدی عملکرد (KPI):`,
      briefForm.kpiHighlights.trim() || 'نامشخص',
      ``,
      `لایه ۳ · ریسک‌ها، مغایرت‌ها و گلوگاه‌های باز:`,
      briefForm.risksAndGaps.trim() || 'مورد بحرانی گزارش نشده است.',
      ``,
      `لایه ۲ · تصمیم یا حمایت مورد نیاز از مدیریت:`,
      briefForm.decisionNeeded.trim() || 'نیازمند اطلاع‌رسانی صرف',
      ``,
      `لایه ۱ · اقدامات اجرایی و پیگیری در نکسوس:`,
      briefForm.nextSteps.trim() || 'نامشخص',
    ].join('\n');
  }, [briefForm, currentUser]);

  const handleCopy = async (key: string, text: string, label: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(key);
      showToast(`${label} کپی شد ✓`, 'success');
      window.setTimeout(() => setCopiedId(null), 2000);
    } else {
      showToast('امکان کپی خودکار در این مرورگر فراهم نشد.', 'warning');
    }
  };

  const handleTransferSanitizedToPlaybook = () => {
    const secondField = activeTemplate.fields[1];
    if (secondField && sanitizerResult.sanitized.trim()) {
      setPlaybookValues((prev) => ({
        ...prev,
        [`${activeTemplate.id}::${secondField.key}`]: sanitizerResult.sanitized.trim(),
      }));
      setActiveTool('playbook');
      showToast('متن امن‌شده در «بسته اقدام ۲ دقیقه‌ای واحد» قرار گرفت.', 'success');
    }
  };

  const handleCommitPlaybookAction = async () => {
    await addActionCommitment({
      session_number: 2,
      title: `اجرای عملی «${activeTemplate.title}» در ${currentUser?.department_name ?? 'واحد'}`,
      software_used: activeTemplate.softwareBadge,
      weekly_minutes_saved: 90,
      status: 'in_progress',
    });
    showToast('این اقدام در دفترچه «تعهد اقدام ۷ روزه» و امتیاز لیگ واحد شما ثبت شد.', 'success');
  };

  if (!currentUser) return null;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Minimal Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => setRoute({ view: 'dashboard' })}
              className="inline-flex items-center gap-1 hover:text-sky-400 transition-colors cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>داشبورد</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-emerald-400 font-medium">اجرای ۱۰۰٪ محلی روی مرورگر</span>
            <span aria-hidden="true">·</span>
            <span>واحد {currentUser.department_name}</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-50">
            میزکار عملی روزانه مدیران
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            داده واحد را امن کنید، پرامپت استاندارد R-C-T-F بسازید یا گزارش ۶ لایه آماده نکسوس
            تولید کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRoute({ view: 'session', sessionNumber: 2 })}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-3.5 h-9 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
          <span>ورود به جلسه ۲</span>
        </button>
      </div>

      {/* Crisp Underline Tool Switcher */}
      <div className="border-b border-slate-800/90 overflow-x-auto">
        <div
          className="inline-flex min-w-full sm:min-w-0 items-center gap-1"
          role="tablist"
          aria-label="ابزارهای میزکار روزانه مدیر"
        >
          {(
            [
              {
                id: 'sanitizer',
                title: '۱. پاک‌ساز داده محرمانه (PII)',
                icon: ShieldCheck,
              },
              {
                id: 'playbook',
                title: '۲. بسته اقدام ۲ دقیقه‌ای واحد',
                icon: Wand2,
              },
              {
                id: 'six_layer',
                title: '۳. گزارش ۶ لایه مدیرعامل',
                icon: Layers,
              },
            ] as const
          ).map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTool(tool.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 -mb-px ${
                  active
                    ? 'border-sky-400 text-slate-50 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-sky-400' : 'text-slate-500'}`} />
                <span>{tool.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TOOL 1: Two-Column Auto PII Sanitizer */}
      {activeTool === 'sanitizer' && (
        <section className="exec-surface rounded-2xl overflow-hidden">
          {/* Compact Top Toolbar */}
          <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-400 ml-1">قواعد فعال:</span>
              {(
                [
                  { key: 'maskEntities', label: 'نام و شرکت' },
                  { key: 'maskNationalId', label: 'کد ملی' },
                  { key: 'maskPhones', label: 'موبایل' },
                  { key: 'maskIban', label: 'شبا و کارت' },
                  { key: 'maskAmounts', label: 'مبالغ' },
                ] as const
              ).map((rule) => {
                const checked = maskRules[rule.key];
                return (
                  <button
                    key={rule.key}
                    type="button"
                    onClick={() =>
                      setMaskRules((prev) => ({ ...prev, [rule.key]: !prev[rule.key] }))
                    }
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 h-8 font-medium transition-colors cursor-pointer ${
                      checked
                        ? 'bg-sky-500/12 border-sky-500/35 text-sky-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>{rule.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="sanitizer-sample-select" className="text-xs text-slate-400">
                نمونه آماده:
              </label>
              <select
                id="sanitizer-sample-select"
                onChange={(e) => {
                  const found = SANITIZER_SAMPLES.find((s) => s.id === e.target.value);
                  if (found) setRawInput(found.text);
                }}
                defaultValue={SANITIZER_SAMPLES[0].id}
                className="exec-input rounded-lg px-3 h-8 text-xs"
              >
                {SANITIZER_SAMPLES.map((sample) => (
                  <option key={sample.id} value={sample.id}>
                    {sample.label} ({sample.unitTag})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Two-Column Split: Right = Input, Left = Output (in RTL) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-800/80">
            {/* Input Pane */}
            <div className="p-5 sm:p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pii-raw-input" className="font-semibold text-slate-200">
                  ورودی خام (فقط در مرورگر شما)
                </label>
                <button
                  type="button"
                  onClick={() => setRawInput('')}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>پاک کردن</span>
                </button>
              </div>
              <textarea
                id="pii-raw-input"
                rows={10}
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="متن ایمیل، ردیف‌های اکسل تدبیر یا صورت‌جلسه خام واحد را اینجا جای‌گذاری کنید..."
                className="exec-input flex-1 w-full rounded-xl p-4 text-sm leading-7"
              />
            </div>

            {/* Output Pane */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 bg-[#0B1220]/70">
              <div className="flex flex-col gap-3 flex-1">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-semibold text-emerald-400 inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" />
                    <span>خروجی امن‌شده برای ارسال به AI</span>
                  </span>
                  <span className="text-slate-400">
                    {toPersianDigits(sanitizerResult.mappings.length)} مورد پنهان شد
                  </span>
                </div>

                <div className="flex-1 rounded-xl bg-slate-950/80 border border-slate-800/90 p-4 text-sm text-slate-100 leading-7 whitespace-pre-wrap min-h-[220px]">
                  {sanitizerResult.sanitized.trim()
                    ? sanitizerResult.sanitized
                    : 'متن امن و کدگذاری‌شده به‌صورت لحظه‌ای اینجا نمایش داده می‌شود.'}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={handleTransferSanitizedToPlaybook}
                  disabled={!sanitizerResult.sanitized.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 disabled:opacity-40 px-3.5 h-10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                >
                  <Wand2 className="h-3.5 w-3.5 text-sky-400" />
                  <span>ارسال به بسته پرامپت</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy('sanitized', sanitizerResult.sanitized, 'متن امن‌شده')
                  }
                  disabled={!sanitizerResult.sanitized.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-semibold text-xs sm:text-sm px-5 h-10 transition-colors cursor-pointer"
                >
                  {copiedId === 'sanitized' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>کپی یک‌کلیک خروجی</span>
                </button>
              </div>
            </div>
          </div>

          {/* Collapsible Local Mapping Ledger */}
          {sanitizerResult.mappings.length > 0 && (
            <div className="border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setMappingOpen((prev) => !prev)}
                className="w-full px-5 sm:px-6 py-3.5 flex items-center justify-between text-xs text-slate-300 hover:bg-slate-800/25 transition-colors cursor-pointer tabular-nums"
              >
                <span className="font-medium">
                  جدول کلید تطبیق محلی ({toPersianDigits(sanitizerResult.mappings.length)} مورد کدگذاری‌شده)
                </span>
                <span className="inline-flex items-center gap-1 text-sky-400">
                  <span>{mappingOpen ? 'بستن جدول' : 'نمایش جدول تطبیق'}</span>
                  {mappingOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </span>
              </button>

              {mappingOpen && (
                <div className="px-5 sm:px-6 pb-5 overflow-x-auto">
                  <table className="w-full text-right text-xs border-t border-slate-800/80">
                    <thead className="text-slate-400 border-b border-slate-800/80">
                      <tr>
                        <th className="py-2.5 pl-4 font-medium">کد جایگزین</th>
                        <th className="py-2.5 px-4 font-medium">نوع داده</th>
                        <th className="py-2.5 pr-4 font-medium">مقدار اصلی (محرمانه)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {sanitizerResult.mappings.map((m) => (
                        <tr key={m.token}>
                          <td className="py-2 pl-4 font-mono text-sky-400 font-semibold" dir="ltr">
                            {m.token}
                          </td>
                          <td className="py-2 px-4 text-slate-300">{m.category}</td>
                          <td className="py-2 pr-4 text-slate-400">{m.original}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TOOL 2: Two-Column Unit 2-Minute Playbook */}
      {activeTool === 'playbook' && (
        <section className="exec-surface rounded-2xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-sm sm:text-base font-semibold text-slate-100">
                {activeTemplate.title}
              </h2>
              <p className="text-xs text-slate-400">
                <span className="text-emerald-400 font-medium">
                  {activeTemplate.savedMinutesLabel}
                </span>
                {' · '}
                <span>{activeTemplate.softwareBadge}</span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="playbook-template-select" className="text-xs text-slate-400">
                تغییر الگوی واحد:
              </label>
              <select
                id="playbook-template-select"
                value={activeTemplate.id}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="exec-input rounded-lg px-3 h-9 text-xs"
              >
                {UNIT_QUICK_WIN_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.categoryLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-800/80">
            {/* Right Pane: Minimal Inputs */}
            <div className="p-5 sm:p-6 space-y-4">
              {activeTemplate.fields.map((field) => {
                const valKey = `${activeTemplate.id}::${field.key}`;
                return (
                  <div key={field.key} className="space-y-1.5">
                    <label htmlFor={valKey} className="block text-xs font-medium text-slate-300">
                      {field.label}
                    </label>
                    <textarea
                      id={valKey}
                      rows={field.key === activeTemplate.fields[1].key ? 5 : 2}
                      value={playbookValues[valKey] ?? field.defaultValue}
                      onChange={(e) =>
                        setPlaybookValues((prev) => ({ ...prev, [valKey]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="exec-input w-full rounded-xl p-3 text-xs sm:text-sm leading-6"
                    />
                  </div>
                );
              })}

              {/* Collapsible Quality Checklist */}
              <div className="pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setChecklistOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-sky-400 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />
                  <span>چک‌لیست کنترل کیفیت پیش از اجرا</span>
                  {checklistOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                {checklistOpen && (
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-400">
                    {activeTemplate.checklist.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 leading-6">
                        <span className="text-emerald-400 shrink-0">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Left Pane: Copy-Ready Output */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 bg-[#0B1220]/70">
              <div className="flex flex-col gap-3 flex-1">
                <span className="text-xs font-semibold text-sky-400">
                  پرامپت آماده R-C-T-F (قابل کپی مستقیم)
                </span>
                <pre className="flex-1 rounded-xl bg-slate-950/80 border border-slate-800/90 p-4 text-xs sm:text-sm text-slate-100 leading-7 whitespace-pre-wrap font-sans overflow-y-auto max-h-[420px]">
                  {generatedPlaybookPrompt}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={handleCommitPlaybookAction}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-3.5 h-10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                >
                  <Target className="h-3.5 w-3.5 text-sky-400" />
                  <span>ثبت در تعهد ۷ روزه</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('playbook', generatedPlaybookPrompt, 'پرامپت آماده واحد')
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs sm:text-sm px-5 h-10 transition-colors cursor-pointer"
                >
                  {copiedId === 'playbook' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>کپی یک‌کلیک پرامپت</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TOOL 3: Two-Column 6-Layer Executive Brief Builder */}
      {activeTool === 'six_layer' && (
        <section className="exec-surface rounded-2xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80">
            <h2 className="text-sm sm:text-base font-semibold text-slate-100">
              قالب‌ساز گزارش رسمی ۶ لایه مدیرعامل و نکسوس
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              نکات خام واحد را وارد کنید تا ساختار استاندارد سی‌دلف به‌صورت آنی در ستون مقابل ساخته
              شود.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-800/80">
            {/* Right Pane: Minimal Inputs */}
            <div className="p-5 sm:p-6 space-y-3.5">
              {[
                { key: 'layerTitle', label: 'عنوان گزارش و دوره زمانی', rows: 1 },
                { key: 'executiveSummary', label: 'لایه ۶ · خلاصه ۲ خطی برای مدیرعامل', rows: 2 },
                { key: 'kpiHighlights', label: 'لایه ۴ و ۵ · شاخص‌های کلیدی (KPI)', rows: 2 },
                { key: 'risksAndGaps', label: 'لایه ۳ · ریسک‌ها و گلوگاه‌ها', rows: 2 },
                { key: 'decisionNeeded', label: 'لایه ۲ · تصمیم مورد نیاز', rows: 2 },
                { key: 'nextSteps', label: 'لایه ۱ · گام اجرایی بعدی در نکسوس', rows: 2 },
              ].map((item) => (
                <div key={item.key} className="space-y-1">
                  <label
                    htmlFor={`brief-${item.key}`}
                    className="block text-xs font-medium text-slate-300"
                  >
                    {item.label}
                  </label>
                  <textarea
                    id={`brief-${item.key}`}
                    rows={item.rows}
                    value={briefForm[item.key as keyof typeof briefForm]}
                    onChange={(e) =>
                      setBriefForm((prev) => ({ ...prev, [item.key]: e.target.value }))
                    }
                    className="exec-input w-full rounded-xl p-3 text-xs sm:text-sm leading-6"
                  />
                </div>
              ))}
            </div>

            {/* Left Pane: Copy-Ready Brief */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 bg-[#0B1220]/70">
              <div className="flex flex-col gap-3 flex-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-sky-400 inline-flex items-center gap-1.5">
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    <span>خروجی استاندارد ۶ لایه</span>
                  </span>
                  <span className="text-slate-500">آماده ثبت در نکسوس</span>
                </div>
                <pre className="flex-1 rounded-xl bg-slate-950/80 border border-slate-800/90 p-4 text-xs sm:text-sm text-slate-100 leading-7 whitespace-pre-wrap font-sans">
                  {formattedSixLayerBrief}
                </pre>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => handleCopy('brief', formattedSixLayerBrief, 'گزارش ۶ لایه')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs sm:text-sm px-5 h-10 transition-colors cursor-pointer"
                >
                  {copiedId === 'brief' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>کپی یک‌کلیک گزارش</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
};
