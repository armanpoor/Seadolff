import React from 'react';
import { Shield } from 'lucide-react';
import { BrandLogos } from './BrandLogos';
import { COURSE_INFO } from '../data/seadulfOrg';
import { useLms } from '../context/LmsContext';

export const AppFooter: React.FC = () => {
  const {
    currentUser,
    settings,
    instructorUnlockedForSession,
    setInstructorGateOpen,
    setRoute,
  } = useLms();

  const handleInstructorClick = () => {
    if (currentUser?.role === 'instructor' || instructorUnlockedForSession) {
      setRoute({ view: 'instructor' });
    } else {
      setInstructorGateOpen(true);
    }
  };

  return (
    <footer className="mt-20 border-t border-slate-800/70 bg-[#090E1A]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <BrandLogos variant="footer" customLogos={settings.custom_logos} />

          <button
            type="button"
            onClick={handleInstructorClick}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Shield className="h-3.5 w-3.5 text-slate-500" />
            <span>
              {currentUser?.role === 'instructor' || instructorUnlockedForSession
                ? 'ورود به پنل مدرس'
                : 'دسترسی ویژه مدرس دوره'}
            </span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-5 border-t border-slate-800/60 text-xs text-slate-500">
          <p>
            {COURSE_INFO.organizerAndInstructor} · {COURSE_INFO.supporter}
          </p>
          <p>
            {COURSE_INFO.durationLabel} · {COURSE_INFO.clientLocation}
          </p>
        </div>
      </div>
    </footer>
  );
};
