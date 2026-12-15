import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Copy,
  FileSpreadsheet,
  FileText,
  Headphones,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Square,
} from 'lucide-react';
import {
  SESSION3_CLUSTER_EXERCISES,
  SESSION4_CLUSTER_EXERCISES,
  SESSION4_OCR_CHECKLIST,
  SESSION5_CLUSTER_EXERCISES,
  SESSION6_CLUSTER_EXERCISES,
  SESSION7_CLUSTER_EXERCISES,
  SESSION7_SYSTEM_PROMPT,
  SESSION8_MANAGER_RADAR,
} from '../../data/curriculumContent';
import { AUDIO_MINUTES_MASTER_PROMPT } from '../session2/session2Data';
import {
  AudioToMinutesWorkflowStrip,
  MeetingMinutesDemo,
} from '../session2/Module2AudioToMinutes';
import {
  IvaAnatomyAndScenarios,
  VoiceAISimulator,
} from '../session2/Module3VoiceAssistantIVA';
import { ExcelVsLlmPipelineBlock } from '../session1/Module2Mindset';
import { SixLayerReportingDiagram } from '../session1/SixLayerReportingDiagram';
import { ClusterWorkshopSelector } from '../cluster/ClusterWorkshopSelector';
import { ItOrderCanvasForm } from './ItOrderCanvasForm';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard } from '../../utils/clipboard';

interface Session3To8WorkspaceProps {
  sessionNumber: number;
  activeStep: 1 | 2;
  showTechnical: boolean;
}

const EXCEL_PERSIAN_CLEANUP_FORMULA =
  '=TRIM(SUBSTITUTE(SUBSTITUTE(A2,"ي","ی"),"ك","ک"))';

const SESSION5_TEST_STEPS = [
  'انتخاب ۵ ردیف واقعی: ۲ ردیف کاملاً مطابق، ۲ ردیف دارای مغایرت عمدی و ۱ ردیف خالی یا با حرف عربی «ي/ك»',
  'مقایسه نتیجه فرمول Excel با محاسبه دستی برای اطمینان از دقت ۱۰۰٪ پیش از کشیدن روی کل جدول',
  'ارسال صرفاً خلاصه علل مغایرت (بدون نام مشتری و حساب بانکی) به ابزار AI جهت نگارش گزارش مدیریتی',
];

const SESSION7_TEST_QUESTIONS = [
  'سوال اول (واقعی و صریح): بررسی صحت پاسخ و تطابق «شماره ماده و صفحه» با سند مرجع بارگذاری‌شده',
  'سوال دوم (کاربردی شیفت): بررسی سادگی و عملیاتی بودن چک‌لیست پیشنهادی دستیار',
  'سوال سوم (سوال تله خارج از سند): اطمینان از اینکه مدل حدس نمی‌زند و صریح می‌گوید «در اسناد واحد یافت نشد»',
];

export const Session3To8Workspace: React.FC<Session3To8WorkspaceProps> = ({
  sessionNumber,
  activeStep,
  showTechnical,
}) => {
  const { showToast } = useToast();

  // Interactive lightweight states
  const [ivaOpen, setIvaOpen] = useState(false);
  const [copiedMasterKey, setCopiedMasterKey] = useState<string | null>(null);
  const [ocrChecks, setOcrChecks] = useState<boolean[]>(
    SESSION4_OCR_CHECKLIST.map(() => false)
  );
  const [s5Checks, setS5Checks] = useState<boolean[]>(
    SESSION5_TEST_STEPS.map(() => false)
  );
  const [s7Checks, setS7Checks] = useState<boolean[]>(
    SESSION7_TEST_QUESTIONS.map(() => false)
  );
  const [radarChecks, setRadarChecks] = useState<boolean[]>(
    SESSION8_MANAGER_RADAR.map(() => false)
  );

  const handleCopyText = async (key: string, text: string, label: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedMasterKey(key);
      showToast(`${label} کپی شد.`, 'success');
      window.setTimeout(() => setCopiedMasterKey(null), 1800);
    }
  };

  /* ============================================================================
     SESSION 3: تبدیل صوت جلسات به صورت‌جلسه و وظایف نکسوس
     ============================================================================ */
  if (sessionNumber === 3) {
    if (activeStep === 1) {
      return (
        <div className="space-y-8">
          <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="space-y-1.5 border-b border-slate-800/80 pb-4">
              <p className="text-xs font-semibold text-sky-400">
                آموزش و دمو (۲۰ دقیقه) · پایان تایپ دستی صورت‌جلسات
              </p>
              <h2 className="text-base sm:text-lg font-bold text-slate-50">
                از ویس ۳ دقیقه‌ای جلسه تا جدول مصوبات و کارت وظایف نکسوس
              </h2>
              <p className="text-sm text-slate-400 leading-7">
                در این دمو ببینید چطور یک صوت جلسه واقعی بدون جا افتادن مسئول و مهلت به صورت‌جلسه رسمی
                و وظایف آماده ثبت در نکسوس تبدیل می‌شود.
              </p>
            </div>

            <AudioToMinutesWorkflowStrip />
            <MeetingMinutesDemo />
          </section>

          {/* Collapsible IVA Voice Assistant Bonus (Clean Progressive Disclosure) */}
          <section className="exec-surface rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setIvaOpen((prev) => !prev)}
              aria-expanded={ivaOpen}
              className="w-full px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-slate-800/30 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Headphones className="h-4 w-4 text-cyan-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-100">
                    آشنایی تکمیلی: الگوی دستیار صوتی تلفنی (IVA) و ارجاع زیر ۲ ثانیه به انسان
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    نمونه تعاملی پاسخگویی هوشمند به تماس‌های تکراری مشتریان و رانندگان (قابل سفارش به IT).
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
                <span>{ivaOpen ? 'بستن' : 'مشاهده شبیه‌ساز'}</span>
                {ivaOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </span>
            </button>

            {ivaOpen && (
              <div className="border-t border-slate-800/80 p-6 space-y-6">
                <IvaAnatomyAndScenarios />
                <VoiceAISimulator showTechnical={showTechnical} />
              </div>
            )}
          </section>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        <section className="exec-surface rounded-2xl p-6 sm:p-7">
          <ClusterWorkshopSelector
            exercises={SESSION3_CLUSTER_EXERCISES}
            sectionTitle="تبدیل ویس یا گزارش شفاهی میز شما به صورت‌جلسه و وظایف نکسوس"
            sectionSubtitle="پرامپت میز خوشه‌ای خود را کپی کنید و روی نمونه متن پیاده‌شده اجرا نمایید؛ هرجا مسئول یا مهلت ذکر نشده باشد، باید صریح «نامشخص» درج شود."
          />
        </section>

        {/* Copyable Master Prompt Card */}
        <section className="exec-surface rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-100">
                مستر پرامپت جامع تبدیل صوت جلسه به صورت‌جلسه رسمی سی‌دلف
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                مناسب جلسات طولانی‌تر کمیته‌ها و هماهنگی بین‌واحدی
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  's3-master',
                  AUDIO_MINUTES_MASTER_PROMPT,
                  'مستر پرامپت صورت‌جلسه'
                )
              }
              className="inline-flex items-center gap-1.5 h-9 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 cursor-pointer"
            >
              {copiedMasterKey === 's3-master' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>کپی مستر پرامپت</span>
                </>
              )}
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-200 leading-7 rounded-xl bg-[#090E1A] border border-slate-800 p-4 max-h-60 overflow-y-auto">
            {AUDIO_MINUTES_MASTER_PROMPT}
          </pre>
        </section>
      </div>
    );
  }

  /* ============================================================================
     SESSION 4: تحلیل هوشمند PDFها، بخشنامه‌ها و خوانش اسناد (OCR)
     ============================================================================ */
  if (sessionNumber === 4) {
    if (activeStep === 1) {
      return (
        <div className="space-y-8">
          <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="space-y-1.5 border-b border-slate-800/80 pb-4">
              <p className="text-xs font-semibold text-sky-400">
                آموزش و دمو (۲۰ دقیقه) · اسناد چندصفحه‌ای و خوانش تصویر
              </p>
              <h2 className="text-base sm:text-lg font-bold text-slate-50">
                دو مسیر عملی کار با اسناد: تحلیل PDFهای بلند و استخراج جدول از عکس سند (OCR)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-[#0B111E] p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-sky-400 text-sm font-bold">
                  <FileText className="h-4 w-4" />
                  <span>مسیر ۱: تحلیل PDFهای ۳۰ تا ۱۰۰ صفحه‌ای</span>
                </div>
                <p className="text-sm text-slate-300 leading-7">
                  به‌جای پرسش کلی «این فایل را خلاصه کن»، از الگوی چندمرحله‌ای استفاده کنید: ابتدا
                  فهرست سرفصل‌ها و بندهای کلیدی را با <strong>شماره ماده و صفحه</strong> بگیرید، سپس
                  صرفاً بندهای پرریسک یا مرتبط با واحد خود را عمیق بررسی کنید.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0B111E] p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-cyan-300 text-sm font-bold">
                  <Layers className="h-4 w-4" />
                  <span>مسیر ۲: تبدیل عکس فاکتور و فرم کاغذی به جدول Excel</span>
                </div>
                <p className="text-sm text-slate-300 leading-7">
                  عکس صاف و با نور کافی (پس از پوشاندن کد ملی و شماره حساب) وارد کنید و از مدل بخواهید
                  بخش‌های ناخوانا را به‌جای حدس‌زدن دقیقاً با عبارت <strong>«ناخوانا — نیازمند کنترل»</strong>{' '}
                  علامت بزند.
                </p>
              </div>
            </div>

            {/* Absolute Red-Line Banner for Axxon-net */}
            <div className="rounded-xl bg-rose-950/35 border border-rose-500/45 p-5 flex items-start gap-3 text-sm text-rose-100 leading-7">
              <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0 mt-1" />
              <div className="space-y-1">
                <p className="font-bold text-rose-200">
                  خط قرمز مطلق تصویری سی‌دلف (ویژه حفاظت و کل واحدها)
                </p>
                <p className="text-xs sm:text-sm text-rose-100/90">
                  خروج و بارگذاری هرگونه تصویر یا خروجی ویدیویی از دوربین‌های حفاظتی{' '}
                  <strong dir="ltr" className="font-mono">
                    Axxon-net
                  </strong>
                  ، نقشه‌های امنیتی محوطه و اسناد هویتی پرسنل در ابزارهای ابری اکیداً ممنوع است.
                </p>
              </div>
            </div>
          </section>

          {/* Interactive 2-Minute OCR Verification Checklist */}
          <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-400">
                چک‌لیست ۲ دقیقه‌ای کنترل خطای OCR و اسناد
              </p>
              <h3 className="text-base font-bold text-slate-50">
                ۴ موردی که پیش از انتقال خروجی به اکسل یا اتوماسیون باید کنترل شوند
              </h3>
            </div>
            <div className="space-y-2.5">
              {SESSION4_OCR_CHECKLIST.map((item, idx) => {
                const done = ocrChecks[idx];
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setOcrChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                    }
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
        </div>
      );
    }

    return (
      <section className="exec-surface rounded-2xl p-6 sm:p-7">
        <ClusterWorkshopSelector
          exercises={SESSION4_CLUSTER_EXERCISES}
          sectionTitle="کارگاه خوانش و استخراج جدول از سند نمونه میز خوشه‌ای شما"
          sectionSubtitle="روی فایل PDF یا تصویر ناشناس‌شده میز خود اجرا کنید و در پایان چک‌لیست ۲ دقیقه‌ای OCR را کنترل نمایید."
        />
      </section>
    );
  }

  /* ============================================================================
     SESSION 5: اکسل هوشمند بدون خطا و مغایرت‌گیری
     ============================================================================ */
  if (sessionNumber === 5) {
    if (activeStep === 1) {
      return (
        <div className="space-y-8">
          <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="space-y-1.5 border-b border-slate-800/80 pb-4">
              <p className="text-xs font-semibold text-emerald-400">
                قانون طلایی جلسه ۵ (۲۰ دقیقه) · صفر خطا در اعداد
              </p>
              <h2 className="text-base sm:text-lg font-bold text-slate-50">
                محاسبه ۱۰۰٪ با فرمول قطعی Excel — تحلیل و نگارش با هوش مصنوعی
              </h2>
              <p className="text-sm text-slate-400 leading-7">
                چت‌بات‌های زبانی برای جمع و مغایرت‌گیری مالی ساخته نشده‌اند؛ اما در نوشتن فرمول دقیق
                Excel (XLOOKUP، SUMIFS، COUNTIFS) بی‌رقیب هستند — بدون آنکه فایل محرمانه شما از سیستم
                خارج شود!
              </p>
            </div>

            <ExcelVsLlmPipelineBlock />

            {/* Copyable Persian Character Cleanup Formula */}
            <div className="rounded-xl border border-sky-500/30 bg-sky-950/15 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>فرمول طلایی پاک‌سازی حروف عربی «ي/ك» و فاصله اضافه در اکسل</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      's5-clean',
                      EXCEL_PERSIAN_CLEANUP_FORMULA,
                      'فرمول پاک‌سازی حروف فارسی در اکسل'
                    )
                  }
                  className="inline-flex items-center gap-1.5 h-8 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-3 cursor-pointer"
                >
                  {copiedMasterKey === 's5-clean' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>کپی فرمول اکسل</span>
                    </>
                  )}
                </button>
              </div>
              <pre
                dir="ltr"
                className="text-left font-mono text-xs sm:text-sm text-cyan-200 bg-[#090E1A] border border-slate-800 rounded-lg px-4 py-3 overflow-x-auto"
              >
                {EXCEL_PERSIAN_CLEANUP_FORMULA}
              </pre>
              <p className="text-xs text-slate-300 leading-6">
                بسیاری از خطاهای مغایرت‌گیری بین تدبیر، کسرا و اسمارتک به دلیل تفاوت حرف «ی» فارسی و
                «ي» عربی یا فاصله اضافی انتهای کد کانتینر است؛ با این فرمول مشکل برای همیشه حل می‌شود.
              </p>
            </div>
          </section>

          {/* 5-Row Validation Checklist */}
          <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-4">
            <h3 className="text-base font-bold text-slate-50">
              قانون تست ۵ ردیفی پیش از نهایی‌کردن هر فرمول اکسل
            </h3>
            <div className="space-y-2.5">
              {SESSION5_TEST_STEPS.map((item, idx) => {
                const done = s5Checks[idx];
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setS5Checks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                    }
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
        </div>
      );
    }

    return (
      <section className="exec-surface rounded-2xl p-6 sm:p-7">
        <ClusterWorkshopSelector
          exercises={SESSION5_CLUSTER_EXERCISES}
          sectionTitle="دریافت فرمول قطعی Excel برای فایل تکراری میز خوشه‌ای شما"
          sectionSubtitle="تنها نام ستون‌ها و ۲ ردیف نمونه ساختگی را وارد ابزار کنید؛ فایل اصلی هرگز از رایانه شما خارج نمی‌شود."
        />
      </section>
    );
  }

  /* ============================================================================
     SESSION 6: نظام گزارش‌دهی ۶ لایه و ارائه ۵ اسلایدی مدیرعامل
     ============================================================================ */
  if (sessionNumber === 6) {
    if (activeStep === 1) {
      return (
        <div className="space-y-8">
          <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="space-y-1.5 border-b border-slate-800/80 pb-4">
              <p className="text-xs font-semibold text-sky-400">
                آموزش و دمو (۲۰ دقیقه) · ترجمه عمودی گزارش‌ها
              </p>
              <h2 className="text-base sm:text-lg font-bold text-slate-50">
                چگونه گزارش جزئی لایه ۱ تا ۳ را به خلاصه ۱ صفحه‌ای و ۵ اسلاید مدیرعامل تبدیل کنیم؟
              </h2>
            </div>

            <SixLayerReportingDiagram />

            {/* 5-Slide Executive Blueprint */}
            <div className="space-y-3 pt-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-100">
                الگوی استاندارد ۵ اسلاید جلسات مدیریت ارشد سی‌دلف (قانون ۹۰ ثانیه)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                {[
                  { num: 'اسلاید ۱', title: 'وضعیت کلان و پیام اصلی', desc: 'تیتر تصمیم‌محور + ۳ عدد کلیدی قطعی' },
                  { num: 'اسلاید ۲', title: 'عملکرد در برابر هدف', desc: 'مقایسه واقعی با برنامه (سبز/زرد/قرمز)' },
                  { num: 'اسلاید ۳', title: '۲ گلوگاه و علت ریشه‌ای', desc: 'علت توقف یا انحراف با ارجاع به سند' },
                  { num: 'اسلاید ۴', title: 'گزینه‌های تصمیم و ROI', desc: 'پیشنهاد ۱ و ۲ به همراه اثر عملیاتی' },
                  { num: 'اسلاید ۵', title: 'برنامه اقدام و مسئولان', desc: 'چه کسی، چه کاری، تا چه تاریخی در نکسوس' },
                ].map((sl) => (
                  <div
                    key={sl.num}
                    className="rounded-xl border border-slate-800 bg-[#0B111E] p-4 space-y-1.5"
                  >
                    <span className="text-sky-400 font-bold">{sl.num}</span>
                    <p className="font-bold text-slate-100">{sl.title}</p>
                    <p className="text-slate-400 leading-6">{sl.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      );
    }

    return (
      <section className="exec-surface rounded-2xl p-6 sm:p-7">
        <ClusterWorkshopSelector
          exercises={SESSION6_CLUSTER_EXERCISES}
          sectionTitle="ساخت گزارش یک‌صفحه‌ای و ساختار ۵ اسلاید برای میز خوشه‌ای شما"
          sectionSubtitle="ارقام قطعی اکسل جلسه ۵ را در پرامپت زیر بگذارید تا گزارش آماده جلسه مدیرعامل بدون حدس عدد تولید شود."
        />
      </section>
    );
  }

  /* ============================================================================
     SESSION 7: دستیار دانش اختصاصی واحد (RAG بدون توهم)
     ============================================================================ */
  if (sessionNumber === 7) {
    if (activeStep === 1) {
      return (
        <div className="space-y-8">
          <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="space-y-1.5 border-b border-slate-800/80 pb-4">
              <p className="text-xs font-semibold text-sky-400">
                آموزش و دمو (۲۰ دقیقه) · پایگاه دانش اختصاصی واحد
              </p>
              <h2 className="text-base sm:text-lg font-bold text-slate-50">
                تفاوت چت عمومی با «دستیار دانش اختصاصی واحد (RAG)»
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/15 p-5 space-y-2">
                <p className="font-bold text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span>چت عمومی (بدون بارگذاری آیین‌نامه)</span>
                </p>
                <p className="text-slate-300 leading-7 text-xs sm:text-sm">
                  بر اساس اطلاعات پراکنده اینترنت جواب می‌دهد، آیین‌نامه داخلی سی‌دلف را نمی‌شناسد و در
                  نبود پاسخ ممکن است بند یا نصاب اشتباه بسازد.
                </p>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-5 space-y-2">
                <p className="font-bold text-emerald-300 flex items-center gap-2">
                  <BookOpenCheck className="h-4 w-4" />
                  <span>دستیار دانش اختصاصی واحد (NotebookLM / فضای دانش بسته)</span>
                </p>
                <p className="text-slate-300 leading-7 text-xs sm:text-sm">
                  تنها از روی ۳ تا ۱۰ سند رسمی غیرمحرمانه واحد شما پاسخ می‌دهد،{' '}
                  <strong>شماره ماده و صفحه</strong> می‌دهد و به سوال خارج از سند صریح پاسخ منفی می‌دهد.
                </p>
              </div>
            </div>

            {/* Copyable System Prompt for Unit Knowledge Assistant */}
            <div className="rounded-xl border border-slate-800 bg-[#0B111E] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-100">
                  دستورالعمل استاندارد (System Prompt) دستیار دانش ضدتوهم واحد
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      's7-sys',
                      SESSION7_SYSTEM_PROMPT,
                      'دستورالعمل دستیار دانش واحد'
                    )
                  }
                  className="inline-flex items-center gap-1.5 h-8 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-3.5 cursor-pointer"
                >
                  {copiedMasterKey === 's7-sys' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>کپی دستورالعمل</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-200 leading-7 rounded-xl bg-[#090E1A] border border-slate-800 p-4">
                {SESSION7_SYSTEM_PROMPT}
              </pre>
            </div>
          </section>

          {/* Interactive 3-Question Live Test */}
          <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-4">
            <h3 className="text-base font-bold text-slate-50">
              آزمون زنده ۳ سواله (۲ سوال واقعی + ۱ سوال تله) برای تأیید کیفیت دستیار
            </h3>
            <div className="space-y-2.5">
              {SESSION7_TEST_QUESTIONS.map((item, idx) => {
                const done = s7Checks[idx];
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setS7Checks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                    }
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
        </div>
      );
    }

    return (
      <section className="exec-surface rounded-2xl p-6 sm:p-7">
        <ClusterWorkshopSelector
          exercises={SESSION7_CLUSTER_EXERCISES}
          sectionTitle="ساخت و آزمایش دستیار دانش اختصاصی میز خوشه‌ای شما"
          sectionSubtitle="دستورالعمل آماده میز خود را کپی کنید و پس از بارگذاری ۲ تا ۳ سند غیرمحرمانه، هر ۳ سوال نمونه (به‌ویژه سوال تله) را بپرسید."
        />
      </section>
    );
  }

  /* ============================================================================
     SESSION 8: رادار مدیر، بوم سفارش ابزار به IT و معرفی سفیر AI
     ============================================================================ */
  if (activeStep === 1) {
    return (
      <div className="space-y-8">
        <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="space-y-1.5 border-b border-slate-800/80 pb-4">
            <p className="text-xs font-semibold text-sky-400">
              آموزش و راهبری تیم (۲۰ دقیقه) · انتقال دانش به واحد
            </p>
            <h2 className="text-base sm:text-lg font-bold text-slate-50">
              رادار ۲ دقیقه‌ای مدیر برای کنترل کار تیم با هوش مصنوعی
            </h2>
            <p className="text-sm text-slate-400 leading-7">
              پیش از امضای هر گزارش یا مکاتبه‌ای که کارشناسان شما با کمک AI آماده کرده‌اند، این ۴
              کنترل سریع (مجموعاً ۲ دقیقه) ریسک خطا و نشت اطلاعات را به صفر می‌رساند:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SESSION8_MANAGER_RADAR.map((item, idx) => {
              const checked = radarChecks[idx];
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() =>
                    setRadarChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                  }
                  className={`rounded-xl border p-5 text-right space-y-2 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-emerald-950/20 border-emerald-500/35'
                      : 'bg-[#0B111E] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <span className="h-6 w-6 rounded-lg bg-sky-500/15 text-sky-300 text-xs flex items-center justify-center">
                        {item.num}
                      </span>
                      <span>{item.title}</span>
                    </span>
                    {checked ? (
                      <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-7">{item.detail}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-sky-500/25 bg-sky-950/15 p-5 flex items-start gap-3 text-sm text-slate-200 leading-7">
            <ShieldCheck className="h-5 w-5 text-sky-400 shrink-0 mt-1" />
            <div>
              <strong className="text-sky-300">گام بعدی در همین جلسه: </strong>
              در گام ۲، با تکمیل «بوم سفارش ابزار به IT»، اولویت‌دارترین گلوگاه واحدتان را بدون نیاز به
              کدنویسی به صف توسعه رسمی واحد فناوری اطلاعات سی‌دلف تحویل دهید و «سفیر AI واحد» را معرفی
              کنید.
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Session 8 Step 2: Interactive Persisted IT Order Canvas & AI Ambassador Nomination
  return (
    <section className="space-y-4">
      <ItOrderCanvasForm />
    </section>
  );
};
