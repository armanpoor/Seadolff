import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import { CLUSTER_MAP, CORE_CLUSTER_IDS } from '../../data/seadulfOrg';
import type { ClusterExerciseItem, CoreClusterId } from '../../data/curriculumContent';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard } from '../../utils/clipboard';

interface ClusterWorkshopSelectorProps {
  exercises: ClusterExerciseItem[];
  sectionTitle?: string;
  sectionSubtitle?: string;
}

const ExerciseCard: React.FC<{
  item: ClusterExerciseItem;
  isPrimary?: boolean;
}> = ({ item, isPrimary = false }) => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const cluster = CLUSTER_MAP[item.clusterId];

  const handleCopy = async () => {
    const ok = await copyToClipboard(item.readyPrompt);
    if (ok) {
      setCopied(true);
      showToast(`پرامپت آماده «${cluster.shortTitle}» کپی شد.`, 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      showToast('دسترسی به کلیپ‌بورد مسدود است؛ لطفاً متن را دستی کپی کنید.', 'warning');
    }
  };

  return (
    <article
      className={`rounded-2xl border p-5 sm:p-6 space-y-5 transition-colors ${
        isPrimary
          ? `${cluster.bgTintClass} ${cluster.borderClass}`
          : 'bg-[#0B111E] border-slate-800'
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-semibold ${cluster.bgTintClass} ${cluster.borderClass} ${cluster.textClass}`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: cluster.hexColor }}
              />
              <span>{cluster.badgeText}</span>
            </span>
            <span className="text-slate-400">· {item.systems}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-50 leading-relaxed">
            {item.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              <span>کپی شد</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>کپی پرامپت آماده میز</span>
            </>
          )}
        </button>
      </div>

      {/* Scenario & Sample Input */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
        <div className="rounded-xl bg-[#090E1A]/80 border border-slate-800/90 p-4 space-y-1.5">
          <p className="text-xs font-semibold text-sky-400">سناریوی واقعی کارگاهی</p>
          <p className="text-slate-200 leading-7 text-[14px]">{item.scenario}</p>
        </div>

        <div className="rounded-xl bg-[#090E1A]/80 border border-slate-800/90 p-4 space-y-1.5">
          <p className="text-xs font-semibold text-cyan-300">نمونه ورودی ناشناس‌شده</p>
          <p className="text-slate-300 leading-7 text-[13px]">{item.inputSample}</p>
        </div>
      </div>

      {/* Copyable Prompt Body */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-200">
            پرامپت استاندارد آماده اجرا (با گارد ضدتوهم)
          </span>
          <span>قابل کپی مستقیم در ابزار هوش مصنوعی</span>
        </div>
        <pre className="whitespace-pre-wrap font-sans text-[13px] sm:text-sm text-slate-100 leading-7 rounded-xl bg-[#090E1A] border border-slate-800 p-4 sm:p-5">
          {item.readyPrompt}
        </pre>
      </div>

      {/* Expected Outcome + Security Reminder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl bg-emerald-950/25 border border-emerald-500/30 p-3.5 flex items-start gap-2.5 text-emerald-100 leading-6">
          <Target className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-300">خروجی مطلوب کارگاه: </strong>
            <span>{item.expectedOutcome}</span>
          </div>
        </div>

        <div className="rounded-xl bg-amber-950/25 border border-amber-500/30 p-3.5 flex items-start gap-2.5 text-amber-100 leading-6">
          <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-300">خط قرمز امنیتی میز: </strong>
            <span>{item.securityReminder}</span>
          </div>
        </div>
      </div>
    </article>
  );
};

export const ClusterWorkshopSelector: React.FC<ClusterWorkshopSelectorProps> = ({
  exercises,
  sectionTitle,
  sectionSubtitle,
}) => {
  const { currentUser, userCluster, instructorUnlockedForSession, instructorPreviewAsManager } =
    useLms();

  const isMultiTableViewer =
    userCluster.id === 'it' ||
    ((currentUser?.role === 'instructor' || instructorUnlockedForSession) &&
      !instructorPreviewAsManager);

  const [selectedTab, setSelectedTab] = useState<CoreClusterId>(
    userCluster.id === 'it' ? 'blue' : userCluster.id
  );
  const [otherClustersOpen, setOtherClustersOpen] = useState(false);

  const primaryClusterId: CoreClusterId =
    userCluster.id === 'it' ? selectedTab : userCluster.id;

  const primaryExercise =
    exercises.find((e) => e.clusterId === primaryClusterId) ?? exercises[0];
  const otherExercises = exercises.filter((e) => e.clusterId !== primaryClusterId);

  return (
    <div className="space-y-5">
      {/* Section Heading */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-sky-400 font-semibold">
          <Sparkles className="h-4 w-4" />
          <span>
            {isMultiTableViewer
              ? 'نمای جامع هر ۴ میز خوشه‌ای (ویژه مدرس و واحد IT)'
              : `تمرین اختصاصی میز شما (${userCluster.name})`}
          </span>
        </div>
        {sectionTitle && (
          <h2 className="text-lg sm:text-xl font-bold text-slate-50 leading-snug">
            {sectionTitle}
          </h2>
        )}
        {sectionSubtitle && (
          <p className="text-sm text-slate-400 leading-7">{sectionSubtitle}</p>
        )}
      </div>

      {/* For Instructor / IT: Clean 4-Cluster Switcher Tabs Upfront */}
      {isMultiTableViewer && (
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-2"
          role="tablist"
          aria-label="انتخاب میز خوشه‌ای"
        >
          {CORE_CLUSTER_IDS.map((cid) => {
            const c = CLUSTER_MAP[cid];
            const active = selectedTab === cid;
            return (
              <button
                key={cid}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTab(cid)}
                className={`rounded-xl border px-3.5 py-2.5 text-right transition-colors cursor-pointer flex items-center gap-2 ${
                  active
                    ? `${c.bgTintClass} ${c.borderClass} ${c.textClass} font-bold`
                    : 'bg-[#0B111E] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: c.hexColor }}
                />
                <span className="text-xs truncate">{c.badgeText}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Primary Cluster Exercise Card */}
      {primaryExercise && <ExerciseCard item={primaryExercise} isPrimary />}

      {/* For Regular Managers: Understated Collapsible Access to Other 3 Tables */}
      {!isMultiTableViewer && otherExercises.length > 0 && (
        <div className="rounded-2xl border border-slate-800/80 bg-[#0B111E]/70 overflow-hidden">
          <button
            type="button"
            onClick={() => setOtherClustersOpen((prev) => !prev)}
            aria-expanded={otherClustersOpen}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-right hover:bg-slate-800/30 transition-colors cursor-pointer"
          >
            <span className="text-xs sm:text-sm font-medium text-slate-300">
              مشاهده تمرین ۳ میز خوشه‌ای دیگر (اختیاری)
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
              <span>{otherClustersOpen ? 'بستن' : 'نمایش ۳ میز دیگر'}</span>
              {otherClustersOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </button>

          {otherClustersOpen && (
            <div className="border-t border-slate-800/80 p-5 space-y-5">
              {otherExercises.map((ex) => (
                <ExerciseCard key={ex.clusterId} item={ex} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
