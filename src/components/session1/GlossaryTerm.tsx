import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, X } from 'lucide-react';

export type GlossaryKey =
  | 'LLM'
  | 'Token'
  | 'Context Window'
  | 'Hallucination'
  | 'API'
  | 'Webhook'
  | 'Human-in-the-Loop'
  | 'RBAC'
  | 'Audit Trail'
  | 'PoC'
  | 'Prompt Engineering'
  | 'R-C-T-F'
  | 'Few-shot'
  | 'Multi-step'
  | 'System Prompt'
  | 'ASR / Speech-to-Text'
  | 'NLU'
  | 'TTS'
  | 'IVA / IVR'
  | 'Temperature';

interface GlossaryEntry {
  term: GlossaryKey;
  persianTitle: string;
  plainDefinition: string;
  seadulfExample: string;
}

export const GLOSSARY_ENTRIES: Record<GlossaryKey, GlossaryEntry> = {
  LLM: {
    term: 'LLM',
    persianTitle: 'مدل زبانی بزرگ (Large Language Model)',
    plainDefinition:
      'موتور هوش مصنوعی که متن فارسی و انگلیسی را می‌فهمد، خلاصه می‌کند، الگوها را تشخیص می‌دهد و گزارش می‌نویسد؛ اما ماشین‌حساب قطعی نیست.',
    seadulfExample:
      'نگارش پیش‌نویس گزارش شیفت یا دسته‌بندی ایمیل‌های خطوط کشتیرانی، نه جمع‌زدن دستی ستون‌های مالی تدبیر.',
  },
  Token: {
    term: 'Token',
    persianTitle: 'توکن (واحد شمارش متن در هوش مصنوعی)',
    plainDefinition:
      'تکه‌های کوچک واژه که مدل زبانی متن را به آن‌ها می‌شکند. متن فارسی حدود ۱٫۸ تا ۲٫۴ برابر متن هم‌معنای انگلیسی توکن مصرف می‌کند.',
    seadulfExample:
      'ارسال یک اکسل خام ۵۰۰ ردیفی فارسی به چت‌بات، سریعاً سهمیه حافظه و هزینه پردازش را پر می‌کند.',
  },
  'Context Window': {
    term: 'Context Window',
    persianTitle: 'پنجره حافظه گفتگو',
    plainDefinition:
      'حداکثر حجم متنی (بر حسب توکن) که مدل هوش مصنوعی در یک مکالمه می‌تواند همزمان در ذهن نگه دارد و روی آن تمرکز کند.',
    seadulfExample:
      'وقتی چند صد صفحه صورت‌جلسه یکجا در چت ریخته می‌شود، مدل روی سطرهای میانی دچار افت دقت و فراموشی می‌شود.',
  },
  Hallucination: {
    term: 'Hallucination',
    persianTitle: 'توهم مدل (ساختن اطلاعات نادرست)',
    plainDefinition:
      'زمانی که مدل هوش مصنوعی با لحن کاملاً مطمئن، عدد، شماره سند یا بند قراردادی تولید می‌کند که در داده واقعی وجود ندارد.',
    seadulfExample:
      'ساختن شماره بارنامه یا مبلغ مغایرت اشتباه زمانی که محاسبه عددی به جای کد دقیق به چت متنی سپرده شود.',
  },
  API: {
    term: 'API',
    persianTitle: 'رابط برنامه‌نویسی اتصال سامانه‌ها',
    plainDefinition:
      'درگاه امن و رسمی که به دو نرم‌افزار اجازه می‌دهد طبق قوانین واحد IT و بدون دخالت دستی فایل، داده ساختاریافته ردوبدل کنند.',
    seadulfExample:
      'دریافت خودکار آمار جابه‌جایی کانتینر از سامانه تحت وب اسمارتک و ارسال خلاصه به میز کار نکسوس.',
  },
  Webhook: {
    term: 'Webhook',
    persianTitle: 'اعلان خودکار رویدادمحور (وب‌هوک)',
    plainDefinition:
      'پیام فوری و خودکار که به محض رخ دادن یک اتفاق خاص در یک سامانه، به سامانه مقصد ارسال می‌شود.',
    seadulfExample:
      'ارسال فوری کارت هشدار به گروه عملیاتی نکسوس به محض ثبت نوسان دمای غیرمجاز در سایت یخچالی.',
  },
  'Human-in-the-Loop': {
    term: 'Human-in-the-Loop',
    persianTitle: 'دروازه تأیید انسانی',
    plainDefinition:
      'قاعده‌ای که طبق آن هوش مصنوعی پیش‌نویس و تحلیل را آماده می‌کند، اما نهایی‌سازی، امضا و ارسال رسمی حتماً پس از بررسی مسئول انسانی انجام می‌شود.',
    seadulfExample:
      'بازبینی گزارش مغایرت تدبیر توسط مدیر مالی یا بررسی هشدار CAPA توسط مدیر HSED پیش از ثبت نهایی در نکسوس.',
  },
  RBAC: {
    term: 'RBAC',
    persianTitle: 'کنترل دسترسی مبتنی بر نقش سازمانی',
    plainDefinition:
      'تنظیم سطوح دسترسی به نحوی که هر مدیر و کارشناس صرفاً داده‌ها، گزارش‌ها و ابزارهای مرتبط با واحد و جایگاه خود را ببیند.',
    seadulfExample:
      'مدیر سایت یخچالی به گزارش دپو و دمای واحد خود دسترسی دارد و داده‌های حقوقی یا کارگزینی برای او نمایش داده نمی‌شود.',
  },
  'Audit Trail': {
    term: 'Audit Trail',
    persianTitle: 'ردپای ممیزی و تاریخچه ردیابی‌پذیر',
    plainDefinition:
      'ثبت خودکار و غیرقابل‌دستکاری منبع هر عدد (شماره سند و ردیف فایل) همراه با نام فرد تأییدکننده و تاریخ و ساعت دقیق.',
    seadulfExample:
      'در گزارش مالی، هر رقم مغایرت دقیقاً به شماره سند تدبیر و ردیف فایل اکسل مبدأ ارجاع داده می‌شود.',
  },
  PoC: {
    term: 'PoC',
    persianTitle: 'اثبات مفهوم / نمونه پایلوت (Proof of Concept)',
    plainDefinition:
      'ساخت یک نسخه کوچک، کم‌ریسک و واقعی برای یک گلوگاه مشخص واحد تا ارزش و صرفه‌جویی زمانی آن پیش از استقرار گسترده اثبات شود.',
    seadulfExample:
      'ساخت مینی‌اپلیکیشن گزارش روزانه انحراف دمای سایت یخچالی روی داده ناشناس‌شده پیش از اتصال رسمی در نکسوس.',
  },
  'Prompt Engineering': {
    term: 'Prompt Engineering',
    persianTitle: 'مهندسی پرامپت (دستورالعمل‌نویسی ساخت‌یافته)',
    plainDefinition:
      'مهارت نوشتن دستورالعمل دقیق، بدون ابهام و استاندارد برای مدل‌های هوش مصنوعی به‌گونه‌ای که خروجی قابل اتکا، رسمی و سازگار با قواعد سازمان تولید شود.',
    seadulfExample:
      'تبدیل درخواست مبهم «این گزارش رو خلاصه کن» به دستورالعمل ساختاریافته ۵ بخشی برای استخراج مصوبات جلسه و ثبت در نکسوس.',
  },
  'R-C-T-F': {
    term: 'R-C-T-F',
    persianTitle: 'فرمول طلایی ۴ رکنی پرامپت مدیریتی',
    plainDefinition:
      'الگوی استاندارد نوشتن پرامپت شامل ۴ بخش: Role (نقش تخصصی)، Context (زمینه و داده)، Task (وظیفه و خط قرمز ضدتوهم) و Format (قالب دقیق خروجی).',
    seadulfExample:
      'تعریف نقش «بازرس ارشد HSED»، زمینه «بازرسی سایت یخچالی»، وظیفه «استخراج Near-miss» و قالب «جدول ۴ ستونی CAPA برای نکسوس».',
  },
  'Few-shot': {
    term: 'Few-shot',
    persianTitle: 'تکنیک مثال‌دهی نمونه (Few-shot Prompting)',
    plainDefinition:
      'ارائه ۱ یا ۲ نمونه واقعی از خروجی مطلوب در متن پرامپت تا هوش مصنوعی دقیقاً لحن اداری، ساختار جدول و سطح جزئیات مورد انتظار سازمان را تقلید کند.',
    seadulfExample:
      'قرار دادن یک نمونه از نامه رسمی سی‌دلف به سازمان بنادر در انتهای پرامپت تا نامه‌های جدید دقیقاً با همان لحن و چیدمان نوشته شوند.',
  },
  'Multi-step': {
    term: 'Multi-step',
    persianTitle: 'تکنیک چندمرحله‌ای (Multi-step / Chain-of-Tasks)',
    plainDefinition:
      'شکستن یک کار پیچیده به چند گام متوالی و روشن (مثلاً گام ۱ استخراج، گام ۲ کشف ریسک، گام ۳ خلاصه مدیریتی) برای جلوگیری از جاافتادن نکات و خطا.',
    seadulfExample:
      'ابتدا استخراج بندهای جریمه از قرارداد، سپس مقایسه با تعهدات پیمانکار و در گام آخر نگارش خلاصه یک‌صفحه‌ای برای مدیرعامل.',
  },
  'System Prompt': {
    term: 'System Prompt',
    persianTitle: 'دستورالعمل سیستمی و خط قرمز دائمی',
    plainDefinition:
      'لایه دستوری پنهان و ثابت که توسط واحد IT یا سازنده ابزار تنظیم می‌شود و هویت، لحن، فرمت خروجی و خطوط قرمز امنیتی مدل را در همه گفتگوها قفل می‌کند.',
    seadulfExample:
      'تنظیم قید «هرگز کد ملی یا نام مشتری واقعی را بازتولید نکن و اگر عددی در متن نبود بنویس نامشخص» در هسته دستیار نکسوس.',
  },
  'ASR / Speech-to-Text': {
    term: 'ASR / Speech-to-Text',
    persianTitle: 'تشخیص خودکار گفتار و تبدیل ویس به متن',
    plainDefinition:
      'فناوری تبدیل صدای ضبط‌شده جلسات، ویس‌های مدیران یا تماس‌های تلفنی به متن نوشتاری فارسی با تفکیک گویندگان و علائم نگارشی.',
    seadulfExample:
      'تبدیل ویس ۳ دقیقه‌ای سرپرست شیفت پس از بازدید محوطه به متن تمیز برای استخراج فوری مصوبات و وظایف نکسوس.',
  },
  NLU: {
    term: 'NLU',
    persianTitle: 'درک زبان طبیعی (Natural Language Understanding)',
    plainDefinition:
      'توانایی سامانه هوشمند در تشخیص هدف اصلی تماس‌گیرنده (Intent) و استخراج کلیدواژه‌های مهم مثل شماره کانتینر، نام خط کشتیرانی یا نوع فوریت از جمله محاوره‌ای.',
    seadulfExample:
      'تشخیص خودکار این‌که جمله «کانتینرم توی گیت گیر کرده» به معنی استعلام مجوز خروج در اسمارتک است.',
  },
  TTS: {
    term: 'TTS',
    persianTitle: 'تبدیل متن به گفتار طبیعی فارسی (Text-to-Speech)',
    plainDefinition:
      'موتوری که پاسخ متنی تولیدشده توسط هوش مصنوعی را با لحن شفاف، محترمانه و صدای طبیعی فارسی در تماس تلفنی برای مخاطب پخش می‌کند.',
    seadulfExample:
      'اعلام صوتی وضعیت نوبت پذیرش کامیون یا شماره پیگیری ثبت‌شده در نکسوس به راننده در کمتر از ۲ ثانیه.',
  },
  'IVA / IVR': {
    term: 'IVA / IVR',
    persianTitle: 'دستیار صوتی هوشمند (IVA) در برابر تلفن گویای دکمه‌ای (IVR)',
    plainDefinition:
      'در IVR سنتی تماس‌گیرنده باید بین منوهای عددی («۱ را بزنید...») سرگردان شود؛ اما IVA هوشمند مکالمه طبیعی فارسی را می‌فهمد، از سامانه مجاز استعلام می‌گیرد و موارد بحرانی را فوری به انسان وصل می‌کند.',
    seadulfExample:
      'پاسخگویی هوشمند به پیگیری ترخیص اسنادی و انتقال فوری تماس آلارم دمای یخچالی به اپراتور کشیک فنی.',
  },
  Temperature: {
    term: 'Temperature',
    persianTitle: 'پارامتر دمای خلاقیت مدل (۰ تا ۱)',
    plainDefinition:
      'عددی که میزان قطعیت یا تنوع در پاسخ مدل را کنترل می‌کند. دمای نزدیک به صفر (۰ تا ۰٫۲) پاسخ‌های دقیق، تکراری و وفادار به سند می‌سازد؛ دمای بالاتر برای طوفان فکری و نگارش خلاق است.',
    seadulfExample:
      'تنظیم Temperature = 0.1 برای استخراج مصوبات صورت‌جلسه و کانتینرها تا مدل هیچ عدد یا اسمی را تغییر ندهد.',
  },
};

interface GlossaryTermProps {
  term: GlossaryKey;
  label?: string;
}

export const GlossaryTerm: React.FC<GlossaryTermProps> = ({ term, label }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const entry = GLOSSARY_ENTRIES[term];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <span
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        className="inline-flex items-baseline gap-1 font-semibold text-cyan-300 border-b border-dashed border-cyan-400/70 hover:text-cyan-200 hover:border-cyan-300 transition-colors cursor-help px-0.5"
      >
        <span>{label ?? term}</span>
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute z-40 bottom-full right-0 mb-2 w-72 sm:w-80 rounded-xl bg-slate-950/98 border border-cyan-500/40 shadow-2xl shadow-slate-950/90 p-3.5 text-right block"
        >
          <span className="flex items-start justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
            <span className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>{entry.persianTitle}</span>
            </span>
            <span
              role="button"
              tabIndex={0}
              aria-label="بستن توضیح واژه"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setOpen(false);
              }}
              className="text-slate-400 hover:text-slate-200 cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          </span>

          <span className="block text-xs text-slate-200 leading-relaxed mb-2">
            {entry.plainDefinition}
          </span>

          <span className="block rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2 text-[11px] text-slate-300 leading-relaxed">
            <strong className="text-emerald-400">مثال در سی‌دلف: </strong>
            {entry.seadulfExample}
          </span>
        </span>
      )}
    </span>
  );
};
