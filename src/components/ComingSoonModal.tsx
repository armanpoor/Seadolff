import React from 'react';
import { CheckCircle2, Clock, Target, X } from 'lucide-react';
import type { SessionRecord } from '../types/lms';
import { toPersianDigits } from '../utils/persian';

interface ComingSoonModalProps {
  session: SessionRecord | null;
  onClose: () => void;
}

export const ComingSoonModal: React.FC<ComingSoonModalProps> = ({ session, onClose }) => {
  if (!session) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      onClick={onClose}
    >
      <div
        className="exec-surface w-full max-w-2xl rounded-2xl p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
              <span className="text-sky-400 font-semibold">
                جلسه {toPersianDigits(session.session_number)}
              </span>
              <span aria-hidden="true">·</span>
              <span>فاز {toPersianDigits(session.phase)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span>{toPersianDigits(session.duration_minutes)} دقیقه کارگاهی</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300 font-medium">به‌زودی</span>
            </div>
            <h2
              id="coming-soon-title"
              className="text-lg sm:text-xl font-bold text-slate-50 leading-snug"
            >
              {session.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="بستن پنجره"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-7">{session.summary}</p>

        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-slate-300">محورهای عملیاتی این جلسه</h3>
          <ul className="divide-y divide-slate-800/70 border-y border-slate-800/80">
            {session.topics_json.map((topic, index) => (
              <li
                key={index}
                className="flex items-start gap-3 py-3 text-xs sm:text-sm text-slate-200 leading-6"
              >
                <span className="text-xs font-semibold text-sky-400 tabular-nums mt-0.5 shrink-0">
                  {toPersianDigits(index + 1)}.
                </span>
                <span>{topic}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <Target className="h-4 w-4 shrink-0" />
            <span>دستاورد عینی مدیر در پایان جلسه</span>
          </div>
          <p className="text-sm text-slate-200 leading-7">{session.outcome}</p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800/80 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" />
            <span>مطابق تقویم کارگاهی فعال خواهد شد.</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 text-slate-200 px-4 h-9 text-xs font-medium transition-colors cursor-pointer shrink-0"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};
