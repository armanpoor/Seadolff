import React from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Flame,
  Printer,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { BrandLogos } from './BrandLogos';
import { COURSE_INFO } from '../data/seadulfOrg';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import { copyToClipboard } from '../utils/clipboard';
import { formatPersianDate, formatStudyDuration, toPersianDigits } from '../utils/persian';

export const ReportCardModal: React.FC = () => {
  const {
    currentUser,
    visibleSessions,
    kpis,
    settings,
    sessionTimeLogs,
    actionCommitments,
    sessionPulses,
    reportCardOpen,
    setReportCardOpen,
    openCertificateModal,
    evaluateSessionGate,
  } = useLms();
  const { showToast } = useToast();

  if (!reportCardOpen || !currentUser) return null;

  const publishedSessions = visibleSessions;
  const todayLabel = formatPersianDate(new Date().toISOString());
  const myCommitments = actionCommitments.filter((c) => c.user_id === currentUser.id);
  const myPulses = sessionPulses.filter((p) => p.user_id === currentUser.id);
  const avgMyRelevance =
    myPulses.length > 0
      ? Math.round((myPulses.reduce((acc, p) => acc + p.relevance_score, 0) / myPulses.length) * 10) /
        10
      : null;

  const handleCopySummary = async () => {
    const lines = [
      `کارنامه اثر و پیشرفت آموزشی — ${COURSE_INFO.courseTitle}`,
      `نام و سمت: ${currentUser.full_name} (${currentUser.job_title} — ${currentUser.department_name})`,
      `پیشرفت کلی: ${toPersianDigits(kpis.completedSessionsCount)} از ${toPersianDigits(kpis.totalSessionsCount)} جلسه (${toPersianDigits(kpis.overallProgressPercent)}٪)`,
      `میانگین نمرات (سطح ۲): ${kpis.averageScorePercent !== null ? `${toPersianDigits(kpis.averageScorePercent)}٪` : 'ثبت نشده'}`,
      `تعهدهای اقدام ۷ روزه (سطح ۳): ${toPersianDigits(kpis.completedCommitmentsCount)} اجراشده از ${toPersianDigits(myCommitments.length)} اقدام ثبت‌شده`,
      `صرفه‌جویی برآوردی (سطح ۴): ${toPersianDigits(Math.round(kpis.annualHoursSaved))} ساعت در سال`,
      `رتبه واحد در لیگ اثر سی‌دلف: ${kpis.unitRank !== null ? `رتبه ${toPersianDigits(kpis.unitRank)} از ${toPersianDigits(kpis.totalRankedUnits)}` : '—'}`,
      `زمان کل مطالعه: ${formatStudyDuration(kpis.totalStudySeconds)}`,
      `${COURSE_INFO.organizerAndInstructor} | ${COURSE_INFO.supporter}`,
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    showToast(ok ? 'کپی شد ✓' : 'امکان کپی خودکار در این مرورگر فراهم نشد.', ok ? 'success' : 'error');
  };

  const handlePrintReportCard = () => {
    document.body.classList.remove('print-target-handout', 'print-target-certificate');
    document.body.classList.add('print-target-report-card');
    showToast('آماده ذخیره PDF کارنامه — در پنجره چاپ گزینه Save as PDF را انتخاب کنید.', 'info');

    const cleanup = () => {
      document.body.classList.remove('print-target-report-card');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);

    window.setTimeout(() => {
      window.requestAnimationFrame(() => {
        try {
          window.print();
        } catch {
          cleanup();
        }
      });
    }, 150);
  };

  const handleOpenCertificate = () => {
    setReportCardOpen(false);
    openCertificateModal(currentUser.id, currentUser.role === 'instructor');
  };

  return (
    <>
      <div
        className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-card-title"
        onClick={() => setReportCardOpen(false)}
      >
        <div
          className="exec-surface w-full max-w-3xl rounded-2xl p-6 sm:p-7 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div className="space-y-2">
              <BrandLogos variant="compact" customLogos={settings.custom_logos} />
              <div className="flex items-center gap-1.5 text-sky-400 text-xs font-medium">
                <Award className="h-4 w-4" />
                <span>کارنامه فردی و پایش پیشرفت مدیر</span>
              </div>
              <h2 id="report-card-title" className="text-lg sm:text-xl font-bold text-slate-50">
                {currentUser.full_name} — {currentUser.job_title}
              </h2>
              <p className="text-xs text-slate-400">
                واحد {currentUser.department_name} · {COURSE_INFO.client}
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

          {/* Flat Hairline KPI Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-800/80 rounded-xl border border-slate-800/80 bg-slate-950/40 text-center tabular-nums">
            <div className="p-3.5 space-y-1">
              <p className="text-[11px] text-slate-400">جلسات تکمیل‌شده</p>
              <p className="text-lg font-bold text-slate-50">
                {toPersianDigits(kpis.completedSessionsCount)} /{' '}
                {toPersianDigits(kpis.totalSessionsCount)}
              </p>
            </div>
            <div className="p-3.5 space-y-1">
              <p className="text-[11px] text-slate-400">میانگین نمرات</p>
              <p className="text-lg font-bold text-emerald-400">
                {kpis.averageScorePercent !== null
                  ? `${toPersianDigits(kpis.averageScorePercent)}٪`
                  : '—'}
              </p>
            </div>
            <div className="p-3.5 space-y-1">
              <p className="text-[11px] text-slate-400">منابع مطالعه‌شده</p>
              <p className="text-lg font-bold text-sky-400">
                {toPersianDigits(kpis.studiedFilesCount)} از{' '}
                {toPersianDigits(kpis.totalPublishedFilesCount)}
              </p>
            </div>
            <div className="p-3.5 space-y-1">
              <p className="text-[11px] text-slate-400">زمان کل مطالعه</p>
              <p className="text-sm font-semibold text-slate-200 pt-1">
                {formatStudyDuration(kpis.totalStudySeconds)}
              </p>
            </div>
          </div>

          {/* Kirkpatrick L1-L4 Executive Impact Strip */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <h3 className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Target className="h-4 w-4 text-sky-400" />
                <span>شاخص‌های اثربخشی کرک‌پاتریک (L1–L4)</span>
              </h3>
              <span className="text-slate-400 tabular-nums">
                تناسب شغلی (L1):{' '}
                <strong className="text-slate-200">
                  {avgMyRelevance !== null ? `${toPersianDigits(avgMyRelevance)} از ۵` : 'ثبت نشده'}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-800/80 rounded-xl border border-slate-800/80 bg-slate-950/40 tabular-nums">
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-[11px] text-slate-400">اقدام‌های ۷ روزه (L3)</p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-100">
                    {toPersianDigits(kpis.completedCommitmentsCount)} تثبیت‌شده ·{' '}
                    {toPersianDigits(kpis.activeCommitmentsCount)} فعال
                  </p>
                </div>
                <Flame className="h-4 w-4 text-amber-400 shrink-0" />
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-[11px] text-slate-400">صرفه‌جویی برآوردی (L4)</p>
                  <p className="text-xs sm:text-sm font-semibold text-sky-400">
                    {toPersianDigits(Math.round(kpis.annualHoursSaved))} ساعت در سال
                  </p>
                </div>
                <Clock className="h-4 w-4 text-sky-400 shrink-0" />
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-[11px] text-slate-400">جایگاه واحد در لیگ</p>
                  <p className="text-xs sm:text-sm font-semibold text-emerald-400">
                    {kpis.unitRank !== null
                      ? `رتبه ${toPersianDigits(kpis.unitRank)} از ${toPersianDigits(kpis.totalRankedUnits)}`
                      : 'در انتظار اقدام'}
                  </p>
                </div>
                <Trophy className="h-4 w-4 text-emerald-400 shrink-0" />
              </div>
            </div>
          </div>

          {/* Session Breakdown Table */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-300">وضعیت تفکیکی جلسات منتشرشده</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-800/80">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800/80">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">جلسه</th>
                    <th className="px-4 py-2.5 font-medium">بخش‌ها</th>
                    <th className="px-4 py-2.5 font-medium">بهترین نمره</th>
                    <th className="px-4 py-2.5 font-medium">زمان مطالعه</th>
                    <th className="px-4 py-2.5 font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 tabular-nums">
                  {publishedSessions.map((s) => {
                    const gate = evaluateSessionGate(s.session_number);
                    const timeSec =
                      sessionTimeLogs.find((t) => t.session_number === s.session_number)
                        ?.seconds_spent ?? 0;

                    return (
                      <tr key={s.id} className="hover:bg-slate-800/20">
                        <td className="px-4 py-3 font-medium text-slate-100">
                          جلسه {toPersianDigits(s.session_number)}: {s.title}
                        </td>
                        <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                          {toPersianDigits(gate.completedModules)} از{' '}
                          {toPersianDigits(gate.totalModules)}
                        </td>
                        <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                          {gate.bestQuizScore !== null
                            ? `${toPersianDigits(gate.bestQuizScore)}٪`
                            : 'شرکت نشده'}
                        </td>
                        <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                          {formatStudyDuration(timeSec)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {gate.isCompleted ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" /> تکمیل‌شده
                            </span>
                          ) : gate.isUnlocked ? (
                            <span className="text-sky-400 font-medium">در حال مطالعه</span>
                          ) : (
                            <span className="text-slate-500">قفل‌شده</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-sky-400 shrink-0" />
              <span>چاپ استاندارد کارنامه و صدور گواهینامه رسمی دوره</span>
            </p>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-3.5 h-10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5 text-sky-400" />
                <span>کپی خلاصه</span>
              </button>

              <button
                type="button"
                onClick={handleOpenCertificate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-3.5 h-10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                <Award className="h-3.5 w-3.5 text-amber-400" />
                <span>گواهینامه دوره</span>
              </button>

              <button
                type="button"
                onClick={handlePrintReportCard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 h-10 text-xs font-semibold text-slate-950 transition-colors cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>چاپ / PDF کارنامه</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated White-Paper Print View for Report Card (Preserved 100%) */}
      <div
        id="print-report-card-root"
        dir="rtl"
        className="print-only-container bg-white text-[#0F172A] space-y-5 text-[10.5pt]"
      >
        <header className="border-b-2 border-[#0284C7] pb-4 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BrandLogos variant="compact" customLogos={settings.custom_logos} />
            <h1 className="text-[15pt] font-extrabold text-[#0F172A]">
              کارنامه جامع پیشرفت آموزشی مدیر — {COURSE_INFO.client}
            </h1>
            <p className="text-[9.5pt] text-[#475569]">{COURSE_INFO.courseTitle}</p>
          </div>
          <div className="text-left text-[9.5pt] text-[#334155] tabular-nums">
            <p className="font-bold text-[#0F172A]">{currentUser.full_name}</p>
            <p>
              {currentUser.job_title} — {currentUser.department_name}
            </p>
            <p>تاریخ گزارش: {todayLabel}</p>
          </div>
        </header>

        <section className="grid grid-cols-4 gap-3 text-center tabular-nums">
          <div className="rounded border border-[#CBD5E1] p-3">
            <p className="text-[9pt] text-[#475569]">جلسات تکمیل‌شده</p>
            <p className="text-[13pt] font-extrabold text-[#0F172A]">
              {toPersianDigits(kpis.completedSessionsCount)} از{' '}
              {toPersianDigits(kpis.totalSessionsCount)}
            </p>
          </div>
          <div className="rounded border border-[#CBD5E1] p-3">
            <p className="text-[9pt] text-[#475569]">میانگین نمرات</p>
            <p className="text-[13pt] font-extrabold text-[#059669]">
              {kpis.averageScorePercent !== null
                ? `${toPersianDigits(kpis.averageScorePercent)}٪`
                : '—'}
            </p>
          </div>
          <div className="rounded border border-[#CBD5E1] p-3">
            <p className="text-[9pt] text-[#475569]">منابع مطالعه‌شده</p>
            <p className="text-[13pt] font-extrabold text-[#0284C7]">
              {toPersianDigits(kpis.studiedFilesCount)} از{' '}
              {toPersianDigits(kpis.totalPublishedFilesCount)}
            </p>
          </div>
          <div className="rounded border border-[#CBD5E1] p-3">
            <p className="text-[9pt] text-[#475569]">زمان کل حضور</p>
            <p className="text-[11pt] font-bold text-[#0F172A]">
              {formatStudyDuration(kpis.totalStudySeconds)}
            </p>
          </div>
        </section>

        <section className="rounded border border-[#CBD5E1] bg-[#F8FAFC] p-3 space-y-1.5 tabular-nums">
          <h2 className="text-[10.5pt] font-bold text-[#0F172A]">
            شاخص‌های اثربخشی کرک‌پاتریک (L1–L4)
          </h2>
          <div className="grid grid-cols-3 gap-3 text-[9.5pt]">
            <div>
              <span className="text-[#475569]">تعهدهای اقدام ۷ روزه (L3): </span>
              <strong className="text-[#0F172A]">
                {toPersianDigits(kpis.completedCommitmentsCount)} اجراشده از{' '}
                {toPersianDigits(myCommitments.length)}
              </strong>
            </div>
            <div>
              <span className="text-[#475569]">صرفه‌جویی سالانه (L4): </span>
              <strong className="text-[#0284C7]">
                {toPersianDigits(Math.round(kpis.annualHoursSaved))} ساعت/سال
              </strong>
            </div>
            <div>
              <span className="text-[#475569]">رتبه واحد در لیگ اثر: </span>
              <strong className="text-[#059669]">
                {kpis.unitRank !== null
                  ? `رتبه ${toPersianDigits(kpis.unitRank)} از ${toPersianDigits(kpis.totalRankedUnits)}`
                  : '—'}
              </strong>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-[12pt] font-bold text-[#0F172A]">جزئیات جلسات منتشرشده</h2>
          <table className="w-full border-collapse border border-[#CBD5E1] text-[9.5pt] tabular-nums">
            <thead>
              <tr className="bg-[#F1F5F9]">
                <th className="border border-[#CBD5E1] px-3 py-2 text-right">جلسه</th>
                <th className="border border-[#CBD5E1] px-3 py-2 text-right">ماژول‌های تکمیل‌شده</th>
                <th className="border border-[#CBD5E1] px-3 py-2 text-right">بهترین نمره آزمون</th>
                <th className="border border-[#CBD5E1] px-3 py-2 text-right">زمان حضور</th>
                <th className="border border-[#CBD5E1] px-3 py-2 text-right">وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {publishedSessions.map((s) => {
                const gate = evaluateSessionGate(s.session_number);
                const timeSec =
                  sessionTimeLogs.find((t) => t.session_number === s.session_number)
                    ?.seconds_spent ?? 0;
                return (
                  <tr key={s.id}>
                    <td className="border border-[#CBD5E1] px-3 py-2 font-bold">
                      جلسه {toPersianDigits(s.session_number)}: {s.title}
                    </td>
                    <td className="border border-[#CBD5E1] px-3 py-2">
                      {toPersianDigits(gate.completedModules)} از {toPersianDigits(gate.totalModules)}
                    </td>
                    <td className="border border-[#CBD5E1] px-3 py-2">
                      {gate.bestQuizScore !== null
                        ? `${toPersianDigits(gate.bestQuizScore)}٪`
                        : 'شرکت نشده'}
                    </td>
                    <td className="border border-[#CBD5E1] px-3 py-2">
                      {formatStudyDuration(timeSec)}
                    </td>
                    <td className="border border-[#CBD5E1] px-3 py-2 font-semibold">
                      {gate.isCompleted ? 'تکمیل‌شده' : gate.isUnlocked ? 'در حال مطالعه' : 'قفل‌شده'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <footer className="pt-4 border-t border-[#CBD5E1] flex items-center justify-between text-[9pt] text-[#475569]">
          <span>{COURSE_INFO.organizerAndInstructor}</span>
          <span>{COURSE_INFO.supporter}</span>
        </footer>
      </div>
    </>
  );
};
