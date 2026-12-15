import React from 'react';
import { ToastProvider } from './context/ToastContext';
import { LmsProvider, useLms } from './context/LmsContext';
import { LoginView } from './components/LoginView';
import { AppHeader } from './components/AppHeader';
import { AppFooter } from './components/AppFooter';
import { DashboardView } from './components/DashboardView';
import { ExecutiveWorkbenchView } from './components/ExecutiveWorkbenchView';
import { SessionWorkspace } from './components/SessionWorkspace';
import { InstructorPanelView } from './components/InstructorPanelView';
import { ReportCardModal } from './components/ReportCardModal';
import { InstructorPasswordModal } from './components/InstructorPasswordModal';
import { PresentationMode } from './components/presentation/PresentationMode';
import { PrintHandoutView } from './components/print/PrintHandoutView';
import { CertificateModal } from './components/print/CertificateModal';
import { BrandLogos } from './components/BrandLogos';

const AppShell: React.FC = () => {
  const { isBooting, currentUser, route, settings } = useLms();

  if (isBooting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 text-center">
        <BrandLogos variant="compact" customLogos={settings.custom_logos} />
        <div className="space-y-2">
          <div className="h-1.5 w-48 mx-auto rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-sky-400 animate-pulse" />
          </div>
          <p className="text-sm text-slate-300">
            در حال آماده‌سازی سامانه آموزشی هوش مصنوعی مدیران سی‌دلف...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginView />;
  }

  return (
    <>
      <div id="lms-app-chrome" className="min-h-screen flex flex-col">
        <AppHeader />

        <div className="flex-1">
          {route.view === 'dashboard' && <DashboardView />}
          {route.view === 'workbench' && <ExecutiveWorkbenchView />}
          {route.view === 'session' && (
            <SessionWorkspace sessionNumber={route.sessionNumber} />
          )}
          {route.view === 'instructor' && <InstructorPanelView />}
        </div>

        <AppFooter />
        <InstructorPasswordModal />
      </div>

      <ReportCardModal />
      <PresentationMode />
      <PrintHandoutView />
      <CertificateModal />
    </>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <LmsProvider>
        <AppShell />
      </LmsProvider>
    </ToastProvider>
  );
}
