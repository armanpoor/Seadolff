import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getDataService, type IDataService } from '../services/dataService';
import type {
  AnnouncementRecord,
  AppSettingsState,
  AssignmentSubmissionRecord,
  ConnectionMode,
  FileActionType,
  FileViewRecord,
  ManagerKpiSummary,
  ModuleProgressRecord,
  QuizAttemptRecord,
  SessionFileRecord,
  SessionGateEvaluation,
  SessionRecord,
  SessionTimeLogRecord,
  SessionTrack,
  UserRecord,
} from '../types/lms';

export type ActiveRoute =
  | { view: 'dashboard' }
  | { view: 'session'; sessionNumber: number }
  | { view: 'instructor' };

interface LmsContextValue {
  isBooting: boolean;
  connectionMode: ConnectionMode;
  dataService: IDataService | null;
  currentUser: UserRecord | null;
  allUsers: UserRecord[];
  sessions: SessionRecord[];
  announcements: AnnouncementRecord[];
  settings: AppSettingsState;
  publishedFiles: SessionFileRecord[];
  moduleProgress: ModuleProgressRecord[];
  fileViews: FileViewRecord[];
  sessionTimeLogs: SessionTimeLogRecord[];
  quizAttempts: QuizAttemptRecord[];
  assignmentSubmissions: AssignmentSubmissionRecord[];
  kpis: ManagerKpiSummary;
  route: ActiveRoute;
  setRoute: React.Dispatch<React.SetStateAction<ActiveRoute>>;
  activeTrack: SessionTrack;
  setActiveTrack: (track: SessionTrack) => void;
  presentationMode: boolean;
  setPresentationMode: (enabled: boolean) => void;
  reportCardOpen: boolean;
  setReportCardOpen: (open: boolean) => void;
  instructorGateOpen: boolean;
  setInstructorGateOpen: (open: boolean) => void;
  instructorUnlockedForSession: boolean;
  setInstructorUnlockedForSession: (unlocked: boolean) => void;
  evaluateSessionGate: (sessionNumber: number) => SessionGateEvaluation;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  refreshUserData: (targetUser?: UserRecord) => Promise<void>;
  toggleModule: (sessionNumber: number, moduleId: string, isCompleted: boolean) => Promise<void>;
  recordFileAction: (fileId: string, actionType: FileActionType) => Promise<void>;
  submitQuiz: (
    sessionNumber: number,
    answers: Record<string, number>
  ) => Promise<QuizAttemptRecord | null>;
  submitAssignment: (
    assignmentId: string,
    textAnswer: string,
    fileName?: string | null
  ) => Promise<AssignmentSubmissionRecord | null>;
  recordHeartbeat: (sessionNumber: number, deltaSeconds: number) => Promise<void>;
  updateSetting: <K extends keyof AppSettingsState>(
    key: K,
    value: AppSettingsState[K]
  ) => Promise<void>;
  resetPreviewDatabase: () => Promise<void>;
}

const DEFAULT_SETTINGS: AppSettingsState = {
  unlock_all_published_sessions: false,
  quiz_pass_threshold: 70,
  custom_logos: { seadulf: '', epsilon: '', hormozganStp: '' },
};

const LmsContext = createContext<LmsContextValue | null>(null);

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isBooting, setIsBooting] = useState(true);
  const [dataService, setDataService] = useState<IDataService | null>(null);
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>('local_preview');

  const [currentUser, setCurrentUser] = useState<UserRecord | null>(null);
  const [allUsers, setAllUsers] = useState<UserRecord[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [settings, setSettings] = useState<AppSettingsState>(DEFAULT_SETTINGS);
  const [publishedFiles, setPublishedFiles] = useState<SessionFileRecord[]>([]);

  const [moduleProgress, setModuleProgress] = useState<ModuleProgressRecord[]>([]);
  const [fileViews, setFileViews] = useState<FileViewRecord[]>([]);
  const [sessionTimeLogs, setSessionTimeLogs] = useState<SessionTimeLogRecord[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>([]);
  const [assignmentSubmissions, setAssignmentSubmissions] = useState<AssignmentSubmissionRecord[]>([]);

  const [route, setRoute] = useState<ActiveRoute>({ view: 'dashboard' });
  const [activeTrack, setActiveTrack] = useState<SessionTrack>('managerial');
  const [presentationMode, setPresentationMode] = useState(false);
  const [reportCardOpen, setReportCardOpen] = useState(false);
  const [instructorGateOpen, setInstructorGateOpen] = useState(false);
  const [instructorUnlockedForSession, setInstructorUnlockedForSession] = useState(false);

  const loadGlobalData = useCallback(async (svc: IDataService) => {
    const [sessList, annList, appCfg, usersList, filesList] = await Promise.all([
      svc.getSessions(),
      svc.getAnnouncements(),
      svc.getAppSettings(),
      svc.getAllUsers(),
      svc.getSessionFiles(),
    ]);
    setSessions(sessList);
    setAnnouncements(annList);
    setSettings(appCfg);
    setAllUsers(usersList);
    setPublishedFiles(filesList);
  }, []);

  const loadUserActivity = useCallback(async (svc: IDataService, userId: string) => {
    const [mp, fv, tl, qa, subs, freshUser] = await Promise.all([
      svc.getModuleProgress(userId),
      svc.getFileViews(userId),
      svc.getSessionTimeLogs(userId),
      svc.getQuizAttempts(userId),
      svc.getAssignmentSubmissions(userId),
      svc.getUserById(userId),
    ]);
    setModuleProgress(mp);
    setFileViews(fv);
    setSessionTimeLogs(tl);
    setQuizAttempts(qa);
    setAssignmentSubmissions(subs);
    if (freshUser) {
      setCurrentUser(freshUser);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getDataService()
      .then(async (svc) => {
        if (!active) return;
        setDataService(svc);
        setConnectionMode(svc.mode);
        await loadGlobalData(svc);
      })
      .finally(() => {
        if (active) setIsBooting(false);
      });
    return () => {
      active = false;
    };
  }, [loadGlobalData]);

  const refreshUserData = useCallback(
    async (targetUser?: UserRecord) => {
      if (!dataService) return;
      await loadGlobalData(dataService);
      const userToLoad = targetUser ?? currentUser;
      if (userToLoad) {
        await loadUserActivity(dataService, userToLoad.id);
      }
    },
    [dataService, currentUser, loadGlobalData, loadUserActivity]
  );

  const login = useCallback(
    async (identifier: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (!dataService) {
        return { ok: false, error: 'سامانه در حال آماده‌سازی است؛ لطفاً لحظه‌ای صبر کنید.' };
      }
      if (!identifier.trim() || !password) {
        return { ok: false, error: 'لطفاً نام کاربری (یا ایمیل) و رمز عبور را وارد نمایید.' };
      }

      const user = await dataService.authenticate(identifier, password);
      if (!user) {
        return {
          ok: false,
          error: 'نام کاربری یا رمز عبور نادرست است. از راهنمای ورود سریع آزمایشی استفاده کنید.',
        };
      }

      setCurrentUser(user);
      setInstructorUnlockedForSession(user.role === 'instructor');
      setActiveTrack(user.ai_level === 'advanced' ? 'technical' : 'managerial');
      await Promise.all([loadGlobalData(dataService), loadUserActivity(dataService, user.id)]);
      setRoute({ view: 'dashboard' });
      return { ok: true };
    },
    [dataService, loadGlobalData, loadUserActivity]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setModuleProgress([]);
    setFileViews([]);
    setSessionTimeLogs([]);
    setQuizAttempts([]);
    setAssignmentSubmissions([]);
    setInstructorUnlockedForSession(false);
    setReportCardOpen(false);
    setInstructorGateOpen(false);
    setPresentationMode(false);
    setRoute({ view: 'dashboard' });
  }, []);

  const evaluateSessionGate = useCallback(
    (sessionNumber: number): SessionGateEvaluation => {
      const targetSession = sessions.find((s) => s.session_number === sessionNumber);
      const totalModules = targetSession?.modules?.length ?? 0;
      const completedModules = moduleProgress.filter(
        (m) => m.session_number === sessionNumber && m.is_completed
      ).length;

      const attempts = quizAttempts.filter((a) => a.session_number === sessionNumber);
      const bestQuizScore =
        attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : null;
      const quizPassed =
        attempts.some((a) => a.passed || a.score >= settings.quiz_pass_threshold);

      const isCompleted =
        targetSession?.status === 'published' &&
        totalModules > 0 &&
        completedModules >= totalModules &&
        quizPassed;

      if (!targetSession || targetSession.status === 'coming_soon') {
        return {
          isUnlocked: false,
          isCompleted: false,
          completedModules,
          totalModules,
          bestQuizScore,
          quizPassed,
          lockReason: 'این جلسه به‌زودی طبق تقویم کارگاهی منتشر می‌شود.',
        };
      }

      // Instructor can always inspect published sessions
      if (currentUser?.role === 'instructor') {
        return {
          isUnlocked: true,
          isCompleted,
          completedModules,
          totalModules,
          bestQuizScore,
          quizPassed,
          lockReason: null,
        };
      }

      if (sessionNumber === 1 || settings.unlock_all_published_sessions || targetSession.is_unlocked_globally) {
        return {
          isUnlocked: true,
          isCompleted,
          completedModules,
          totalModules,
          bestQuizScore,
          quizPassed,
          lockReason: null,
        };
      }

      // Progression gate for Session 2: Session 1 all modules completed AND Session 1 Quiz passed (>= threshold)
      if (sessionNumber === 2) {
        const s1 = sessions.find((s) => s.session_number === 1);
        const s1Total = s1?.modules?.length ?? 4;
        const s1Done = moduleProgress.filter((m) => m.session_number === 1 && m.is_completed).length;
        const s1Attempts = quizAttempts.filter((a) => a.session_number === 1);
        const s1Passed = s1Attempts.some(
          (a) => a.passed || a.score >= settings.quiz_pass_threshold
        );

        if (s1Done >= s1Total && s1Passed) {
          return {
            isUnlocked: true,
            isCompleted,
            completedModules,
            totalModules,
            bestQuizScore,
            quizPassed,
            lockReason: null,
          };
        }

        const missingParts: string[] = [];
        if (s1Done < s1Total) {
          missingParts.push(`تکمیل همه بخش‌های جلسه ۱ (${s1Done} از ${s1Total})`);
        }
        if (!s1Passed) {
          missingParts.push(`کسب نمره قبولی حداقل ${settings.quiz_pass_threshold}٪ در آزمون جلسه ۱`);
        }

        return {
          isUnlocked: false,
          isCompleted: false,
          completedModules,
          totalModules,
          bestQuizScore,
          quizPassed,
          lockReason: `برای باز شدن جلسه ۲ لازم است: ${missingParts.join(' و ')}.`,
        };
      }

      return {
        isUnlocked: false,
        isCompleted: false,
        completedModules,
        totalModules,
        bestQuizScore,
        quizPassed,
        lockReason: 'پیش‌نیازهای جلسه قبلی هنوز تکمیل نشده است.',
      };
    },
    [sessions, moduleProgress, quizAttempts, settings, currentUser]
  );

  const kpis = useMemo<ManagerKpiSummary>(() => {
    const totalSessionsCount = sessions.length || 8;
    let completedSessionsCount = 0;
    for (const s of sessions) {
      if (s.status === 'published' && evaluateSessionGate(s.session_number).isCompleted) {
        completedSessionsCount += 1;
      }
    }

    const overallProgressPercent = Math.round((completedSessionsCount / totalSessionsCount) * 100);

    // Average across best quiz score per attempted session + graded assignments
    const bestQuizPerSession = new Map<number, number>();
    for (const a of quizAttempts) {
      const prev = bestQuizPerSession.get(a.session_number) ?? -1;
      if (a.score > prev) bestQuizPerSession.set(a.session_number, a.score);
    }
    const gradedAssignmentScores = assignmentSubmissions
      .filter((s) => typeof s.score === 'number')
      .map((s) => s.score as number);
    const allScores = [...bestQuizPerSession.values(), ...gradedAssignmentScores];
    const averageScorePercent =
      allScores.length > 0
        ? Math.round(allScores.reduce((acc, v) => acc + v, 0) / allScores.length)
        : null;

    const uniqueViewedFileIds = new Set(fileViews.map((fv) => fv.file_id));

    return {
      completedSessionsCount,
      totalSessionsCount,
      overallProgressPercent,
      averageScorePercent,
      studiedFilesCount: uniqueViewedFileIds.size,
      totalPublishedFilesCount: publishedFiles.length,
      totalStudySeconds: currentUser?.total_study_seconds ?? 0,
    };
  }, [
    sessions,
    evaluateSessionGate,
    quizAttempts,
    assignmentSubmissions,
    fileViews,
    publishedFiles,
    currentUser,
  ]);

  const toggleModule = useCallback(
    async (sessionNumber: number, moduleId: string, isCompleted: boolean) => {
      if (!dataService || !currentUser) return;
      const updated = await dataService.toggleModuleCompletion(
        currentUser.id,
        sessionNumber,
        moduleId,
        isCompleted
      );
      setModuleProgress((prev) => {
        const idx = prev.findIndex(
          (m) => m.session_number === sessionNumber && m.module_id === moduleId
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = updated;
          return copy;
        }
        return [...prev, updated];
      });
    },
    [dataService, currentUser]
  );

  const recordFileAction = useCallback(
    async (fileId: string, actionType: FileActionType) => {
      if (!dataService || !currentUser) return;
      const rec = await dataService.recordFileView(fileId, currentUser.id, actionType);
      setFileViews((prev) => {
        const idx = prev.findIndex(
          (v) => v.file_id === fileId && v.action_type === actionType
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = rec;
          return copy;
        }
        return [...prev, rec];
      });
    },
    [dataService, currentUser]
  );

  const submitQuiz = useCallback(
    async (sessionNumber: number, answers: Record<string, number>) => {
      if (!dataService || !currentUser) return null;
      const attempt = await dataService.submitQuizAttempt(
        currentUser.id,
        sessionNumber,
        answers,
        settings.quiz_pass_threshold
      );
      setQuizAttempts((prev) => [attempt, ...prev]);
      return attempt;
    },
    [dataService, currentUser, settings.quiz_pass_threshold]
  );

  const submitAssignment = useCallback(
    async (assignmentId: string, textAnswer: string, fileName?: string | null) => {
      if (!dataService || !currentUser) return null;
      const sub = await dataService.submitAssignment(
        assignmentId,
        currentUser.id,
        textAnswer,
        fileName
      );
      setAssignmentSubmissions((prev) => {
        const idx = prev.findIndex((s) => s.assignment_id === assignmentId);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = sub;
          return copy;
        }
        return [...prev, sub];
      });
      return sub;
    },
    [dataService, currentUser]
  );

  const recordHeartbeat = useCallback(
    async (sessionNumber: number, deltaSeconds: number) => {
      if (!dataService || !currentUser) return;
      const result = await dataService.recordStudyTime(
        currentUser.id,
        sessionNumber,
        deltaSeconds
      );
      setCurrentUser((prev) =>
        prev ? { ...prev, total_study_seconds: result.totalUserSeconds } : prev
      );
      setSessionTimeLogs((prev) => {
        const idx = prev.findIndex((t) => t.session_number === sessionNumber);
        const now = new Date().toISOString();
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], seconds_spent: result.sessionSeconds, last_ping_at: now };
          return copy;
        }
        return [
          ...prev,
          {
            id: `tl-live-${sessionNumber}`,
            user_id: currentUser.id,
            session_number: sessionNumber,
            seconds_spent: result.sessionSeconds,
            last_ping_at: now,
          },
        ];
      });
    },
    [dataService, currentUser]
  );

  const updateSetting = useCallback(
    async <K extends keyof AppSettingsState>(key: K, value: AppSettingsState[K]) => {
      if (!dataService) return;
      const next = await dataService.updateAppSetting(key, value);
      setSettings(next);
    },
    [dataService]
  );

  const resetPreviewDatabase = useCallback(async () => {
    if (!dataService?.resetPreviewData) return;
    await dataService.resetPreviewData();
    await loadGlobalData(dataService);
    if (currentUser) {
      await loadUserActivity(dataService, currentUser.id);
    }
  }, [dataService, currentUser, loadGlobalData, loadUserActivity]);

  return (
    <LmsContext.Provider
      value={{
        isBooting,
        connectionMode,
        dataService,
        currentUser,
        allUsers,
        sessions,
        announcements,
        settings,
        publishedFiles,
        moduleProgress,
        fileViews,
        sessionTimeLogs,
        quizAttempts,
        assignmentSubmissions,
        kpis,
        route,
        setRoute,
        activeTrack,
        setActiveTrack,
        presentationMode,
        setPresentationMode,
        reportCardOpen,
        setReportCardOpen,
        instructorGateOpen,
        setInstructorGateOpen,
        instructorUnlockedForSession,
        setInstructorUnlockedForSession,
        evaluateSessionGate,
        login,
        logout,
        refreshUserData,
        toggleModule,
        recordFileAction,
        submitQuiz,
        submitAssignment,
        recordHeartbeat,
        updateSetting,
        resetPreviewDatabase,
      }}
    >
      {children}
    </LmsContext.Provider>
  );
};

export function useLms(): LmsContextValue {
  const ctx = useContext(LmsContext);
  if (!ctx) {
    throw new Error('useLms must be used within LmsProvider');
  }
  return ctx;
}
