import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeftRight,
  Bot,
  CheckCircle2,
  Cpu,
  Headphones,
  PhoneCall,
  PhoneForwarded,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { toPersianDigits } from '../../utils/persian';
import { GlossaryTerm } from '../session1/GlossaryTerm';
import { TechnicalDeepDivePanel } from '../session1/TechnicalDeepDivePanel';
import { IVA_CALL_SCENARIOS } from './session2Data';

interface Module3VoiceAssistantIVAProps {
  showTechnical: boolean;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

const WAVE_BAR_HEIGHTS = [30, 58, 86, 44, 96, 68, 52, 90, 62, 42, 78, 94, 54, 72, 46, 84, 60, 88];

export const IvaAnatomyAndScenarios: React.FC = () => {
  return (
    <div className="space-y-7">
      {/* 1. 4-Step Non-Technical Anatomy Strip of 24/7 Voice AI */}
      <div className="space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-slate-100">
          کالبدشکافی غیرفنی دستیار صوتی ۲۴ ساعته (در برابر درخت سنتی بزن ۱ / بزن ۲):
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              step: '۱',
              title: 'شنیدن صدای تماس‌گیرنده (ASR)',
              desc: 'تبدیل زنده گفتار محاوره‌ای فارسی تماس‌گیرنده به متن دقیق در کسری از ثانیه.',
              color: 'border-sky-500/35 bg-sky-950/25 text-sky-300',
            },
            {
              step: '۲',
              title: 'درک قصد و استخراج شناسه (NLU / LLM)',
              desc: 'تشخیص هدف تماس (استعلام کانتینر، مجوز، سرویس یا وضعیت اضطراری) و استخراج شماره کانتینر/کد ملی.',
              color: 'border-cyan-500/35 bg-cyan-950/25 text-cyan-300',
            },
            {
              step: '۳',
              title: 'استعلام لحظه‌ای از پایگاه دانش یا API',
              desc: 'اتصال کنترل‌شده با همکاری واحد IT به اسمارتک، پایگاه دانش اداری یا سامانه نکسوس.',
              color: 'border-amber-500/35 bg-amber-950/25 text-amber-300',
            },
            {
              step: '۴',
              title: 'پاسخ فارسی (TTS) یا ارجاع هوشمند',
              desc: 'پاسخ محترمانه در چند ثانیه و ارجاع فوری به کارشناس انسانی در موارد حساس، ایمنی (HSED) یا شکایت.',
              color: 'border-emerald-500/35 bg-emerald-950/25 text-emerald-300',
            },
          ].map((item) => (
            <div key={item.step} className={`rounded-2xl border p-4 space-y-1.5 ${item.color}`}>
              <p className="text-xs font-extrabold tabular-nums">
                مرحله {toPersianDigits(item.step)} · {item.title}
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Three Real Actionable Seadulf IVA Scenarios */}
      <div className="space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-slate-100">
          ۳ سناریوی واقعی و قابل اجرا در سی‌دلف (با همکاری واحد IT):
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-sky-950/25 border border-sky-500/35 p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-sky-400">سناریوی کاربردی ۱</span>
              <span className="text-[11px] text-cyan-300 font-mono">SMARTEC / CFS</span>
            </div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-50 leading-relaxed">
              پاسخگوی هوشمند خدمات اسنادی، کشتیرانی و انبار CFS
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              پاسخ ۲۴ ساعته به تماس‌های مکرر صاحبان کالا و ترخیص‌کاران درباره مدارک واردات/صادرات،
              ساعات پذیرش انبار CFS و استعلام وضعیت کانتینر از <strong className="text-sky-300">اسمارتک</strong>.
            </p>
          </div>

          <div className="rounded-2xl bg-cyan-950/25 border border-cyan-500/35 p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-cyan-400">سناریوی کاربردی ۲</span>
              <span className="text-[11px] text-cyan-300 font-mono">Smart Gate / Security</span>
            </div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-50 leading-relaxed">
              راهنمای صوتی رانندگان، حفاظت و گیت هوشمند کانتینری
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              کاهش چشمگیر تماس‌های تکراری با اتاق کنترل و حفاظت درباره مجوز تردد بندر شهید رجایی،
              مدارک ورود رانندگان جدید و نوبت‌دهی گیت هوشمند کانتینری.
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-950/25 border border-emerald-500/35 p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-emerald-400">سناریوی کاربردی ۳</span>
              <span className="text-[11px] text-emerald-300 font-mono">Nexus / Admin / IT</span>
            </div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-50 leading-relaxed">
              میز پشتیبانی داخلی پرسنل (امور اداری، رفاهی و IT)
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              پاسخ به پرسش‌های پرتکرار کارکنان درباره مرخصی، برنامه سرویس ایاب‌وذهاب شیفتی، امور
              بیمه‌ای یا ثبت تیکت اولیه در <strong className="text-sky-300">نکسوس</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const VoiceAISimulator: React.FC<{ showTechnical: boolean }> = ({ showTechnical }) => {
  const { showToast } = useToast();

  const [selectedCallId, setSelectedCallId] = useState(IVA_CALL_SCENARIOS[0].id);
  const [pipelineStage, setPipelineStage] = useState<number>(5); // 1..5 stages
  const [isSimulating, setIsSimulating] = useState(false);
  const [manualHandoffTriggered, setManualHandoffTriggered] = useState(false);

  const activeCall =
    IVA_CALL_SCENARIOS.find((c) => c.id === selectedCallId) ?? IVA_CALL_SCENARIOS[0];

  useEffect(() => {
    if (!isSimulating) return;
    if (pipelineStage >= 5) {
      setIsSimulating(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setPipelineStage((prev) => prev + 1);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [isSimulating, pipelineStage]);

  const startCallSimulation = (callId: string) => {
    setSelectedCallId(callId);
    setManualHandoffTriggered(false);
    setPipelineStage(1);
    setIsSimulating(true);
  };

  const replayCurrentCall = () => {
    setManualHandoffTriggered(false);
    setPipelineStage(1);
    setIsSimulating(true);
  };

  const handleManualHumanHandoff = () => {
    setManualHandoffTriggered(true);
    showToast(
      `تماس به همراه خلاصه مکالمه و شناسه (${Object.values(activeCall.nluEntities).join(' / ')}) به کارشناس انسانی منتقل شد.`,
      'info'
    );
  };

  const stages = [
    {
      num: 1,
      title: 'گام ۱: موج صوتی تماس‌گیرنده',
      subtitle: 'دریافت گفتار طبیعی روی خط VoIP',
      active: pipelineStage >= 1,
    },
    {
      num: 2,
      title: 'گام ۲: متن تبدیل‌شده — ASR فارسی',
      subtitle: 'تبدیل گفتار محاوره‌ای به متن دقیق',
      active: pipelineStage >= 2,
    },
    {
      num: 3,
      title: 'گام ۳: تشخیص قصد + استخراج شناسه',
      subtitle: 'درک هدف و کد کانتینر/بارنامه (NLU)',
      active: pipelineStage >= 3,
    },
    {
      num: 4,
      title: 'گام ۴: استعلام زنده از سامانه مرتبط',
      subtitle: activeCall.handoffTriggered
        ? 'فعال‌سازی پروتکل قرمز ایمنی'
        : 'خواندن از اسمارتک / نکسوس / دانش',
      active: pipelineStage >= 4,
    },
    {
      num: 5,
      title: activeCall.handoffTriggered
        ? 'گام ۵: انتقال فوری (< ۲ ثانیه) به انسان'
        : 'گام ۵: پاسخ صوتی/متنی طبیعی دستیار',
      subtitle: activeCall.handoffTriggered
        ? 'اتصال به اتاق کنترل و افسر HSED'
        : 'پخش پاسخ TTS + گزینه ارجاع به کارشناس',
      active: pipelineStage >= 5,
    },
  ];

  return (
    <div className="rounded-2xl bg-slate-950/75 border border-cyan-500/35 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-50 flex items-center gap-2">
            <PhoneCall className="h-4 w-4 text-cyan-400" />
            <span>شبیه‌ساز تعاملی زنده مکالمه تلفن هوشمند سی‌دلف (۵ سناریو × ۵ مرحله)</span>
          </h3>
          <p className="text-xs text-slate-400">
            یکی از ۵ تماس واقعی زیر را انتخاب کنید تا جریان ۵ مرحله‌ای صدا، ASR، درک قصد، استعلام
            سامانه و پاسخ یا ارجاع به انسان را ببینید:
          </p>
        </div>

        <button
          type="button"
          onClick={replayCurrentCall}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-cyan-400/60 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5 text-cyan-400" />
          <span>پخش مجدد مکالمه</span>
        </button>
      </div>

      {/* 5 Clickable Caller Scenario Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {IVA_CALL_SCENARIOS.map((sc, idx) => {
          const isSelected = sc.id === activeCall.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => startCallSimulation(sc.id)}
              className={`text-right rounded-xl border p-3.5 space-y-1.5 transition-all cursor-pointer ${
                isSelected
                  ? sc.handoffTriggered
                    ? 'bg-rose-950/40 border-rose-400 text-rose-100 shadow-lg shadow-rose-950/40'
                    : 'bg-sky-950/45 border-sky-400 text-sky-50 shadow-lg shadow-sky-950/40'
                  : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-bold ${
                    sc.handoffTriggered ? 'text-rose-300' : 'text-cyan-300'
                  }`}
                >
                  {toPersianDigits(idx + 1)}. {sc.callerType}
                </span>
                <Play className="h-3.5 w-3.5 shrink-0 opacity-80" />
              </div>
              <p className="text-xs font-bold leading-relaxed">{sc.callerLabel}</p>
            </button>
          );
        })}
      </div>

      {/* 5-Stage Transparent Pipeline Progress */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {stages.map((st) => (
          <div
            key={st.num}
            className={`rounded-xl border p-3 transition-all ${
              st.active
                ? st.num === 5 && activeCall.handoffTriggered
                  ? 'bg-rose-950/45 border-rose-400/70 text-rose-100'
                  : 'bg-emerald-950/30 border-emerald-500/45 text-emerald-100'
                : 'bg-slate-900/50 border-slate-800 text-slate-500'
            }`}
          >
            <p className="text-xs font-bold">{st.title}</p>
            <p className="text-[11px] opacity-85 mt-0.5 leading-relaxed">{st.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Call Execution Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Stages 1, 2, 3: Waveform + ASR + NLU */}
        <div className="lg:col-span-5 rounded-2xl bg-slate-900/85 border border-slate-800 p-4 space-y-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-sky-300">
              <Headphones className="h-4 w-4" />
              <span>[گام ۱] موج صوتی تماس‌گیرنده</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              اعتماد ASR: {activeCall.confidence}
            </span>
          </div>

          {/* Animated CSS Waveform Indicator */}
          <div className="rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 flex items-center gap-3">
            <span className="text-[11px] font-semibold text-cyan-300 shrink-0">
              {isSimulating ? 'در حال دریافت صوت...' : 'تماس پردازش شد'}
            </span>
            <div className="flex-1 flex items-end gap-1 h-7" aria-hidden="true">
              {WAVE_BAR_HEIGHTS.map((h, i) => (
                <span
                  key={i}
                  className={`flex-1 rounded-full transition-all duration-300 ${
                    activeCall.handoffTriggered
                      ? 'bg-rose-400/85'
                      : isSimulating
                      ? 'bg-cyan-400 animate-pulse'
                      : 'bg-sky-400/80'
                  }`}
                  style={{
                    height: isSimulating ? `${((h + ((i * 19) % 35)) % 95) + 15}%` : `${h}%`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Stage 2: ASR Text */}
          {pipelineStage >= 2 && (
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-1.5">
              <p className="text-[11px] font-bold text-sky-300">
                [گام ۲] متن تبدیل‌شده (ASR فارسی) — {activeCall.callerType}:
              </p>
              <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                «{activeCall.asrText}»
              </p>
            </div>
          )}

          {/* Stage 3: NLU Extraction */}
          {pipelineStage >= 3 && (
            <div className="rounded-xl bg-cyan-950/25 border border-cyan-500/30 p-3.5 space-y-2 text-xs">
              <p className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5" />
                <span>[گام ۳] تشخیص قصد + استخراج شناسه (NLU):</span>
              </p>
              <p className="text-slate-300">
                Intent:{' '}
                <code dir="ltr" className="font-mono text-cyan-200">
                  {activeCall.nluIntent}
                </code>
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {Object.entries(activeCall.nluEntities).map(([k, v]) => (
                  <span
                    key={k}
                    className="rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-[11px] text-slate-200"
                  >
                    <span className="text-slate-400 font-mono">{k}: </span>
                    <strong className="text-sky-300">{v}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Stages 4 & 5: API Lookup (+ JSON in technical mode) + TTS / Handoff */}
        <div className="lg:col-span-7 space-y-3.5">
          {pipelineStage >= 4 && (
            <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-4 space-y-2.5">
              <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <ArrowLeftRight className="h-4 w-4" />
                <span>[گام ۴] استعلام زنده از سامانه مرتبط: {activeCall.systemSource}</span>
              </p>
              <p className="text-xs text-slate-200 leading-relaxed bg-slate-950/80 border border-slate-800 rounded-xl p-3">
                {activeCall.apiLookupResult}
              </p>

              {showTechnical && (
                <div className="rounded-xl bg-cyan-950/25 border border-cyan-500/35 p-3 space-y-1.5">
                  <p className="text-[11px] font-bold text-cyan-300">
                    درخواست و پاسخ واقعی API (نمای فنی مهندس IT):
                  </p>
                  <pre
                    dir="ltr"
                    className="overflow-x-auto text-[11px] font-mono text-cyan-100 leading-relaxed text-left"
                  >
                    {`${activeCall.technicalApiRequest}\n\n${activeCall.technicalApiResponse}`}
                  </pre>
                </div>
              )}
            </div>
          )}

          {pipelineStage >= 5 && (
            <div
              className={`rounded-2xl border p-4 space-y-3 ${
                activeCall.handoffTriggered
                  ? 'bg-rose-950/35 border-rose-500/50'
                  : 'bg-emerald-950/30 border-emerald-500/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 font-extrabold ${
                    activeCall.handoffTriggered ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {activeCall.handoffTriggered ? (
                    <>
                      <PhoneForwarded className="h-4 w-4" />
                      <span>[گام ۵] قطع خودکار ربات + اعلام انتقال اضطراری</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" />
                      <span>[گام ۵] پاسخ صوتی/متنی طبیعی دستیار (TTS فارسی)</span>
                    </>
                  )}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-300 tabular-nums">
                  <Bot className="h-3.5 w-3.5" />
                  <span>تأخیر پاسخ: ۱٫۲ ثانیه</span>
                </span>
              </div>

              <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5 text-xs sm:text-sm text-slate-100 leading-7">
                «{activeCall.ttsReply}»
              </div>

              {activeCall.handoffTriggered ? (
                <div className="rounded-xl bg-rose-950/75 border-2 border-rose-500/75 p-4 space-y-1.5 text-xs text-rose-100 shadow-lg shadow-rose-950/40">
                  <p className="font-extrabold flex items-center gap-2 text-rose-200 text-sm">
                    <AlertOctagon className="h-4 w-4 text-rose-400 shrink-0" />
                    <span>
                      ارجاع فوری و خودکار به اتاق کنترل و افسر شیفت HSED در کمتر از ۲ ثانیه — بدون
                      معطلی در ربات
                    </span>
                  </p>
                  <p className="text-rose-100/90 leading-relaxed">
                    مقصد اتصال مستقیم: <strong>{activeCall.handoffTarget}</strong> ·{' '}
                    {activeCall.handoffReason}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] text-slate-300">
                    در صورت نیاز تماس‌گیرنده به پیگیری تکمیلی، امکان ارجاع فوری همراه با خلاصه مکالمه
                    وجود دارد:
                  </span>
                  <button
                    type="button"
                    onClick={handleManualHumanHandoff}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      manualHandoffTriggered
                        ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-200'
                        : 'bg-slate-950 border border-amber-400/60 text-amber-200 hover:bg-amber-950/40'
                    }`}
                  >
                    {manualHandoffTriggered ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>منتقل‌شده به کارشناس انسانی ✓</span>
                      </>
                    ) : (
                      <>
                        <PhoneForwarded className="h-3.5 w-3.5" />
                        <span>ارجاع به کارشناس انسانی</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const Module3VoiceAssistantIVA: React.FC<Module3VoiceAssistantIVAProps> = ({
  showTechnical,
  isCompleted,
  onToggleComplete,
}) => {
  return (
    <section
      id="s2-module-3"
      className="scroll-mt-32 glass-surface rounded-2xl p-5 sm:p-7 space-y-7"
    >
      {/* Module Header */}
      <div className="space-y-2.5 border-b border-slate-800/90 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400 tabular-nums">
            <span className="font-bold text-sky-400">ماژول {toPersianDigits(3)}</span>
            <span aria-hidden="true">·</span>
            <span>مدت: {toPersianDigits(30)} دقیقه</span>
            <span aria-hidden="true">·</span>
            <span>دستیار صوتی تلفنی هوشمند (الگوی IVA)</span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-50 leading-relaxed">
          کارگاه کاربردی ۲ — «دستیار صوتی پاسخگویی تلفنی هوشمند (الگوی سامانه IVA همراه اول) و
          کاربرد آن در سی‌دلف»
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-7">
          تفاوت{' '}
          <GlossaryTerm
            term="IVA / IVR"
            label="دستیار صوتی ۲۴ ساعته هوشمند (IVA مشابه سامانه همراه اول) با تلفن گویای دکمه‌ای (IVR)"
          />{' '}
          در حذف کامل منوهای فرسایشی «برای عملیات ۱ و برای اسنادی ۲ را بزنید» است. تماس‌گیرنده به
          زبان طبیعی فارسی صحبت می‌کند و سامانه با{' '}
          <GlossaryTerm term="ASR / Speech-to-Text" label="شنیدن گفتار (ASR)" />،{' '}
          <GlossaryTerm term="NLU" label="درک قصد و استخراج شناسه (NLU)" /> و{' '}
          <GlossaryTerm term="TTS" label="پاسخ با صدای طبیعی فارسی (TTS)" /> ظرف چند ثانیه از سامانه‌های
          مجاز استعلام می‌گیرد یا موارد حساس را بی‌درنگ به اپراتور انسانی وصل می‌کند.
        </p>
      </div>

      {/* 1 & 2: Anatomy & 3 Real Scenarios */}
      <IvaAnatomyAndScenarios />

      {/* 3. Interactive Seadulf Phone IVA Live Call Simulator */}
      <VoiceAISimulator showTechnical={showTechnical} />

      {/* 4. Governance Guardrails */}
      <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>۴ خط قرمز الزامی در طراحی دستیار صوتی تلفنی سی‌دلف</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 leading-relaxed">
            <strong className="text-sky-300 block mb-1">۱. دسترسی صرفاً خواندنی (Read-Only):</strong>
            دستیار صوتی تلفنی فقط وضعیت را استعلام و اعلام می‌کند و هرگز مجوز تغییر سند مالی،
            حذف قبض یا صدور مجوز خروج در اسمارتک را ندارد.
          </div>
          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 leading-relaxed">
            <strong className="text-emerald-300 block mb-1">
              ۲. انتقال قطعی موارد اضطراری به انسان:
            </strong>
            به‌محض شنیدن کلیدواژه‌های حادثه ایمنی (HSED)، نشتی، آتش‌سوزی یا آلارم دمای یخچالی،
            تماس در کمتر از ۲ ثانیه و بدون معطلی در ربات به اپراتور کشیک وصل می‌شود.
          </div>
          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 leading-relaxed">
            <strong className="text-amber-300 block mb-1">
              ۳. حفاظت از اطلاعات هویتی و مالی (PII Masking):
            </strong>
            پیش از اعلام جزئیات حساس، احراز کد پیگیری انجام می‌شود و ارقام بدهی یا مشخصات شخصی
            پرسنل روی خط عمومی پخش نمی‌گردد.
          </div>
          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 leading-relaxed">
            <strong className="text-cyan-300 block mb-1">۴. ثبت کامل ردپای ممیزی (Audit Trail):</strong>
            متن مکالمه، زمان تماس، استعلام API و نتیجه پاسخ یا ارجاع برای کنترل کیفیت واحد IT و
            خدمات مشتریان ذخیره می‌شود.
          </div>
        </div>
      </div>

      {/* Technical Deep-Dive Panel */}
      <TechnicalDeepDivePanel
        visible={showTechnical}
        subtitle="دیدگاه معماری و فنی (ویژه واحد IT و مدیران فنی) — معماری Voice AI تلفنی:"
        points={[
          {
            heading: '۱. SIP/VoIP Trunk + VAD + Streaming ASR',
            body: 'اتصال به مرکز تلفن سی‌دلف از طریق SIP/VoIP Trunk با تشخیص سکوت (VAD) و استریم لحظه‌ای صوت به موتور ASR فارسی.',
          },
          {
            heading: '۲. LLM Orchestrator + Tool Calling به API اسمارتک / پایگاه دانش',
            body: 'ارکستراتور نیت تماس‌گیرنده را به فراخوانی API خواندنی اسمارتک یا پایگاه دانش نگاشت کرده، از فیلتر PII Masking عبور می‌دهد و با بودجه تأخیر زیر ۱٫۵ ثانیه به Streaming TTS می‌فرستد.',
          },
          {
            heading: '۳. تریگر قطعی انتقال اضطراری به اپراتور انسانی',
            body: 'قواعد قطعی ایمنی (Deterministic Emergency Handoff) بلافاصله تماس را به داخلی کشیک HSED و اتاق کنترل منتقل و کارت هشدار در نکسوس ثبت می‌کنند.',
          },
        ]}
        codeTitle="نمونه قاعده مسیریابی و ارجاع قطعی تماس در ارکستراتور IVA"
        codeSnippet={`if (nlu.intent === "emergency_hsed_container_leak" || nlu.confidence < 0.65) {
  await notifyNexusWebhook({ channel: "hsed_control_room", transcript: asr.text });
  return sipBridgeTransfer({ targetExt: "112", maxLatencyMs: 2000, playMessage: "در حال اتصال فوری به اتاق کنترل و HSED..." });
}`}
      />

      {/* Completion Button */}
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
              <span>تکمیل شده ✓ (ماژول ۳ جلسه ۲ در کارنامه شما ثبت شد)</span>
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
