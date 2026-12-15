import React from 'react';
import { BarChart3, CheckCircle2, Lightbulb, Radio } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import type { LivePollRecord } from '../../types/lms';
import { toPersianDigits } from '../../utils/persian';

interface LiveClassroomPollWidgetProps {
  poll?: LivePollRecord | null;
  projectorMode?: boolean;
  compact?: boolean;
}

export const LiveClassroomPollWidget: React.FC<LiveClassroomPollWidgetProps> = ({
  poll: pollProp,
  projectorMode = false,
  compact = false,
}) => {
  const { currentUser, activeLivePoll, voteLivePoll } = useLms();
  const { showToast } = useToast();

  const poll = pollProp !== undefined ? pollProp : activeLivePoll;
  if (!poll || !currentUser) return null;

  const totalVotes = poll.votes_json.length;
  const myVote = poll.votes_json.find((v) => v.user_id === currentUser.id);
  const showResults = Boolean(myVote) || currentUser.role === 'instructor' || projectorMode;

  const counts = poll.options_json.map(
    (_, idx) => poll.votes_json.filter((v) => v.option_index === idx).length
  );

  const uniqueUnitsCount = new Set(poll.votes_json.map((v) => v.department_name)).size;

  const handleVote = async (optionIndex: number) => {
    await voteLivePoll(poll.id, optionIndex);
    showToast('رأی واحد شما در چالش زنده کلاسی ثبت شد.', 'success');
  };

  return (
    <section
      aria-label="چالش و نظرسنجی زنده کلاسی"
      className={`exec-surface rounded-xl ${
        projectorMode ? 'p-6 sm:p-8 space-y-6' : 'p-5 sm:p-6 space-y-5'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-medium text-sky-400">
              <Radio className="h-3.5 w-3.5" />
              <span>چالش زنده کلاسی · جلسه {toPersianDigits(poll.session_number)}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {toPersianDigits(totalVotes)} رأی از {toPersianDigits(uniqueUnitsCount)} واحد
            </span>
          </div>
          <h2
            className={`font-bold text-slate-50 leading-relaxed [text-wrap:balance] ${
              projectorMode
                ? 'text-xl sm:text-2xl'
                : compact
                ? 'text-sm sm:text-base'
                : 'text-base sm:text-lg'
            }`}
          >
            {poll.question}
          </h2>
        </div>

        <span className="text-xs font-medium text-slate-400 shrink-0">
          {myVote ? (
            <span className="text-emerald-400">رأی شما ثبت شد (قابل تغییر)</span>
          ) : (
            'یک گزینه را انتخاب کنید'
          )}
        </span>
      </div>

      <div className="space-y-2.5">
        {poll.options_json.map((option, idx) => {
          const count = counts[idx] ?? 0;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const isSelected = myVote?.option_index === idx;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleVote(idx)}
              className={`relative w-full text-right rounded-lg border overflow-hidden transition-colors cursor-pointer ${
                projectorMode ? 'p-4' : 'px-4 py-3'
              } ${
                isSelected
                  ? 'border-sky-400/70 bg-sky-500/8'
                  : 'border-slate-800 bg-[#0B111E] hover:border-slate-700'
              }`}
            >
              {showResults && (
                <div
                  className={`absolute inset-y-0 right-0 transition-all duration-300 pointer-events-none ${
                    isSelected ? 'bg-sky-500/15' : 'bg-slate-800/40'
                  }`}
                  style={{ width: `${pct}%` }}
                  aria-hidden="true"
                />
              )}

              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 ${
                      isSelected ? 'text-sky-400' : 'text-slate-500'
                    }`}
                  >
                    {toPersianDigits(idx + 1)}.
                  </span>
                  <span
                    className={`leading-relaxed ${
                      projectorMode ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
                    } ${isSelected ? 'text-slate-50 font-semibold' : 'text-slate-200 font-normal'}`}
                  >
                    {option}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                  )}
                </div>

                {showResults && (
                  <div className="flex items-center gap-2 text-xs sm:text-sm tabular-nums shrink-0">
                    <span className="text-slate-400">({toPersianDigits(count)})</span>
                    <span className={isSelected ? 'font-bold text-sky-400' : 'font-semibold text-slate-200'}>
                      {toPersianDigits(pct)}٪
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {showResults && poll.instructor_takeaway && (
        <div className="pt-4 border-t border-slate-800/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 leading-7">
          <Lightbulb className="h-4 w-4 text-emerald-400 shrink-0 mt-1" />
          <div>
            <strong className="text-emerald-400 font-semibold">جمع‌بندی مدرس: </strong>
            {poll.instructor_takeaway}
          </div>
        </div>
      )}

      {projectorMode && totalVotes > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pt-1">
          <BarChart3 className="h-3.5 w-3.5 text-sky-400" />
          <span>واحدهای مشارکت‌کننده:</span>
          <span className="text-slate-200">
            {Array.from(new Set(poll.votes_json.map((v) => v.department_name))).join(' · ')}
          </span>
        </div>
      )}
    </section>
  );
};
