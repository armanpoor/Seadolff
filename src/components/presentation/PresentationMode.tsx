import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  FileDown,
  HelpCircle,
  Maximize2,
  Minimize2,
  MonitorPlay,
  Power,
  Radio,
  StickyNote,
  Type,
  X,
} from 'lucide-react';
import { BrandLogos } from '../BrandLogos';
import { LiveClassroomPollWidget } from '../executive/LiveClassroomPollWidget';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { COURSE_INFO } from '../../data/seadulfOrg';
import { toPersianDigits } from '../../utils/persian';
import { NexusMiniAppSimulator } from '../session1/NexusMiniAppSimulator';
import {
  AiEcosystemGrid,
  ExcelVsLlmPipelineBlock,
  MindsetComparisonBlock,
} from '../session1/Module2Mindset';
import { SixLayerReportingDiagram } from '../session1/SixLayerReportingDiagram';
import { LiveTokenCounterWidget } from '../session1/LiveTokenCounterWidget';
import { SeadulfSoftwareMap } from '../session1/SeadulfSoftwareMap';
import { SecurityGovernanceBoard } from '../session1/SecurityGovernanceBoard';
import { BottleneckRoiWorkshop } from '../session1/BottleneckRoiWorkshop';
import {
  InteractivePromptBuilder,
  PromptComparisonWidget,
  RctfPillarsAndTechniques,
  type PromptDraft,
} from '../session2/Module1PromptEngineering';
import {
  AudioToMinutesWorkflowStrip,
  MeetingMinutesDemo,
} from '../session2/Module2AudioToMinutes';
import {
  IvaAnatomyAndScenarios,
  VoiceAISimulator,
} from '../session2/Module3VoiceAssistantIVA';
import {
  SeadulfPromptBank,
  WorkshopTimerWidget,
} from '../session2/Module4PromptBankAndTimer';
import type { DepartmentPromptCard } from '../session2/session2Data';

interface SlideDefinition {
  id: string;
  moduleTag: string;
  title: string;
  subtitle: string;
  speakerNote: string;
  render: () => React.ReactNode;
}

type FontZoomLevel = 'normal' | 'large' | 'xlarge';

export const PresentationMode: React.FC = () => {
  const {
    presentationMode,
    setPresentationMode,
    presentationSession,
    setPresentationSession,
    activeTrack,
    setActiveTrack,
    settings,
    setRoute,
    triggerHandoutPrint,
    livePolls,
    activeLivePoll,
    setActiveLivePoll,
  } = useLms();
  const { showToast } = useToast();

  const [slideIndex, setSlideIndex] = useState(0);
  const [fontZoom, setFontZoom] = useState<FontZoomLevel>('large');
  const [notesOpen, setNotesOpen] = useState(false);
  const [pollOverlayOpen, setPollOverlayOpen] = useState(false);
  const [selectedPollId, setSelectedPollId] = useState<string>('');
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  const [promptDraftForSlide, setPromptDraftForSlide] = useState<PromptDraft | null>(null);

  const projectorPoll = useMemo(() => {
    if (selectedPollId) {
      const found = livePolls.find((p) => p.id === selectedPollId);
      if (found) return found;
    }
    const forSession = livePolls.find((p) => p.session_number === presentationSession);
    return activeLivePoll ?? forSession ?? livePolls[0] ?? null;
  }, [activeLivePoll, livePolls, presentationSession, selectedPollId]);

  const showTechnical = activeTrack === 'technical';

  // Track browser fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Reset slide index when switching session
  useEffect(() => {
    setSlideIndex(0);
  }, [presentationSession]);

  const toggleBrowserFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('تمام‌صفحه مرورگر در این پنجره محدود است؛ می‌توانید با F11 تمام‌صفحه کنید.', 'info');
    }
  }, [showToast]);

  const handleClosePresentation = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setPresentationMode(false);
  }, [setPresentationMode]);

  const handleJumpToQuiz = useCallback(
    (sessionNum: number) => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setPresentationMode(false);
      setRoute({ view: 'session', sessionNumber: sessionNum });
      showToast(
        `برای پاسخ به ۸ پرسش آزمون، وارد تب «آزمون جلسه» در جلسه ${toPersianDigits(sessionNum)} شوید.`,
        'info'
      );
    },
    [setPresentationMode, setRoute, showToast]
  );

  const handleSendPromptCardToBuilderSlide = useCallback(
    (card: DepartmentPromptCard) => {
      setPromptDraftForSlide({
        unitId: card.unitId,
        role: card.role,
        context: card.context,
        task: card.task,
        format: card.format,
        title: card.title,
      });
      setSlideIndex(2); // Jump to Slide 3 (index 2): InteractivePromptBuilder
      showToast(`پرامپت «${card.unitName}» روی اسلاید ۳ (سازنده پرامپت) بارگذاری شد.`, 'success');
    },
    [showToast]
  );

  const session1Slides: SlideDefinition[] = useMemo(
    () => [
      {
        id: 's1-slide-1',
        moduleTag: 'اسلاید ۱ · جلسه اول (۶۰ دقیقه مفید کارگاهی)',
        title: 'چشم‌انداز نکسوس، ذهنیت همکار هوشمند و حکمرانی داده در سی‌دلف',
        subtitle:
          'کارگاه اجرایی هوشمندسازی فرآیندها و ساخت ابزارهای اختصاصی مدیران — ۱۰۰٪ عملیاتی و مسئله‌محور',
        speakerNote:
          'در این اسلاید مقدمه، به مدیران اطمینان دهید قرار نیست برنامه‌نویس شوند؛ در ۲۰ دقیقه اول ابتدا مقصد نهایی در نکسوس را روی پرده می‌بینند و سپس قوانین ایمنی و ۶ لایه گزارش‌دهی را مرور می‌کنیم.',
        render: () => (
          <div className="space-y-8 py-4">
            <div className="rounded-3xl bg-gradient-to-bl from-sky-950/75 via-slate-900/95 to-cyan-950/60 border border-sky-400/40 p-7 sm:p-10 space-y-6">
              <BrandLogos variant="login" customLogos={settings.custom_logos} />

              <div className="space-y-3 pt-2 border-t border-slate-800/80">
                <p className="text-sm sm:text-base font-bold text-cyan-300">
                  {COURSE_INFO.organizerAndInstructor} · {COURSE_INFO.supporter}
                </p>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-50 leading-snug">
                  {COURSE_INFO.courseTitle}
                </h2>
                <p className="text-base sm:text-xl text-slate-300 leading-relaxed">
                  {COURSE_INFO.client} — {COURSE_INFO.clientLocation}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                {[
                  {
                    n: '۱',
                    title: 'مقصد نهایی در نکسوس',
                    desc: 'مشاهده زنده مینی‌اپلیکیشن اختصاصی روی کارتابل هر واحد در ۲۰ دقیقه اول',
                  },
                  {
                    n: '۲',
                    title: 'نظام گزارش‌دهی ۶ لایه',
                    desc: 'ترجمه عمودی گزارش از کارشناس و شیفت تا مدیرعامل و هیئت‌مدیره',
                  },
                  {
                    n: '۳',
                    title: 'مرزبندی ۱۴ سامانه سی‌دلف',
                    desc: 'تفکیک اتصال API سامانه‌های وب (اسمارتک/کسرا) از الگوی امن آفلاین (تدبیر/پارسه)',
                  },
                  {
                    n: '۴',
                    title: 'ثبت اولین گلوگاه و ROI',
                    desc: 'انتخاب یک کار تکراری واحد و محاسبه ساعات صرفه‌جویی برای پایلوت PoC',
                  },
                ].map((goal) => (
                  <div
                    key={goal.n}
                    className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5"
                  >
                    <span className="text-xs font-extrabold text-sky-400">
                      هدف {goal.n} جلسه اول
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-100">{goal.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{goal.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 's1-slide-2',
        moduleTag: 'اسلاید ۲ · ماژول ۱ (شوک مثبت — ۲۰ دقیقه)',
        title: 'در پایان جلسه هشتم چه چیزی روی میز کار شما در نکسوس خواهد بود؟',
        subtitle:
          'شبیه‌ساز زنده مینی‌اپلیکیشن اختصاصی واحدها: انتخاب سناریو (مالی تدبیر، عملیات اسمارتک، اداری کسرا، HSED پارسه) و اجرا در ۵ ثانیه',
        speakerNote:
          'ابتدا سناریوی «مالی تدبیر» یا «سایت یخچالی/اسمارتک» را روی پروژکتور اجرا کنید. تاکید کنید عددها با پارسر قطعی استخراج شده و دکمه «تأیید انسانی» پیش از ارسال به نکسوس اجباری است.',
        render: () => (
          <div className="space-y-5">
            <NexusMiniAppSimulator showTechnical={showTechnical} />
            <div className="rounded-2xl bg-sky-950/50 border border-sky-400/40 p-5 text-base sm:text-lg font-bold text-slate-100 leading-relaxed">
              «شما قرار نیست برنامه‌نویس شوید؛ کافی است نیاز واحد خود را شفاف تعریف کنید تا هوش
              مصنوعی کدنویسی آن را انجام دهد و با تأیید واحد IT به میز کار اختصاصی شما در نکسوس
              اضافه شود.»
            </div>
          </div>
        ),
      },
      {
        id: 's1-slide-3',
        moduleTag: 'اسلاید ۳ · ماژول ۲ (بخش الف)',
        title: 'ذهنیت همکار هوشمند و نظام گزارش‌دهی ۶ لایه سی‌دلف',
        subtitle:
          'تفاوت چت تفننی با همکار هوشمند سازمانی + منشور آرامش شغلی + هرم گزارش‌دهی از کارشناس تا هیئت‌مدیره',
        speakerNote:
          'روی منشور مدیریت تغییر مکث کنید: هوش مصنوعی ابزار مچ‌گیری یا جایگزینی نیرو نیست، ابزار حذف کار فرسایشی اکسل است. سپس روی لایه ۲، ۴ و ۵ در نمودار ۶ لایه کلیک کنید.',
        render: () => (
          <div className="space-y-6">
            <MindsetComparisonBlock />
            <div className="pt-4 border-t border-slate-800">
              <SixLayerReportingDiagram />
            </div>
          </div>
        ),
      },
      {
        id: 's1-slide-4',
        moduleTag: 'اسلاید ۴ · ماژول ۲ (بخش ب)',
        title: 'نقشه ۶ لایه اکوسیستم AI، شمارنده زنده توکن و اصل تفکیک محاسبات Excel',
        subtitle:
          'تشبیه ترمینال کانتینری هوشمند + تفاوت مصرف توکن فارسی و انگلیسی + خط قرمز سپردن جمع ریاضی به LLM',
        speakerNote:
          'اسلایدر پنجره حافظه (Context Window) را تا ۸۰ گزارش بالا ببرید تا نوار قرمز اخطار اشباع حافظه و پدیده Lost-in-the-Middle برای مدیران ملموس شود.',
        render: () => (
          <div className="space-y-6">
            <AiEcosystemGrid />
            <LiveTokenCounterWidget />
            <ExcelVsLlmPipelineBlock />
          </div>
        ),
      },
      {
        id: 's1-slide-5',
        moduleTag: 'اسلاید ۵ · ماژول ۳ (بخش الف)',
        title: 'نقشه تعاملی ۱۴ نرم‌افزار واقعی سی‌دلف (آنلاین در برابر آفلاین)',
        subtitle:
          'مرزبندی دقیق سامانه‌های تحت وب قابل اتصال با IT (نکسوس، اسمارتک، کسرا) و سامانه‌های آفلاین ایزوله (تدبیر، پارسه، Axxon-net)',
        speakerNote:
          'روی «تدبیر» و «Axxon-net» کلیک کنید و نشان دهید دیتابیس آفلاین هرگز به اینترنت باز نمی‌شود؛ تنها خروجی اکسل/لاگ متنی ناشناس‌شده پردازش می‌شود.',
        render: () => <SeadulfSoftwareMap showTechnical={showTechnical} />,
      },
      {
        id: 's1-slide-6',
        moduleTag: 'اسلاید ۶ · ماژول ۳ (بخش ب)',
        title: 'تابلوی خطوط قرمز امنیت اطلاعات و اصول هشت‌گانه حکمرانی داده',
        subtitle:
          'ممنوعیت مطلق پیام‌رسان‌های عمومی (حتی داخلی) و استقرار انحصاری مکاتبات و فایل‌ها روی بستر نکسوس',
        speakerNote:
          'خط قرمز شماره ۱ (ممنوعیت پیام‌رسان‌های عمومی) و اصل ۵ (تأیید انسانی) و اصل ۶ (Audit Trail تا شماره سند و ردیف فایل) را با صدای بلند جمع‌بندی کنید.',
        render: () => <SecurityGovernanceBoard />,
      },
      {
        id: 's1-slide-7',
        moduleTag: 'اسلاید ۷ · ماژول ۴ (کارگاه عملی و جمع‌بندی جلسه ۱)',
        title: 'کارگاه ثبت اولین گلوگاه واحد (ROI) و ورود به آزمون جلسه اول',
        subtitle:
          'انتخاب یک کار تکراری از واحد خودتان، محاسبه نفر-ساعت صرفه‌جویی سالانه و آمادگی برای سنجش ۸ سؤالی',
        speakerNote:
          'یک داوطلب از جمع مدیران انتخاب کنید و با هم یکی از الگوهای آماده یا فرآیند واقعی واحد او را در فرم ثبت کنید تا عدد صرفه‌جویی سالانه روی پرده محاسبه شود.',
        render: () => (
          <div className="space-y-6">
            <BottleneckRoiWorkshop />
            <div className="rounded-2xl bg-gradient-to-l from-emerald-950/60 via-slate-900 to-sky-950/50 border border-emerald-400/50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-right">
                <p className="text-sm font-extrabold text-emerald-300">
                  گام پایانی جلسه اول روی سامانه مدیران
                </p>
                <p className="text-lg sm:text-xl font-bold text-slate-50">
                  تکمیل ۴ ماژول جلسه اول و شرکت در آزمون ۸ سؤالی سناریومحور
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleJumpToQuiz(1)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm sm:text-base px-6 py-3.5 transition-colors cursor-pointer shrink-0"
              >
                <HelpCircle className="h-5 w-5" />
                <span>خروج و ورود به آزمون جلسه ۱</span>
              </button>
            </div>
          </div>
        ),
      },
    ],
    [settings.custom_logos, showTechnical, handleJumpToQuiz]
  );

  const session2Slides: SlideDefinition[] = useMemo(
    () => [
      {
        id: 's2-slide-1',
        moduleTag: 'اسلاید ۱ · جلسه دوم (۶۰ دقیقه مفید کارگاهی)',
        title: 'مهندسی دستورالعمل R-C-T-F، تبدیل ویس جلسه به نکسوس و دستیار تلفنی IVA',
        subtitle:
          'تبدیل هوش مصنوعی از پاسخ‌های کلی به دستیار دقیق سازمانی سی‌دلف با استاندارد ضدتوهم و بانک ۱۰ پرامپت واحدها',
        speakerNote:
          'هدف جلسه ۲ این است که هر مدیر بدون خطا خروجی آماده کپی در نکسوس یا اتوماسیون بگیرد، صورت‌جلسه خودکار بسازد و با الگوی دستیار تلفنی هوشمند آشنا شود.',
        render: () => (
          <div className="space-y-8 py-4">
            <div className="rounded-3xl bg-gradient-to-bl from-cyan-950/75 via-slate-900/95 to-sky-950/60 border border-cyan-400/40 p-7 sm:p-10 space-y-6">
              <BrandLogos variant="login" customLogos={settings.custom_logos} />

              <div className="space-y-3 pt-2 border-t border-slate-800/80">
                <p className="text-sm sm:text-base font-bold text-cyan-300">
                  {COURSE_INFO.organizerAndInstructor} · جلسه دوم دوره اجرایی سی‌دلف
                </p>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-50 leading-snug">
                  مهندسی پرامپت مدیریتی (R-C-T-F)، اتوماسیون صورت‌جلسات و کارگاه دستیار صوتی تلفنی
                </h2>
                <p className="text-base sm:text-xl text-slate-300 leading-relaxed">
                  همراه با سازنده زنده پرامپت اختصاصی، بانک ۱۰ پرامپت طلایی تمام واحدهای سی‌دلف و
                  تایمر کارگاه عملی
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                {[
                  {
                    n: '۱',
                    title: 'فرمول طلایی R-C-T-F',
                    desc: 'حذف کلی‌گویی و قفل کردن گارد ضدتوهم (در نبود داده بنویس نامشخص)',
                  },
                  {
                    n: '۲',
                    title: 'ویس جلسه ◀ صورت‌جلسه و نکسوس',
                    desc: 'تبدیل گفتار فارسی جلسه به صورت‌جلسه رسمی + وظایف گروه‌بندی‌شده با @واحد',
                  },
                  {
                    n: '۳',
                    title: 'دستیار صوتی ۲۴ ساعته (IVA)',
                    desc: 'جایگزینی تلفن گویای بزن ۱/بزن ۲ با پاسخگویی هوشمند و ارجاع اضطراری HSED',
                  },
                  {
                    n: '۴',
                    title: 'بانک ۱۰ پرامپت واحدهای سی‌دلف',
                    desc: 'پرامپت‌های کامل و آماده برای قراردادها، کشتیرانی، مالی تدبیر، پارسه و حفاظت',
                  },
                ].map((goal) => (
                  <div
                    key={goal.n}
                    className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5"
                  >
                    <span className="text-xs font-extrabold text-cyan-300">
                      ماژول {goal.n} جلسه دوم
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-100">{goal.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{goal.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 's2-slide-2',
        moduleTag: 'اسلاید ۲ · ماژول ۱ (بخش الف — ۲۵ دقیقه)',
        title: 'فرمول طلایی R-C-T-F + تکنیک‌های Few-shot و Multi-step + مقایسه پرامپت‌ها',
        subtitle:
          'چرا پرامپت تک‌خطی شکست می‌خورد و چطور پرامپت ۴ رکنی خروجی مستند با Audit Trail تولید می‌کند؟',
        speakerNote:
          'در بخش مقایسه، سناریوی کشتیرانی یا تدبیر را نشان دهید و روی ۳ دلیل شکست پرامپت تک‌خطی دست بگذارید.',
        render: () => (
          <div className="space-y-6">
            <RctfPillarsAndTechniques />
            <PromptComparisonWidget />
          </div>
        ),
      },
      {
        id: 's2-slide-3',
        moduleTag: 'اسلاید ۳ · ماژول ۱ (بخش ب — کارگاه زنده)',
        title: 'کارگاه زنده: سازنده تعاملی پرامپت مدیریتی سی‌دلف (R-C-T-F Prompt Builder)',
        subtitle:
          'انتخاب از ۲۳ واحد سازمانی و ۱۴ نرم‌افزار واقعی، اعمال قفل ضدتوهم و تولید پرامپت یا JSON Schema فنی',
        speakerNote:
          'یکی از مدیران واحدها (مثلاً سایت یخچالی یا امور قراردادها) را انتخاب کنید، تیک Multi-step و خط قرمز ناشناس‌سازی را بزنید و تخمین توکن فارسی را نشان دهید.',
        render: () => (
          <InteractivePromptBuilder
            showTechnical={showTechnical}
            externalPromptDraft={promptDraftForSlide}
          />
        ),
      },
      {
        id: 's2-slide-4',
        moduleTag: 'اسلاید ۴ · ماژول ۲ (۳۵ دقیقه)',
        title: 'کارگاه تبدیل ویس جلسات به صورت‌جلسه رسمی و چک‌لیست وظایف نکسوس',
        subtitle:
          'خط لوله ۴ مرحله‌ای ASR فارسی + ویرایش زنده متن جلسه + تولید همزمان صورت‌جلسه و تگ‌های @واحد در نکسوس',
        speakerNote:
          'در کادر متن پیاده‌شده یک سطر جدید روی پروژکتور تایپ کنید و دکمه تولید را بزنید؛ سپس تب ۲ (وظایف نکسوس) و تیک دروازه تأیید انسانی را نشان دهید.',
        render: () => (
          <div className="space-y-5">
            <AudioToMinutesWorkflowStrip />
            <MeetingMinutesDemo />
          </div>
        ),
      },
      {
        id: 's2-slide-5',
        moduleTag: 'اسلاید ۵ · ماژول ۳ (۳۰ دقیقه)',
        title: 'کارگاه دستیار صوتی پاسخگویی تلفنی هوشمند (الگوی سامانه IVA)',
        subtitle:
          'کالبدشکافی ۴ مرحله‌ای مکالمه تلفنی هوشمند + شبیه‌ساز ۵ سناریوی واقعی سی‌دلف و قانون قطع اضطراری زیر ۲ ثانیه در HSED',
        speakerNote:
          'ابتدا سناریوی ۱ (صاحب کالا) و سپس سناریوی ۴ (گزارش نشتی یا حادثه ایمنی HSED) را اجرا کنید تا مدیران تفاوت پاسخ خودکار با ارجاع فوری زیر ۲ ثانیه به اتاق کنترل را ببینند.',
        render: () => (
          <div className="space-y-6">
            <IvaAnatomyAndScenarios />
            <VoiceAISimulator showTechnical={showTechnical} />
          </div>
        ),
      },
      {
        id: 's2-slide-6',
        moduleTag: 'اسلاید ۶ · ماژول ۴ (بخش الف)',
        title: 'بانک کپی سریع ۱۰ پرامپت طلایی تمام واحدهای سی‌دلف',
        subtitle:
          'جست‌وجو و فیلتر بر اساس واحد سازمانی، مشاهده متن کامل R-C-T-F و ارسال مستقیم هر پرامپت به سازنده (اسلاید ۳)',
        speakerNote:
          'دکمه «ارسال به سازنده پرامپت» را روی یکی از کارت‌ها بزنید تا مستقیماً به اسلاید ۳ برگردد و مدیران یکپارچگی کارگاه را ببینند.',
        render: () => (
          <SeadulfPromptBank onSendPromptToBuilder={handleSendPromptCardToBuilderSlide} />
        ),
      },
      {
        id: 's2-slide-7',
        moduleTag: 'اسلاید ۷ · ماژول ۴ (بخش ب — کارگاه کلاسی و آزمون)',
        title: 'تایمر شمارش معکوس کارگاه عملی سالن و دعوت به آزمون جلسه دوم',
        subtitle:
          '۱۵ دقیقه کار عملی مدیران با پرامپت واحد خودشان روی داده‌های ناشناس‌شده + ورود به ارزیابی پایانی جلسه ۲',
        speakerNote:
          'تایمر ۱۵ دقیقه‌ای را روی پرده روشن کنید تا مدیران پرامپت واحد خود را اجرا کنند؛ در پایان زنگ Web Audio به صدا درمی‌آید و سپس وارد آزمون جلسه ۲ می‌شوند.',
        render: () => (
          <div className="space-y-6">
            <WorkshopTimerWidget largeProjector />
            <div className="rounded-2xl bg-gradient-to-l from-emerald-950/60 via-slate-900 to-sky-950/50 border border-emerald-400/50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-right">
                <p className="text-sm font-extrabold text-emerald-300">
                  گام پایانی جلسه دوم روی سامانه مدیران
                </p>
                <p className="text-lg sm:text-xl font-bold text-slate-50">
                  تکمیل ۴ ماژول جلسه دوم و پاسخ به ۸ پرسش عملیاتی آزمون جلسه ۲
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleJumpToQuiz(2)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm sm:text-base px-6 py-3.5 transition-colors cursor-pointer shrink-0"
              >
                <HelpCircle className="h-5 w-5" />
                <span>خروج و ورود به آزمون جلسه ۲</span>
              </button>
            </div>
          </div>
        ),
      },
    ],
    [
      settings.custom_logos,
      showTechnical,
      promptDraftForSlide,
      handleSendPromptCardToBuilderSlide,
      handleJumpToQuiz,
    ]
  );

  const activeSlides = presentationSession === 2 ? session2Slides : session1Slides;
  const safeSlideIndex = Math.min(slideIndex, activeSlides.length - 1);
  const currentSlide = activeSlides[safeSlideIndex];

  const goNextSlide = useCallback(() => {
    setSlideIndex((prev) => Math.min(activeSlides.length - 1, prev + 1));
  }, [activeSlides.length]);

  const goPrevSlide = useCallback(() => {
    setSlideIndex((prev) => Math.max(0, prev - 1));
  }, []);

  // Keyboard shortcuts (carefully ignored inside input/textarea/select/contentEditable)
  useEffect(() => {
    if (!presentationMode) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        Boolean(target?.isContentEditable);

      if (e.key === 'Escape') {
        e.preventDefault();
        handleClosePresentation();
        return;
      }

      if (isTyping) return;

      if (e.key === 'ArrowLeft' || e.code === 'Space') {
        e.preventDefault();
        goNextSlide();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goPrevSlide();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleBrowserFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    presentationMode,
    goNextSlide,
    goPrevSlide,
    toggleBrowserFullscreen,
    handleClosePresentation,
  ]);

  if (!presentationMode) return null;

  const zoomContentClass =
    fontZoom === 'xlarge'
      ? 'text-[17px] sm:text-[18px]'
      : fontZoom === 'large'
      ? 'text-[15px] sm:text-[16px]'
      : '';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex flex-col bg-[#0B1120] text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-label="نمای ارائه کلاسی تمام‌صفحه"
    >
      {/* Top Compact Projector Toolbar */}
      <header className="shrink-0 border-b border-slate-800 bg-slate-950/95 backdrop-blur-xl px-4 sm:px-6 py-2.5">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-2.5">
          {/* Right: Presentation Label + Session Switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 text-cyan-300 text-xs sm:text-sm font-extrabold">
              <MonitorPlay className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">نمای ارائه کلاسی</span>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
              {[1, 2].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPresentationSession(num)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    presentationSession === num
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-slate-100'
                  }`}
                >
                  جلسه {toPersianDigits(num)}
                </button>
              ))}
            </div>

            {/* Dual-Level Track Switch */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTrack('managerial')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTrack === 'managerial'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>مسیر مدیریتی</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTrack('technical')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTrack === 'technical'
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>مسیر فنی</span>
              </button>
            </div>
          </div>

          {/* Left: Projector Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Font Size Zoom */}
            <div
              className="hidden md:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800"
              aria-label="بزرگ‌نمایی فونت پروژکتور"
            >
              <Type className="h-3.5 w-3.5 text-slate-400 mr-1.5" />
              {(
                [
                  { id: 'normal', label: 'عادی' },
                  { id: 'large', label: 'بزرگ' },
                  { id: 'xlarge', label: 'بسیار بزرگ' },
                ] as const
              ).map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setFontZoom(z.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    fontZoom === z.id
                      ? 'bg-slate-700 text-slate-50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPollOverlayOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pollOverlayOpen
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400/60'
              }`}
            >
              <Radio className="h-3.5 w-3.5 text-sky-400" />
              <span className="hidden sm:inline">چالش زنده کلاسی</span>
            </button>

            <button
              type="button"
              onClick={() => setNotesOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                notesOpen
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/60'
              }`}
            >
              <StickyNote className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">نکات مدرس</span>
            </button>

            <button
              type="button"
              onClick={() => triggerHandoutPrint(presentationSession)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-sky-400/60 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5 text-sky-400" />
              <span className="hidden sm:inline">جزوه PDF جلسه</span>
            </button>

            <button
              type="button"
              onClick={toggleBrowserFullscreen}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-cyan-400/60 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
              title="کلید F"
            >
              {isBrowserFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 text-cyan-400" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-cyan-400" />
              )}
              <span className="hidden lg:inline">
                {isBrowserFullscreen ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه مرورگر (F)'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleClosePresentation}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-500/45 hover:bg-rose-500/25 px-3 py-1.5 text-xs font-bold text-rose-200 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>خروج از نمای ارائه</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Projector Slide Viewport */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className={`mx-auto max-w-[1380px] space-y-6 ${zoomContentClass}`}>
          {/* Slide Title Header */}
          <div className="border-b border-slate-800/90 pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm font-extrabold text-sky-400 tabular-nums">
                {currentSlide.moduleTag}
              </p>
              <h1
                className={`font-black text-slate-50 leading-snug ${
                  fontZoom === 'xlarge'
                    ? 'text-2xl sm:text-4xl'
                    : fontZoom === 'large'
                    ? 'text-2xl sm:text-3xl'
                    : 'text-xl sm:text-2xl'
                }`}
              >
                {currentSlide.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-4xl">
                {currentSlide.subtitle}
              </p>
            </div>

            <div className="text-xs sm:text-sm text-slate-400 tabular-nums shrink-0 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>
                اسلاید {toPersianDigits(safeSlideIndex + 1)} از {toPersianDigits(activeSlides.length)}
              </span>
            </div>
          </div>

          {/* Collapsible Speaker Notes Drawer */}
          {notesOpen && (
            <div className="rounded-2xl bg-amber-950/35 border border-amber-400/50 px-5 py-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                  <StickyNote className="h-4 w-4" />
                  <span>راهنمای ارائه مدرس برای این اسلاید</span>
                </p>
                <p className="text-sm text-amber-100 leading-relaxed">{currentSlide.speakerNote}</p>
              </div>
              <button
                type="button"
                onClick={() => setNotesOpen(false)}
                className="text-amber-300 hover:text-amber-100 p-1 cursor-pointer shrink-0"
                aria-label="بستن یادداشت مدرس"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Projector Live Poll Panel */}
          {pollOverlayOpen && (
            <div className="space-y-3 rounded-2xl bg-slate-950/90 border border-sky-500/40 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Radio className="h-4 w-4 text-sky-400" />
                  <span className="text-sm font-bold text-slate-100">
                    پخش زنده چالش و رأی‌گیری مدیران روی ویدئوپروژکتور
                  </span>
                  {livePolls.length > 0 && (
                    <select
                      aria-label="انتخاب چالش زنده"
                      value={projectorPoll?.id ?? ''}
                      onChange={(e) => setSelectedPollId(e.target.value)}
                      className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                    >
                      {livePolls.map((p) => (
                        <option key={p.id} value={p.id}>
                          جلسه {toPersianDigits(p.session_number)} — {p.question.slice(0, 48)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {projectorPoll && (
                    <button
                      type="button"
                      onClick={async () => {
                        const willDeactivate = projectorPoll.is_active;
                        await setActiveLivePoll(willDeactivate ? null : projectorPoll.id);
                        showToast(
                          willDeactivate
                            ? 'رأی‌گیری روی دستگاه مدیران متوقف شد.'
                            : 'این چالش هم‌اکنون روی گوشی و لپ‌تاپ همه مدیران فعال شد ✓',
                          willDeactivate ? 'info' : 'success'
                        );
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectorPoll.is_active
                          ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                          : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" />
                      <span>
                        {projectorPoll.is_active
                          ? 'توقف پخش برای مدیران'
                          : 'فعال‌سازی رأی‌گیری برای مدیران'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPollOverlayOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
                    aria-label="بستن پنل چالش زنده"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {projectorPoll ? (
                <LiveClassroomPollWidget poll={projectorPoll} projectorMode />
              ) : (
                <p className="text-sm text-slate-400 py-4 text-center">
                  هنوز چالش زنده‌ای تعریف نشده است. از پنل مدرس (تب اثربخشی کرک‌پاتریک) چالش جدید بسازید.
                </p>
              )}
            </div>
          )}

          {/* Active Slide Interactive Body */}
          <div className="pb-4">{currentSlide.render()}</div>
        </div>
      </main>

      {/* Bottom Projector Control Bar + 3-Logo Corporate Strip */}
      <footer className="shrink-0 border-t border-slate-800 bg-slate-950/95 backdrop-blur-xl px-4 sm:px-6 py-2.5">
        <div className="mx-auto max-w-[1440px] flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* Slide Navigation Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={safeSlideIndex === 0}
              onClick={goPrevSlide}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-sky-400/60 disabled:opacity-40 px-4 py-2 text-xs sm:text-sm font-bold text-slate-100 transition-colors cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>اسلاید قبلی</span>
            </button>

            <select
              aria-label="پرش به اسلاید"
              value={safeSlideIndex}
              onChange={(e) => setSlideIndex(Number(e.target.value))}
              className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-bold text-sky-300 focus:border-sky-400 focus:outline-none cursor-pointer tabular-nums"
            >
              {activeSlides.map((s, idx) => (
                <option key={s.id} value={idx}>
                  اسلاید {toPersianDigits(idx + 1)} از {toPersianDigits(activeSlides.length)} —{' '}
                  {s.title.slice(0, 42)}...
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={safeSlideIndex >= activeSlides.length - 1}
              onClick={goNextSlide}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 transition-colors cursor-pointer"
            >
              <span>اسلاید بعدی</span>
              <ArrowLeft className="h-4 w-4" />
            </button>

            {/* Clickable Progress Segments */}
            <div className="hidden sm:flex items-center gap-1 pr-2">
              {activeSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`رفتن به اسلاید ${toPersianDigits(idx + 1)}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeSlideIndex
                      ? 'w-7 bg-cyan-400'
                      : idx < safeSlideIndex
                      ? 'w-3 bg-emerald-400/70'
                      : 'w-3 bg-slate-700 hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Keyboard Shortcut Hint + 3-Logo Executive Footer */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="hidden xl:inline text-[11px] text-slate-400 tabular-nums">
              ← بعدی | → قبلی | Space بعدی | F تمام‌صفحه | Esc خروج
            </span>
            <BrandLogos variant="compact" customLogos={settings.custom_logos} />
            <span className="text-[11px] text-slate-300 text-center lg:text-right">
              آکادمی مهارتی اپسیلون | مدرس: مهندس حسین آرمان‌پور | ویژه مدیران شرکت خدمات دریایی و
              بندری سی‌دلف | با حمایت پارک علم و فناوری هرمزگان
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
