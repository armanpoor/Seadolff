import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Lock,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BrandLogos } from '../BrandLogos';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { COURSE_INFO } from '../../data/seadulfOrg';
import type {
  AssignmentSubmissionRecord,
  CustomLogosConfig,
  ModuleProgressRecord,
  QuizAttemptRecord,
  SessionTimeLogRecord,
} from '../../types/lms';
import {
  formatPersianDate,
  formatStudyDuration,
  toPersianDigits,
} from '../../utils/persian';

interface CertificateSheetProps {
  fullName: string;
  jobTitle: string;
  departmentName: string;
  s1Score: number | null;
  s2Score: number | null;
  averageScore: number | null;
  totalStudySeconds: number;
  serialCode: string;
  issueDateLabel: string;
  customLogos: CustomLogosConfig;
}

const CertificateSheet: React.FC<CertificateSheetProps> = ({
  fullName,
  jobTitle,
  departmentName,
  s1Score,
  s2Score,
  averageScore,
  totalStudySeconds,
  serialCode,
  issueDateLabel,
  customLogos,
}) => {
  return (
    <div
      dir="rtl"
      className="bg-white text-[#0F172A] p-5 sm:p-7 rounded-xl border-[3px] border-[#0F172A] shadow-inner relative"
    >
      {/* Inner Gold/Sky Ornamental Double Frame */}
      <div className="border-2 border-[#0284C7] p-5 sm:p-7 rounded-lg relative space-y-5">
        {/* Corner Ornamental Marks */}
        <div
          className="pointer-events-none absolute top-2 right-2 h-5 w-5 border-t-2 border-r-2 border-[#D97706]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-2 left-2 h-5 w-5 border-t-2 border-l-2 border-[#D97706]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-[#D97706]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-[#D97706]"
          aria-hidden="true"
        />

        {/* Top 3 Corporate Logos + Serial */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#CBD5E1] pb-4">
          <BrandLogos variant="compact" customLogos={customLogos} />
          <div className="text-center sm:text-left text-[11px] text-[#475569] space-y-0.5 tabular-nums">
            <p className="font-bold text-[#0F172A]">شماره گواهینامه: {serialCode}</p>
            <p>تاریخ صدور: {issueDateLabel}</p>
          </div>
        </div>

        {/* Formal Title */}
        <div className="text-center space-y-1.5 pt-1">
          <p className="text-xs font-bold text-[#0284C7]">
            {COURSE_INFO.client} · {COURSE_INFO.organizerShort} · {COURSE_INFO.supporter}
          </p>
          <h2 className="text-xl sm:text-3xl font-black text-[#0F172A]">
            گواهینامه رسمی پایان کارگاه اجرایی هوش مصنوعی
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#334155]">
            دوره: {COURSE_INFO.courseTitle}
          </p>
        </div>

        {/* Recipient Body */}
        <div className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] px-5 py-4 sm:py-5 text-center space-y-2.5">
          <p className="text-xs sm:text-sm text-[#334155]">بدین‌وسیله گواهی می‌شود جناب آقای / سرکار خانم</p>
          <p className="text-lg sm:text-2xl font-black text-[#0F172A]">{fullName}</p>
          <p className="text-xs sm:text-sm font-bold text-[#0369A1]">
            {jobTitle} — {departmentName}
          </p>
          <p className="text-xs sm:text-sm text-[#1E293B] leading-7 max-w-3xl mx-auto pt-1">
            دوره کارگاهی کاربردی «هوش مصنوعی ویژه مدیران میانی» به مدت{' '}
            <strong>{COURSE_INFO.durationLabel}</strong> (شامل حکمرانی و ناشناس‌سازی داده، مهندسی
            مکاتبات R-C-T-F، اتوماسیون صورت‌جلسات، تحلیل PDF و OCR، اکسل بدون خطا، گزارش‌دهی ۶ لایه،
            دستیار دانش واحد و بوم سفارش ابزار به IT روی بستر نکسوس) را در {COURSE_INFO.client} با
            موفقیت به پایان رسانده است.
          </p>
        </div>

        {/* Verified Score & Study Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center tabular-nums">
          <div className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2">
            <p className="text-[10px] text-[#64748B]">آزمون جلسه اول</p>
            <p className="text-sm font-extrabold text-[#0F172A]">
              {s1Score !== null ? `${toPersianDigits(s1Score)}٪` : 'تأیید مدرس'}
            </p>
          </div>
          <div className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2">
            <p className="text-[10px] text-[#64748B]">آزمون جلسه دوم</p>
            <p className="text-sm font-extrabold text-[#0F172A]">
              {s2Score !== null ? `${toPersianDigits(s2Score)}٪` : 'تأیید مدرس'}
            </p>
          </div>
          <div className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2">
            <p className="text-[10px] text-[#64748B]">میانگین ارزیابی</p>
            <p className="text-sm font-extrabold text-[#059669]">
              {averageScore !== null ? `${toPersianDigits(averageScore)}٪` : 'ارزیابی‌شده'}
            </p>
          </div>
          <div className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2">
            <p className="text-[10px] text-[#64748B]">مدت حضور ثبت‌شده</p>
            <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
              {formatStudyDuration(totalStudySeconds)}
            </p>
          </div>
        </div>

        {/* Signatures & Official Stamp Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#CBD5E1] items-end text-center">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#0F172A]">تأیید کارفرما</p>
            <p className="text-[11px] text-[#475569]">{COURSE_INFO.client}</p>
            <div className="h-8 border-b border-dashed border-[#94A3B8] w-40 mx-auto" />
            <p className="text-[10px] text-[#64748B]">مدیریت آموزش و توسعه سرمایه انسانی</p>
          </div>

          <div className="flex flex-col items-center justify-center space-y-1">
            <svg viewBox="0 0 80 80" className="h-14 w-14 text-[#0284C7]" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r="35"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
              <circle cx="40" cy="40" r="28" fill="none" stroke="#0F172A" strokeWidth="1.5" />
              <text
                x="40"
                y="37"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="9"
                fontWeight="800"
                fontFamily="Vazirmatn, sans-serif"
              >
                اپسیلون
              </text>
              <text
                x="40"
                y="50"
                textAnchor="middle"
                fill="#0284C7"
                fontSize="7.5"
                fontWeight="700"
                fontFamily="Vazirmatn, sans-serif"
              >
                تأیید دیجیتال
              </text>
            </svg>
            <p className="text-[10px] font-semibold text-[#475569]">
              {COURSE_INFO.supporter}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-[#0F172A]">مدرس و مدیر علمی دوره</p>
            <p className="text-xs font-extrabold text-[#0369A1]">{COURSE_INFO.instructorName}</p>
            <div className="h-6 border-b border-dashed border-[#94A3B8] w-40 mx-auto" />
            <p className="text-[10px] text-[#64748B]">{COURSE_INFO.organizerShort}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CertificateModal: React.FC = () => {
  const {
    currentUser,
    allUsers,
    settings,
    dataService,
    moduleProgress,
    quizAttempts,
    sessionTimeLogs,
    assignmentSubmissions,
    certificateTargetUserId,
    certificateInstructorMode,
    closeCertificateModal,
  } = useLms();
  const { showToast } = useToast();

  const [loadingTarget, setLoadingTarget] = useState(false);
  const [remoteProgress, setRemoteProgress] = useState<ModuleProgressRecord[]>([]);
  const [remoteAttempts, setRemoteAttempts] = useState<QuizAttemptRecord[]>([]);
  const [remoteTimeLogs, setRemoteTimeLogs] = useState<SessionTimeLogRecord[]>([]);
  const [remoteSubmissions, setRemoteSubmissions] = useState<AssignmentSubmissionRecord[]>([]);

  const targetUser = useMemo(
    () => allUsers.find((u) => u.id === certificateTargetUserId) ?? null,
    [allUsers, certificateTargetUserId]
  );

  const isViewingSelf = Boolean(
    certificateTargetUserId && currentUser && certificateTargetUserId === currentUser.id
  );

  useEffect(() => {
    if (!certificateTargetUserId || !dataService || isViewingSelf) return;
    let active = true;
    setLoadingTarget(true);
    Promise.all([
      dataService.getModuleProgress(certificateTargetUserId),
      dataService.getQuizAttempts(certificateTargetUserId),
      dataService.getSessionTimeLogs(certificateTargetUserId),
      dataService.getAssignmentSubmissions(certificateTargetUserId),
    ])
      .then(([mp, qa, tl, subs]) => {
        if (!active) return;
        setRemoteProgress(mp);
        setRemoteAttempts(qa);
        setRemoteTimeLogs(tl);
        setRemoteSubmissions(subs);
      })
      .finally(() => {
        if (active) setLoadingTarget(false);
      });
    return () => {
      active = false;
    };
  }, [certificateTargetUserId, dataService, isViewingSelf]);

  const activeProgress = isViewingSelf ? moduleProgress : remoteProgress;
  const activeAttempts = isViewingSelf ? quizAttempts : remoteAttempts;
  const activeTimeLogs = isViewingSelf ? sessionTimeLogs : remoteTimeLogs;
  const activeSubmissions = isViewingSelf ? assignmentSubmissions : remoteSubmissions;

  const metrics = useMemo(() => {
    const s1DoneCount = new Set(
      activeProgress
        .filter((m) => m.session_number === 1 && m.is_completed)
        .map((m) => m.module_id.replace(/-/g, '_'))
    ).size;
    const s2DoneCount = new Set(
      activeProgress
        .filter((m) => m.session_number === 2 && m.is_completed)
        .map((m) => m.module_id.replace(/-/g, '_'))
    ).size;

    const s1Attempts = activeAttempts.filter((a) => a.session_number === 1);
    const s2Attempts = activeAttempts.filter((a) => a.session_number === 2);
    const s1Best = s1Attempts.length > 0 ? Math.max(...s1Attempts.map((a) => a.score)) : null;
    const s2Best = s2Attempts.length > 0 ? Math.max(...s2Attempts.map((a) => a.score)) : null;

    const s1Passed = s1Attempts.some(
      (a) => a.passed || a.score >= settings.quiz_pass_threshold
    );
    const s2Passed = s2Attempts.some(
      (a) => a.passed || a.score >= settings.quiz_pass_threshold
    );

    const s1Complete = s1DoneCount >= 3 && s1Passed;
    const s2Complete = s2DoneCount >= 3 && s2Passed;
    const isEligible = s1Complete && s2Complete;

    const gradedScores = activeSubmissions
      .filter((s) => typeof s.score === 'number')
      .map((s) => s.score as number);
    const scorePool = [
      ...(s1Best !== null ? [s1Best] : []),
      ...(s2Best !== null ? [s2Best] : []),
      ...gradedScores,
    ];
    const averageScore =
      scorePool.length > 0
        ? Math.round(scorePool.reduce((acc, v) => acc + v, 0) / scorePool.length)
        : null;

    const summedLogs = activeTimeLogs.reduce((acc, l) => acc + (l.seconds_spent || 0), 0);
    const totalStudySeconds = Math.max(targetUser?.total_study_seconds ?? 0, summedLogs);

    return {
      s1DoneCount,
      s2DoneCount,
      s1Best,
      s2Best,
      s1Passed,
      s2Passed,
      s1Complete,
      s2Complete,
      isEligible,
      averageScore,
      totalStudySeconds,
    };
  }, [
    activeProgress,
    activeAttempts,
    activeSubmissions,
    activeTimeLogs,
    settings.quiz_pass_threshold,
    targetUser,
  ]);

  const serialCode = useMemo(() => {
    if (!targetUser) return 'SD-AI-1405-001';
    const rawIdx = allUsers.findIndex((u) => u.id === targetUser.id);
    const num = String((rawIdx >= 0 ? rawIdx : 0) + 101).padStart(3, '0');
    return `SD-AI-1405-${num}`;
  }, [targetUser, allUsers]);

  const issueDateLabel = useMemo(() => formatPersianDate(new Date().toISOString()), []);

  const handlePrintCertificate = () => {
    if (!metrics.isEligible && !certificateInstructorMode) {
      showToast('برای چاپ گواهینامه، ابتدا تکمیل جلسات ۱ و ۲ و قبولی در هر دو آزمون الزامی است.', 'warning');
      return;
    }

    document.body.classList.remove('print-target-handout', 'print-target-report-card');
    document.body.classList.add('print-target-certificate');
    showToast(
      'آماده چاپ گواهینامه — در پنجره چاپ گزینه Orientation: Landscape (افقی) و Save as PDF را انتخاب کنید.',
      'info'
    );

    const cleanup = () => {
      document.body.classList.remove('print-target-certificate');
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

  if (!certificateTargetUserId || !targetUser) return null;

  const canPrint = metrics.isEligible || certificateInstructorMode;

  return (
    <>
      {/* Screen Modal Preview (Hidden during print via .no-print) */}
      <div
        className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-modal-title"
        onClick={closeCertificateModal}
      >
        <div
          className="glass-surface w-full max-w-5xl rounded-2xl p-5 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Top Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Award className="h-4 w-4" />
                <span>گواهینامه رسمی پایان کارگاه اجرایی هوش مصنوعی</span>
              </div>
              <h2 id="certificate-modal-title" className="text-lg sm:text-xl font-bold text-slate-50">
                {targetUser.full_name} — {targetUser.department_name}
              </h2>
            </div>

            <button
              type="button"
              onClick={closeCertificateModal}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
              aria-label="بستن پنجره گواهینامه"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {loadingTarget ? (
            <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-10 text-center text-sm text-slate-300">
              در حال دریافت سوابق پیشرفت و نمرات از سامانه...
            </div>
          ) : (
            <>
              {/* Eligibility Status Banner */}
              {metrics.isEligible ? (
                <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-emerald-200">
                  <span className="inline-flex items-center gap-2 font-bold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>
                      شرایط دریافت گواهینامه رسمی احراز شده است (تکمیل ۳ گام و قبولی آزمون در جلسات فعال).
                    </span>
                  </span>
                </div>
              ) : (
                <div className="rounded-xl bg-amber-950/35 border border-amber-500/45 p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2 text-amber-200 font-bold">
                    <span className="inline-flex items-center gap-2">
                      {certificateInstructorMode ? (
                        <ShieldCheck className="h-4 w-4 text-amber-300" />
                      ) : (
                        <Lock className="h-4 w-4 text-amber-400" />
                      )}
                      <span>
                        {certificateInstructorMode
                          ? 'پیش‌نمایش مدرس (دوره برای این مدیر هنوز به پایان نرسیده اما امکان صدور با مجوز مدرس فعال است)'
                          : 'گواهینامه رسمی پس از تکمیل گام‌ها و قبولی در آزمون‌های فعال قابل چاپ خواهد بود'}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-200 tabular-nums">
                    <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2 flex items-center justify-between">
                      <span>جلسه اول ({toPersianDigits(metrics.s1DoneCount)}/۳ گام · آزمون: {metrics.s1Best !== null ? `${toPersianDigits(metrics.s1Best)}٪` : '—'})</span>
                      <span className={metrics.s1Complete ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                        {metrics.s1Complete ? 'تکمیل ✓' : 'ناقص'}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2 flex items-center justify-between">
                      <span>جلسه دوم ({toPersianDigits(metrics.s2DoneCount)}/۳ گام · آزمون: {metrics.s2Best !== null ? `${toPersianDigits(metrics.s2Best)}٪` : '—'})</span>
                      <span className={metrics.s2Complete ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                        {metrics.s2Complete ? 'تکمیل ✓' : 'ناقص'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Certificate Preview Sheet */}
              <div className={!canPrint ? 'opacity-65 pointer-events-none select-none' : ''}>
                <CertificateSheet
                  fullName={targetUser.full_name}
                  jobTitle={targetUser.job_title}
                  departmentName={targetUser.department_name}
                  s1Score={metrics.s1Best}
                  s2Score={metrics.s2Best}
                  averageScore={metrics.averageScore}
                  totalStudySeconds={metrics.totalStudySeconds}
                  serialCode={serialCode}
                  issueDateLabel={issueDateLabel}
                  customLogos={settings.custom_logos}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-sky-400" />
                  <span>خروجی برداری با فونت Vazirmatn و ۳ لوگوی رسمی (پیشنهاد چاپ: افقی Landscape)</span>
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeCertificateModal}
                    className="rounded-xl border border-slate-700 bg-slate-900 hover:border-slate-500 px-4 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    بستن
                  </button>
                  <button
                    type="button"
                    disabled={!canPrint}
                    onClick={handlePrintCertificate}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs sm:text-sm px-5 py-2.5 transition-colors cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    <span>چاپ / دریافت PDF گواهینامه (A4 افقی)</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Dedicated Isolated Print Target (visible ONLY during body.print-target-certificate) */}
      <div id="print-certificate-root" className="print-only-container bg-white text-[#0F172A]">
        <CertificateSheet
          fullName={targetUser.full_name}
          jobTitle={targetUser.job_title}
          departmentName={targetUser.department_name}
          s1Score={metrics.s1Best}
          s2Score={metrics.s2Best}
          averageScore={metrics.averageScore}
          totalStudySeconds={metrics.totalStudySeconds}
          serialCode={serialCode}
          issueDateLabel={issueDateLabel}
          customLogos={settings.custom_logos}
        />
      </div>
    </>
  );
};
