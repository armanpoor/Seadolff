import React from 'react';
import { Database, Shield } from 'lucide-react';
import { BrandLogos } from './BrandLogos';
import { COURSE_INFO } from '../data/seadulfOrg';
import { useLms } from '../context/LmsContext';

export const AppFooter: React.FC = () => {
  const {
    connectionMode,
    currentUser,
    settings,
    instructorUnlockedForSession,
    setInstructorGateOpen,
    setRoute,
  } = useLms();

  const isLiveSupabase =
    connectionMode === 'supabase_proxy' || connectionMode === 'supabase_client';

  const handleInstructorClick = () => {
    if (currentUser?.role === 'instructor' || instructorUnlockedForSession) {
      setRoute({ view: 'instructor' });
    } else {
      setInstructorGateOpen(true);
    }
  };

  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-slate-950/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <BrandLogos variant="footer" customLogos={settings.custom_logos} />

          <div className="flex flex-col items-center lg:items-end gap-2 text-xs text-slate-400">
            <div
              className={`inline-flex items-center gap-2 font-medium ${
                isLiveSupabase ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              <Database className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isLiveSupabase
                  ? 'متصل به Supabase'
                  : 'حالت پیش‌نمایش محلی — آماده اتصال به Supabase'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleInstructorClick}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>
                {currentUser?.role === 'instructor' || instructorUnlockedForSession
                  ? 'ورود به پنل مدرس'
                  : 'دسترسی ویژه مدرس دوره'}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-5 border-t border-slate-800/70 text-xs text-slate-500">
          <p>
            {COURSE_INFO.organizerAndInstructor} · {COURSE_INFO.supporter}
          </p>
          <p>{COURSE_INFO.clientLocation}</p>
        </div>
      </div>
    </footer>
  );
};
