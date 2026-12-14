import React from 'react';
import { Award, CheckCircle2, Clock, Copy, FileText, Printer, X } from 'lucide-react';
import { BrandLogos } from './BrandLogos';
import { COURSE_INFO } from '../data/seadulfOrg';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import { copyToClipboard } from '../utils/clipboard';
import { formatStudyDuration, toPersianDigits } from '../utils/persian';

export const ReportCardModal: React.FC = () => {
  const {
    currentUser,
    sessions,
    kpis,
    settings,
    sessionTimeLogs,
    reportCardOpen,
    setReportCardOpen,
    evaluateSessionGate,
  } = useLms();
  const { showToast } = useToast();

  if (!reportCardOpen || !currentUser) return null;

  const handleCopySummary = async () => {
    const lines = [
      `کارنامه آموزشی — ${COURSE_INFO.courseTitle}`,
      `نام و سمت: ${currentUser.full_name} (${currentUser.job_title} — ${currentUser.department_name})`,
      `پیشرفت کلی: ${toPersianDigits(kpis.completedSessionsCount)} از ${toPersianDigits(kpis.totalSessionsCount)} جلسه (${toPersianDigits(kpis.overallProgressPercent)}٪)`,
      `میانگین نمرات: ${kpis.averageScorePercent !== null ? `${toPersianDigits(kpis.averageScorePercent)}٪` : 'ثبت نشده'}`,
      `منابع مطالعه‌شده: ${toPersianDigits(kpis.studiedFilesCount)} از ${toPersianDigits(kpis.totalPublishedFilesCount)}`,
      `زمان کل مطالعه: ${formatStudyDuration(kpis.totalStudySeconds)}`,
      `${COURSE_INFO.organizerAndInstructor} | ${COURSE_INFO.supporter}`,
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    showToast(ok ? 'کپی شد ✓' : 'امکان کپی خودکار در این مرورگر فراهم نشد.', ok ? 'success' : 'error');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-card-title"
      onClick={() => setReportCardOpen(false)}
    >
      <div
        className="glass-surface w-full max-w-3xl rounded-2xl p-6 sm:p-7 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-2">
            <BrandLogos variant="compact" customLogos={settings.custom_logos} />
            <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold">
              <Award className="h-4 w-4" />
              <span>کارنامه فردی و پایش پیشرفت مدیر</span>
            </div>
            <h2 id="report-card-title" className="text-lg sm:text-xl font-bold text-slate-50">
              {currentUser.full_name} — {currentUser.job_title}
            </h2>
            <p className="text-xs text-slate-400">
              واحد سازمانی: {currentUser.department_name} · {COURSE_INFO.client}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setReportCardOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer shrink-0"
            aria-label="بستن کارنامه"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Summary KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center tabular-nums">
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3.5 space-y-1">
            <p className="text-[11px] text-slate-400">جلسات تکمیل‌شده</p>
            <p className="text-lg font-bold text-sky-400">
              {toPersianDigits(kpis.completedSessionsCount)} / {toPersianDigits(kpis.totalSessionsCount)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3.5 space-y-1">
            <p className="text-[11px] text-slate-400">میانگین نمرات</p>
            <p className="text-lg font-bold text-emerald-400">
              {kpis.averageScorePercent !== null
                ? `${toPersianDigits(kpis.averageScorePercent)}٪`
                : '—'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3.5 space-y-1">
            <p className="text-[11px] text-slate-400">منابع مطالعه‌شده</p>
            <p className="text-lg font-bold text-cyan-400">
              {toPersianDigits(kpis.studiedFilesCount)} از {toPersianDigits(kpis.totalPublishedFilesCount)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3.5 space-y-1">
            <p className="text-[11px] text-slate-400">زمان کل مطالعه</p>
            <p className="text-sm font-bold text-amber-300 pt-1">
              {formatStudyDuration(kpis.totalStudySeconds)}
            </p>
          </div>
        </div>

        {/* Session Breakdown Table */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-200">وضعیت تفکیکی جلسات منتشرشده</h3>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">جلسه</th>
                  <th className="px-4 py-3 font-semibold">بخش‌های تکمیل‌شده</th>
                  <th className="px-4 py-3 font-semibold">بهترین نمره آزمون</th>
                  <th className="px-4 py-3 font-semibold">زمان مطالعه</th>
                  <th className="px-4 py-3 font-semibold">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/40 tabular-nums">
                {sessions
                  .filter((s) => s.status === 'published')
                  .map((s) => {
                    const gate = evaluateSessionGate(s.session_number);
                    const timeSec =
                      sessionTimeLogs.find((t) => t.session_number === s.session_number)
                        ?.seconds_spent ?? 0;

                    return (
                      <tr key={s.id} className="hover:bg-slate-800/30">
                        <td className="px-4 py-3 font-medium text-slate-100">
                          جلسه {toPersianDigits(s.session_number)}: {s.title}
                        </td>
                        <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                          {toPersianDigits(gate.completedModules)} از {toPersianDigits(gate.totalModules)}
                        </td>
                        <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                          {gate.bestQuizScore !== null
                            ? `${toPersianDigits(gate.bestQuizScore)}٪`
                            : 'شرکت نشده'}
                        </td>
                        <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-500" />
                            {formatStudyDuration(timeSec)}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {gate.isCompleted ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" /> تکمیل‌شده
                            </span>
                          ) : gate.isUnlocked ? (
                            <span className="text-sky-400 font-medium">در حال مطالعه</span>
                          ) : (
                            <span className="text-rose-400 font-medium">قفل‌شده</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Actions (Prompt 5 Print/Certificate Extension Point) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-sky-400 shrink-0" />
            خروجی رسمی PDF و گواهینامه پایان دوره با ۳ لوگو در مرحله ۵ متصل می‌شود.
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-sky-400/60 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5 text-sky-400" />
              <span>کپی خلاصه کارنامه</span>
            </button>

            <button
              type="button"
              onClick={() =>
                showToast('نسخه چاپی رسمی و گواهینامه PDF در مرحله ۵ دوره فعال خواهد شد.', 'info')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>چاپ کارنامه (مرحله ۵)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
