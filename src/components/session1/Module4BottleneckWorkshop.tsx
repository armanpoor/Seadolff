import React from 'react';
import { ArrowLeft, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import { BottleneckRoiWorkshop } from './BottleneckRoiWorkshop';
import { GlossaryTerm } from './GlossaryTerm';
import { TechnicalDeepDivePanel } from './TechnicalDeepDivePanel';
import { toPersianDigits } from '../../utils/persian';

interface Module4BottleneckWorkshopProps {
  showTechnical: boolean;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onOpenQuizTab?: () => void;
}

export const Module4BottleneckWorkshop: React.FC<Module4BottleneckWorkshopProps> = ({
  showTechnical,
  isCompleted,
  onToggleComplete,
  onOpenQuizTab,
}) => {
  return (
    <section id="module-4" className="scroll-mt-32 glass-surface rounded-2xl p-5 sm:p-7 space-y-6">
      {/* Module Header */}
      <div className="space-y-2.5 border-b border-slate-800/90 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400 tabular-nums">
            <span className="font-bold text-sky-400">ماژول {toPersianDigits(4)} (کارگاه عملی)</span>
            <span aria-hidden="true">·</span>
            <span>مدت: {toPersianDigits(35)} دقیقه (شامل آزمون پایانی جلسه)</span>
            <span aria-hidden="true">·</span>
            <span>انتخاب کاندیدای اولین اپلیکیشن واحد</span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-50 leading-relaxed">
          کارگاه شکار گلوگاه‌های عملیاتی، محاسبه ROI و اولویت‌بندی کاندیدای پایلوت (PoC)
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-7">
          برای انتخاب بهترین کاندیدای <GlossaryTerm term="PoC" label="پایلوت (PoC)" /> جهت ساخت
          اپلیکیشن اختصاصی واحد شما در جلسات ۵ تا ۸، حداقل یک فرآیند تکراری و زمان‌بر واحد خود را
          ثبت کنید. سامانه به‌صورت زنده ساعات صرفه‌جویی سالانه (ROI) و الگوی امنیتی مجاز آن را
          محاسبه و در پایگاه داده ذخیره می‌کند.
        </p>
      </div>

      {/* Interactive Bottleneck & ROI Workshop */}
      <BottleneckRoiWorkshop />

      {/* Technical Deep-Dive Panel for Module 4 */}
      <TechnicalDeepDivePanel
        visible={showTechnical}
        subtitle="ماتریس امتیازدهی فنی برای اولویت‌بندی کاندیداهای PoC توسط واحد IT و مدیران فنی:"
        points={[
          {
            heading: '۱. تکرارپذیری بالا و ساختارمندی داده (Data Repeatability)',
            body: 'فرآیندهایی که روزانه یا هفتگی با ساختار ستون‌های ثابت تکرار می‌شوند (مانند خروجی تدبیر، اسمارتک، پارسه یا کسرا) سریع‌ترین بازگشت سرمایه و کمترین خطای پارسینگ را دارند.',
          },
          {
            heading: '۲. دسترسی به API در برابر تمیزی خروجی Excel',
            body: 'برای شروع سریع PoC نیازی به معطل‌ماندن جهت توسعه API اختصاصی نیست؛ اگر سامانه آفلاین یک خروجی Excel/CSV تمیز با کلید یکتا (شماره سند یا کانتینر) بدهد، در کمتر از یک هفته به مینی‌اپلیکیشن قابل اتکا می‌رسد.',
          },
          {
            heading: '۳. بازگشت زمان قابل اندازه‌گیری (Measurable ROI) و ریسک کنترل‌شده',
            body: 'پایلوت اول باید زمان صرفه‌جویی شفاف (مثلاً بیش از ۱۰۰ ساعت در سال) داشته باشد و بدون تغییر در دیتابیس اصلی سامانه‌های حساس، از طریق دروازه Human-in-the-Loop ارزش‌آفرینی کند.',
          },
        ]}
        codeTitle="فرمول امتیازدهی فنی انتخاب پایلوت (PoC Scoring Rubric)"
        codeSnippet={`PoC_Priority_Score =
  (Repeatability_Frequency * 0.30) +   // Daily=5, Weekly=3, Monthly=1
  (Input_Structure_Cleanliness * 0.30) + // Clean API/XLSX=5, PDF=3, FreeText=1
  (Measurable_Annual_ROI * 0.25) +       // >120h/yr=5, 50-120h=3, <50h=1
  (Security_Compliance_Ease * 0.15);     // Easy Masking + Air-Gap Safe`}
      />

      {/* Full-Width Completion Button */}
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
              <span>تکمیل شده ✓ (ماژول ۴ در کارنامه شما ثبت شد)</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>مطالعه این ماژول را تکمیل کردم ✓</span>
            </>
          )}
        </button>
      </div>

      {onOpenQuizTab && (
        <div className="rounded-xl bg-gradient-to-l from-sky-950/60 via-slate-900/90 to-emerald-950/50 border border-sky-500/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-sky-300 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4" />
              <span>مرحله پایانی جلسه اول</span>
            </p>
            <p className="text-sm sm:text-base font-bold text-slate-50">
              آماده ارزیابی هستید؟ ورود به آزمون تعاملی جلسه اول
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenQuizTab}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs sm:text-sm px-5 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>ورود به آزمون تعاملی جلسه اول</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
};
