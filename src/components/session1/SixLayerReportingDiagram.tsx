import React, { useState } from 'react';
import { ArrowUp, CheckCircle2, Cpu, FileInput, ShieldCheck, UserCheck } from 'lucide-react';
import { toPersianDigits } from '../../utils/persian';

export interface ReportingLayer {
  level: number;
  roleTitle: string;
  shortDesc: string;
  inputDesc: string;
  aiRoleDesc: string;
  humanControlAndOutput: string;
  seadulfExample: string;
}

export const REPORTING_LAYERS: ReportingLayer[] = [
  {
    level: 1,
    roleTitle: 'کارشناس / اپراتور',
    shortDesc: 'ثبت دقیق فعالیت روزانه و پاک‌سازی اولیه داده',
    inputDesc: 'ثبت فعالیت روزانه، چک‌لیست‌های میدانی، فرم‌ها و فایل خام Excel یا PDF',
    aiRoleDesc: 'پاک‌سازی داده، کشف خانه‌های ناقص یا فرمت ناهمسان و استانداردسازی یادداشت خام',
    humanControlAndOutput: 'بررسی و تأیید کارشناس ◀ گزارش روزانه مستند و بدون نقص',
    seadulfExample:
      'اپراتور سایت یخچالی فایل لاگ دمای شیفت را بارگذاری می‌کند؛ ابزار ردیف‌های فاقد عدد دما یا کانتینر خارج از بازه را مشخص کرده و پس از تأیید اپراتور، گزارش روزانه ثبت می‌شود.',
  },
  {
    level: 2,
    roleTitle: 'سرپرست / مسئول شیفت',
    shortDesc: 'تجمیع گزارش‌های تیم و استخراج مغایرت‌ها',
    inputDesc: 'فایل‌ها و گزارش‌های روزانه تأییدشده کارشناسان و اپراتورهای زیرمجموعه',
    aiRoleDesc: 'تجمیع خودکار فایل‌های تیم بدون کپی‌پیست دستی، استخراج مغایرت‌ها و موارد تکرارشونده',
    humanControlAndOutput: 'اصلاح و تأیید سرپرست شیفت ◀ گزارش تجمیعی شیفت / هفتگی',
    seadulfExample:
      'سرپرست شیفت گیت هوشمند و اتاق کنترل، خروجی ۳ اپراتور و آمار اسمارتک را در ۵ ثانیه یکپارچه کرده و گلوگاه صف کامیون‌ها را برای شیفت بعدی مستند می‌کند.',
  },
  {
    level: 3,
    roleTitle: 'رئیس اداره',
    shortDesc: 'مقایسه عملکرد تیم‌ها و پیگیری CAPAهای باز',
    inputDesc: 'گزارش‌های تجمیعی تأییدشده سرپرستان و شیفت‌های عملیاتی یا اداری',
    aiRoleDesc: 'مقایسه عملکرد تیم‌ها، ردیابی اقدامات اصلاحی باز/بسته (CAPA) و کشف گلوگاه‌های تکراری',
    humanControlAndOutput: 'تحلیل تخصصی و امضای رئیس اداره ◀ گزارش تحلیلی اداره',
    seadulfExample:
      'رئیس حسابداری یا رئیس اداره فنی، روند خرابی تکرارشونده ریچ‌استکرها در پارسه و مغایرت‌های معوق ماهانه را در یک نمای مقایسه‌ای بررسی و تأیید می‌کند.',
  },
  {
    level: 4,
    roleTitle: 'مدیر واحد',
    shortDesc: 'محاسبه KPI واحد و ریشه‌یابی انحراف از هدف',
    inputDesc: 'گزارش‌های تحلیلی ادارات زیرمجموعه و شاخص‌های عملکردی ماهانه واحد',
    aiRoleDesc: 'محاسبه دقیق KPI واحد با کد قطعی، مقایسه با اهداف مصوب و تحلیل ریشه‌ای انحرافات',
    humanControlAndOutput: 'تأیید و تصمیم‌گیری مدیر واحد ◀ گزارش ماهانه مدیریتی',
    seadulfExample:
      'مدیر امور اداری یا مدیر مالی، گزارش یک‌صفحه‌ای KPIها، انحراف بودجه اضافه‌کار کسرا و مجوزهای در آستانه انقضا را تأیید و در نکسوس ارسال می‌کند.',
  },
  {
    level: 5,
    roleTitle: 'مدیرعامل',
    shortDesc: 'کشف گلوگاه‌های بین‌واحدی و پیگیری مصوبات',
    inputDesc: 'گزارش‌های ماهانه و تجمیعی تأییدشده همه واحدهای عملیاتی و ستادی',
    aiRoleDesc: 'کشف گلوگاه‌های بین‌واحدی (مثلاً ارتباط توقف تجهیزات فنی با صف عملیات)، نمایش روند شاخص‌های کلان و پیگیری مصوبات',
    humanControlAndOutput: 'ابلاغ اقدامات اصلاحی و تصمیمات اجرایی ◀ گزارش جامع عملکرد شرکت',
    seadulfExample:
      'مدیرعامل سی‌دلف به‌جای مطالعه صدها صفحه پراکنده، تصویر یکپارچه ارتباط میان حجم TEU عملیات، آماده‌به‌کاری ناوگان فنی و جریان نقدینگی مالی را می‌بیند.',
  },
  {
    level: 6,
    roleTitle: 'هیئت‌مدیره',
    shortDesc: 'داشبورد راهبردی و هشدار انحراف از اهداف کلان',
    inputDesc: 'خروجی کلان عملکرد شرکت و شاخص‌های راهبردی دوره فصلی/سالانه',
    aiRoleDesc: 'تولید داشبورد راهبردی، تحلیل روندهای بلندمدت و هشدار زودهنگام انحراف از اهداف مصوب',
    humanControlAndOutput: 'نظارت عالی و سیاست‌گذاری کلان ◀ داشبورد و گزارش راهبردی',
    seadulfExample:
      'اعضای هیئت‌مدیره روند سودآوری پایانه‌های بندر شهید رجایی و کاوه قشم، ریسک‌های کلان قراردادی و پیشرفت طرح‌های توسعه را شفاف و مستند پایش می‌کنند.',
  },
];

export const SixLayerReportingDiagram: React.FC = () => {
  const [selectedLevel, setSelectedLevel] = useState<number>(4);
  const activeLayer =
    REPORTING_LAYERS.find((l) => l.level === selectedLevel) ?? REPORTING_LAYERS[3];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-50">
            نظام گزارش‌دهی هوشمند ۶ لایه سی‌دلف (از کارشناس تا هیئت‌مدیره)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            روی هر لایه سازمانی کلیک کنید تا ورودی، نقش هوش مصنوعی، دروازه کنترل انسانی و مثال واقعی
            آن در سی‌دلف را مشاهده کنید.
          </p>
        </div>
        <span className="text-xs text-sky-300 font-medium whitespace-nowrap">
          لایه انتخاب‌شده: {toPersianDigits(activeLayer.level)} از ۶
        </span>
      </div>

      {/* Interactive 6-Step Ladder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Right side (RTL start): 6-level vertical selectable ladder */}
        <div className="lg:col-span-5 flex flex-col gap-2" role="tablist" aria-label="لایه‌های گزارش‌دهی ۶ گانه">
          {[...REPORTING_LAYERS].reverse().map((layer) => {
            const isSelected = layer.level === selectedLevel;
            return (
              <button
                key={layer.level}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedLevel(layer.level)}
                className={`w-full text-right rounded-xl border px-4 py-3 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-sky-500/15 border-sky-400 text-slate-50 shadow-md shadow-sky-950/50'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-900/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums ${
                      isSelected
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {toPersianDigits(layer.level)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold truncate">
                      لایه {toPersianDigits(layer.level)}: {layer.roleTitle}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{layer.shortDesc}</p>
                  </div>
                </div>
                {layer.level < 6 && (
                  <ArrowUp
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isSelected ? 'text-cyan-300' : 'text-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Left side (RTL end): Detailed Glass Inspector for selected layer */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-950/75 border border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-sky-400 tabular-nums">
                  لایه {toPersianDigits(activeLayer.level)} در هرم تصمیم‌گیری سی‌دلف
                </span>
                <h4 className="text-base sm:text-lg font-extrabold text-slate-50">
                  {activeLayer.roleTitle}
                </h4>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                <span>تأیید انسانی الزامی در این لایه</span>
              </span>
            </div>

            {/* 3 structured columns: Input | AI Role | Human Control & Output */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <FileInput className="h-4 w-4 shrink-0" />
                  <span>۱. ورودی لایه</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{activeLayer.inputDesc}</p>
              </div>

              <div className="rounded-xl bg-cyan-950/30 border border-cyan-500/30 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                  <Cpu className="h-4 w-4 shrink-0" />
                  <span>۲. نقش هوش مصنوعی</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{activeLayer.aiRoleDesc}</p>
              </div>

              <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <UserCheck className="h-4 w-4 shrink-0" />
                  <span>۳. کنترل انسانی و خروجی</span>
                </div>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  {activeLayer.humanControlAndOutput}
                </p>
              </div>
            </div>
          </div>

          {/* Concrete Seadulf Example */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-4 space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>نمونه عملیاتی در شرکت سی‌دلف</span>
            </p>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {activeLayer.seadulfExample}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
