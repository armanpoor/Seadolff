import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  SlidersHorizontal,
} from 'lucide-react';
import { TRAINING_DAYS } from '../../data/seadulfOrg';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import type {
  CourseVisibilityConfig,
  SessionVisibilityState,
} from '../../types/lms';
import { toPersianDigits } from '../../utils/persian';

export const InstructorVisibilityPanel: React.FC = () => {
  const {
    sessions,
    settings,
    updateSetting,
    setInstructorPreviewAsManager,
    setRoute,
  } = useLms();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const vis = settings.visibility_config;

  const persistVisibility = async (
    next: CourseVisibilityConfig,
    toastMessage: string
  ) => {
    setSaving(true);
    try {
      await updateSetting('visibility_config', next);
      showToast(toastMessage, 'success');
    } finally {
      setSaving(false);
    }
  };

  const applyDayPreset = (maxVisibleDay: 1 | 2 | 3 | 4) => {
    const nextSessions: Record<number, SessionVisibilityState> = {};
    for (let sn = 1; sn <= 8; sn++) {
      const dayOfSession = Math.ceil(sn / 2);
      nextSessions[sn] = dayOfSession <= maxVisibleDay ? 'visible' : 'hidden';
    }

    const label =
      maxVisibleDay === 1
        ? 'فقط روز ۱ (جلسات ۱ و ۲)'
        : maxVisibleDay === 2
        ? 'تا پایان روز ۲ (جلسات ۱ تا ۴)'
        : maxVisibleDay === 3
        ? 'تا پایان روز ۳ (جلسات ۱ تا ۶)'
        : 'همه ۴ روز (جلسات ۱ تا ۸)';

    void persistVisibility(
      {
        ...vis,
        session_visibility: nextSessions,
      },
      `تنظیم سریع اعمال شد: دید مدیران روی «${label}» قرار گرفت.`
    );
  };

  const handleSetSessionState = (
    sessionNumber: number,
    state: SessionVisibilityState
  ) => {
    const nextSessions = {
      ...vis.session_visibility,
      [sessionNumber]: state,
    };

    const stateLabel =
      state === 'visible'
        ? 'نمایش و باز'
        : state === 'locked_preview'
        ? 'نمایش قفل‌شده'
        : 'کاملاً مخفی';

    void persistVisibility(
      {
        ...vis,
        session_visibility: nextSessions,
      },
      `وضعیت جلسه ${toPersianDigits(sessionNumber)} به «${stateLabel}» تغییر یافت.`
    );
  };

  const handleToggleFeature = (
    key: keyof CourseVisibilityConfig['feature_visibility'],
    label: string
  ) => {
    const nextVal = !vis.feature_visibility[key];
    void persistVisibility(
      {
        ...vis,
        feature_visibility: {
          ...vis.feature_visibility,
          [key]: nextVal,
        },
      },
      `${label} برای مدیران ${nextVal ? 'فعال' : 'مخفی'} شد.`
    );
  };

  const visibleCount = [1, 2, 3, 4, 5, 6, 7, 8].filter(
    (sn) => (vis.session_visibility[sn] ?? 'hidden') === 'visible'
  ).length;
  const hiddenCount = [1, 2, 3, 4, 5, 6, 7, 8].filter(
    (sn) => (vis.session_visibility[sn] ?? 'hidden') === 'hidden'
  ).length;

  return (
    <section
      id="instructor-visibility-control"
      className="exec-surface rounded-2xl p-5 sm:p-6 space-y-6 border border-amber-500/25"
    >
      {/* Header + Quick Manager Preview CTA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <SlidersHorizontal className="h-4 w-4" />
            <span>کنترل متمرکز دید مدیران (مخفی‌سازی / نمایش روزها و جلسات)</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-50">
            مدیران اکنون چه جلساتی را می‌بینند؟
          </h2>
          <p className="text-xs text-slate-400 tabular-nums">
            وضعیت فعلی: <strong className="text-emerald-400">{toPersianDigits(visibleCount)} جلسه باز</strong> ·{' '}
            <strong className="text-slate-300">{toPersianDigits(hiddenCount)} جلسه کاملاً مخفی</strong>{' '}
            (جلسات مخفی اصلاً در صفحه مدیران نمایش داده نمی‌شوند)
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setInstructorPreviewAsManager(true);
            setRoute({ view: 'dashboard' });
          }}
          className="inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Eye className="h-4 w-4" />
          <span>پیش‌نمایش دقیق دید مدیران</span>
        </button>
      </div>

      {/* 4 One-Click Presets */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-slate-300">
          تنظیم سریع تک‌کلیکی بر اساس روز برگزاری کارگاه:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {(
            [
              { day: 1 as const, label: 'فقط روز ۱ (جلسات ۱-۲)', sub: 'پیش‌فرض فوق‌خلوت' },
              { day: 2 as const, label: 'تا پایان روز ۲ (جلسات ۱-۴)', sub: 'صوت و اسناد PDF' },
              { day: 3 as const, label: 'تا پایان روز ۳ (جلسات ۱-۶)', sub: 'اکسل و گزارش ۶ لایه' },
              { day: 4 as const, label: 'نمایش کل دوره (همه ۴ روز)', sub: 'هر ۸ جلسه فعال' },
            ] as const
          ).map((preset) => {
            const isActive =
              visibleCount === preset.day * 2 &&
              [1, 2, 3, 4, 5, 6, 7, 8].every(
                (sn) =>
                  (vis.session_visibility[sn] ?? 'hidden') ===
                  (Math.ceil(sn / 2) <= preset.day ? 'visible' : 'hidden')
              );
            return (
              <button
                key={preset.day}
                type="button"
                disabled={saving}
                onClick={() => applyDayPreset(preset.day)}
                className={`rounded-xl border p-3.5 text-right transition-colors cursor-pointer space-y-0.5 ${
                  isActive
                    ? 'border-sky-400 bg-sky-500/15 text-slate-50'
                    : 'border-slate-800 bg-[#0B111E] hover:border-slate-700 text-slate-300'
                }`}
              >
                <p className="text-xs font-bold flex items-center justify-between gap-2">
                  <span>{preset.label}</span>
                  {isActive && <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />}
                </p>
                <p className="text-[11px] text-slate-400">{preset.sub}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Per-Day & Per-Session 3-State Controls */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-slate-300">
          کنترل دقیق سه‌حالته برای هر جلسه (نمایش و باز / نمایش قفل‌شده / کاملاً مخفی):
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {TRAINING_DAYS.map((day) => (
            <div
              key={day.dayNumber}
              className="rounded-xl border border-slate-800 bg-[#0B111E] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <span className="text-xs font-bold text-slate-100">
                  {day.label}: {day.title}
                </span>
              </div>

              <div className="space-y-2.5">
                {day.sessionNumbers.map((sn) => {
                  const sObj = sessions.find((s) => s.session_number === sn);
                  const currentState: SessionVisibilityState =
                    vis.session_visibility[sn] ?? 'hidden';

                  return (
                    <div
                      key={sn}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-200 tabular-nums">
                          جلسه {toPersianDigits(sn)}:
                        </span>{' '}
                        <span className="text-slate-400 truncate">
                          {sObj?.title ?? ''}
                        </span>
                      </div>

                      <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#090E1A] border border-slate-800 shrink-0">
                        {(
                          [
                            {
                              state: 'visible' as const,
                              label: 'باز',
                              icon: Eye,
                              activeClass: 'bg-emerald-500 text-slate-950 font-bold',
                            },
                            {
                              state: 'locked_preview' as const,
                              label: 'قفل',
                              icon: Lock,
                              activeClass: 'bg-amber-400 text-slate-950 font-bold',
                            },
                            {
                              state: 'hidden' as const,
                              label: 'مخفی',
                              icon: EyeOff,
                              activeClass: 'bg-slate-700 text-slate-100 font-bold',
                            },
                          ] as const
                        ).map((opt) => {
                          const Icon = opt.icon;
                          const selected = currentState === opt.state;
                          return (
                            <button
                              key={opt.state}
                              type="button"
                              disabled={saving}
                              onClick={() => handleSetSessionState(sn, opt.state)}
                              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                                selected
                                  ? opt.activeClass
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <Icon className="h-3 w-3" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Optional Secondary Feature Toggles */}
      <div className="pt-4 border-t border-slate-800/80 space-y-3">
        <p className="text-xs font-semibold text-slate-300">
          بخش‌های تکمیلی (برای خلوت نگه‌داشتن صفحه مدیران، تا زمان نیاز می‌توانید خاموش نگه دارید):
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          {(
            [
              {
                key: 'show_assignment_tab' as const,
                label: 'تب «تکلیف میز کار» در جلسات',
              },
              {
                key: 'show_discussions_tab' as const,
                label: 'تب «پرسش و پاسخ» در جلسات',
              },
              {
                key: 'show_phase0_checklist' as const,
                label: 'نوار «آمادگی پیش از شروع (فاز صفر)»',
              },
            ] as const
          ).map((feat) => {
            const on = vis.feature_visibility[feat.key];
            return (
              <button
                key={feat.key}
                type="button"
                disabled={saving}
                onClick={() => handleToggleFeature(feat.key, feat.label)}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-right transition-colors cursor-pointer ${
                  on
                    ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-200'
                    : 'border-slate-800 bg-[#0B111E] text-slate-400 hover:border-slate-700'
                }`}
              >
                <span className="font-medium">{feat.label}</span>
                <span
                  className={`text-[11px] font-bold shrink-0 ${
                    on ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {on ? 'نمایش' : 'مخفی'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
