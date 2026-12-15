import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  Layers,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  SESSION1_ANONYMIZATION_EXAMPLES,
  SESSION1_RED_LINES,
  type CoreClusterId,
} from '../../data/curriculumContent';
import { CLUSTER_MAP, CORE_CLUSTER_IDS } from '../../data/seadulfOrg';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard } from '../../utils/clipboard';
import { NexusMiniAppSimulator } from '../session1/NexusMiniAppSimulator';
import { SeadulfSoftwareMap } from '../session1/SeadulfSoftwareMap';
import { BottleneckRoiWorkshop } from '../session1/BottleneckRoiWorkshop';

interface Session1WorkspaceProps {
  activeStep: 1 | 2;
  showTechnical: boolean;
}

export const Session1Workspace: React.FC<Session1WorkspaceProps> = ({
  activeStep,
  showTechnical,
}) => {
  const { currentUser, userCluster, instructorUnlockedForSession, instructorPreviewAsManager } =
    useLms();
  const { showToast } = useToast();

  const isMultiTableViewer =
    userCluster.id === 'it' ||
    ((currentUser?.role === 'instructor' || instructorUnlockedForSession) &&
      !instructorPreviewAsManager);

  const [selectedClusterTab, setSelectedClusterTab] = useState<CoreClusterId>(
    userCluster.id === 'it' ? 'blue' : userCluster.id
  );
  const [softwareMapOpen, setSoftwareMapOpen] = useState(false);
  const [showMasked, setShowMasked] = useState(true);
  const [otherExamplesOpen, setOtherExamplesOpen] = useState(false);
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  const activeClusterId: CoreClusterId =
    userCluster.id === 'it' ? selectedClusterTab : userCluster.id;

  const primaryExample =
    SESSION1_ANONYMIZATION_EXAMPLES.find((ex) => ex.clusterId === activeClusterId) ??
    SESSION1_ANONYMIZATION_EXAMPLES[0];
  const otherExamples = SESSION1_ANONYMIZATION_EXAMPLES.filter(
    (ex) => ex.clusterId !== activeClusterId
  );

  const handleCopySecurityChecklist = async () => {
    const text = `چک‌لیست ۱ صفحه‌ای امنیت و ۴ خط قرمز هوش مصنوعی — شرکت سی‌دلف\n${SESSION1_RED_LINES.map(
      (r) => `${r.num}. ${r.title}: ${r.detail}`
    ).join('\n')}`;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedChecklist(true);
      showToast('چک‌لیست ۴ خط قرمز امنیتی سی‌دلف کپی شد.', 'success');
      window.setTimeout(() => setCopiedChecklist(false), 1800);
    }
  };

  if (activeStep === 1) {
    return (
      <div className="space-y-8">
        {/* Executive Scope Banner (No Coding / No n8n for Managers) */}
        <div className="rounded-2xl border border-sky-500/25 bg-sky-950/15 p-6 space-y-2.5">
          <p className="text-xs font-semibold text-sky-400">
            قانون نخست این دوره برای مدیران میانی سی‌دلف
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-slate-50 leading-snug">
            شما قرار نیست کدنویسی کنید؛ قرار است مسئله واحد را دقیق تعریف و خروجی هوشمند را کنترل کنید
          </h2>
          <p className="text-[15px] text-slate-300 leading-7">
            در این ۴ روز کارگاهی (۸ جلسه)، یاد می‌گیرید روزانه با ابزارهای آماده و بدون ریسک امنیتی
            کارهای تکراری میز خود را سریع‌تر انجام دهید و در جلسه ۸ «بوم سفارش ابزار» را برای استقرار
            تخصصی تحویل واحد فناوری اطلاعات (IT) بدهید.
          </p>
        </div>

        {/* 1. Interactive Nexus Mini-App Simulator (Auto-selected to Manager Cluster) */}
        <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5 border-b border-slate-800/80 pb-4">
            <p className="text-xs font-semibold text-sky-400">دموی زنده (۱۰ دقیقه)</p>
            <h3 className="text-base sm:text-lg font-bold text-slate-50">
              یک ابزار استاندارد روی بستر نکسوس سی‌دلف چگونه کار می‌کند؟
            </h3>
            <p className="text-sm text-slate-400 leading-7">
              سناریوی میز خوشه‌ای شما به‌صورت خودکار انتخاب شده است؛ روی دکمه اجرا بزنید تا مراحل
              پردازش دقیق و توقف در دروازه تأیید انسانی را ببینید.
            </p>
          </div>

          <NexusMiniAppSimulator showTechnical={showTechnical} />
        </section>

        {/* 2. Four Red Lines Security Rules */}
        <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                <ShieldAlert className="h-4 w-4" />
                <span>الزامات غیرقابل مذاکره امنیتی سی‌دلف</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-50">
                ۴ خط قرمز استفاده از هوش مصنوعی در محیط کار
              </h3>
            </div>

            <button
              type="button"
              onClick={handleCopySecurityChecklist}
              className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-slate-700 bg-[#0B111E] hover:border-sky-400/50 px-3.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedChecklist ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-sky-400" />
                  <span>کپی چک‌لیست ۴ خط قرمز</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SESSION1_RED_LINES.map((rule) => (
              <div
                key={rule.num}
                className="rounded-xl border border-slate-800 bg-[#0B111E] p-5 space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  <span className="h-6 w-6 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-bold flex items-center justify-center shrink-0">
                    {rule.num}
                  </span>
                  <h4 className="text-sm font-bold text-slate-100 leading-snug">{rule.title}</h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-7">{rule.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Collapsible 14-Software Map (Clean Progressive Disclosure) */}
        <section className="exec-surface rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setSoftwareMapOpen((prev) => !prev)}
            aria-expanded={softwareMapOpen}
            className="w-full px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-slate-800/30 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-sky-400 shrink-0" />
              <div>
                <p className="text-sm font-bold text-slate-100">
                  نقشه ۱۴ سامانه واقعی سی‌دلف (۷ آنلاین در برابر ۷ آفلاین)
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  برای بررسی قانون کار با سامانه‌های آفلاین مثل تدبیر، پارسه و Axxon-net باز کنید.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
              <span>{softwareMapOpen ? 'بستن نقشه' : 'مشاهده نقشه'}</span>
              {softwareMapOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </button>

          {softwareMapOpen && (
            <div className="border-t border-slate-800/80 p-6">
              <SeadulfSoftwareMap showTechnical={showTechnical} />
            </div>
          )}
        </section>
      </div>
    );
  }

  // STEP 2: 30-Minute Hands-On Workshop (60-Sec Anonymization + Bottleneck Registration)
  const primaryCluster = CLUSTER_MAP[primaryExample.clusterId];

  return (
    <div className="space-y-8">
      {/* 1. Interactive 60-Second Anonymization Exercise (Auto-Filtered to User Cluster) */}
      <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>تمرین عملی اول (۱۰ دقیقه) · ناشناس‌سازی ۶۰ ثانیه‌ای</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-50">
              قبل و بعد از پاک‌سازی داده حساس در {primaryCluster.shortTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowMasked((prev) => !prev)}
            className="inline-flex items-center gap-2 h-9 rounded-xl border border-slate-700 bg-[#0B111E] hover:border-sky-400/50 px-3.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            {showMasked ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                <span>نمایش متن خام (غیرمجاز)</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-emerald-400" />
                <span>اعمال ناشناس‌سازی ۶۰ ثانیه‌ای</span>
              </>
            )}
          </button>
        </div>

        {/* Instructor / IT 4-table switcher */}
        {isMultiTableViewer && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {CORE_CLUSTER_IDS.map((cid) => {
              const c = CLUSTER_MAP[cid];
              const active = selectedClusterTab === cid;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setSelectedClusterTab(cid)}
                  className={`rounded-xl border px-3 py-2 text-right text-xs transition-colors cursor-pointer flex items-center gap-2 ${
                    active
                      ? `${c.bgTintClass} ${c.borderClass} ${c.textClass} font-bold`
                      : 'bg-[#0B111E] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: c.hexColor }}
                  />
                  <span className="truncate">{c.badgeText}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-200">{primaryExample.title}</p>

          <div
            className={`rounded-xl border p-5 space-y-2 transition-colors ${
              showMasked
                ? 'bg-emerald-950/20 border-emerald-500/35'
                : 'bg-rose-950/20 border-rose-500/35'
            }`}
          >
            <p
              className={`text-xs font-bold ${
                showMasked ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {showMasked
                ? 'نسخه ایمن و ناشناس‌شده (مجاز برای ورود به ابزار هوش مصنوعی):'
                : 'متن خام سازمانی (هرگز نباید به این شکل در چت‌بات عمومی وارد شود):'}
            </p>
            <p className="text-sm sm:text-[15px] text-slate-100 leading-8">
              {showMasked ? primaryExample.maskedText : primaryExample.rawText}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400 font-medium">تغییرات اعمال‌شده:</span>
            {primaryExample.changedItems.map((chg) => (
              <span
                key={chg}
                className="rounded-lg bg-[#0B111E] border border-slate-800 px-3 py-1 text-slate-200"
              >
                {chg}
              </span>
            ))}
          </div>
        </div>

        {/* Collapsible Other 3 Tables for Regular Managers */}
        {!isMultiTableViewer && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setOtherExamplesOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              <span>
                {otherExamplesOpen
                  ? 'بستن نمونه‌های ۳ میز دیگر'
                  : 'مشاهده نمونه ناشناس‌سازی ۳ میز دیگر'}
              </span>
              {otherExamplesOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {otherExamplesOpen && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                {otherExamples.map((ex) => {
                  const c = CLUSTER_MAP[ex.clusterId];
                  return (
                    <div
                      key={ex.clusterId}
                      className="rounded-xl border border-slate-800 bg-[#0B111E] p-4 space-y-2 text-xs"
                    >
                      <span className={`font-semibold ${c.textClass}`}>{c.badgeText}</span>
                      <p className="font-bold text-slate-200">{ex.title}</p>
                      <p className="text-emerald-200/90 leading-6">{ex.maskedText}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Interactive Bottleneck Registration & ROI Calculator */}
      <section className="exec-surface rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="space-y-1 border-b border-slate-800/80 pb-4">
          <p className="text-xs font-semibold text-sky-400">تمرین عملی دوم (۲۰ دقیقه)</p>
          <h2 className="text-base sm:text-lg font-bold text-slate-50">
            ثبت گلوگاه تکراری واحد شما و محاسبه صرفه‌جویی سالانه (ROI)
          </h2>
          <p className="text-sm text-slate-400 leading-7">
            پرتکرارترین گزارش یا کار اداری واحدتان را ثبت کنید تا در جلسه ۸ به بوم سفارش رسمی برای
            واحد IT تبدیل شود.
          </p>
        </div>

        <BottleneckRoiWorkshop />
      </section>
    </div>
  );
};
