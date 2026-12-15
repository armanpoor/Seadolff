import React, { useMemo, useState } from 'react';
import { AlertTriangle, Cpu, FileText, Gauge, RotateCcw } from 'lucide-react';
import { toPersianDigits } from '../../utils/persian';

interface PresetSample {
  id: string;
  label: string;
  text: string;
}

const PRESET_SAMPLES: PresetSample[] = [
  {
    id: 'admin_memo',
    label: 'نمونه ۱: مکاتبه کوتاه اداری',
    text: `به: واحد امور اداری و آموزش شرکت خدمات دریایی و بندری سی‌دلف
موضوع: تمدید مجوز تردد بندر شهید رجایی

با سلام؛ خواهشمند است نسبت به تمدید کارت تردد پرسنلی ۳ نفر از نیروهای شیفت عملیات که تاریخ انقضای آن‌ها پایان ماه جاری است، از طریق سامانه اداره بنادر اقدام و نتیجه را در نکسوس اعلام فرمایید.`,
  },
  {
    id: 'ops_shift',
    label: 'نمونه ۲: گزارش شیفت عملیات کانتینری',
    text: `گزارش تحویل شیفت صبح — اتاق کنترل و برنامه‌ریزی سی‌دلف (بندر شهید رجایی)
در شیفت صبح مجموعاً ۳۹۴ کانتینر پر و ۲۲۴ کانتینر خالی از طریق گیت هوشمند پذیرش و تخلیه شد. میانگین زمان توقف کامیون‌ها در محوطه ۱۸ دقیقه و ۲۴ ثانیه ثبت گردید. در بلوک B4 پایانه کانتینر خالی به دلیل همزمانی بارگیری دو خط کشتیرانی، ضریب اشغال به ۹۱ درصد رسید و پیشنهاد می‌شود پذیرش شیفت عصر به بلوک E2 هدایت شود. همچنین در سایت یخچالی، دو کانتینر دارای نوسان دمای بیش از ۳ درجه شناسایی و جهت بازدید فنی فوری به واحد فنی و ماشین‌آلات اطلاع‌رسانی گردید.`,
  },
  {
    id: 'shipping_bilingual',
    label: 'نمونه ۳: ایمیل دوزبانه کشتیرانی (فارسی/انگلیسی)',
    text: `Subject: Urgent Reefer Temperature Deviation & Vessel Berthing Update — Shahid Rajaee Port
Dear Operations Team,
Please note that vessel MV PERSIAN GULF ETA has shifted by 4 hours due to quay congestion. Container MSKU-482910-4 (40ft HC Reefer) requires immediate power check at Reefers Yard Row R2.

با سلام همکاران محترم واحد کشتیرانی و سایت یخچالی؛
زمان ورود کشتی با ۴ ساعت تأخیر به‌روزرسانی شد. لطفاً وضعیت دمای کانتینر یخچالی مذکور بررسی و گزارش آن پس از تأیید سرپرست در کارتابل نکسوس ثبت گردد.`,
  },
];

const CONTEXT_SIZES = [
  { id: '8k', label: '8K توکن', limit: 8000, desc: 'مدل‌های سبک / پنجره محدود' },
  { id: '32k', label: '32K توکن', limit: 32000, desc: 'گفتگوهای متوسط روزمره' },
  { id: '128k', label: '128K توکن', limit: 128000, desc: 'مدل‌های مدرن با حافظه گسترده' },
] as const;

export const LiveTokenCounterWidget: React.FC = () => {
  const [text, setText] = useState<string>(PRESET_SAMPLES[1].text);
  const [contextId, setContextId] = useState<'8k' | '32k' | '128k'>('8k');
  const [simulatedMultiplier, setSimulatedMultiplier] = useState<number>(1);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const totalChars = text.length;
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;

    const persianChars = (text.match(/[\u0600-\u06FF\u200C]/g) ?? []).length;
    const englishChars = (text.match(/[A-Za-z]/g) ?? []).length;
    const digitAndOtherChars = Math.max(0, totalChars - persianChars - englishChars);

    const persianWords = words.filter((w) => /[\u0600-\u06FF]/.test(w)).length;
    const englishWords = words.filter((w) => /[A-Za-z]/.test(w) && !/[\u0600-\u06FF]/.test(w)).length;
    const otherWords = Math.max(0, wordCount - persianWords - englishWords);

    // Realistic BPE tokenization heuristic:
    // Persian words consume ~2.4-2.8 tokens per word (or ~0.46 tokens/char)
    // English words consume ~1.25-1.35 tokens per word (or ~0.25 tokens/char)
    const estimatedPersianTokens = Math.round(persianChars * 0.48 + persianWords * 0.45);
    const estimatedEnglishTokens = Math.round(englishChars * 0.25 + englishWords * 0.2);
    const estimatedOtherTokens = Math.round(digitAndOtherChars * 0.35 + otherWords * 0.2);

    const baseTokens =
      totalChars === 0
        ? 0
        : Math.max(1, estimatedPersianTokens + estimatedEnglishTokens + estimatedOtherTokens);

    // Equivalent English token count for the same semantic length (~1.3 tokens per word)
    const equivalentEnglishTokens = wordCount === 0 ? 0 : Math.max(1, Math.round(wordCount * 1.3));
    const ratio =
      equivalentEnglishTokens > 0
        ? Number((baseTokens / equivalentEnglishTokens).toFixed(2))
        : 0;

    const totalSimulatedTokens = baseTokens * simulatedMultiplier;

    return {
      totalChars,
      wordCount,
      persianChars,
      englishChars,
      baseTokens,
      equivalentEnglishTokens,
      ratio,
      totalSimulatedTokens,
    };
  }, [text, simulatedMultiplier]);

  const activeContext = CONTEXT_SIZES.find((c) => c.id === contextId) ?? CONTEXT_SIZES[0];
  const fillPercent = Math.min(100, Math.round((stats.totalSimulatedTokens / activeContext.limit) * 100));
  const isWarningZone = fillPercent >= 60 && fillPercent < 90;
  const isDangerZone = fillPercent >= 90;

  return (
    <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-slate-50 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400 shrink-0" />
            <span>ابزارک زنده شمارنده توکن فارسی/انگلیسی و شبیه‌ساز حافظه گفتگو</span>
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            متن فارسی یا انگلیسی دلخواه خود را بنویسید یا یکی از نمونه‌های سی‌دلف را بارگذاری کنید تا
            تفاوت مصرف توکن فارسی و ظرفیت پنجره حافظه (Context Window) را به‌صورت زنده ببینید.
          </p>
        </div>

        {/* 3 Preset Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_SAMPLES.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setText(preset.text);
                setSimulatedMultiplier(1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/90 bg-slate-900 hover:border-sky-400/60 hover:text-sky-200 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Textarea + Live Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Input Area */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="live-token-textarea" className="font-semibold text-slate-200">
              متن ورودی برای محاسبه زنده توکن
            </label>
            <button
              type="button"
              onClick={() => {
                setText('');
                setSimulatedMultiplier(1);
              }}
              className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>پاک‌سازی متن</span>
            </button>
          </div>

          <textarea
            id="live-token-textarea"
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="متن مکاتبه، گزارش شیفت یا ایمیل کشتیرانی خود را اینجا بنویسید یا جای‌گذاری (Paste) کنید..."
            className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 p-4 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none leading-7"
          />

          {/* Quick Live Breakdown Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
            <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
              <p className="text-[11px] text-slate-400">تعداد کاراکتر</p>
              <p className="text-base font-extrabold text-slate-100 mt-0.5">
                {toPersianDigits(stats.totalChars)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
              <p className="text-[11px] text-slate-400">تعداد کلمه</p>
              <p className="text-base font-extrabold text-slate-100 mt-0.5">
                {toPersianDigits(stats.wordCount)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
              <p className="text-[11px] text-slate-400">کاراکتر فارسی / انگلیسی</p>
              <p className="text-sm font-bold text-cyan-300 mt-1">
                {toPersianDigits(stats.persianChars)} / {toPersianDigits(stats.englishChars)}
              </p>
            </div>
            <div className="rounded-xl bg-sky-950/45 border border-sky-500/40 p-3">
              <p className="text-[11px] text-sky-300">تخمین توکن این متن</p>
              <p className="text-base font-extrabold text-sky-200 mt-0.5">
                ~{toPersianDigits(stats.baseTokens)} توکن
              </p>
            </div>
          </div>
        </div>

        {/* Comparison & Context Window Simulator */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl bg-slate-900/65 border border-slate-800 p-4 sm:p-5">
          {/* Persian vs English Token Consumption Bar */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-100">مصرف توکن فارسی در برابر معادل انگلیسی</span>
              <span className="font-bold text-amber-300 tabular-nums">
                {stats.ratio > 0 ? `${toPersianDigits(stats.ratio)} برابر` : '—'}
              </span>
            </div>

            <div className="space-y-2 tabular-nums">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>متن فعلی شما (فارسی/ترکیبی)</span>
                  <span className="font-bold text-sky-300">
                    {toPersianDigits(stats.baseTokens)} توکن
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-l from-sky-400 to-cyan-400 rounded-full transition-all duration-200"
                    style={{ width: stats.baseTokens > 0 ? '100%' : '0%' }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>همین تعداد کلمه به زبان انگلیسی</span>
                  <span>~{toPersianDigits(stats.equivalentEnglishTokens)} توکن</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400/80 rounded-full transition-all duration-200"
                    style={{
                      width:
                        stats.baseTokens > 0
                          ? `${Math.min(100, Math.round((stats.equivalentEnglishTokens / stats.baseTokens) * 100))}%`
                          : '0%',
                    }}
                  />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              متن فارسی معمولاً حدود <strong className="text-slate-200">۱٫۸ تا ۲٫۴ برابر</strong>{' '}
              متن هم‌معنای انگلیسی توکن مصرف می‌کند؛ بنابراین کپی‌کردن فایل‌های خام حجیم فارسی خیلی
              سریع‌تر حافظه مدل را پر می‌کند.
            </p>
          </div>

          {/* Context Window Simulator */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                <Gauge className="h-4 w-4 text-sky-400" />
                <span>شبیه‌ساز پنجره حافظه (Context Window)</span>
              </span>
            </div>

            {/* 8K / 32K / 128K Switcher */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              {CONTEXT_SIZES.map((ctx) => {
                const active = ctx.id === contextId;
                return (
                  <button
                    key={ctx.id}
                    type="button"
                    onClick={() => setContextId(ctx.id)}
                    className={`rounded-lg py-1.5 px-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:text-slate-100 hover:bg-slate-900'
                    }`}
                  >
                    {ctx.label}
                  </button>
                );
              })}
            </div>

            {/* Simulate Pasting Large File Multiplier */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-300 tabular-nums">
                <span>شبیه‌سازی حجم فایل پیوست:</span>
                <span className="font-semibold text-cyan-300">
                  {simulatedMultiplier === 1
                    ? 'متن فعلی (۱ برابر)'
                    : `معادل ${toPersianDigits(simulatedMultiplier)} گزارش همزمان`}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={120}
                step={1}
                value={simulatedMultiplier}
                onChange={(e) => setSimulatedMultiplier(Number(e.target.value))}
                aria-label="شبیه‌سازی تعداد گزارش یا حجم فایل پیوست"
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            {/* Animated Fill Meter */}
            <div className="space-y-1.5 tabular-nums">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">
                  اشغال حافظه: <strong>{toPersianDigits(stats.totalSimulatedTokens)}</strong> از{' '}
                  {toPersianDigits(activeContext.limit)} توکن
                </span>
                <span
                  className={`font-extrabold ${
                    isDangerZone
                      ? 'text-rose-400'
                      : isWarningZone
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                  }`}
                >
                  {toPersianDigits(fillPercent)}٪
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isDangerZone
                      ? 'bg-gradient-to-l from-rose-500 to-amber-500'
                      : isWarningZone
                      ? 'bg-gradient-to-l from-amber-400 to-yellow-500'
                      : 'bg-gradient-to-l from-emerald-400 to-sky-400'
                  }`}
                  style={{ width: `${Math.max(fillPercent, stats.totalSimulatedTokens > 0 ? 3 : 0)}%` }}
                />
              </div>
            </div>

            {/* Executive Warning Banner */}
            <div
              className={`rounded-xl border p-3 flex items-start gap-2 text-[11px] leading-relaxed ${
                isDangerZone
                  ? 'bg-rose-950/45 border-rose-500/45 text-rose-100'
                  : isWarningZone
                  ? 'bg-amber-950/45 border-amber-500/45 text-amber-100'
                  : 'bg-slate-950/75 border-slate-800 text-slate-300'
              }`}
            >
              <AlertTriangle
                className={`h-4 w-4 shrink-0 mt-0.5 ${
                  isDangerZone
                    ? 'text-rose-400'
                    : isWarningZone
                    ? 'text-amber-400'
                    : 'text-sky-400'
                }`}
              />
              <span>
                {isDangerZone
                  ? 'هشدار بحرانی اشباع حافظه! در این حالت ردیف‌های میانی اکسل یا گزارش‌ها نادیده گرفته می‌شوند و احتمال توهم مدل (Hallucination) بسیار بالاست. فایل باید ابتدا با کد تمیز و بخش‌بندی شود.'
                  : isWarningZone
                  ? 'منطقه هشدار افت دقت: با پر شدن بیش از ۶۰٪ پنجره حافظه، تمرکز مدل روی داده‌های میانی کاهش می‌یابد. از ارسال خام فایل‌های چندصد صفحه‌ای خودداری کنید.'
                  : 'وضعیت بهینه: حجم متن در محدوده امن قرار دارد. برای آزمایش اثر تزریق فایل‌های حجیم بدون بخش‌بندی، اسلایدر بالا را حرکت دهید.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
