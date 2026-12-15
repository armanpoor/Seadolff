import React from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { GlossaryTerm } from './GlossaryTerm';
import { SeadulfSoftwareMap } from './SeadulfSoftwareMap';
import { SecurityGovernanceBoard } from './SecurityGovernanceBoard';
import { TechnicalDeepDivePanel } from './TechnicalDeepDivePanel';
import { toPersianDigits } from '../../utils/persian';

interface Module3SystemsAndSecurityProps {
  showTechnical: boolean;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

export const Module3SystemsAndSecurity: React.FC<Module3SystemsAndSecurityProps> = ({
  showTechnical,
  isCompleted,
  onToggleComplete,
}) => {
  return (
    <section id="module-3" className="scroll-mt-32 glass-surface rounded-2xl p-5 sm:p-7 space-y-8">
      {/* Module Header */}
      <div className="space-y-2.5 border-b border-slate-800/90 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400 tabular-nums">
            <span className="font-bold text-sky-400">ماژول {toPersianDigits(3)}</span>
            <span aria-hidden="true">·</span>
            <span>مدت: {toPersianDigits(35)} دقیقه</span>
            <span aria-hidden="true">·</span>
            <span>۱۴ سامانه واقعی سی‌دلف و حکمرانی داده</span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>تکمیل شده</span>
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-50 leading-relaxed">
          نقشه کامل نرم‌افزارهای واقعی سی‌دلف (آنلاین در برابر آفلاین) + خطوط قرمز و اصول هشت‌گانه
          حکمرانی داده
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-7">
          هوشمندسازی در سی‌دلف به معنای تعویض نرم‌افزارهای کلیدی نیست؛ بلکه به معنای شناخت دقیق مرز
          میان <strong className="text-sky-300">۷ سامانه تحت وب</strong> (قابل اتصال با{' '}
          <GlossaryTerm term="API" /> و <GlossaryTerm term="Webhook" /> توسط واحد IT) و{' '}
          <strong className="text-amber-300">۷ سامانه داخلی و آفلاین</strong> (پردازش امن روی خروجی
          اکسل/PDF ناشناس‌شده) است. از فیلتر واحد سازمانی پایین استفاده کنید تا دقیقاً سامانه‌های
          واحد خودتان را ببینید.
        </p>
      </div>

      {/* Interactive 14-System Map */}
      <SeadulfSoftwareMap showTechnical={showTechnical} />

      {/* Security Red Lines & 8 Principles Board */}
      <div className="pt-4 border-t border-slate-800/80">
        <SecurityGovernanceBoard />
      </div>

      {/* Technical Deep-Dive Panel for Module 3 */}
      <TechnicalDeepDivePanel
        visible={showTechnical}
        subtitle="الزامات معماری شبکه، امنیت انتقال داده، کنترل دسترسی و ممیزی برای استقرار رسمی ابزارهای هوشمند توسط واحد IT سی‌دلف:"
        points={[
          {
            heading: 'جداسازی شبکه (Air-Gapped vs Web Zones)',
            body: 'سامانه‌های تدبیر، پارسه و Axxon-net باید در VLAN ایزوله و کاملاً قطع از اینترنت باقی بمانند. تبادل داده برای ابزارهای هوشمند صرفاً از طریق منطقه امن واسط (File-Drop / Staging ETL) پس از اسکن و Masking انجام می‌شود.',
          },
          {
            heading: 'الگوی امن File-Drop / ETL و پیاده‌سازی RBAC',
            body: 'فایل خروجی اکسل با اسکریپت محلی پیش‌پردازش شده، فیلدهای PII/محرمانه هش یا کدگذاری می‌شوند و دسترسی هر کاربر در نکسوس از طریق Role Claims و Row-Level Security (RBAC) محدود به واحد خودش می‌گردد.',
          },
          {
            heading: 'ساختار لاگ Audit Trail و سیاست Zero-Training API',
            body: 'تمامی تعاملات با LLM باید از طریق API تجاری دارای قرارداد Zero Data Retention (عدم ذخیره و عدم آموزش مدل روی درخواست‌ها) عبور کند و هر خروجی با شناسه کاربری، هش فایل مبدأ و زمان تأیید انسانی لاگ شود.',
          },
        ]}
        codeTitle="نمونه اسکیمای جدول Audit Trail پیشنهادی واحد IT"
        codeSnippet={`CREATE TABLE nexus_ai_audit_trail (
  audit_id UUID PRIMARY KEY,
  unit_id TEXT NOT NULL,            -- e.g. 'finance_acc', 'reefer_site'
  source_system TEXT NOT NULL,      -- 'tadbir_xlsx' | 'smartec_api' | 'parseh_xlsx'
  source_file_sha256 TEXT NOT NULL,
  pii_masked BOOLEAN NOT NULL DEFAULT TRUE,
  approved_by_user_id TEXT NOT NULL,
  approved_at TIMESTAMPTZ NOT NULL,
  referenced_rows JSONB NOT NULL    -- e.g. [114, 267, 411]
);`}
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
              <span>تکمیل شده ✓ (ماژول ۳ در کارنامه شما ثبت شد)</span>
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
