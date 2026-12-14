import React, { useState } from 'react';
import { Lock, Shield, X } from 'lucide-react';
import { COURSE_INFO } from '../data/seadulfOrg';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';

export const InstructorPasswordModal: React.FC = () => {
  const {
    instructorGateOpen,
    setInstructorGateOpen,
    setInstructorUnlockedForSession,
    setRoute,
  } = useLms();
  const { showToast } = useToast();

  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!instructorGateOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === COURSE_INFO.instructorPasswordGate) {
      setInstructorUnlockedForSession(true);
      setInstructorGateOpen(false);
      setPasscode('');
      setError(null);
      setRoute({ view: 'instructor' });
      showToast('دسترسی پنل مدرس برای این نشست فعال شد.', 'success');
    } else {
      setError('رمز عبور دسترسی مدرس نادرست است.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="instructor-gate-title"
      onClick={() => setInstructorGateOpen(false)}
    >
      <div
        className="glass-surface w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-amber-400 shrink-0" />
            <div>
              <h2 id="instructor-gate-title" className="text-base font-bold text-slate-100">
                ورود به پنل مدرس دوره
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">{COURSE_INFO.organizerAndInstructor}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setInstructorGateOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="instructor-passcode" className="block text-xs font-medium text-slate-300">
              رمز عبور ویژه مدرس
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="instructor-passcode"
                type="password"
                dir="ltr"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setError(null);
                }}
                placeholder="••••••••••"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 pr-9 pl-3 py-2.5 text-sm text-slate-100 text-left focus:border-amber-400 focus:outline-none"
                autoFocus
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setInstructorGateOpen(false)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-5 py-2 cursor-pointer"
            >
              تأیید و ورود
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
