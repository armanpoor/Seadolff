import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  History,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { QuizAttemptRecord, QuizQuestionRecord, SessionGateEvaluation } from '../types/lms';
import { formatPersianDateTime, toPersianDigits } from '../utils/persian';

export interface IncompleteModuleJumpItem {
  id: string;
  domId: string;
  label: string;
}

interface SessionQuizViewProps {
  sessionNumber: number;
  questions: QuizQuestionRecord[];
  passThreshold: number;
  gate: SessionGateEvaluation;
  attemptCount: number;
  attempts: QuizAttemptRecord[];
  selectedAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  latestAttempt: QuizAttemptRecord | null;
  submittingQuiz: boolean;
  onSubmitQuiz: (e: React.FormEvent) => void;
  onResetQuiz: () => void;
  examUnlocked: boolean;
  completedModulesCount: number;
  totalModulesCount: number;
  incompleteModules: IncompleteModuleJumpItem[];
  onJumpToModule: (domId: string) => void;
  onBackToContent: () => void;
  onReturnDashboard: () => void;
  onOpenReportCard?: () => void;
  onGoToNextSession?: () => void;
}

export const SessionQuizView: React.FC<SessionQuizViewProps> = ({
  sessionNumber,
  questions,
  passThreshold,
  gate,
  attemptCount,
  attempts,
  selectedAnswers,
  onSelectAnswer,
  latestAttempt,
  submittingQuiz,
  onSubmitQuiz,
  onResetQuiz,
  examUnlocked,
  completedModulesCount,
  totalModulesCount,
  incompleteModules,
  onJumpToModule,
  onBackToContent,
  onReturnDashboard,
  onOpenReportCard,
  onGoToNextSession,
}) => {
  const answeredCount = questions.filter((q) => typeof selectedAnswers[q.id] === 'number').length;

  return (
    <section className="exec-surface rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            آزمون ارزیابی تسلط جلسه {toPersianDigits(sessionNumber)}
          </h2>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            حد نصاب قبولی: {toPersianDigits(passThreshold)}٪ · تعداد پرسش‌ها:{' '}
            {toPersianDigits(questions.length)} · پاسخ‌داده‌شده: {toPersianDigits(answeredCount)} از{' '}
            {toPersianDigits(questions.length)}
          </p>
        </div>

        {attemptCount > 0 && (
          <div className="text-xs text-slate-400 tabular-nums">
            بهترین نمره:{' '}
            <strong
              className={
                gate.quizPassed ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'
              }
            >
              {toPersianDigits(gate.bestQuizScore ?? 0)}٪
            </strong>{' '}
            ({toPersianDigits(attemptCount)} تلاش)
          </div>
        )}
      </div>

      {!examUnlocked ? (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-5 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h3 className="text-sm sm:text-base font-semibold text-amber-200">
                آزمون جلسه {toPersianDigits(sessionNumber)} پس از تکمیل هر{' '}
                {toPersianDigits(totalModulesCount)} ماژول آموزشی فعال می‌شود
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-7">
                شما تاکنون {toPersianDigits(completedModulesCount)} از{' '}
                {toPersianDigits(totalModulesCount)} ماژول را تکمیل کرده‌اید. ماژول‌های باقی‌مانده را
                تکمیل کنید تا آزمون فعال شود:
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {incompleteModules.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => onJumpToModule(mod.domId)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-amber-400/50 px-3.5 h-9 text-xs font-medium text-amber-200 transition-colors cursor-pointer"
              >
                <span>رفتن به {mod.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={onBackToContent}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 px-4 h-9 text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>بازگشت به محتوای جلسه</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {latestAttempt && (
            <div
              className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                latestAttempt.passed
                  ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-100'
                  : 'bg-amber-500/10 border-amber-500/35 text-amber-100'
              }`}
            >
              <div className="space-y-1">
                <p className="text-sm sm:text-base font-semibold tabular-nums">
                  نتیجه آزمون: {toPersianDigits(latestAttempt.score)}٪ —{' '}
                  {latestAttempt.passed ? 'قبول شدید ✓' : 'نیازمند مرور و تلاش مجدد'}
                </p>
                <p className="text-xs text-slate-300 leading-6">
                  {latestAttempt.passed
                    ? sessionNumber === 1
                      ? 'نتیجه در کارنامه آموزشی ذخیره شد و مجوز ورود به جلسه دوم صادر گردید.'
                      : 'نتیجه در کارنامه آموزشی شما ذخیره شد و شرط آزمون این جلسه برقرار گردید.'
                    : `برای قبولی باید حداقل ${toPersianDigits(passThreshold)}٪ امتیاز را کسب نمایید. پاسخنامه تشریحی زیر را بررسی کرده و دوباره تلاش کنید.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {latestAttempt.passed && sessionNumber === 1 && onGoToNextSession && (
                  <button
                    type="button"
                    onClick={onGoToNextSession}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-4 h-9 whitespace-nowrap cursor-pointer"
                  >
                    <span>رفتن به جلسه ۲</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                {latestAttempt.passed && (
                  <>
                    <button
                      type="button"
                      onClick={onReturnDashboard}
                      className="rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 text-slate-200 font-medium text-xs px-4 h-9 whitespace-nowrap cursor-pointer"
                    >
                      بازگشت به داشبورد
                    </button>
                    {onOpenReportCard && (
                      <button
                        type="button"
                        onClick={onOpenReportCard}
                        className="rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 text-slate-200 font-medium text-xs px-4 h-9 whitespace-nowrap cursor-pointer"
                      >
                        مشاهده کارنامه
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          <form onSubmit={onSubmitQuiz} className="divide-y divide-slate-800/80">
            {questions.map((q, qIndex) => {
              const showFeedback = latestAttempt !== null;
              const pickedFromAttempt =
                showFeedback && latestAttempt.answers_json
                  ? latestAttempt.answers_json[q.id]
                  : undefined;
              const selectedIdx =
                typeof pickedFromAttempt === 'number' ? pickedFromAttempt : selectedAnswers[q.id];
              const isQuestionCorrect =
                typeof selectedIdx === 'number' && selectedIdx === q.correct_option_index;
              const selectedText =
                typeof selectedIdx === 'number' && q.options_json[selectedIdx]
                  ? q.options_json[selectedIdx]
                  : 'پاسخ ثبت نشده';
              const correctText = q.options_json[q.correct_option_index] ?? '—';

              return (
                <div key={q.id} className="py-6 first:pt-0 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="font-medium text-slate-400">
                      سوال {toPersianDigits(qIndex + 1)} از {toPersianDigits(questions.length)}
                    </span>

                    {showFeedback && (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isQuestionCorrect ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isQuestionCorrect ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>صحیح</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            <span>نادرست</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base font-semibold text-slate-100 leading-7">
                    {q.question_text}
                  </p>

                  <div className="space-y-2">
                    {q.options_json.map((opt, optIdx) => {
                      const isPicked = selectedIdx === optIdx;
                      const isCorrect = optIdx === q.correct_option_index;
                      let optionStyle =
                        'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-600';

                      if (showFeedback) {
                        if (isCorrect) {
                          optionStyle =
                            'border-emerald-500/50 bg-emerald-500/10 text-emerald-100';
                        } else if (isPicked && !isCorrect) {
                          optionStyle = 'border-rose-500/50 bg-rose-500/10 text-rose-100';
                        }
                      } else if (isPicked) {
                        optionStyle = 'border-sky-400 bg-sky-500/10 text-sky-100';
                      }

                      return (
                        <label
                          key={optIdx}
                          className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm cursor-pointer transition-colors ${optionStyle}`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={isPicked}
                            disabled={showFeedback}
                            onChange={() => onSelectAnswer(q.id, optIdx)}
                            className="mt-1 accent-sky-400"
                          />
                          <span className="leading-6">{opt}</span>
                        </label>
                      );
                    })}
                  </div>

                  {showFeedback && (
                    <div className="pt-3 pr-4 border-r-2 border-slate-700 space-y-1.5 text-xs leading-6">
                      <p className="text-slate-400">
                        <span>انتخاب شما: </span>
                        <span
                          className={
                            isQuestionCorrect
                              ? 'text-emerald-300 font-medium'
                              : 'text-rose-300 font-medium'
                          }
                        >
                          {selectedText}
                        </span>
                        <span className="mx-2 text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span>پاسخ صحیح: </span>
                        <span className="text-emerald-300 font-medium">{correctText}</span>
                      </p>
                      {q.explanation && (
                        <p className="text-slate-300">
                          <strong className="text-sky-400 font-medium">توضیح آموزشی: </strong>
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
              <button
                type="button"
                onClick={onBackToContent}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 text-slate-200 text-xs font-medium px-4 h-10 cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                <span>بازگشت به محتوای جلسه</span>
              </button>

              <div className="flex items-center gap-2.5 mr-auto">
                {latestAttempt && (
                  <button
                    type="button"
                    onClick={onResetQuiz}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 text-slate-200 text-xs font-medium px-4 h-10 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>تلاش مجدد</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submittingQuiz || questions.length === 0 || latestAttempt !== null}
                  className="rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm px-6 h-10 transition-colors cursor-pointer"
                >
                  {submittingQuiz ? 'در حال ثبت...' : 'ثبت نهایی و محاسبه نمره'}
                </button>
              </div>
            </div>
          </form>
        </>
      )}

      {/* Compact History of Previous Quiz Attempts */}
      {attempts.length > 0 && (
        <div className="pt-5 border-t border-slate-800/80 space-y-3">
          <h3 className="text-xs font-semibold text-slate-300 flex items-center gap-2 tabular-nums">
            <History className="h-4 w-4 text-sky-400" />
            <span>تاریخچه تلاش‌های قبلی من ({toPersianDigits(attempts.length)} تلاش)</span>
          </h3>

          <div className="overflow-x-auto rounded-xl border border-slate-800/80">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950/70 text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th className="px-4 py-2.5 font-medium">#</th>
                  <th className="px-4 py-2.5 font-medium">تاریخ و زمان</th>
                  <th className="px-4 py-2.5 font-medium">نمره</th>
                  <th className="px-4 py-2.5 font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 tabular-nums">
                {attempts.map((att, index) => (
                  <tr key={att.id} className="hover:bg-slate-800/20">
                    <td className="px-4 py-2.5 text-slate-500">{toPersianDigits(index + 1)}</td>
                    <td className="px-4 py-2.5 text-slate-300 whitespace-nowrap">
                      {formatPersianDateTime(att.attempted_at)}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-slate-100">
                      {toPersianDigits(att.score)}٪
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`font-medium ${
                          att.passed ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {att.passed ? 'قبول ✓' : 'نیازمند تلاش مجدد'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
