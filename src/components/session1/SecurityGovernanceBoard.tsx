import React from 'react';
import {
  Ban,
  DatabaseZap,
  EyeOff,
  FileSearch,
  KeyRound,
  Layers,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { GlossaryTerm } from './GlossaryTerm';
import { toPersianDigits } from '../../utils/persian';

export interface GovernancePrinciple {
  number: number;
  title: string;
  keyTag?: string;
  description: string;
  seadulfRule: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const GOVERNANCE_PRINCIPLES: GovernancePrinciple[] = [
  {
    number: 1,
    title: 'تفکیک داده تمرینی از داده واقعی و ناشناس‌سازی سریع',
    keyTag: 'Data Masking',
    description:
      'پیش از هرگونه تمرین، آزمون یا نمونه‌سازی، داده‌های حساس شامل نام مشتریان، شماره حساب، کد ملی پرسنل و ارقام محرمانه قراردادها حذف یا با کد جایگزین (مانند CUST-01) می‌شوند.',
    seadulfRule: 'ورودی کارگاه‌های آموزشی همواره فایل نمونه یا خروجی ناشناس‌شده است.',
    icon: EyeOff,
  },
  {
    number: 2,
    title: 'منع ورود اسناد محرمانه به ابزارهای عمومی و اکانت‌های اشتراکی',
    keyTag: 'Zero Leakage',
    description:
      'بارگذاری اسناد مالی خام تدبیر، قراردادهای حقوقی، احکام کارگزینی، لیست تردد کسرا و تصاویر دوربین‌های Axxon-net در چت‌بات‌های عمومی یا اکانت‌های اشتراکی بدون تأیید IT اکیداً ممنوع است.',
    seadulfRule: 'حفظ اسرار تجاری، خطوط کشتیرانی و داده‌های حفاظتی بندر اولویت مطلق است.',
    icon: Ban,
  },
  {
    number: 3,
    title: 'تفکیک محیط نمونه‌سازی (Prototype) از محیط عملیاتی',
    keyTag: 'Prototype vs Production',
    description:
      'اپلیکیشن‌های ساخته‌شده توسط مدیران در Google AI Studio صرفاً نمونه اولیه برای اثبات ایده هستند؛ استقرار رسمی روی داده‌های واقعی تنها پس از ممیزی امنیتی و مدیریت کلید API توسط واحد IT انجام می‌شود.',
    seadulfRule: 'هیچ کلید API یا رمز سامانه‌ای نباید در مرورگر کاربر یا فایل‌های شخصی ذخیره شود.',
    icon: Layers,
  },
  {
    number: 4,
    title: 'کنترل دسترسی مبتنی بر نقش سازمانی (RBAC)',
    keyTag: 'RBAC',
    description:
      'هر مدیر، سرپرست و واحد سازمانی در میز کار نکسوس صرفاً به داده‌ها، گزارش‌ها و ابزارهای سطح مسئولیت خود دسترسی دارد و تفکیک محرمانگی بین ۲۳ واحد حفظ می‌شود.',
    seadulfRule: 'تنظیم و بازبینی مجوزهای دسترسی منحصراً تحت کنترل واحد فناوری اطلاعات است.',
    icon: KeyRound,
  },
  {
    number: 5,
    title: 'الزام تأیید انسانی در تمام تصمیمات و گزارش‌ها (Human-in-the-Loop)',
    keyTag: 'Human-in-the-Loop',
    description:
      'هیچ گزارش رسمی، تصمیم ایمنی (HSED)، مکاتبه کشتیرانی یا سند مالی بدون بازبینی و امضای مسئول انسانی نهایی و ارسال نمی‌شود. هوش مصنوعی پیش‌نویس می‌سازد، اما مدیر تصمیم می‌گیرد.',
    seadulfRule: 'مسئولیت حقوقی، ایمنی و مدیریتی هر خروجی همیشه بر عهده مدیر تأییدکننده است.',
    icon: UserCheck,
  },
  {
    number: 6,
    title: 'ردیابی‌پذیری ۱۰۰٪ و ثبت تاریخچه ممیزی (Audit Trail)',
    keyTag: 'Audit Trail',
    description:
      'هر عدد، مغایرت مالی یا هشدار عملیاتی در گزارش‌های هوشمند باید دقیقاً به شماره سند و ردیف فایل مبدأ قابل ردیابی باشد و نام فرد تأییدکننده همراه با تاریخ و ساعت ثبت گردد.',
    seadulfRule: 'پاسخ‌گویی شفاف در ممیزی‌های مالی، سازمان بنادر و بازرسی‌های HSED.',
    icon: FileSearch,
  },
  {
    number: 7,
    title: 'سیاست عدم آموزش مدل روی داده‌های سی‌دلف (Zero-Training)',
    keyTag: 'Zero Data Retention',
    description:
      'استفاده عملیاتی صرفاً از طریق درگاه‌های تجاری و APIهای تأییدشده توسط واحد IT با تعهد قراردادی عدم ذخیره و عدم استفاده از داده‌های سی‌دلف برای آموزش مدل‌های عمومی مجاز است.',
    seadulfRule: 'حفاظت بلندمدت از دانش سازمانی، تعرفه‌ها و الگوی عملیات بندری سی‌دلف.',
    icon: DatabaseZap,
  },
  {
    number: 8,
    title: 'آزمون امنیتی و پایداری پیش از استقرار پایلوت (PoC) و تداوم عملیاتی',
    keyTag: 'PoC Security & Continuity',
    description:
      'اجرای تست‌های فنی، کنترل خطا و ممیزی امنیتی با حضور تیم IT پیش از بهره‌برداری واقعی هر پایلوت الزامی است؛ هم‌زمان هیچ فرآیند حیاتی بندری (گیت هوشمند، سایت یخچالی، ایمنی و حسابداری) نباید به اینترنت یا سرویس AI وابسته شود.',
    seadulfRule: 'استقرار رسمی منوط به تأیید تست امنیت IT و حفظ مسیر جایگزین آفلاین است.',
    icon: WifiOff,
  },
];

export const SecurityGovernanceBoard: React.FC = () => {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-50 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-amber-400 shrink-0" />
          <span>تابلوی خطوط قرمز امنیت اطلاعات و اصول هشت‌گانه حکمرانی داده در سی‌دلف</span>
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          رعایت این منشور برای تمامی ۳۰ مدیر، سرپرستان و ۲۳ واحد سازمانی سی‌دلف الزامی است و
          چارچوب همکاری رسمی با واحد IT برای پیاده‌سازی{' '}
          <GlossaryTerm term="RBAC" /> و <GlossaryTerm term="Audit Trail" /> را تعریف می‌کند.
        </p>
      </div>

      {/* Prominent Red/Amber Top Banner — Red Line #1 */}
      <div className="rounded-2xl bg-gradient-to-l from-rose-950/75 via-amber-950/55 to-rose-950/70 border border-rose-500/55 p-5 sm:p-6 flex flex-col sm:flex-row items-start gap-4">
        <div className="rounded-xl bg-rose-500/20 border border-rose-400/45 p-3 text-rose-300 shrink-0">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs font-extrabold text-rose-300">
            هشدار امنیتی الزامی — بدون استثنا در تمامی ۲۳ واحد
          </span>
          <h4 className="text-base sm:text-lg font-extrabold text-rose-50 leading-relaxed">
            خط قرمز شماره ۱ سی‌دلف: ممنوعیت مطلق پیام‌رسان‌های عمومی (حتی پیام‌رسان‌های داخلی)
          </h4>
          <p className="text-xs sm:text-sm text-rose-100/95 leading-7">
            تمامی گروه‌های کاری، مکاتبات تیمی، پیگیری وظایف، ارسال عکس چک‌لیست‌ها و اشتراک فایل‌های
            اکسل/PDF در شرکت خدمات دریایی و بندری سی‌دلف{' '}
            <strong className="text-amber-300">
              صرفاً باید روی بستر امن سازمانی نکسوس (Nexus)
            </strong>{' '}
            انجام شود. تشکیل گروه کاری یا ارسال فایل عملیاتی و مالی در پیام‌رسان‌های عمومی (خارجی
            یا داخلی) اکیداً ممنوع است.
          </p>
        </div>
      </div>

      {/* Grid of 8 Numbered Governance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {GOVERNANCE_PRINCIPLES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.number}
              className="rounded-xl bg-slate-950/70 border border-amber-500/30 hover:border-amber-400/60 transition-colors p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-400 tabular-nums">
                    <span>اصل {toPersianDigits(item.number)} از ۸</span>
                  </span>
                  <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 p-1.5 text-amber-300">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>

                <h4 className="text-xs sm:text-sm font-bold text-slate-50 leading-snug">
                  {item.title}
                </h4>

                <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-2.5 border-t border-slate-800/80 text-[11px] text-amber-200/90 leading-relaxed">
                <strong className="text-amber-400">ضابطه اجرایی: </strong>
                {item.seadulfRule}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
