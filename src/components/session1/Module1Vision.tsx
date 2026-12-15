import React from 'react';
import { CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { GlossaryTerm } from './GlossaryTerm';
import { NexusMiniAppSimulator } from './NexusMiniAppSimulator';
import { TechnicalDeepDivePanel } from './TechnicalDeepDivePanel';
import { toPersianDigits } from '../../utils/persian';

interface Module1VisionProps {
  showTechnical: boolean;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

export const Module1Vision: React.FC<Module1VisionProps> = ({
  showTechnical,
  isCompleted,
  onToggleComplete,
}) => {
  return (
    <section id="module-1" className="scroll-mt-32 glass-surface rounded-2xl p-5 sm:p-7 space-y-6">
      {/* Module Header */}
      <div className="space-y-2.5 border-b border-slate-800/90 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400 tabular-nums">
            <span className="font-bold text-sky-400">ماژول {toPersianDigits(1)} (شوک مثبت)</span>
            <span aria-hidden="true">·</span>
            <span>مدت: {toPersianDigits(20)} دقیقه</span>
            <span aria-hidden="true">·</span>
            <span>شبیه‌ساز زنده میز کار نکسوس</span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-50 leading-relaxed">
          در پایان جلسه هشتم چه چیزی روی میز کار شما در نکسوس خواهد بود؟
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-7">
          به‌جای شروع دوره با تئوری‌های خشک، در همان ۲۰ دقیقه اول تصویر دقیق مقصد را ببینید و لمس
          کنید. پایین‌تر، نمونه تعاملی یک مینی‌اپلیکیشن اختصاصی روی{' '}
          <strong className="text-sky-300">پلتفرم امن سازمانی نکسوس (Nexus)</strong> قرار دارد. یکی
          از ۴ سناریوی واقعی شرکت سی‌دلف را انتخاب کنید، دکمه اجرا را بزنید و ببینید چطور یک گزارش
          ۶۰ دقیقه‌ای در کمتر از ۵ ثانیه با حفظ{' '}
          <GlossaryTerm term="Audit Trail" label="ردپای ممیزی (Audit Trail)" /> و{' '}
          <GlossaryTerm term="Human-in-the-Loop" label="تأیید انسانی (Human-in-the-Loop)" /> آماده
          می‌شود.
        </p>
      </div>

      {/* Interactive Simulator */}
      <NexusMiniAppSimulator showTechnical={showTechnical} />

      {/* Highlighted Key Message Banner directly below simulator */}
      <div className="rounded-2xl bg-gradient-to-l from-sky-950/70 via-slate-900/90 to-cyan-950/60 border border-sky-400/40 p-5 sm:p-6 flex items-start gap-3.5">
        <div className="rounded-xl bg-sky-500/15 border border-sky-400/30 p-2.5 text-sky-300 shrink-0 mt-0.5">
          <Compass className="h-5 w-5" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-sky-300">پیام کلیدی ماژول اول</p>
          <p className="text-sm sm:text-base font-bold text-slate-50 leading-relaxed">
            «شما قرار نیست برنامه‌نویس شوید؛ کافی است نیاز واحد خود را شفاف تعریف کنید تا هوش مصنوعی
            کدنویسی آن را انجام دهد و با تأیید واحد IT به میز کار اختصاصی شما در نکسوس اضافه شود.»
          </p>
        </div>
      </div>

      {/* Technical Deep-Dive Panel (visible in Technical Track) */}
      <TechnicalDeepDivePanel
        visible={showTechnical}
        subtitle="جزئیات اتصال ایمن مینی‌اپلیکیشن‌های اختصاصی واحدها به بستر سازمانی نکسوس در پایان فاز ۲ دوره:"
        points={[
          {
            heading: 'ساختار JSON و Webhook اتصال به نکسوس',
            body: 'خروجی هر ابزار پس از پردازش ساختاریافته، در قالب یک Payload استاندارد JSON (شامل شناسه واحد، جدول KPI، آرایه هشدارها و شناسه ردیف‌های مبدأ) از طریق Webhook داخلی به کانال یا کارتابل مجاز نکسوس ارسال می‌شود.',
          },
          {
            heading: 'احراز هویت REST/Webhook و کلیدهای سرویس',
            body: 'تمامی فراخوانی‌ها با توکن Service Account دارای امضای HMAC یا Bearer Token سمت سرور انجام می‌شوند. کلیدهای API هرگز در مرورگر کاربر (Client-side) قرار نمی‌گیرند و در Gateway واحد IT نگهداری می‌شوند.',
          },
          {
            heading: 'تفکیک Prototype از Production',
            body: 'اپلیکیشن‌های ساخته‌شده توسط مدیران در جلسات ۵ و ۶ صرفاً نمونه اولیه (Prototype) با داده‌های تمرینی/ناشناس‌شده هستند؛ انتقال به محیط عملیاتی تنها پس از کدریویو، اعمال RBAC و تأیید واحد IT انجام می‌شود.',
          },
        ]}
        codeTitle="نمونه هدر امنیتی و امضای فراخوانی Webhook داخلی نکسوس"
        codeSnippet={`POST /api/v1/nexus/workspaces/{unit_id}/cards HTTP/1.1
Host: nexus.seadulf.local
Authorization: Bearer <IT_MANAGED_SERVICE_TOKEN>
X-Seadulf-Signature: sha256=<HMAC_PAYLOAD_DIGEST>
X-Seadulf-RBAC-Scope: unit:finance_acc:write
Content-Type: application/json`}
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
              <span>تکمیل شده ✓ (ماژول ۱ در کارنامه شما ثبت شد)</span>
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
