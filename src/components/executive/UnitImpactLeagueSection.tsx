import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Plus, Trash2 } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import type { ActionCommitmentStatus } from '../../types/lms';
import { toPersianDigits } from '../../utils/persian';

const STATUS_META: Record<
  ActionCommitmentStatus,
  { label: string; nextStatus: ActionCommitmentStatus; nextLabel: string; toneClass: string }
> = {
  planned: {
    label: 'برنامه‌ریزی‌شده',
    nextStatus: 'in_progress',
    nextLabel: 'شروع اجرا',
    toneClass: 'text-slate-400',
  },
  in_progress: {
    label: 'در حال اجرا',
    nextStatus: 'completed',
    nextLabel: 'ثبت اجرای موفق',
    toneClass: 'text-amber-300',
  },
  completed: {
    label: 'اجرا و تثبیت شده',
    nextStatus: 'in_progress',
    nextLabel: 'بازگشت به در حال اجرا',
    toneClass: 'text-emerald-400',
  },
};

export const UnitImpactLeagueSection: React.FC = () => {
  const {
    currentUser,
    unitLeaderboard,
    actionCommitments,
    addActionCommitment,
    updateActionCommitment,
    deleteActionCommitment,
  } = useLms();
  const { showToast } = useToast();

  const [showQuickForm, setShowQuickForm] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [softwareDraft, setSoftwareDraft] = useState('نکسوس و اکسل');
  const [weeklyMinutesDraft, setWeeklyMinutesDraft] = useState(90);
  const [sessionDraft, setSessionDraft] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [noteEditingId, setNoteEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const myCommitments = useMemo(
    () => actionCommitments.filter((c) => c.user_id === currentUser?.id),
    [actionCommitments, currentUser]
  );

  const peerCompletedHighlights = useMemo(
    () =>
      actionCommitments
        .filter((c) => c.status === 'completed' && c.outcome_note.trim().length > 0)
        .slice(0, 3),
    [actionCommitments]
  );

  if (!currentUser) return null;

  const topUnits = unitLeaderboard.slice(0, 6);

  const handleCreateCommitment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleDraft.trim()) {
      showToast('لطفاً عنوان اقدام عملی واحد خود را وارد کنید.', 'warning');
      return;
    }
    setSaving(true);
    try {
      await addActionCommitment({
        session_number: sessionDraft,
        title: titleDraft,
        software_used: softwareDraft || 'سامانه واحد',
        weekly_minutes_saved: weeklyMinutesDraft,
        status: 'in_progress',
      });
      setTitleDraft('');
      setShowQuickForm(false);
      showToast('تعهد اقدام ۷ روزه شما ثبت و در لیگ واحدهای سی‌دلف محاسبه شد.', 'success');
    } finally {
      setSaving(false);
    }
  };

  const handleCycleStatus = async (id: string, nextStatus: ActionCommitmentStatus) => {
    await updateActionCommitment(id, { status: nextStatus });
    showToast(
      nextStatus === 'completed'
        ? 'آفرین! اجرای موفق این اقدام در شاخص سطح ۳ کرک‌پاتریک و رتبه واحد شما ثبت شد.'
        : 'وضعیت تعهد اقدام به‌روزرسانی شد.',
      'success'
    );
  };

  const handleSaveOutcomeNote = async (id: string) => {
    await updateActionCommitment(id, { outcome_note: noteDraft.trim(), status: 'completed' });
    setNoteEditingId(null);
    setNoteDraft('');
    showToast('گزارش نتیجه واقعی واحد ذخیره شد.', 'success');
  };

  return (
    <div
      aria-label="لیگ هوشمندسازی واحدها و تعهدهای اقدام عملی"
      className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch"
    >
      {/* Column 1: Unit Impact League */}
      <div className="exec-surface rounded-xl p-6 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-50">
                لیگ هوشمندسازی واحدهای سی‌دلف
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                بر اساس اقدام‌های تثبیت‌شده و صرفه‌جویی زمانی سالانه
              </p>
            </div>
            <span className="text-xs text-slate-400 tabular-nums shrink-0">
              {toPersianDigits(unitLeaderboard.length)} واحد
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th className="pb-2.5 font-medium">رتبه</th>
                  <th className="pb-2.5 font-medium">واحد سازمانی</th>
                  <th className="pb-2.5 font-medium">اقدام‌ها</th>
                  <th className="pb-2.5 font-medium">صرفه‌جویی</th>
                  <th className="pb-2.5 font-medium">امتیاز</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 tabular-nums">
                {topUnits.map((unit) => {
                  const isMyUnit = unit.department_name === currentUser.department_name;
                  return (
                    <tr
                      key={unit.department_name}
                      className={isMyUnit ? 'bg-sky-500/8' : 'hover:bg-slate-800/30'}
                    >
                      <td className="py-3 font-semibold text-slate-300">
                        {toPersianDigits(unit.rank)}
                      </td>
                      <td className="py-3 font-medium text-slate-100">
                        {unit.department_name}
                        {isMyUnit && (
                          <span className="mr-1.5 text-[11px] font-medium text-sky-400">
                            (شما)
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-slate-300">
                        <span className="text-emerald-400 font-medium">
                          {toPersianDigits(unit.completedCommitments)}
                        </span>
                        <span className="text-slate-500">
                          {' '}
                          / {toPersianDigits(unit.activeCommitments)} فعال
                        </span>
                      </td>
                      <td className="py-3 text-slate-200">
                        {toPersianDigits(unit.annualHoursSaved)} ساعت
                      </td>
                      <td className="py-3 font-semibold text-sky-400">
                        {toPersianDigits(unit.impactPoints)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Peer Showcase — Clean Hairline List (No Nested Cards) */}
        {peerCompletedHighlights.length > 0 && (
          <div className="pt-4 border-t border-slate-800/80 space-y-3">
            <h4 className="text-xs font-semibold text-slate-400">
              دستاوردهای واقعی ثبت‌شده توسط همتایان
            </h4>
            <div className="divide-y divide-slate-800/60">
              {peerCompletedHighlights.map((item) => (
                <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2 text-slate-400 tabular-nums">
                    <span className="font-medium text-emerald-400">{item.department_name}</span>
                    <span>
                      {toPersianDigits(item.weekly_minutes_saved)} دقیقه/هفته صرفه‌جویی
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{item.outcome_note}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Column 2: My 7-Day Action Commitments */}
      <div className="exec-surface rounded-xl p-6 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-50">
                تعهدهای اقدام ۷ روزه واحد شما
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                انتقال مستقیم یادگیری به کار روزمره (کرک‌پاتریک سطح ۳)
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowQuickForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 h-9 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-3.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showQuickForm ? 'بستن فرم' : 'ثبت اقدام جدید'}</span>
            </button>
          </div>

          {showQuickForm && (
            <form
              onSubmit={handleCreateCommitment}
              className="rounded-lg bg-[#0B111E] border border-slate-800 p-4 space-y-3"
            >
              <div className="space-y-1">
                <label htmlFor="ac-title" className="block text-xs font-medium text-slate-200">
                  اقدام مشخص ظرف ۷ روز آینده در واحد شما
                </label>
                <input
                  id="ac-title"
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  placeholder="مثال: تبدیل گزارش شیفت اسمارتک به قالب ۶ لایه با پرامپت R-C-T-F"
                  className="exec-input w-full h-10 px-3 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label htmlFor="ac-sw" className="block text-[11px] text-slate-400">
                    نرم‌افزار مرتبط
                  </label>
                  <input
                    id="ac-sw"
                    type="text"
                    value={softwareDraft}
                    onChange={(e) => setSoftwareDraft(e.target.value)}
                    className="exec-input w-full h-9 px-3 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ac-mins" className="block text-[11px] text-slate-400">
                    صرفه‌جویی هفتگی (دقیقه)
                  </label>
                  <input
                    id="ac-mins"
                    type="number"
                    min={10}
                    max={600}
                    value={weeklyMinutesDraft}
                    onChange={(e) => setWeeklyMinutesDraft(Number(e.target.value) || 30)}
                    className="exec-input w-full h-9 px-3 text-xs tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ac-sess" className="block text-[11px] text-slate-400">
                    مرتبط با جلسه
                  </label>
                  <select
                    id="ac-sess"
                    value={sessionDraft}
                    onChange={(e) => setSessionDraft(Number(e.target.value))}
                    className="exec-input w-full h-9 px-2.5 text-xs"
                  >
                    <option value={1}>جلسه ۱ (حکمرانی و ROI)</option>
                    <option value={2}>جلسه ۲ (پرامپت، صورت‌جلسه، IVA)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-xs px-4 transition-colors cursor-pointer"
                >
                  {saving ? 'در حال ثبت...' : 'ذخیره تعهد ۷ روزه'}
                </button>
              </div>
            </form>
          )}

          {myCommitments.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm font-medium text-slate-200">
                هنوز تعهد اقدام ۷ روزه‌ای برای واحد {currentUser.department_name} ثبت نکرده‌اید
              </p>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                ثبت حتی یک اقدام کوتاه برای اجرا در این هفته، رتبه واحد شما را در لیگ سی‌دلف بالا
                می‌برد.
              </p>
              <button
                type="button"
                onClick={() => setShowQuickForm(true)}
                className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-slate-700 bg-[#0B111E] hover:border-sky-400/60 px-4 text-xs font-medium text-sky-400 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>ثبت اولین اقدام عملی</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {myCommitments.map((item) => {
                const meta = STATUS_META[item.status];
                const annualHours = Number(((item.weekly_minutes_saved * 48) / 60).toFixed(1));
                return (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                          <span className={`font-medium ${meta.toneClass}`}>{meta.label}</span>
                          <span aria-hidden="true">·</span>
                          <span>جلسه {toPersianDigits(item.session_number)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.software_used}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-300">
                            {toPersianDigits(annualHours)} ساعت/سال
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-100 leading-relaxed">
                          {item.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteActionCommitment(item.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                        aria-label="حذف اقدام"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {item.outcome_note && noteEditingId !== item.id && (
                      <p className="text-xs text-emerald-300/90 leading-relaxed">
                        نتیجه ثبت‌شده: {item.outcome_note}
                      </p>
                    )}

                    {noteEditingId === item.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="نتیجه واقعی پس از اجرا..."
                          className="exec-input flex-1 h-9 px-3 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveOutcomeNote(item.id)}
                          className="h-9 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-3.5 cursor-pointer whitespace-nowrap"
                        >
                          ذخیره
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 tabular-nums">
                          <Clock className="h-3 w-3" />
                          <span>هدف: {item.target_date}</span>
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setNoteEditingId(item.id);
                              setNoteDraft(item.outcome_note || '');
                            }}
                            className="text-slate-400 hover:text-slate-200 font-medium cursor-pointer"
                          >
                            ثبت گزارش نتیجه
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCycleStatus(item.id, meta.nextStatus)}
                            className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-medium transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{meta.nextLabel}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
