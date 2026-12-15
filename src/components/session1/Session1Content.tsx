import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  HelpCircle,
  LayoutList,
  Layers,
  Wrench,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { Module1Vision } from './Module1Vision';
import { Module2Mindset } from './Module2Mindset';
import { Module3SystemsAndSecurity } from './Module3SystemsAndSecurity';
import { Module4BottleneckWorkshop } from './Module4BottleneckWorkshop';
import {
  MerrillCrisisHookCard,
  SessionPulseFeedbackCard,
} from '../executive/MicroSprintWrapper';
import { toPersianDigits } from '../../utils/persian';

interface Session1ContentProps {
  onOpenQuizTab: () => void;
}

const SESSION1_MODULES = [
  { id: 's1_m1', domId: 'module-1', shortTitle: 'چشم‌انداز نکسوس', duration: 5, fullName: 'ماژول ۱: چشم‌انداز نکسوس' },
  { id: 's1_m2', domId: 'module-2', shortTitle: 'ذهنیت و ۶ لایه', duration: 6, fullName: 'ماژول ۲: ذهنیت و ۶ لایه' },
  { id: 's1_m3', domId: 'module-3', shortTitle: '۱۴ سامانه و امنیت', duration: 6, fullName: 'ماژول ۳: ۱۴ سامانه و امنیت' },
  { id: 's1_m4', domId: 'module-4', shortTitle: 'گلوگاه و ROI', duration: 5, fullName: 'ماژول ۴: کارگاه گلوگاه و ROI' },
] as const;

export const Session1Content: React.FC<Session1ContentProps> = ({ onOpenQuizTab }) => {
  const {
    activeTrack,
    setActiveTrack,
    moduleProgress,
    settings,
    toggleModule,
    setRoute,
  } = useLms();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'sprint' | 'full'>('sprint');
  const [activeSprintIdx, setActiveSprintIdx] = useState<number>(0);

  const showTechnical = activeTrack === 'technical';

  const completedSet = new Set(
    moduleProgress
      .filter((m) => m.session_number === 1 && m.is_completed)
      .map((m) => m.module_id.replace(/-/g, '_'))
  );

  const isModuleDone = (id: string) => completedSet.has(id.replace(/-/g, '_'));
  const completedCount = SESSION1_MODULES.filter((m) => isModuleDone(m.id)).length;

  const handleToggle = async (moduleId: string, label: string) => {
    const currentlyDone = isModuleDone(moduleId);
    await toggleModule(1, moduleId, !currentlyDone);
    showToast(
      !currentlyDone
        ? `${label} به عنوان تکمیل‌شده ثبت شد.`
        : `وضعیت ${label} به «در حال مطالعه» بازگشت.`,
      'success'
    );
  };

  const handleSelectSprint = (idx: number) => {
    setActiveSprintIdx(idx);
    if (viewMode === 'full') {
      const target = SESSION1_MODULES[idx];
      document.getElementById(target.domId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 140, behavior: 'smooth' });
    }
  };

  const renderModuleByIdx = (idx: number) => {
    if (idx === 0) {
      return (
        <Module1Vision
          showTechnical={showTechnical}
          isCompleted={isModuleDone('s1_m1')}
          onToggleComplete={() => handleToggle('s1_m1', 'ماژول ۱')}
        />
      );
    }
    if (idx === 1) {
      return (
        <Module2Mindset
          showTechnical={showTechnical}
          isCompleted={isModuleDone('s1_m2')}
          onToggleComplete={() => handleToggle('s1_m2', 'ماژول ۲')}
        />
      );
    }
    if (idx === 2) {
      return (
        <Module3SystemsAndSecurity
          showTechnical={showTechnical}
          isCompleted={isModuleDone('s1_m3')}
          onToggleComplete={() => handleToggle('s1_m3', 'ماژول ۳')}
        />
      );
    }
    return (
      <Module4BottleneckWorkshop
        showTechnical={showTechnical}
        isCompleted={isModuleDone('s1_m4')}
        onToggleComplete={() => handleToggle('s1_m4', 'ماژول ۴')}
        onOpenQuizTab={onOpenQuizTab}
      />
    );
  };

  const activeModule = SESSION1_MODULES[activeSprintIdx];

  return (
    <div className="space-y-6">
      {/* Clean Focus Mode Stepper & Compact Controls */}
      <div className="exec-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* 4-Step Minimal Stepper */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {SESSION1_MODULES.map((mod, idx) => {
              const done = isModuleDone(mod.id);
              const isActive = viewMode === 'sprint' && activeSprintIdx === idx;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectSprint(idx)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 h-9 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : done
                      ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/15'
                      : 'text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  {done ? (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-slate-950' : 'text-emerald-400'
                      }`}
                    />
                  ) : (
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isActive ? 'text-slate-950' : 'text-slate-500'
                      }`}
                    >
                      {toPersianDigits(idx + 1)}
                    </span>
                  )}
                  <span>{mod.shortTitle}</span>
                </button>
              );
            })}
          </div>

          {/* Subtle Track + View Mode Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center p-0.5 rounded-xl bg-slate-950/90 border border-slate-800"
              role="group"
              aria-label="تغییر مسیر آموزشی جلسه اول"
            >
              <button
                type="button"
                onClick={() => setActiveTrack('managerial')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 h-8 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTrack === 'managerial'
                    ? 'bg-slate-800 text-slate-50 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>مدیریتی</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTrack('technical')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 h-8 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTrack === 'technical'
                    ? 'bg-slate-800 text-slate-50 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>فنی IT</span>
              </button>
            </div>

            <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-950/90 border border-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('sprint')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 h-8 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'sprint'
                    ? 'bg-slate-800 text-slate-50 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>تمرکزی</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('full')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 h-8 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'full'
                    ? 'bg-slate-800 text-slate-50 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                <span>یکجا</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quiet Step Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80 text-xs text-slate-400 tabular-nums">
          <span>
            {viewMode === 'sprint'
              ? `گام ${toPersianDigits(activeSprintIdx + 1)} از ۴ · ${activeModule.fullName} (حدود ${toPersianDigits(activeModule.duration)} دقیقه)`
              : `نمای کامل ۴ ریزدرس جلسه اول · ${toPersianDigits(completedCount)} از ۴ تکمیل‌شده`}
          </span>
          <button
            type="button"
            onClick={onOpenQuizTab}
            className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>رفتن مستقیم به آزمون جلسه ۱</span>
          </button>
        </div>
      </div>

      {/* Focused Single-Sprint View OR Full-Scroll View */}
      {viewMode === 'sprint' ? (
        <div className="space-y-6">
          <MerrillCrisisHookCard key={activeModule.id} moduleId={activeModule.id} />

          {renderModuleByIdx(activeSprintIdx)}

          {/* Clean Bottom Step Navigation */}
          <div className="exec-surface rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={activeSprintIdx === 0}
              onClick={() => handleSelectSprint(Math.max(0, activeSprintIdx - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 disabled:opacity-35 px-4 h-10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>ریزدرس قبلی</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRoute({ view: 'workbench' })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-4 h-10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                <Wrench className="h-3.5 w-3.5 text-sky-400" />
                <span>اجرا در میزکار عملی</span>
              </button>

              {activeSprintIdx < SESSION1_MODULES.length - 1 ? (
                <button
                  type="button"
                  onClick={async () => {
                    if (!isModuleDone(activeModule.id)) {
                      await toggleModule(1, activeModule.id, true);
                    }
                    handleSelectSprint(activeSprintIdx + 1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs sm:text-sm px-5 h-10 transition-colors cursor-pointer"
                >
                  <span>تکمیل و ریزدرس بعدی</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    if (!isModuleDone(activeModule.id)) {
                      await toggleModule(1, activeModule.id, true);
                    }
                    onOpenQuizTab();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs sm:text-sm px-5 h-10 transition-colors cursor-pointer"
                >
                  <span>تکمیل و ورود به آزمون جلسه ۱</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {SESSION1_MODULES.map((mod, idx) => (
            <div key={mod.id} className="space-y-4">
              <MerrillCrisisHookCard moduleId={mod.id} />
              {renderModuleByIdx(idx)}
            </div>
          ))}
        </div>
      )}

      {/* Calm Executive Quiz Strip */}
      <section
        id="exam-gate-card"
        className="exec-surface rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <p className="text-xs font-medium text-sky-400">
            سنجش عملیاتی جلسه اول · بدون قفل اداری
          </p>
          <h3 className="text-base font-semibold text-slate-50">
            آزمون سناریومحور جلسه ۱ ({toPersianDigits(8)} پرسش واقعی سی‌دلف)
          </h3>
          <p className="text-xs text-slate-400 leading-6">
            حد نصاب قبولی {toPersianDigits(settings.quiz_pass_threshold)}٪ است و نتیجه بلافاصله در
            کارنامه اثر ثبت می‌شود.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenQuizTab}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm px-5 h-11 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <HelpCircle className="h-4 w-4" />
          <span>شروع آزمون جلسه ۱</span>
        </button>
      </section>

      {/* Collapsible Kirkpatrick Level 1 Session Pulse */}
      <SessionPulseFeedbackCard sessionNumber={1} />
    </div>
  );
};
