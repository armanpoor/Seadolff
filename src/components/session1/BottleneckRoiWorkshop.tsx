import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Copy,
  Lightbulb,
  Pencil,
  PlusCircle,
  Save,
  ShieldCheck,
  Target,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { ORG_UNITS, SOFTWARE_SYSTEMS } from '../../data/seadulfOrg';
import type { BottleneckFrequency, BottleneckRecord } from '../../types/lms';
import { copyToClipboard } from '../../utils/clipboard';
import { formatPersianDate, toPersianDigits } from '../../utils/persian';

interface QuickTemplate {
  label: string;
  taskName: string;
  departmentName: string;
  softwareIds: string[];
  frequency: BottleneckFrequency;
  minutes: number;
  description: string;
}

const QUICK_TEMPLATES: QuickTemplate[] = [
  {
    label: 'مغایرت‌گیری روزانه اکسل تدبیر',
    taskName: 'مغایرت‌گیری روزانه اکسل تدبیر با صورت‌حساب‌های مشتریان',
    departmentName: 'مالی و حسابداری',
    softwareIds: ['tadbir', 'smartec', 'ms_office'],
    frequency: 'daily',
    minutes: 55,
    description:
      'تطبیق دستی شماره کانتینر، تعرفه انبارداری و مبالغ فاکتورها میان خروجی اکسل تدبیر و اسمارتک (پس از ناشناس‌سازی نام مشتری و کد حساب).',
  },
  {
    label: 'تجمیع گزارش شیفت اسمارتک و سایت یخچالی',
    taskName: 'تجمیع گزارش شیفت اسمارتک و پایش دمای سایت یخچالی',
    departmentName: 'سایت یخچالی',
    softwareIds: ['smartec', 'nexus', 'ms_office'],
    frequency: 'daily',
    minutes: 40,
    description:
      'بررسی لاگ دمای بیش از ۱۴۰ کانتینر یخچالی و تجمیع وضعیت تخلیه و بارگیری شیفت اسمارتک برای ارسال گزارش مدیریت و نکسوس.',
  },
  {
    label: 'تحلیل اضافه‌کاری کسرا و گزارش هفتگی کارمندان',
    taskName: 'تحلیل اضافه‌کاری کسرا و تدوین گزارش هفتگی کارمندان',
    departmentName: 'امور اداری',
    softwareIds: ['kasra', 'ports_web', 'ms_office'],
    frequency: 'weekly',
    minutes: 75,
    description:
      'بررسی خروجی تردد شیفت‌ها در کسرا (بدون کد ملی و اطلاعات هویتی) و مقایسه با سررسید مجوزهای تردد بندر جهت گزارش هفتگی.',
  },
  {
    label: 'تجمیع چک‌لیست HSED و پارسه',
    taskName: 'تجمیع چک‌لیست بازرسی روزانه HSED و کشف خرابی‌های تکرارشونده پارسه',
    departmentName: 'ایمنی، بهداشت و محیط زیست (HSED)',
    softwareIds: ['parseh', 'nexus', 'ms_office'],
    frequency: 'weekly',
    minutes: 85,
    description:
      'ادغام فرم‌های بازرسی ایمنی محوطه با درخواست‌های تعمیر پارسه و ساخت جدول اقدامات اصلاحی CAPA در نکسوس.',
  },
];

const FREQUENCY_LABELS: Record<
  BottleneckFrequency,
  { label: string; shortLabel: string; annualMultiplier: number; formulaFactorText: string }
> = {
  daily: {
    label: 'روزانه (۲۵۰ روز کاری در سال)',
    shortLabel: 'روزانه',
    annualMultiplier: 250,
    formulaFactorText: '۲۵۰',
  },
  weekly: {
    label: 'هفتگی (۵۰ هفته در سال)',
    shortLabel: 'هفتگی',
    annualMultiplier: 50,
    formulaFactorText: '۵۰',
  },
  monthly: {
    label: 'ماهانه (۱۲ بار در سال)',
    shortLabel: 'ماهانه',
    annualMultiplier: 12,
    formulaFactorText: '۱۲',
  },
};

function computeAnnualSavedHours(frequency: BottleneckFrequency, minutesPerOccurrence: number): number {
  const occurrences = FREQUENCY_LABELS[frequency].annualMultiplier;
  // Realistic 70% time reduction via deterministic parsing + AI drafting (keeping 30% for human review)
  const rawHours = (occurrences * Math.max(5, Math.min(480, minutesPerOccurrence))) / 60;
  return Number((rawHours * 0.7).toFixed(1));
}

export const BottleneckRoiWorkshop: React.FC = () => {
  const { currentUser, allUsers, bottlenecks, addBottleneck, updateBottleneck, deleteBottleneck } =
    useLms();
  const { showToast } = useToast();

  const defaultDept = useMemo(() => {
    const matched = ORG_UNITS.find((u) => u.id === currentUser?.department_id);
    return matched?.name ?? ORG_UNITS[0].name;
  }, [currentUser]);

  const defaultSwIds = useMemo(() => {
    const matched = ORG_UNITS.find((u) => u.id === currentUser?.department_id);
    return matched ? matched.softwareIds.slice(0, 2) : ['nexus', 'ms_office'];
  }, [currentUser]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [taskName, setTaskName] = useState('');
  const [departmentName, setDepartmentName] = useState(defaultDept);
  const [selectedSoftwareIds, setSelectedSoftwareIds] = useState<string[]>(defaultSwIds);
  const [frequency, setFrequency] = useState<BottleneckFrequency>('daily');
  const [minutesPerOccurrence, setMinutesPerOccurrence] = useState<number>(45);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [listScope, setListScope] = useState<'mine' | 'all'>('mine');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const userMap = useMemo(() => new Map(allUsers.map((u) => [u.id, u])), [allUsers]);

  const liveStats = useMemo(() => {
    const annualOccurrences = FREQUENCY_LABELS[frequency].annualMultiplier;
    const totalAnnualHours = Number(((annualOccurrences * minutesPerOccurrence) / 60).toFixed(1));
    const annualHoursSaved = computeAnnualSavedHours(frequency, minutesPerOccurrence);
    const workDaysFreed = Number((annualHoursSaved / 8).toFixed(1));

    const hasOffline = selectedSoftwareIds.some(
      (id) => SOFTWARE_SYSTEMS.find((s) => s.id === id)?.category === 'offline'
    );
    const hasOnline = selectedSoftwareIds.some(
      (id) => SOFTWARE_SYSTEMS.find((s) => s.id === id)?.category === 'online'
    );

    const priorityLevel =
      annualHoursSaved >= 120
        ? { label: 'اولویت اول پایلوت (بسیار پربازده)', tone: 'text-emerald-300' }
        : annualHoursSaved >= 50
        ? { label: 'کاندیدای مناسب پایلوت (بازدهی بالا)', tone: 'text-sky-300' }
        : { label: 'اولویت دوم (مناسب ادغام با سایر گزارش‌ها)', tone: 'text-amber-300' };

    return {
      totalAnnualHours,
      annualHoursSaved,
      workDaysFreed,
      hasOffline,
      hasOnline,
      priorityLevel,
    };
  }, [frequency, minutesPerOccurrence, selectedSoftwareIds]);

  const toggleSoftware = (swId: string) => {
    setSelectedSoftwareIds((prev) =>
      prev.includes(swId) ? prev.filter((id) => id !== swId) : [...prev, swId]
    );
  };

  const applyTemplate = (tpl: QuickTemplate) => {
    setTaskName(tpl.taskName);
    setDepartmentName(tpl.departmentName);
    setSelectedSoftwareIds(tpl.softwareIds);
    setFrequency(tpl.frequency);
    setMinutesPerOccurrence(tpl.minutes);
    setDescription(tpl.description);
  };

  const handleMinutesChange = (rawVal: number) => {
    if (Number.isNaN(rawVal)) return;
    setMinutesPerOccurrence(Math.max(5, Math.min(480, Math.round(rawVal))));
  };

  const resetForm = () => {
    setEditingId(null);
    setTaskName('');
    setDepartmentName(defaultDept);
    setSelectedSoftwareIds(defaultSwIds);
    setFrequency('daily');
    setMinutesPerOccurrence(45);
    setDescription('');
  };

  const handleStartEdit = (bn: BottleneckRecord) => {
    setEditingId(bn.id);
    setTaskName(bn.task_name);
    setDepartmentName(
      ORG_UNITS.some((u) => u.name === bn.department_name) ? bn.department_name : defaultDept
    );
    const matchedSwIds = SOFTWARE_SYSTEMS.filter((sw) =>
      bn.software_used.includes(sw.name)
    ).map((sw) => sw.id);
    setSelectedSoftwareIds(matchedSwIds.length > 0 ? matchedSwIds : defaultSwIds);
    setFrequency(bn.frequency);
    setMinutesPerOccurrence(Math.max(5, Math.min(480, Number(bn.minutes_per_occurrence) || 45)));
    setDescription(bn.description || '');
    document.getElementById('bn-form-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) {
      showToast('لطفاً عنوان کار تکراری یا گلوگاه عملیاتی واحد را وارد نمایید.', 'warning');
      return;
    }
    if (selectedSoftwareIds.length === 0) {
      showToast('لطفاً حداقل یک سامانه منبع از لیست ۱۴ سامانه سی‌دلف انتخاب کنید.', 'warning');
      return;
    }
    setSaving(true);
    try {
      const softwareNames = selectedSoftwareIds
        .map((id) => SOFTWARE_SYSTEMS.find((s) => s.id === id)?.name)
        .filter(Boolean)
        .join(' و ');
      const safeMinutes = Math.max(5, Math.min(480, Math.round(minutesPerOccurrence)));
      const savedHours = computeAnnualSavedHours(frequency, safeMinutes);

      if (editingId) {
        const updated = await updateBottleneck(editingId, {
          task_name: taskName.trim(),
          department_name: departmentName,
          software_used: softwareNames,
          frequency,
          minutes_per_occurrence: safeMinutes,
          annual_hours_saved: savedHours,
          description: description.trim(),
        });
        if (updated) {
          showToast(
            `تغییرات گلوگاه با برآورد جدید ${toPersianDigits(savedHours)} ساعت صرفه‌جویی ذخیره شد.`,
            'success'
          );
          resetForm();
        }
      } else {
        const created = await addBottleneck({
          task_name: taskName.trim(),
          department_name: departmentName,
          software_used: softwareNames,
          frequency,
          minutes_per_occurrence: safeMinutes,
          annual_hours_saved: savedHours,
          description: description.trim(),
        });

        if (created) {
          showToast(
            `گلوگاه عملیاتی با برآورد ${toPersianDigits(savedHours)} ساعت صرفه‌جویی سالانه ثبت شد.`,
            'success'
          );
          setListScope('mine');
          resetForm();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteBottleneck(id);
    if (editingId === id) {
      resetForm();
    }
    showToast('گلوگاه انتخاب‌شده حذف شد.', 'info');
  };

  const handleCopyPoCBrief = async (bn: BottleneckRecord) => {
    const brief = `شناسنامه گلوگاه کاندیدای پایلوت (PoC) — شرکت سی‌دلف
واحد سازمانی: ${bn.department_name}
عنوان فرآیند تکراری: ${bn.task_name}
سامانه‌های منبع: ${bn.software_used}
تکرار اجرا: ${FREQUENCY_LABELS[bn.frequency]?.label ?? bn.frequency} (${toPersianDigits(bn.minutes_per_occurrence)} دقیقه در هر بار)
برآورد صرفه‌جویی سالانه: ${toPersianDigits(bn.annual_hours_saved)} ساعت کاری
شرح مسئله و ورودی: ${bn.description || 'تکمیل در بوم سفارش به IT در جلسه ۸'}
الزام امنیتی: رعایت ناشناس‌سازی، انجام محاسبات قطعی در Excel و تأیید انسانی در نکسوس.`;

    const ok = await copyToClipboard(brief);
    if (ok) {
      setCopiedId(bn.id);
      showToast('شناسنامه گلوگاه برای استفاده در بوم سفارش جلسه ۸ کپی شد.', 'success');
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const myBottlenecks = useMemo(
    () => bottlenecks.filter((b) => b.user_id === currentUser?.id),
    [bottlenecks, currentUser]
  );

  const displayedBottlenecks = listScope === 'mine' ? myBottlenecks : bottlenecks;
  const totalCompanySavedHours = useMemo(
    () => Number(bottlenecks.reduce((sum, b) => sum + Number(b.annual_hours_saved || 0), 0).toFixed(1)),
    [bottlenecks]
  );

  return (
    <div className="space-y-6">
      {/* Quick-Fill Templates */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-400 inline-flex items-center gap-1.5 ml-1">
          <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
          <span>الگوهای آماده سی‌دلف برای تست سریع:</span>
        </span>
        {QUICK_TEMPLATES.map((tpl) => (
          <button
            key={tpl.label}
            type="button"
            onClick={() => applyTemplate(tpl)}
            className="rounded-lg border border-slate-700/90 bg-slate-900 hover:border-sky-400/60 hover:text-sky-200 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            {tpl.label}
          </button>
        ))}
      </div>

      {/* Form + Live ROI Calculator Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          id="bn-form-box"
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl bg-slate-950/75 border border-slate-800 p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <h3 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2">
              {editingId ? (
                <Pencil className="h-4 w-4 text-amber-400" />
              ) : (
                <PlusCircle className="h-4 w-4 text-sky-400" />
              )}
              <span>
                {editingId
                  ? 'ویرایش گلوگاه ثبت‌شده واحد'
                  : 'ثبت گلوگاه تکراری واحد (ذخیره‌سازی مستقیم در سامانه)'}
              </span>
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-slate-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>انصراف از ویرایش</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="bn-task-name" className="block text-xs font-semibold text-slate-200">
                عنوان فرآیند یا گزارش تکراری واحد
              </label>
              <input
                id="bn-task-name"
                type="text"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                placeholder="مثلاً: مغایرت‌گیری روزانه اکسل تدبیر یا تجمیع گزارش شیفت اسمارتک..."
                className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bn-dept" className="block text-xs font-semibold text-slate-200">
                واحد سازمانی (از لیست ۲۳ واحد رسمی)
              </label>
              <select
                id="bn-dept"
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 focus:border-sky-400 focus:outline-none cursor-pointer"
              >
                {ORG_UNITS.map((unit) => (
                  <option key={unit.id} value={unit.name}>
                    {unit.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bn-freq" className="block text-xs font-semibold text-slate-200">
                فراوانی تکرار فرآیند
              </label>
              <select
                id="bn-freq"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as BottleneckFrequency)}
                className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 focus:border-sky-400 focus:outline-none cursor-pointer"
              >
                <option value="daily">روزانه (۲۵۰ روز کاری در سال)</option>
                <option value="weekly">هفتگی (۵۰ هفته در سال)</option>
                <option value="monthly">ماهانه (۱۲ بار در سال)</option>
              </select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label htmlFor="bn-minutes" className="font-semibold text-slate-200">
                  میانگین زمان فعلی در هر بار اجرا (۵ تا ۴۸۰ دقیقه)
                </label>
                <div className="flex items-center gap-2 tabular-nums">
                  <input
                    id="bn-minutes-input"
                    type="number"
                    min={5}
                    max={480}
                    step={5}
                    aria-label="ورود عددی زمان به دقیقه"
                    value={minutesPerOccurrence}
                    onChange={(e) => handleMinutesChange(Number(e.target.value))}
                    className="w-20 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 text-center text-xs font-bold text-sky-300 focus:border-sky-400 focus:outline-none"
                  />
                  <span className="font-bold text-sky-300">دقیقه</span>
                </div>
              </div>
              <input
                id="bn-minutes"
                type="range"
                min={5}
                max={480}
                step={5}
                value={minutesPerOccurrence}
                onChange={(e) => handleMinutesChange(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                <span>۵ دقیقه</span>
                <span>۱۲۰ دقیقه (۲ ساعت)</span>
                <span>۲۴۰ دقیقه (۴ ساعت)</span>
                <span>۴۸۰ دقیقه (۸ ساعت)</span>
              </div>
            </div>
          </div>

          {/* 14 Systems Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-200">
              سامانه‌های درگیر در این فرآیند (از ۱۴ سامانه واقعی سی‌دلف انتخاب کنید):
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {SOFTWARE_SYSTEMS.map((sw) => {
                const checked = selectedSoftwareIds.includes(sw.id);
                return (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() => toggleSoftware(sw.id)}
                    className={`text-right rounded-lg border px-2.5 py-2 text-[11px] font-medium transition-colors cursor-pointer flex items-center justify-between gap-1.5 ${
                      checked
                        ? sw.category === 'offline'
                          ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                          : 'bg-sky-500/15 border-sky-400 text-sky-200'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <span className="truncate">{sw.name}</span>
                    <span className="text-[10px] opacity-80 shrink-0">
                      {sw.category === 'offline' ? 'آفلاین' : 'وب'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bn-desc" className="block text-xs font-semibold text-slate-200">
              شرح ورودی فایل و نکات ناشناس‌سازی (اختیاری)
            </label>
            <textarea
              id="bn-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="چه فایل اکسل یا خروجی وارد می‌شود؟ چه ستون‌هایی (مثل کد ملی یا نام مشتری) باید پیش از پردازش ناشناس شوند؟"
              className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 p-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-60 font-bold text-sm px-5 py-3 transition-colors cursor-pointer ${
                editingId
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              {editingId ? <Save className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
              <span>
                {saving
                  ? 'در حال ذخیره‌سازی...'
                  : editingId
                  ? 'ذخیره تغییرات گلوگاه'
                  : 'ثبت گلوگاه و محاسبه در کارنامه PoC'}
              </span>
            </button>
          </div>
        </form>

        {/* Live ROI Calculator & Security Guidance Card */}
        <div className="lg:col-span-5 rounded-2xl bg-slate-950/75 border border-slate-800 p-5 space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Calculator className="h-4 w-4 text-emerald-400" />
            <span>محاسبه‌گر زنده صرفه‌جویی سالانه (ROI) و ارزیابی PoC</span>
          </h3>

          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/35 p-4 space-y-1.5 col-span-2">
              <p className="text-xs text-emerald-300 font-medium">
                برآورد صرفه‌جویی سالانه با هوشمندسازی ۷۰٪ (حفظ ۳۰٪ برای تأیید انسانی)
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-200">
                {toPersianDigits(liveStats.annualHoursSaved)} ساعت / سال
              </p>
              <p className="text-xs text-emerald-300/90">
                معادل آزادسازی {toPersianDigits(liveStats.workDaysFreed)} روز کاری ۸ ساعته در سال
              </p>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1">
              <p className="text-[11px] text-slate-400">کل زمان فعلی در سال</p>
              <p className="text-base font-bold text-slate-100">
                {toPersianDigits(liveStats.totalAnnualHours)} ساعت
              </p>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1">
              <p className="text-[11px] text-slate-400">رتبه اولویت پایلوت</p>
              <p className={`text-xs font-bold leading-snug ${liveStats.priorityLevel.tone}`}>
                {liveStats.priorityLevel.label}
              </p>
            </div>
          </div>

          {/* Transparent Active Formula Box */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-3.5 py-2.5 text-[11px] text-slate-300 leading-relaxed tabular-nums">
            <strong className="text-sky-300">فرمول شفاف محاسبه فعال: </strong>
            ({toPersianDigits(minutesPerOccurrence)} دقیقه ×{' '}
            {FREQUENCY_LABELS[frequency].formulaFactorText} بار ÷ ۶۰) ={' '}
            <strong className="text-slate-100">{toPersianDigits(liveStats.totalAnnualHours)}</strong>{' '}
            ساعت فعلی × ۷۰٪ هوشمندسازی ={' '}
            <strong className="text-emerald-300">
              {toPersianDigits(liveStats.annualHoursSaved)} ساعت
            </strong>{' '}
            صرفه‌جویی سالانه
          </div>

          {/* Automatic Security Pattern Recommendation */}
          <div
            className={`rounded-xl border p-4 space-y-1.5 text-xs leading-relaxed ${
              liveStats.hasOffline
                ? 'bg-amber-950/35 border-amber-500/40 text-amber-100'
                : 'bg-sky-950/35 border-sky-500/40 text-sky-100'
            }`}
          >
            <p className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>الگوی امنیتی پیشنهادی بر اساس سامانه‌های انتخاب‌شده</span>
            </p>
            <p>
              {liveStats.hasOffline
                ? 'در این فرآیند حداقل یک سامانه آفلاین/داخلی (مانند تدبیر، پارسه، کارگزینی یا اکسل محلی) وجود دارد. الگوی مجاز سی‌دلف: خروجی Excel/PDF ناشناس‌شده + پارسر کدنویسی قطعی بدون اتصال پایگاه داده به اینترنت.'
                : 'تمامی سامانه‌های انتخاب‌شده تحت وب هستند. در فاز ۲ می‌توان با همکاری واحد IT از طریق API یا Webhook خواندنی (Read-Only) داده را به نکسوس متصل کرد.'}
            </p>
          </div>

          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 text-xs text-slate-300 leading-relaxed flex items-start gap-2">
            <Target className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
            <span>
              گلوگاه‌های ثبت‌شده در اینجا مستقیماً به عنوان خوراک{' '}
              <strong className="text-sky-300">بوم سفارش ابزار به واحد IT در جلسه هشتم</strong>{' '}
              استفاده خواهند شد.
            </span>
          </div>
        </div>
      </div>

      {/* Persisted Bottlenecks Bank */}
      <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div className="space-y-0.5">
            <h3 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2">
              <Users className="h-4 w-4 text-sky-400" />
              <span>بانک گلوگاه‌های ثبت‌شده مدیران سی‌دلف</span>
            </h3>
            <p className="text-xs text-slate-400 tabular-nums">
              مجموع صرفه‌جویی شناسایی‌شده تا این لحظه:{' '}
              <strong className="text-emerald-400">
                {toPersianDigits(totalCompanySavedHours)} ساعت کاری در سال
              </strong>{' '}
              ({toPersianDigits(bottlenecks.length)} گلوگاه ثبت‌شده)
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setListScope('mine')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                listScope === 'mine'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-slate-100'
              }`}
            >
              ثبت‌شده‌های من ({toPersianDigits(myBottlenecks.length)})
            </button>
            <button
              type="button"
              onClick={() => setListScope('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                listScope === 'all'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-slate-100'
              }`}
            >
              همه واحدها ({toPersianDigits(bottlenecks.length)})
            </button>
          </div>
        </div>

        {displayedBottlenecks.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-center space-y-3 text-xs sm:text-sm text-slate-400">
            <p>
              {listScope === 'mine'
                ? 'شما هنوز گلوگاهی ثبت نکرده‌اید؛ از فرم بالا اولین گلوگاه عملیاتی واحد خود را ثبت کنید.'
                : 'هنوز گلوگاهی در این نما ثبت نشده است؛ از فرم بالا اولین گلوگاه عملیاتی واحد خود را ثبت کنید.'}
            </p>
            {listScope === 'mine' && bottlenecks.length > 0 && (
              <button
                type="button"
                onClick={() => setListScope('all')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-1.5 text-xs font-bold text-sky-300 hover:bg-sky-500/20 cursor-pointer"
              >
                مشاهده {toPersianDigits(bottlenecks.length)} گلوگاه ثبت‌شده در سایر واحدها
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {displayedBottlenecks.map((bn) => {
              const owner = userMap.get(bn.user_id);
              const canModify =
                currentUser && (bn.user_id === currentUser.id || currentUser.role === 'instructor');
              const isEditingThis = editingId === bn.id;

              return (
                <article
                  key={bn.id}
                  className={`rounded-xl bg-slate-900/75 border p-4 flex flex-col justify-between gap-3 transition-colors ${
                    isEditingThis ? 'border-amber-400/70' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2 text-[11px] text-slate-400 tabular-nums">
                      <span className="font-semibold text-sky-300">{bn.department_name}</span>
                      <span className="font-extrabold text-emerald-400 whitespace-nowrap">
                        {toPersianDigits(bn.annual_hours_saved)} ساعت صرفه‌جویی/سال
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-100 leading-snug">{bn.task_name}</h4>

                    {bn.description && (
                      <p className="text-xs text-slate-300 leading-relaxed">{bn.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-400 tabular-nums">
                      <span>سامانه: {bn.software_used}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {bn.frequency === 'daily'
                          ? 'روزانه'
                          : bn.frequency === 'weekly'
                          ? 'هفتگی'
                          : 'ماهانه'}{' '}
                        ({toPersianDigits(bn.minutes_per_occurrence)} دقیقه)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-800/80 text-[11px]">
                    <span className="text-slate-500 truncate">
                      {owner?.job_title ?? 'مدیر واحد'} · {formatPersianDate(bn.created_at)}
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyPoCBrief(bn)}
                        className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-semibold cursor-pointer"
                      >
                        {copiedId === bn.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-emerald-400">کپی شد ✓</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>کپی شناسنامه PoC</span>
                          </>
                        )}
                      </button>

                      {canModify && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(bn)}
                            aria-label="ویرایش این گلوگاه"
                            className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-semibold transition-colors cursor-pointer px-1.5 py-0.5 rounded hover:bg-amber-500/10"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>ویرایش</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(bn.id)}
                            aria-label="حذف این گلوگاه"
                            className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-400 font-semibold transition-colors cursor-pointer px-1.5 py-0.5 rounded hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>حذف</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
