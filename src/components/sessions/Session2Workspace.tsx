import React, { useState } from 'react';
import {
  BookMarked,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Cpu,
  Square,
  Timer,
  Wand2,
} from 'lucide-react';
import { SESSION2_CLUSTER_EXERCISES } from '../../data/curriculumContent';
import { ClusterWorkshopSelector } from '../cluster/ClusterWorkshopSelector';
import {
  InteractivePromptBuilder,
  PromptComparisonWidget,
  RctfPillarsAndTechniques,
} from '../session2/Module1PromptEngineering';
import {
  SeadulfPromptBank,
  WorkshopTimerWidget,
} from '../session2/Module4PromptBankAndTimer';
import { LiveTokenCounterWidget } from '../session1/LiveTokenCounterWidget';

interface Session2WorkspaceProps {
  activeStep: 1 | 2;
  showTechnical: boolean;
}

const VERIFY_CHECKLIST = [
  'تطبیق تمام اعداد، تاریخ‌ها، شماره کانتینر و کد اسناد با منبع اصلی',
  'اطمینان از نبود هرگونه وعده مالی، تخفیف یا تعهد حقوقی خارج از اختیار واحد',
  'بررسی لحن رسمی سی‌دلف و جایگذاری مجدد نام/اطلاعات واقعی پس از کپی در Word یا Outlook',
];

export const Session2Workspace: React.FC<Session2WorkspaceProps> = ({
  activeStep,
  showTechnical,
}) => {
  const [checks, setChecks] = useState<boolean[]>([false, false, false]);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [tokenOpen, setTokenOpen] = useState(false);
  const [promptBankOpen, setPromptBankOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);

  const toggleCheck = (idx: number) => {
    setChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  if (activeStep === 1) {
    return (
      <div className="space-y-8">
        {/* 1. R-C-T-F Formula & Before/After Comparison */}
        <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="space-y-1.5 border-b border-slate-800/80 pb-4">
            <p className="text-xs font-semibold text-sky-400">
              آموزش و دمو (۲۰ دقیقه) · مهندسی پرامپت مدیریتی
            </p>
            <h2 className="text-base sm:text-lg font-bold text-slate-50">
              فرمول ۴ رکنی R-C-T-F و تبدیل خروجی کلی‌گو به نامه حرفه‌ای بدون توهم
            </h2>
          </div>

          <RctfPillarsAndTechniques />
          <PromptComparisonWidget />
        </section>

        {/* 2. 3-Minute Verification Checklist Before Sending */}
        <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-emerald-400">استاندارد کنترل کیفیت سی‌دلف</p>
            <h3 className="text-base font-bold text-slate-50">
              چک‌لیست ۳ دقیقه‌ای پیش از ارسال هر نامه رسمی یا ایمیل دوزبانه
            </h3>
          </div>

          <div className="space-y-2.5">
            {VERIFY_CHECKLIST.map((item, idx) => {
              const done = checks[idx];
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleCheck(idx)}
                  className={`w-full flex items-start gap-3 rounded-xl border p-4 text-right transition-colors cursor-pointer ${
                    done
                      ? 'bg-emerald-950/20 border-emerald-500/35 text-emerald-100'
                      : 'bg-[#0B111E] border-slate-800 text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {done ? (
                    <CheckSquare className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="h-4.5 w-4.5 text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <span className={`text-sm leading-7 ${done ? 'line-through opacity-80' : ''}`}>
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Collapsible Interactive Prompt Builder & Token Counter (Zero Vertical Wall) */}
        <div className="space-y-4">
          <div className="exec-surface rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setBuilderOpen((prev) => !prev)}
              aria-expanded={builderOpen}
              className="w-full px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-slate-800/30 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Wand2 className="h-4 w-4 text-sky-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-100">
                    کارگاه تعاملی ساخت پرامپت R-C-T-F (اختیاری)
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    پرامپت اختصاصی خود را گام‌به‌گام بسازید و آماده کپی تحویل بگیرید.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
                <span>{builderOpen ? 'بستن' : 'باز کردن سازنده'}</span>
                {builderOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </span>
            </button>
            {builderOpen && (
              <div className="border-t border-slate-800/80 p-6">
                <InteractivePromptBuilder showTechnical={showTechnical} />
              </div>
            )}
          </div>

          <div className="exec-surface rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setTokenOpen((prev) => !prev)}
              aria-expanded={tokenOpen}
              className="w-full px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-slate-800/30 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Cpu className="h-4 w-4 text-cyan-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-100">
                    شبیه‌ساز زنده مصرف توکن و حافظه مدل (پنجره متنی)
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    برای درک دلیل کوتاه و ساختاریافته‌نویسی در مکاتبات و فایل‌های طولانی.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
                <span>{tokenOpen ? 'بستن' : 'مشاهده ابزار'}</span>
                {tokenOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </span>
            </button>
            {tokenOpen && (
              <div className="border-t border-slate-800/80 p-6">
                <LiveTokenCounterWidget />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // STEP 2: 30-Minute 4-Cluster Practical Workshop
  return (
    <div className="space-y-8">
      <section className="exec-surface rounded-2xl p-6 sm:p-7">
        <ClusterWorkshopSelector
          exercises={SESSION2_CLUSTER_EXERCISES}
          sectionTitle="نگارش یک مکاتبه واقعی و استاندارد برای میز خوشه‌ای شما"
          sectionSubtitle="پرامپت آماده میز خود را کپی کنید، یک نمونه ناشناس‌شده قرار دهید و خروجی را با چک‌لیست ۳ دقیقه‌ای بازبینی کنید."
        />
      </section>

      {/* Collapsible Full Prompt Bank (Pre-filtered to Manager Cluster) */}
      <div className="exec-surface rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setPromptBankOpen((prev) => !prev)}
          aria-expanded={promptBankOpen}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-slate-800/30 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <BookMarked className="h-4 w-4 text-sky-400 shrink-0" />
            <div>
              <p className="text-sm font-bold text-slate-100">
                بانک تکمیلی ۱۰ پرامپت تخصصی تمام واحدهای سی‌دلف
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                به‌صورت پیش‌فرض روی خوشه شما فیلتر شده است تا سریع‌تر به الگوی مورد نیاز برسید.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
            <span>{promptBankOpen ? 'بستن بانک' : 'مشاهده بانک پرامپت'}</span>
            {promptBankOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {promptBankOpen && (
          <div className="border-t border-slate-800/80 p-6">
            <SeadulfPromptBank />
          </div>
        )}
      </div>

      {/* Collapsible Classroom Workshop Timer */}
      <div className="exec-surface rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setTimerOpen((prev) => !prev)}
          aria-expanded={timerOpen}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-slate-800/30 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Timer className="h-4 w-4 text-cyan-400 shrink-0" />
            <span className="text-sm font-bold text-slate-100">تایمر کلاسی کارگاه عملی</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
            <span>{timerOpen ? 'بستن تایمر' : 'باز کردن تایمر'}</span>
            {timerOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {timerOpen && (
          <div className="border-t border-slate-800/80 p-6">
            <WorkshopTimerWidget />
          </div>
        )}
      </div>
    </div>
  );
};
