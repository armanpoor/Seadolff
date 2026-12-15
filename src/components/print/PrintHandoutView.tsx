import React, { useEffect, useRef } from 'react';
import { BrandLogos } from '../BrandLogos';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { COURSE_INFO, SOFTWARE_SYSTEMS } from '../../data/seadulfOrg';
import { formatPersianDate, toPersianDigits } from '../../utils/persian';
import { REPORTING_LAYERS } from '../session1/SixLayerReportingDiagram';
import { AI_ECOSYSTEM_LAYERS } from '../session1/Module2Mindset';
import { GOVERNANCE_PRINCIPLES } from '../session1/SecurityGovernanceBoard';
import {
  AUDIO_MINUTES_MASTER_PROMPT,
  DEPARTMENT_PROMPT_BANK,
} from '../session2/session2Data';

export const PrintHandoutView: React.FC = () => {
  const {
    currentUser,
    sessions,
    settings,
    handoutPrintSession,
    clearHandoutPrint,
  } = useLms();
  const { showToast } = useToast();
  const printingTriggeredRef = useRef<number | null>(null);

  useEffect(() => {
    if (handoutPrintSession === null) {
      printingTriggeredRef.current = null;
      document.body.classList.remove('print-target-handout');
      return;
    }

    if (printingTriggeredRef.current === handoutPrintSession) return;
    printingTriggeredRef.current = handoutPrintSession;

    document.body.classList.remove('print-target-certificate', 'print-target-report-card');
    document.body.classList.add('print-target-handout');

    showToast(
      'آماده ذخیره PDF — در پنجره چاپ گزینه Save as PDF (سایز A4 عمودی) را انتخاب کنید.',
      'info'
    );

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove('print-target-handout');
      printingTriggeredRef.current = null;
      clearHandoutPrint();
    };

    const onAfterPrint = () => cleanup();
    window.addEventListener('afterprint', onAfterPrint);

    const printTimer = window.setTimeout(() => {
      window.requestAnimationFrame(() => {
        try {
          window.print();
        } catch {
          cleanup();
        }
      });
    }, 180);

    // Safe fallback cleanup if browser/environment suppresses afterprint
    const fallbackTimer = window.setTimeout(cleanup, 60000);

    return () => {
      window.removeEventListener('afterprint', onAfterPrint);
      window.clearTimeout(printTimer);
      window.clearTimeout(fallbackTimer);
      document.body.classList.remove('print-target-handout');
    };
  }, [handoutPrintSession, clearHandoutPrint, showToast]);

  const targetSessionNum = handoutPrintSession ?? 1;
  const sessionObj = sessions.find((s) => s.session_number === targetSessionNum);
  const todayLabel = formatPersianDate(new Date().toISOString());

  return (
    <div
      id="print-handout-root"
      dir="rtl"
      className="print-only-container bg-white text-[#0F172A] text-[11pt] leading-relaxed"
    >
      {/* Print Header Banner */}
      <header className="border-b-2 border-[#0284C7] pb-4 mb-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <BrandLogos variant="compact" customLogos={settings.custom_logos} />
          <div className="text-left text-[9.5pt] text-[#334155] tabular-nums">
            <p className="font-bold text-[#0F172A]">{COURSE_INFO.client}</p>
            <p>تاریخ چاپ جزوه: {todayLabel}</p>
            {currentUser && (
              <p>
                مدیر: {currentUser.full_name} ({currentUser.department_name})
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-[10pt] font-bold text-[#0284C7]">
            جزوه خلاصه اجرایی و کارگاهی — {COURSE_INFO.organizerAndInstructor} | {COURSE_INFO.supporter}
          </p>
          <h1 className="text-[16pt] font-extrabold text-[#0F172A] leading-snug">
            {targetSessionNum === 1
              ? 'جلسه اول: چشم‌انداز نکسوس، نظام گزارش‌دهی ۶ لایه، نقشه ۱۴ سامانه و اصول هشت‌گانه حکمرانی داده'
              : targetSessionNum === 2
              ? 'جلسه دوم: مهندسی پرامپت مدیریتی (R-C-T-F)، اتوماسیون صورت‌جلسات، دستیار صوتی IVA و بانک ۱۰ پرامپت سی‌دلف'
              : `جلسه ${toPersianDigits(targetSessionNum)}: ${sessionObj?.title ?? ''}`}
          </h1>
          <p className="text-[9.5pt] text-[#475569]">
            {COURSE_INFO.courseTitle} · {COURSE_INFO.durationLabel}
          </p>
        </div>
      </header>

      {targetSessionNum === 1 ? (
        <div className="space-y-5">
          {/* 1. Core Philosophy & Nexus Destination */}
          <section className="print-avoid-break rounded-lg border border-[#CBD5E1] p-3.5 space-y-2">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۱. مقصد نهایی دوره در نکسوس (Nexus) و منشور مدیریت تغییر
            </h2>
            <p className="text-[10pt] text-[#1E293B]">
              <strong>پیام کلیدی جلسه ۱:</strong> مدیران میانی سی‌دلف قرار نیست برنامه‌نویس شوند؛
              کافی است مسئله و گلوگاه واحد را دقیق تعریف کنند و در جلسه ۸ «بوم سفارش ابزار» را برای
              ممیزی و استقرار روی میز کار رسمی <strong>نکسوس (Nexus)</strong> تحویل واحد فناوری
              اطلاعات (IT) بدهند.
            </p>
            <p className="text-[10pt] text-[#1E293B]">
              <strong>منشور آرامش شغلی تیم‌ها:</strong> هوش مصنوعی در سی‌دلف ابزار حذف کارهای
              فرسایشی، تایپ تکراری و مغایرت‌گیری دستی است؛ هرگز جایگزین نیروی انسانی و هرگز ابزار
              مچ‌گیری نیست. تصمیم‌گیری نهایی همواره با دروازه <strong>تأیید انسانی (Human-in-the-Loop)</strong>{' '}
              انجام می‌شود.
            </p>
          </section>

          {/* 2. 6-Layer Reporting Hierarchy */}
          <section className="space-y-2">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۲. نظام گزارش‌دهی هوشمند ۶ لایه سی‌دلف (از کارشناس تا هیئت‌مدیره)
            </h2>
            <table className="w-full border-collapse border border-[#CBD5E1] text-[9pt]">
              <thead>
                <tr className="bg-[#F1F5F9] text-[#0F172A]">
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">لایه</th>
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">نقش سازمانی</th>
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">ورودی لایه</th>
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">نقش هوش مصنوعی</th>
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">تأیید انسانی و خروجی</th>
                </tr>
              </thead>
              <tbody>
                {REPORTING_LAYERS.map((layer) => (
                  <tr key={layer.level} className="print-avoid-break">
                    <td className="border border-[#CBD5E1] px-2 py-1.5 font-bold tabular-nums">
                      {toPersianDigits(layer.level)}
                    </td>
                    <td className="border border-[#CBD5E1] px-2 py-1.5 font-bold">
                      {layer.roleTitle}
                    </td>
                    <td className="border border-[#CBD5E1] px-2 py-1.5">{layer.inputDesc}</td>
                    <td className="border border-[#CBD5E1] px-2 py-1.5">{layer.aiRoleDesc}</td>
                    <td className="border border-[#CBD5E1] px-2 py-1.5 font-medium">
                      {layer.humanControlAndOutput}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* 3. 6-Layer AI Ecosystem & Excel vs LLM Golden Rule */}
          <section className="print-avoid-break space-y-2.5">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۳. نقشه ۶ لایه اکوسیستم AI و قانون طلایی تفکیک محاسبات Excel از LLM
            </h2>
            <div className="grid grid-cols-2 gap-2 text-[9pt]">
              {AI_ECOSYSTEM_LAYERS.map((layer) => (
                <div
                  key={layer.order}
                  className="rounded border border-[#CBD5E1] p-2.5 space-y-0.5"
                >
                  <p className="font-bold text-[#0F172A]">
                    لایه {toPersianDigits(layer.order)}: {layer.title} ({layer.englishName})
                  </p>
                  <p className="text-[#0369A1] font-medium">{layer.metaphor}</p>
                  <p className="text-[#334155]">{layer.seadulfRole}</p>
                </div>
              ))}
            </div>
            <div className="rounded border-2 border-[#D97706] bg-[#FFFBEB] p-3 text-[9.5pt] text-[#0F172A]">
              <strong>قانون طلایی شماره ۱ پیشگیری از خطا و توهم:</strong> محاسبات دقیق مالی، حسابداری
              و جدولی Excel هرگز نباید به حدس مدل زبانی سپرده شود؛ اپلیکیشن ابتدا اعداد را با کد
              قطعی پردازش می‌کند (با ارجاع Audit Trail به شماره سند و ردیف فایل) و سپس LLM تحلیل
              کیفی و نگارش گزارش را انجام می‌دهد. همچنین متن فارسی حدود ۲ برابر انگلیسی توکن مصرف
              می‌کند؛ از ارسال فایل خام حجیم بدون بخش‌بندی خودداری کنید.
            </div>
          </section>

          {/* 4. 14 Software Systems Boundary Table */}
          <section className="space-y-2 print-page-break">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۴. مرزبندی ۱۴ سامانه واقعی شرکت سی‌دلف (تحت وب در برابر آفلاین/داخلی)
            </h2>
            <table className="w-full border-collapse border border-[#CBD5E1] text-[8.8pt]">
              <thead>
                <tr className="bg-[#F1F5F9] text-[#0F172A]">
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">#</th>
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">نام سامانه</th>
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">وضعیت شبکه</th>
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">الگوی مجاز هوشمندسازی</th>
                  <th className="border border-[#CBD5E1] px-2 py-1.5 text-right">خط قرمز امنیتی</th>
                </tr>
              </thead>
              <tbody>
                {SOFTWARE_SYSTEMS.map((sw, idx) => (
                  <tr key={sw.id} className="print-avoid-break">
                    <td className="border border-[#CBD5E1] px-2 py-1 tabular-nums font-bold">
                      {toPersianDigits(idx + 1)}
                    </td>
                    <td className="border border-[#CBD5E1] px-2 py-1 font-bold">{sw.name}</td>
                    <td className="border border-[#CBD5E1] px-2 py-1 font-semibold whitespace-nowrap">
                      {sw.category === 'online' ? 'تحت وب' : 'آفلاین / داخلی'}
                    </td>
                    <td className="border border-[#CBD5E1] px-2 py-1">{sw.integrationPattern}</td>
                    <td className="border border-[#CBD5E1] px-2 py-1">{sw.securityNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* 5. Red Line #1 & 8 Data Governance Rules */}
          <section className="space-y-2.5">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۵. خط قرمز مطلق پیام‌رسان‌ها و اصول هشت‌گانه حکمرانی داده در سی‌دلف
            </h2>
            <div className="print-avoid-break rounded border-2 border-[#DC2626] bg-[#FEF2F2] p-3 text-[9.5pt] text-[#0F172A]">
              <strong>خط قرمز شماره ۱ (بدون استثنا در ۲۳ واحد):</strong> تشکیل گروه کاری یا ارسال
              فایل‌های عملیاتی، مالی و چک‌لیست‌ها در پیام‌رسان‌های عمومی (خارجی یا داخلی) اکیداً
              ممنوع است. تنها بستر رسمی و مجاز ارتباطات و تبادل فایل،{' '}
              <strong>پلتفرم امن سازمانی نکسوس (Nexus)</strong> است.
            </div>
            <div className="grid grid-cols-2 gap-2 text-[9pt]">
              {GOVERNANCE_PRINCIPLES.map((item) => (
                <div
                  key={item.number}
                  className="print-avoid-break rounded border border-[#CBD5E1] p-2.5 space-y-1"
                >
                  <p className="font-bold text-[#0F172A]">
                    اصل {toPersianDigits(item.number)}: {item.title}
                  </p>
                  <p className="text-[#334155]">{item.description}</p>
                  <p className="text-[#0369A1] font-semibold">ضابطه: {item.seadulfRule}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Bottleneck ROI Worksheet */}
          <section className="print-avoid-break rounded-lg border border-[#CBD5E1] p-3.5 space-y-2">
            <h2 className="text-[11.5pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۶. کاربرگ ثبت اولین گلوگاه واحد و محاسبه صرفه‌جویی سالانه (ROI)
            </h2>
            <p className="text-[9.5pt] text-[#334155]">
              <strong>فرمول:</strong> (میانگین دقیقه هر بار اجرا × تعداد تکرار سالانه [روزانه ۲۵۰ /
              هفتگی ۵۰ / ماهانه ۱۲] ÷ ۶۰) × ۷۰٪ صرفه‌جویی هوشمندسازی (حفظ ۳۰٪ برای تأیید انسانی)
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1 text-[9.5pt]">
              <div className="border border-dashed border-[#94A3B8] rounded p-2.5">
                نام فرآیند تکراری واحد: ..................................................
              </div>
              <div className="border border-dashed border-[#94A3B8] rounded p-2.5">
                سامانه‌های درگیر و ستون‌های نیازمند ناشناس‌سازی: ..........................
              </div>
            </div>
          </section>
        </div>
      ) : targetSessionNum === 2 ? (
        <div className="space-y-5">
          {/* 1. R-C-T-F Formula */}
          <section className="print-avoid-break space-y-2.5">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۱. فرمول طلایی پرامپت‌نویسی مدیریتی (R-C-T-F) و تکنیک‌های تکمیلی
            </h2>
            <div className="grid grid-cols-2 gap-2.5 text-[9.5pt]">
              <div className="rounded border border-[#CBD5E1] p-2.5">
                <strong>[R] نقش (Role):</strong> تعیین جایگاه دقیق تخصصی مدیر/کارشناس واحد برای
                تنظیم لحن و اولویت تصمیم‌گیری.
              </div>
              <div className="rounded border border-[#CBD5E1] p-2.5">
                <strong>[C] زمینه و داده (Context):</strong> بیان واحد، سامانه مبدأ (اسمارتک،
                تدبیر، پارسه، کسرا...) و مخاطب خروجی در نظام ۶ لایه.
              </div>
              <div className="rounded border border-[#CBD5E1] p-2.5">
                <strong>[T] وظیفه و خط قرمز ضدتوهم (Task):</strong> گام‌به‌گام با دستور صریح «اگر
                عددی در متن نبود حدس نزن و بنویس نامشخص».
              </div>
              <div className="rounded border border-[#CBD5E1] p-2.5">
                <strong>[F] قالب خروجی (Format):</strong> جدول مقایسه‌ای، چک‌لیست @واحد نکسوس،
                نامه رسمی اداری یا ایمیل دوزبانه.
              </div>
            </div>
            <p className="text-[9.5pt] text-[#1E293B]">
              <strong>تکنیک‌های حرفه‌ای:</strong> استفاده از <strong>Few-shot</strong> (ارائه ۱ تا ۲
              نمونه قالب) برای تثبیت لحن سی‌دلف و <strong>Multi-step</strong> (گام ۱ استخراج ◀ گام ۲
              مغایرت/ریسک ◀ گام ۳ خلاصه) برای حذف خطا در اسناد طولانی.
            </p>
          </section>

          {/* 2. Audio-to-Minutes & Master Prompt */}
          <section className="print-avoid-break space-y-2">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۲. خط لوله تبدیل ویس جلسات به صورت‌جلسه رسمی و وظایف نکسوس
            </h2>
            <p className="text-[9.5pt] text-[#1E293B]">
              <strong>۴ گام اجرا:</strong> ۱) ضبط صوت جلسه ← ۲) تبدیل گفتار فارسی به متن (ASR) ←
              ۳) ناشناس‌سازی و پردازش با مستر پرامپت R-C-T-F ← ۴) تأیید انسانی مدیر جلسه و درج
              مصوبات با تگ @واحد در کارتابل <strong>نکسوس (Nexus)</strong>.
            </p>
            <div className="rounded border border-[#CBD5E1] bg-[#F8FAFC] p-3">
              <p className="text-[9.5pt] font-bold text-[#0369A1] mb-1">
                متن کامل مستر پرامپت صورت‌جلسه و وظایف نکسوس:
              </p>
              <pre className="whitespace-pre-wrap font-sans text-[8.8pt] leading-relaxed text-[#0F172A]">
                {AUDIO_MINUTES_MASTER_PROMPT}
              </pre>
            </div>
          </section>

          {/* 3. Voice AI IVA Anatomy & Red Lines */}
          <section className="print-avoid-break space-y-2">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۳. دستیار صوتی پاسخگویی تلفنی هوشمند (الگوی IVA) و ۴ خط قرمز آن در سی‌دلف
            </h2>
            <p className="text-[9.5pt] text-[#1E293B]">
              <strong>کالبدشکافی ۴ مرحله‌ای:</strong> ۱) شنیدن صدای تماس‌گیرنده (ASR) ← ۲) درک نیت و
              استخراج شماره کانتینر/بارنامه (NLU) ← ۳) استعلام لحظه‌ای Read-Only از اسمارتک یا
              پایگاه دانش ← ۴) پاسخ فارسی طبیعی (TTS) یا انتقال فوری به کارشناس انسانی.
            </p>
            <div className="grid grid-cols-2 gap-2 text-[9pt]">
              <div className="rounded border border-[#CBD5E1] p-2">
                <strong>۱. دسترسی صرفاً خواندنی (Read-Only):</strong> عدم صدور مجوز خروج یا ویرایش
                مالی توسط ربات صوتی.
              </div>
              <div className="rounded border-2 border-[#DC2626] bg-[#FEF2F2] p-2">
                <strong>۲. خط قرمز اضطراری HSED:</strong> شنیدن واژگان حادثه، نشتی یا آلارم یخچالی
                باعث ارجاع فوری (&lt; ۲ ثانیه) به اتاق کنترل می‌شود.
              </div>
              <div className="rounded border border-[#CBD5E1] p-2">
                <strong>۳. حفاظت PII:</strong> احراز کد پیگیری پیش از اعلام جزئیات و عدم پخش ارقام
                حساس پرسنلی.
              </div>
              <div className="rounded border border-[#CBD5E1] p-2">
                <strong>۴. ردپای ممیزی (Audit Trail):</strong> ثبت متن مکالمه، زمان و نتیجه استعلام
                برای کنترل کیفیت IT.
              </div>
            </div>
          </section>

          {/* 4. All 10 Unabridged Seadulf Prompts */}
          <section className="space-y-3 print-page-break">
            <h2 className="text-[12pt] font-extrabold text-[#0F172A] border-b border-[#0284C7]/40 pb-1">
              ۴. بانک کامل ۱۰ پرامپت طلایی تمام واحدهای سی‌دلف (R-C-T-F کامل و آماده استفاده)
            </h2>
            <div className="space-y-3">
              {DEPARTMENT_PROMPT_BANK.map((card) => (
                <article
                  key={card.id}
                  className="print-avoid-break rounded-lg border border-[#CBD5E1] p-3 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-1">
                    <h3 className="text-[10pt] font-extrabold text-[#0F172A]">
                      پرامپت {toPersianDigits(card.order)} از ۱۰: {card.title}
                    </h3>
                    <span className="text-[8.5pt] font-bold text-[#0369A1]">
                      {card.unitName} · {card.softwareNames.join('، ')}
                    </span>
                  </div>
                  <p className="text-[8.8pt] text-[#9A3412] bg-[#FFF7ED] border border-[#FED7AA] rounded px-2 py-1">
                    <strong>الزام ناشناس‌سازی:</strong> {card.anonymizationRule}
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-[8.5pt] leading-relaxed text-[#1E293B]">
                    {card.fullPrompt}
                  </pre>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className="rounded-lg border border-[#CBD5E1] p-4 space-y-2">
          <h2 className="text-[12pt] font-bold">{sessionObj?.title}</h2>
          <p className="text-[10pt]">{sessionObj?.summary}</p>
        </section>
      )}

      {/* Print Footer */}
      <footer className="mt-6 pt-3 border-t border-[#CBD5E1] flex items-center justify-between text-[8.5pt] text-[#475569]">
        <span>
          {COURSE_INFO.organizerAndInstructor} | {COURSE_INFO.supporter}
        </span>
        <span>ویژه مدیران {COURSE_INFO.client}</span>
      </footer>
    </div>
  );
};
