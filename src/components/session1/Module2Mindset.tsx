import React, { useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  Bot,
  Brain,
  CheckCircle2,
  Cpu,
  HeartHandshake,
  LayoutDashboard,
  MessageCircle,
  Network,
  ShieldAlert,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { GlossaryTerm } from './GlossaryTerm';
import { LiveTokenCounterWidget } from './LiveTokenCounterWidget';
import { SixLayerReportingDiagram } from './SixLayerReportingDiagram';
import { TechnicalDeepDivePanel } from './TechnicalDeepDivePanel';
import { toPersianDigits } from '../../utils/persian';

export interface EcosystemLayer {
  order: number;
  title: string;
  englishName: string;
  metaphor: string;
  description: string;
  seadulfRole: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const AI_ECOSYSTEM_LAYERS: EcosystemLayer[] = [
  {
    order: 1,
    title: 'موتور مدل زبانی',
    englishName: 'LLM',
    metaphor: 'مانند موتور اصلی جرثقیل و تجهیزات بندری',
    description: 'هسته پردازشگر هوشمند که زبان فارسی و انگلیسی را درک، تحلیل و تولید می‌کند.',
    seadulfRole: 'تأمین هوش تحلیلی پشت همه دستیارها؛ هرگز به تنهایی جایگزین محاسبات ریاضی اکسل نیست.',
    icon: Brain,
  },
  {
    order: 2,
    title: 'سرویس‌دهنده / روتر پایدار',
    englishName: 'Provider / Router',
    metaphor: 'مانند شبکه برق و زیرساخت دسترسی پایدار پایانه',
    description: 'مسیر امن، پایدار و بدون قطعی برای دسترسی به مدل‌های پیشرفته با سیاست عدم آموزش روی داده سازمانی.',
    seadulfRole: 'تضمین دسترسی بدون اختلال در بندر شهید رجایی و کنترل متمرکز هزینه و امنیت توسط IT.',
    icon: Network,
  },
  {
    order: 3,
    title: 'چت‌بات مستقیم',
    englishName: 'Chat Interface (Gemini / ChatGPT)',
    metaphor: 'مانند اتاق اپراتور برای صدور فرمان مستقیم',
    description: 'رابط گفتگوی سریع برای پیش‌نویس مکاتبات، ایده‌پردازی و تحلیل اسناد کوتاه ناشناس‌شده.',
    seadulfRole: 'مناسب کارهای موردی مدیر؛ اما برای کارهای روزانه تکراری و جدول‌های بزرگ کافی نیست.',
    icon: MessageCircle,
  },
  {
    order: 4,
    title: 'ایجنت هوشمند',
    englishName: 'Agent',
    metaphor: 'مانند سرشیفتی که چند مرحله کار را منظم پیگیری می‌کند',
    description: 'همکار هدفمند با دستورالعمل ثابت، دسترسی به آیین‌نامه‌ها و ابزارهای دقیق برای انجام زنجیره وظایف.',
    seadulfRole: 'پاسخ‌گویی مستند به آیین‌نامه‌های HSED و قراردادها یا تولید گزارش تجمیعی هفتگی با قالب ثابت.',
    icon: Bot,
  },
  {
    order: 5,
    title: 'اتوماسیون گردش کار',
    englishName: 'n8n / Webhook',
    metaphor: 'مانند نوار نقاله و سامانه گیت هوشمند کانتینری',
    description: 'خط انتقال خودکار داده میان سامانه‌های مجاز، زمان‌بندی گزارش‌ها و ارسال هشدار بدون کپی‌پیست دستی.',
    seadulfRole: 'دریافت خروجی زمان‌بندی‌شده از اسمارتک یا کسرا و آماده‌سازی خودکار کارت هشدار پیش از شروع شیفت.',
    icon: Workflow,
  },
  {
    order: 6,
    title: 'محیط کار نهایی مدیر',
    englishName: 'Nexus Workspace',
    metaphor: 'مانند اتاق فرمان یکپارچه مدیر واحد',
    description: 'میز کار رسمی و امن سازمانی که خروجی نهایی، جداول و دکمه تأیید انسانی در آن نمایش داده می‌شود.',
    seadulfRole: 'مقصد نهایی جلسه هشتم؛ همه ابزارهای اختصاصی مدیران با تأیید IT داخل نکسوس مستقر می‌شوند.',
    icon: LayoutDashboard,
  },
];

export const MindsetComparisonBlock: React.FC = () => (
  <div className="space-y-4">
    <h3 className="text-base sm:text-lg font-bold text-slate-50">
      ۱. ذهنیت همکار هوشمند در برابر استفاده تفننی و مدیریت تغییر سازمانی
    </h3>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Comparison 1: Traditional Rule-Based vs Generative LLMs */}
      <div className="rounded-xl bg-slate-950/65 border border-slate-800 p-5 space-y-3.5">
        <p className="text-xs font-bold text-sky-400">مقایسه اول: تفاوت ماهوی نرم‌افزارها</p>
        <div className="space-y-3">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-amber-300">
              نرم‌افزارهای سنتی قانون‌محور (تدبیر، اسمارتک، کسرا، پارسه)
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              بر اساس قواعد ثابت و ساختار جدول‌محور ساخته شده‌اند؛ برای ثبت تراکنش، حسابداری دقیق و
              نگهداری موجودی بی‌نظیرند، اما در فهم متن آزاد فارسی، خلاصه‌سازی صورت‌جلسه یا تصمیم‌سازی
              میان چند فایل ناهمسان ناتوان‌اند.
            </p>
          </div>
          <div className="rounded-lg bg-sky-950/35 border border-sky-500/30 p-3.5 space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-sky-300">
              مدل‌های زبانی مولد — <GlossaryTerm term="LLM" />
            </h4>
            <p className="text-xs text-slate-200 leading-relaxed">
              درک عمیق زبان فارسی و انگلیسی، خلاصه‌سازی گزارش‌های پراکنده، کشف الگوهای متنی،
              استانداردسازی یادداشت خام و نگارش پیش‌نویس مدیریتی را در چند ثانیه انجام می‌دهند. به
              جای حذف نرم‌افزارهای سنتی، روی خروجی آن‌ها ارزش افزوده خلق می‌کنند.
            </p>
          </div>
        </div>
      </div>

      {/* Comparison 2: Casual Chatbot vs Smart Colleague */}
      <div className="rounded-xl bg-slate-950/65 border border-slate-800 p-5 space-y-3.5">
        <p className="text-xs font-bold text-emerald-400">مقایسه دوم: روش کار مدیر حرفه‌ای</p>
        <div className="space-y-3">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-rose-300">استفاده تفننی از چت‌بات</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              پرسیدن یک سؤال تک‌خطی و بی‌زمینه، کپی‌کردن یک گزارش نامرتب، دریافت پاسخی کلی و رها کردن
              ابزار پس از دو روز چون «برای کار واقعی واحد ما دقیق نیست».
            </p>
          </div>
          <div className="rounded-lg bg-emerald-950/35 border border-emerald-500/30 p-3.5 space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-emerald-300">
              ذهنیت همکار هوشمند سازمانی
            </h4>
            <p className="text-xs text-emerald-100/95 leading-relaxed">
              تعریف ورودی شفاف، استانداردسازی قالب خروجی، اتصال به فرآیند واقعی واحد (مثلاً گزارش
              شیفت یا مغایرت‌گیری)، و عبور همیشگی خروجی از دروازه{' '}
              <GlossaryTerm term="Human-in-the-Loop" label="تأیید انسانی" />.
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Change Management & Psychological Safety Card */}
    <div className="rounded-2xl bg-emerald-950/25 border border-emerald-500/35 p-5 flex flex-col sm:flex-row items-start gap-4">
      <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-2.5 text-emerald-300 shrink-0">
        <HeartHandshake className="h-5 w-5" />
      </div>
      <div className="space-y-1.5">
        <h4 className="text-sm sm:text-base font-bold text-emerald-300">
          منشور مدیریت تغییر و اطمینان‌بخشی سازمانی در سی‌دلف
        </h4>
        <p className="text-xs sm:text-sm text-slate-200 leading-7">
          یکی از مهم‌ترین نقش‌های شما به‌عنوان مدیر واحد، رفع اضطراب شغلی در تیم است: هوش مصنوعی در
          سی‌دلف ابزار حذف کارهای فرسایشی، تایپ تکراری، پاک‌سازی اکسل و مغایرت‌گیری‌های خسته‌کننده
          است. هوش مصنوعی <strong className="text-emerald-300">هرگز جایگزین نیروی انسانی</strong> و{' '}
          <strong className="text-emerald-300">هرگز ابزار مچ‌گیری</strong> نیست؛ بلکه زمان کارشناسان و
          مدیران را برای تصمیم‌گیری دقیق‌تر، ایمنی بیشتر و کارهای ارزشمندتر آزاد می‌کند و مسئولیت
          نهایی هر تصمیم همواره انسانی باقی می‌ماند.
        </p>
      </div>
    </div>
  </div>
);

export const AiEcosystemGrid: React.FC = () => {
  const [activeStackIndex, setActiveStackIndex] = useState<number>(0);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-base sm:text-lg font-bold text-slate-50">
          ۳. نقشه ۶ لایه‌ای اکوسیستم هوش مصنوعی (تمثیل ترمینال کانتینری هوشمند)
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          برای آنکه اصطلاحات دنیای هوش مصنوعی را بدون پیچیدگی فنی درک کنید، کل اکوسیستم AI را مثل
          اجزای یک ترمینال کانتینری هوشمند در بندر شهید رجایی ببینید. روی هر لایه کلیک کنید:
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {AI_ECOSYSTEM_LAYERS.map((layer, idx) => {
          const Icon = layer.icon;
          const isSelected = activeStackIndex === idx;
          return (
            <button
              key={layer.order}
              type="button"
              onClick={() => setActiveStackIndex(idx)}
              className={`text-right rounded-xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-sky-500/15 border-sky-400 shadow-md shadow-sky-950/50'
                  : 'bg-slate-950/65 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-sky-400 tabular-nums">
                    لایه {toPersianDigits(layer.order)} · {layer.englishName}
                  </span>
                  <Icon className={`h-4 w-4 ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`} />
                </div>
                <h4 className="text-sm font-bold text-slate-50">{layer.title}</h4>
                <p className="text-xs font-semibold text-amber-300/95 leading-relaxed">
                  {layer.metaphor}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">{layer.description}</p>
              </div>

              <div className="pt-2.5 border-t border-slate-800/90 text-[11px] text-cyan-200/90 leading-relaxed">
                <strong className="text-cyan-400">نقش در سی‌دلف: </strong>
                {layer.seadulfRole}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const ExcelVsLlmPipelineBlock: React.FC = () => (
  <div className="rounded-2xl bg-gradient-to-l from-amber-950/45 via-slate-950/90 to-emerald-950/35 border border-amber-400/50 p-5 sm:p-6 space-y-4">
    <div className="flex items-start gap-3">
      <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-2.5 text-amber-300 shrink-0 mt-0.5">
        <ShieldAlert className="h-5 w-5" />
      </div>
      <div className="space-y-1">
        <span className="text-xs font-extrabold text-amber-300">
          قانون طلایی شماره ۱ پیشگیری از خطا و توهم در سی‌دلف
        </span>
        <h3 className="text-base sm:text-lg font-extrabold text-slate-50">
          اصل فنی تفکیک محاسبات دقیق از تحلیل متنی LLM
        </h3>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 items-stretch">
      {[
        {
          step: '۱',
          title: 'فایل Excel منبع',
          detail: 'خروجی تدبیر، اسمارتک یا کسرا (ناشناس‌شده)',
          tone: 'border-slate-700 bg-slate-900/90 text-slate-200',
        },
        {
          step: '۲',
          title: 'پارسر کدنویسی قطعی',
          detail: 'محاسبه ریاضی ۱۰۰٪ دقیق، جمع، مغایرت و ردیف مبدأ',
          tone: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-100',
        },
        {
          step: '۳',
          title: 'داده ساختاریافته تمیز',
          detail: 'جدول فشرده شاخص‌ها بدون نویز و ردیف اضافه',
          tone: 'border-sky-500/40 bg-sky-950/35 text-sky-100',
        },
        {
          step: '۴',
          title: 'مدل زبانی (LLM)',
          detail: 'تحلیل کیفی، کشف روند و نگارش گزارش مدیریتی',
          tone: 'border-cyan-500/40 bg-cyan-950/35 text-cyan-100',
        },
        {
          step: '۵',
          title: 'تأیید انسانی',
          detail: 'بازبینی مدیر واحد و ثبت رسمی در نکسوس',
          tone: 'border-amber-500/45 bg-amber-950/35 text-amber-100',
        },
      ].map((node, idx) => (
        <div key={node.step} className="flex items-center gap-2">
          <div className={`flex-1 h-full rounded-xl border p-3 space-y-1 ${node.tone}`}>
            <span className="text-[11px] font-bold opacity-80 tabular-nums">گام {node.step}</span>
            <p className="text-xs font-extrabold leading-snug">{node.title}</p>
            <p className="text-[11px] opacity-85 leading-relaxed">{node.detail}</p>
          </div>
          {idx < 4 && (
            <ArrowLeft className="hidden md:block h-4 w-4 text-amber-400/80 shrink-0" />
          )}
        </div>
      ))}
    </div>

    <div className="rounded-xl bg-slate-950/80 border border-amber-500/30 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-100 leading-relaxed">
      <AlertOctagon className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
      <p className="font-semibold">
        «محاسبات دقیق مالی، حسابداری و جدولی Excel هرگز نباید به حدس مدل زبانی سپرده شود؛
        اپلیکیشن ابتدا اعداد را با کد دقیق پردازش می‌کند و سپس مدل زبانی تحلیل و نگارش گزارش را
        انجام می‌دهد.»
      </p>
    </div>
  </div>
);

interface Module2MindsetProps {
  showTechnical: boolean;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

export const Module2Mindset: React.FC<Module2MindsetProps> = ({
  showTechnical,
  isCompleted,
  onToggleComplete,
}) => {
  return (
    <section id="module-2" className="scroll-mt-32 glass-surface rounded-2xl p-5 sm:p-7 space-y-8">
      {/* Module Header */}
      <div className="space-y-2.5 border-b border-slate-800/90 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400 tabular-nums">
            <span className="font-bold text-sky-400">ماژول {toPersianDigits(2)}</span>
            <span aria-hidden="true">·</span>
            <span>مدت: {toPersianDigits(30)} دقیقه</span>
            <span aria-hidden="true">·</span>
            <span>معماری ذهنی و فنی کار بدون خطا</span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-50 leading-relaxed">
          ذهنیت همکار هوشمند، نظام گزارش‌دهی ۶ لایه، اکوسیستم AI و قواعد فنی پیشگیری از خطا
        </h2>
      </div>

      {/* Block 1: Smart Colleague vs Casual Use + Change Management */}
      <MindsetComparisonBlock />

      {/* Block 2: Interactive 6-Layer Reporting Diagram */}
      <div className="pt-2 border-t border-slate-800/80">
        <SixLayerReportingDiagram />
      </div>

      {/* Block 3: 6-Layer AI Ecosystem Map (Maritime Container Terminal Metaphor) */}
      <div className="pt-4 border-t border-slate-800/80">
        <AiEcosystemGrid />
      </div>

      {/* Block 4: Live Persian/English Token Counter & Context Window Simulator */}
      <div className="pt-4 border-t border-slate-800/80 space-y-3">
        <div className="text-xs text-slate-300 leading-relaxed">
          دو مفهوم فنی که هر مدیر برای جلوگیری از افت کیفیت پاسخ و{' '}
          <GlossaryTerm term="Hallucination" label="توهم مدل" /> باید بشناسد،{' '}
          <GlossaryTerm term="Token" label="توکن (Token)" /> و{' '}
          <GlossaryTerm term="Context Window" label="پنجره حافظه (Context Window)" /> هستند:
        </div>
        <LiveTokenCounterWidget />
      </div>

      {/* Block 5: Golden Technical Warning Box — Deterministic Calculation vs LLM Narrative */}
      <ExcelVsLlmPipelineBlock />

      {/* Technical Deep-Dive Panel */}
      <TechnicalDeepDivePanel
        visible={showTechnical}
        subtitle="الگوهای مهندسی جلوگیری از خطای محاسباتی، مدیریت بودجه توکن فارسی و پایداری دقت مدل:"
        points={[
          {
            heading: 'جداسازی پارسر قطعی اکسل (SheetJS / Python) از LLM',
            body: 'خوانش فایل XLSX/CSV، نرمال‌سازی تاریخ جلالی، جمع‌بندی، گروهبندی (GroupBy) و مغایرت‌گیری دو کلید اصلی با کد قطعی (SheetJS یا pandas/openpyxl) انجام می‌شود و تنها JSON خلاصه‌شده همراه با شماره ردیف مبدأ به LLM پاس داده می‌شود.',
          },
          {
            heading: 'مکانیزم توکنایزیشن UTF-8 / BPE برای زبان فارسی',
            body: 'در اکثر توکنایزرهای BPE، هر کاراکتر فارسی در UTF-8 معادل ۲ بایت است و واژگان مرکب و نیم‌فاصله‌ها به چند توکن شکسته می‌شوند (نرخ حدود ۰٫۴۵ تا ۰٫۵۵ توکن به ازای هر کاراکتر). کاهش ستون‌های اضافی پیش از ارسال، هزینه API و تأخیر را تا ۷۰٪ کاهش می‌دهد.',
          },
          {
            heading: 'پدیده افت دقت در میانه متن (Lost-in-the-Middle)',
            body: 'حتی در پنجره‌های حافظه 128K، دقت بازیابی مدل روی اطلاعاتی که در میانه پرامپت‌های بسیار حجیم دفن شده‌اند افت محسوسی دارد. تجمیع کدنویسی‌شده و ساختاردهی کلیدها در ابتدای/انتهای پرامپت دقت خروجی را تضمین می‌کند.',
          },
        ]}
        codeTitle="الگوی پیشنهادی تفکیک پردازش قطعی و سنتز متنی (TypeScript / Python Pipeline)"
        codeSnippet={`// Step 1: Deterministic Excel Parsing (Zero Hallucination)
const metrics = parseTadbirExcel(maskedBuffer);
// -> { totalLiquidity: 184600000000, discrepancies: [{ docNo: "TDB-1405-8841", row: 114, diff: 148500000 }] }

// Step 2: Narrative Synthesis ONLY on Verified Compact JSON
const prompt = buildExecutivePrompt({ verifiedJson: metrics, forbidNewNumbers: true });
const draft = await callZeroRetentionLLM(prompt);`}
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
              <span>تکمیل شده ✓ (ماژول ۲ در کارنامه شما ثبت شد)</span>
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
