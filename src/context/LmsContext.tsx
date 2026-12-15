import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  getDataService,
  type IDataService,
  type SaveItOrderCanvasInput,
} from '../services/dataService';
import { DEFAULT_VISIBILITY_CONFIG, getClusterForDepartment } from '../data/seadulfOrg';
import type {
  ActionCommitmentRecord,
  ActionCommitmentStatus,
  AnnouncementRecord,
  AppSettingsState,
  AssignmentSubmissionRecord,
  BottleneckRecord,
  ConnectionMode,
  FileActionType,
  FileViewRecord,
  ItOrderCanvasRecord,
  KirkpatrickSummary,
  LivePollRecord,
  ManagerKpiSummary,
  ModuleProgressRecord,
  QuizAttemptRecord,
  SessionFileRecord,
  SessionGateEvaluation,
  SessionPulseIntent,
  SessionPulseRecord,
  SessionRecord,
  SessionTimeLogRecord,
  SessionTrack,
  SessionVisibilityState,
  SoftwareClusterConfig,
  UnitLeaderboardEntry,
  UserRecord,
} from '../types/lms';

export type ActiveRoute =
  | { view: 'dashboard' }
  | { view: 'workbench' }
  | { view: 'session'; sessionNumber: number }
  | { view: 'instructor' };

interface LmsContextValue {
  isBooting: boolean;
  connectionMode: ConnectionMode;
  dataService: IDataService | null;
  currentUser: UserRecord | null;
  userCluster: SoftwareClusterConfig;
  allUsers: UserRecord[];
  sessions: SessionRecord[];
  visibleSessions: SessionRecord[];
  getSessionVisibility: (sessionNumber: number) => SessionVisibilityState;
  instructorPreviewAsManager: boolean;
  setInstructorPreviewAsManager: (enabled: boolean) => void;
  announcements: AnnouncementRecord[];
  settings: AppSettingsState;
  publishedFiles: SessionFileRecord[];
  moduleProgress: ModuleProgressRecord[];
  fileViews: FileViewRecord[];
  sessionTimeLogs: SessionTimeLogRecord[];
  quizAttempts: QuizAttemptRecord[];
  allQuizAttempts: QuizAttemptRecord[];
  assignmentSubmissions: AssignmentSubmissionRecord[];
  bottlenecks: BottleneckRecord[];
  itOrderCanvases: ItOrderCanvasRecord[];
  actionCommitments: ActionCommitmentRecord[];
  sessionPulses: SessionPulseRecord[];
  livePolls: LivePollRecord[];
  activeLivePoll: LivePollRecord | null;
  unitLeaderboard: UnitLeaderboardEntry[];
  kirkpatrickSummary: KirkpatrickSummary;
  kpis: ManagerKpiSummary;
  route: ActiveRoute;
  setRoute: React.Dispatch<React.SetStateAction<ActiveRoute>>;
  activeTrack: SessionTrack;
  setActiveTrack: (track: SessionTrack) => void;
  presentationMode: boolean;
  setPresentationMode: (enabled: boolean) => void;
  presentationSession: number;
  setPresentationSession: (sessionNumber: number) => void;
  openPresentation: (sessionNumber?: number) => void;
  handoutPrintSession: number | null;
  triggerHandoutPrint: (sessionNumber: number) => void;
  clearHandoutPrint: () => void;
  certificateTargetUserId: string | null;
  certificateInstructorMode: boolean;
  openCertificateModal: (userId: string, instructorMode?: boolean) => void;
  closeCertificateModal: () => void;
  reportCardOpen: boolean;
  setReportCardOpen: (open: boolean) => void;
  instructorGateOpen: boolean;
  setInstructorGateOpen: (open: boolean) => void;
  instructorUnlockedForSession: boolean;
  setInstructorUnlockedForSession: (unlocked: boolean) => void;
  evaluateSessionGate: (sessionNumber: number) => SessionGateEvaluation;
  saveItOrderCanvas: (
    input: Omit<SaveItOrderCanvasInput, 'user_id' | 'user_full_name' | 'department_id' | 'department_name' | 'cluster_id'> & {
      user_id?: string;
      user_full_name?: string;
      department_id?: string;
      department_name?: string;
      cluster_id?: SoftwareClusterConfig['id'];
    }
  ) => Promise<ItOrderCanvasRecord | null>;
  deleteItOrderCanvas: (canvasId: string) => Promise<void>;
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
  addBottleneck: (
    input: Omit<BottleneckRecord, 'id' | 'user_id' | 'created_at'>
  ) => Promise<BottleneckRecord | null>;
  updateBottleneck: (
    bottleneckId: string,
    patch: Partial<Omit<BottleneckRecord, 'id' | 'user_id' | 'created_at'>>
  ) => Promise<BottleneckRecord | null>;
  deleteBottleneck: (bottleneckId: string) => Promise<void>;
  addActionCommitment: (input: {
    session_number: number;
    title: string;
    software_used: string;
    weekly_minutes_saved: number;
    target_date?: string;
    status?: ActionCommitmentStatus;
  }) => Promise<ActionCommitmentRecord | null>;
  updateActionCommitment: (
    commitmentId: string,
    patch: Partial<Pick<ActionCommitmentRecord, 'status' | 'outcome_note' | 'weekly_minutes_saved' | 'title'>>
  ) => Promise<ActionCommitmentRecord | null>;
  deleteActionCommitment: (commitmentId: string) => Promise<void>;
  saveSessionPulse: (input: {
    session_number: number;
    relevance_score: number;
    engagement_score: number;
    apply_intent: SessionPulseIntent;
    feedback_note: string;
  }) => Promise<SessionPulseRecord | null>;
  createLivePoll: (input: {
    session_number: number;
    question: string;
    options_json: string[];
    instructor_takeaway: string;
    is_active?: boolean;
  }) => Promise<LivePollRecord | null>;
  setActiveLivePoll: (pollId: string | null) => Promise<void>;
  voteLivePoll: (pollId: string, optionIndex: number) => Promise<LivePollRecord | null>;
  deleteLivePoll: (pollId: string) => Promise<void>;
  recordHeartbeat: (sessionNumber: number, deltaSeconds: number) => Promise<void>;
  updateSetting: <K extends keyof AppSettingsState>(
    key: K,
    value: AppSettingsState[K]
  ) => Promise<void>;
  resetPreviewDatabase: () => Promise<void>;
}

const DEFAULT_SETTINGS: AppSettingsState = {
  unlock_all_published_sessions: true,
  quiz_pass_threshold: 70,
  custom_logos: { seadulf: '', epsilon: '', hormozganStp: '' },
  visibility_config: structuredClone(DEFAULT_VISIBILITY_CONFIG),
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
  const [allQuizAttempts, setAllQuizAttempts] = useState<QuizAttemptRecord[]>([]);
  const [assignmentSubmissions, setAssignmentSubmissions] = useState<AssignmentSubmissionRecord[]>([]);
  const [bottlenecks, setBottlenecks] = useState<BottleneckRecord[]>([]);
  const [itOrderCanvases, setItOrderCanvases] = useState<ItOrderCanvasRecord[]>([]);
  const [actionCommitments, setActionCommitments] = useState<ActionCommitmentRecord[]>([]);
  const [sessionPulses, setSessionPulses] = useState<SessionPulseRecord[]>([]);
  const [livePolls, setLivePolls] = useState<LivePollRecord[]>([]);

  const [route, setRoute] = useState<ActiveRoute>({ view: 'dashboard' });
  const [activeTrack, setActiveTrack] = useState<SessionTrack>('managerial');
  const [instructorPreviewAsManager, setInstructorPreviewAsManager] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);
  const [presentationSession, setPresentationSession] = useState(1);
  const [handoutPrintSession, setHandoutPrintSession] = useState<number | null>(null);
  const [certificateTargetUserId, setCertificateTargetUserId] = useState<string | null>(null);
  const [certificateInstructorMode, setCertificateInstructorMode] = useState(false);
  const [reportCardOpen, setReportCardOpen] = useState(false);
  const [instructorGateOpen, setInstructorGateOpen] = useState(false);
  const [instructorUnlockedForSession, setInstructorUnlockedForSession] = useState(false);

  const openPresentation = useCallback(
    (sessionNumber?: number) => {
      if (sessionNumber === 1 || sessionNumber === 2) {
        setPresentationSession(sessionNumber);
      } else if (route.view === 'session' && (route.sessionNumber === 1 || route.sessionNumber === 2)) {
        setPresentationSession(route.sessionNumber);
      }
      setPresentationMode(true);
    },
    [route]
  );

  const triggerHandoutPrint = useCallback((sessionNumber: number) => {
    setHandoutPrintSession(sessionNumber);
  }, []);

  const clearHandoutPrint = useCallback(() => {
    setHandoutPrintSession(null);
  }, []);

  const openCertificateModal = useCallback((userId: string, instructorMode = false) => {
    setCertificateTargetUserId(userId);
    setCertificateInstructorMode(instructorMode);
  }, []);

  const closeCertificateModal = useCallback(() => {
    setCertificateTargetUserId(null);
    setCertificateInstructorMode(false);
  }, []);

  const loadGlobalData = useCallback(async (svc: IDataService) => {
    const [
      sessList,
      annList,
      appCfg,
      usersList,
      filesList,
      bnList,
      acList,
      spList,
      pollList,
      allQaList,
      canvasList,
    ] = await Promise.all([
      svc.getSessions(),
      svc.getAnnouncements(),
      svc.getAppSettings(),
      svc.getAllUsers(),
      svc.getSessionFiles(),
      svc.getBottlenecks(),
      svc.getActionCommitments(),
      svc.getSessionPulses(),
      svc.getLivePolls(),
      svc.getAllQuizAttempts(),
      svc.getItOrderCanvases(),
    ]);
    setSessions(sessList);
    setAnnouncements(annList);
    setSettings(appCfg);
    setAllUsers(usersList);
    setPublishedFiles(filesList);
    setBottlenecks(bnList);
    setActionCommitments(acList);
    setSessionPulses(spList);
    setLivePolls(pollList);
    setAllQuizAttempts(allQaList);
    setItOrderCanvases(canvasList);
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
      setInstructorPreviewAsManager(false);
      setActiveTrack(user.department_id === 'it' || user.ai_level === 'advanced' ? 'technical' : 'managerial');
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
    setInstructorPreviewAsManager(false);
    setReportCardOpen(false);
    setInstructorGateOpen(false);
    setPresentationMode(false);
    setHandoutPrintSession(null);
    setCertificateTargetUserId(null);
    setCertificateInstructorMode(false);
    setRoute({ view: 'dashboard' });
  }, []);

  const userCluster = useMemo(
    () => getClusterForDepartment(currentUser?.department_id),
    [currentUser?.department_id]
  );

  const getSessionVisibility = useCallback(
    (sessionNumber: number): SessionVisibilityState => {
      const map = settings.visibility_config?.session_visibility;
      if (map && map[sessionNumber]) {
        return map[sessionNumber];
      }
      return DEFAULT_VISIBILITY_CONFIG.session_visibility[sessionNumber] ?? 'hidden';
    },
    [settings.visibility_config]
  );

  const visibleSessions = useMemo(() => {
    const isInstructorUnfiltered =
      currentUser?.role === 'instructor' && !instructorPreviewAsManager;
    if (isInstructorUnfiltered) {
      return sessions;
    }
    return sessions.filter((s) => getSessionVisibility(s.session_number) !== 'hidden');
  }, [sessions, currentUser?.role, instructorPreviewAsManager, getSessionVisibility]);

  const evaluateSessionGate = useCallback(
    (sessionNumber: number): SessionGateEvaluation => {
      const targetSession = sessions.find((s) => s.session_number === sessionNumber);
      const totalModules = targetSession?.modules?.length ?? 3;
      const completedModules = new Set(
        moduleProgress
          .filter((m) => m.session_number === sessionNumber && m.is_completed)
          .map((m) => m.module_id.replace(/-/g, '_'))
      ).size;

      const attempts = quizAttempts.filter((a) => a.session_number === sessionNumber);
      const bestQuizScore =
        attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : null;
      const quizPassed =
        attempts.some((a) => a.passed || a.score >= settings.quiz_pass_threshold);

      const hasSessionCommitment = actionCommitments.some(
        (c) => c.user_id === currentUser?.id && c.session_number === sessionNumber
      );

      const isCompleted =
        Boolean(targetSession) &&
        quizPassed &&
        ((totalModules > 0 && completedModules >= totalModules) || hasSessionCommitment);

      const vis = getSessionVisibility(sessionNumber);
      const isInstructorUnfiltered =
        currentUser?.role === 'instructor' && !instructorPreviewAsManager;

      if (!targetSession || (!isInstructorUnfiltered && vis === 'hidden')) {
        return {
          isUnlocked: false,
          isCompleted: false,
          completedModules,
          totalModules,
          bestQuizScore,
          quizPassed,
          lockReason: 'این جلسه هنوز توسط مدرس دوره فعال نشده است.',
        };
      }

      if (!isInstructorUnfiltered && vis === 'locked_preview') {
        return {
          isUnlocked: false,
          isCompleted,
          completedModules,
          totalModules,
          bestQuizScore,
          quizPassed,
          lockReason: 'این جلسه در حالت پیش‌نمایش قفل‌شده است و در روز آموزشی مربوطه باز می‌شود.',
        };
      }

      return {
        isUnlocked: true,
        isCompleted,
        completedModules,
        totalModules,
        bestQuizScore,
        quizPassed,
        lockReason: null,
      };
    },
    [
      sessions,
      moduleProgress,
      quizAttempts,
      settings,
      currentUser,
      actionCommitments,
      getSessionVisibility,
      instructorPreviewAsManager,
    ]
  );

  const activeLivePoll = useMemo(
    () => livePolls.find((p) => p.is_active) ?? null,
    [livePolls]
  );

  const unitLeaderboard = useMemo<UnitLeaderboardEntry[]>(() => {
    const map = new Map<
      string,
      {
        managers: Set<string>;
        annualHoursSaved: number;
        completedCommitments: number;
        activeCommitments: number;
        bottlenecksCount: number;
        passedQuizUsers: Set<string>;
      }
    >();

    const ensure = (dept: string) => {
      const key = dept.trim() || 'ستاد مرکزی';
      let item = map.get(key);
      if (!item) {
        item = {
          managers: new Set(),
          annualHoursSaved: 0,
          completedCommitments: 0,
          activeCommitments: 0,
          bottlenecksCount: 0,
          passedQuizUsers: new Set(),
        };
        map.set(key, item);
      }
      return item;
    };

    const userDeptMap = new Map<string, string>();
    for (const u of allUsers) {
      if (u.role === 'manager') {
        userDeptMap.set(u.id, u.department_name);
        ensure(u.department_name).managers.add(u.id);
      }
    }

    for (const bn of bottlenecks) {
      const dept = bn.department_name || userDeptMap.get(bn.user_id) || 'سایر واحدها';
      const entry = ensure(dept);
      entry.annualHoursSaved += Number(bn.annual_hours_saved || 0);
      entry.bottlenecksCount += 1;
    }

    for (const ac of actionCommitments) {
      const dept = ac.department_name || userDeptMap.get(ac.user_id) || 'سایر واحدها';
      const entry = ensure(dept);
      const annualized = Number(((ac.weekly_minutes_saved * 48) / 60).toFixed(1));
      if (ac.status === 'completed') {
        entry.completedCommitments += 1;
        entry.annualHoursSaved += annualized;
      } else {
        entry.activeCommitments += 1;
        entry.annualHoursSaved += Number((annualized * 0.4).toFixed(1));
      }
    }

    for (const qa of allQuizAttempts) {
      if (qa.passed) {
        const dept = userDeptMap.get(qa.user_id);
        if (dept) {
          ensure(dept).passedQuizUsers.add(`${qa.user_id}-${qa.session_number}`);
        }
      }
    }

    const rows = Array.from(map.entries())
      .map(([department_name, data]) => {
        const impactPoints = Math.round(
          data.completedCommitments * 45 +
            data.activeCommitments * 20 +
            data.bottlenecksCount * 25 +
            data.passedQuizUsers.size * 30 +
            Math.min(200, Math.round(data.annualHoursSaved / 3))
        );
        return {
          department_name,
          managersCount: data.managers.size,
          annualHoursSaved: Number(data.annualHoursSaved.toFixed(1)),
          completedCommitments: data.completedCommitments,
          activeCommitments: data.activeCommitments,
          bottlenecksCount: data.bottlenecksCount,
          passedQuizzes: data.passedQuizUsers.size,
          impactPoints,
          rank: 0,
        };
      })
      .filter((r) => r.impactPoints > 0 || r.managersCount > 0)
      .sort((a, b) => b.impactPoints - a.impactPoints || b.annualHoursSaved - a.annualHoursSaved);

    return rows.map((row, idx) => ({ ...row, rank: idx + 1 }));
  }, [allUsers, bottlenecks, actionCommitments, allQuizAttempts]);

  const kirkpatrickSummary = useMemo<KirkpatrickSummary>(() => {
    const l1Count = sessionPulses.length;
    const l1AvgRel =
      l1Count > 0
        ? Number(
            (
              sessionPulses.reduce((acc, p) => acc + p.relevance_score, 0) / l1Count
            ).toFixed(1)
          )
        : null;
    const l1AvgEng =
      l1Count > 0
        ? Number(
            (
              sessionPulses.reduce((acc, p) => acc + p.engagement_score, 0) / l1Count
            ).toFixed(1)
          )
        : null;
    const immediateApplyCount = sessionPulses.filter(
      (p) => p.apply_intent === 'today' || p.apply_intent === 'this_week'
    ).length;
    const level1ImmediateApplyRate =
      l1Count > 0 ? Math.round((immediateApplyCount / l1Count) * 100) : 0;

    const l2AvgScore =
      allQuizAttempts.length > 0
        ? Math.round(
            allQuizAttempts.reduce((acc, a) => acc + a.score, 0) / allQuizAttempts.length
          )
        : null;
    const l2PassCount = new Set(
      allQuizAttempts
        .filter((a) => a.passed)
        .map((a) => `${a.user_id}::${a.session_number}`)
    ).size;

    const l3Completed = actionCommitments.filter((c) => c.status === 'completed').length;
    const l3InProgress = actionCommitments.filter((c) => c.status === 'in_progress').length;

    const bnHours = bottlenecks.reduce((acc, b) => acc + Number(b.annual_hours_saved || 0), 0);
    const acHours = actionCommitments.reduce((acc, c) => {
      const annualized = (c.weekly_minutes_saved * 48) / 60;
      return acc + (c.status === 'completed' ? annualized : annualized * 0.4);
    }, 0);

    const activeUnits = new Set([
      ...bottlenecks.map((b) => b.department_name),
      ...actionCommitments.map((c) => c.department_name),
    ]);

    return {
      level1AvgRelevance: l1AvgRel,
      level1AvgEngagement: l1AvgEng,
      level1ResponseCount: l1Count,
      level1ImmediateApplyRate,
      level2AvgScore: l2AvgScore,
      level2PassCount: l2PassCount,
      level3TotalCommitments: actionCommitments.length,
      level3CompletedCommitments: l3Completed,
      level3InProgressCommitments: l3InProgress,
      level4TotalAnnualHoursSaved: Number((bnHours + acHours).toFixed(1)),
      level4ActiveUnitsCount: activeUnits.size,
    };
  }, [sessionPulses, allQuizAttempts, actionCommitments, bottlenecks]);

  const kpis = useMemo<ManagerKpiSummary>(() => {
    const scopeSessions = visibleSessions.length > 0 ? visibleSessions : sessions;
    const totalSessionsCount = scopeSessions.length || 2;
    let completedSessionsCount = 0;
    let totalStepsCount = 0;
    let completedStepsCount = 0;

    for (const s of scopeSessions) {
      const gate = evaluateSessionGate(s.session_number);
      totalStepsCount += gate.totalModules || 3;
      completedStepsCount += Math.min(gate.totalModules || 3, gate.completedModules);
      if (gate.isCompleted) {
        completedSessionsCount += 1;
      }
    }

    const overallProgressPercent =
      totalStepsCount > 0
        ? Math.round((completedStepsCount / totalStepsCount) * 100)
        : Math.round((completedSessionsCount / totalSessionsCount) * 100);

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

    const visibleSessionSet = new Set(scopeSessions.map((s) => s.session_number));
    const visiblePublishedFiles = publishedFiles.filter((f) =>
      visibleSessionSet.has(f.session_number)
    );
    const visibleFileIds = new Set(visiblePublishedFiles.map((f) => f.id));
    const uniqueViewedFileIds = new Set(
      fileViews.filter((fv) => visibleFileIds.has(fv.file_id)).map((fv) => fv.file_id)
    );

    const myBottlenecks = bottlenecks.filter(
      (b) => b.user_id === currentUser?.id || b.department_name === currentUser?.department_name
    );
    const myCommitments = actionCommitments.filter((c) => c.user_id === currentUser?.id);
    const myBnHours = myBottlenecks.reduce((acc, b) => acc + Number(b.annual_hours_saved || 0), 0);
    const myAcHours = myCommitments.reduce(
      (acc, c) => acc + (c.weekly_minutes_saved * 48) / 60,
      0
    );
    const myUnitEntry = unitLeaderboard.find(
      (u) => u.department_name === currentUser?.department_name
    );

    return {
      completedSessionsCount,
      totalSessionsCount,
      overallProgressPercent,
      averageScorePercent,
      studiedFilesCount: uniqueViewedFileIds.size,
      totalPublishedFilesCount: visiblePublishedFiles.length,
      totalStudySeconds: currentUser?.total_study_seconds ?? 0,
      annualHoursSaved: Number((myBnHours + myAcHours).toFixed(1)),
      activeCommitmentsCount: myCommitments.filter((c) => c.status !== 'completed').length,
      completedCommitmentsCount: myCommitments.filter((c) => c.status === 'completed').length,
      unitRank: myUnitEntry?.rank ?? null,
      totalRankedUnits: unitLeaderboard.length,
    };
  }, [
    visibleSessions,
    sessions,
    evaluateSessionGate,
    quizAttempts,
    assignmentSubmissions,
    fileViews,
    publishedFiles,
    currentUser,
    bottlenecks,
    actionCommitments,
    unitLeaderboard,
  ]);

  const toggleModule = useCallback(
    async (sessionNumber: number, moduleId: string, isCompleted: boolean) => {
      if (!dataService || !currentUser) return;
      const normalizedId = moduleId.replace(/-/g, '_');
      const existingRow = moduleProgress.find(
        (m) =>
          m.session_number === sessionNumber &&
          m.module_id.replace(/-/g, '_') === normalizedId
      );
      const targetModuleId = existingRow?.module_id ?? moduleId;
      const updated = await dataService.toggleModuleCompletion(
        currentUser.id,
        sessionNumber,
        targetModuleId,
        isCompleted
      );
      setModuleProgress((prev) => {
        const idx = prev.findIndex(
          (m) =>
            m.session_number === sessionNumber &&
            m.module_id.replace(/-/g, '_') === normalizedId
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = updated;
          return copy;
        }
        return [...prev, updated];
      });
    },
    [dataService, currentUser, moduleProgress]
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
      setAllQuizAttempts((prev) => [attempt, ...prev]);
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

  const addBottleneck = useCallback(
    async (input: Omit<BottleneckRecord, 'id' | 'user_id' | 'created_at'>) => {
      if (!dataService || !currentUser) return null;
      const created = await dataService.addBottleneck({
        ...input,
        user_id: currentUser.id,
      });
      setBottlenecks((prev) => [created, ...prev]);
      return created;
    },
    [dataService, currentUser]
  );

  const updateBottleneck = useCallback(
    async (
      bottleneckId: string,
      patch: Partial<Omit<BottleneckRecord, 'id' | 'user_id' | 'created_at'>>
    ) => {
      if (!dataService) return null;
      const updated = await dataService.updateBottleneck(bottleneckId, patch);
      setBottlenecks((prev) => prev.map((b) => (b.id === bottleneckId ? updated : b)));
      return updated;
    },
    [dataService]
  );

  const deleteBottleneck = useCallback(
    async (bottleneckId: string) => {
      if (!dataService) return;
      await dataService.deleteBottleneck(bottleneckId);
      setBottlenecks((prev) => prev.filter((b) => b.id !== bottleneckId));
    },
    [dataService]
  );

  const addActionCommitment = useCallback(
    async (input: {
      session_number: number;
      title: string;
      software_used: string;
      weekly_minutes_saved: number;
      target_date?: string;
      status?: ActionCommitmentStatus;
    }) => {
      if (!dataService || !currentUser) return null;
      const due = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const created = await dataService.addActionCommitment({
        user_id: currentUser.id,
        session_number: input.session_number,
        department_name: currentUser.department_name,
        title: input.title.trim(),
        software_used: input.software_used.trim(),
        weekly_minutes_saved: Math.max(5, Math.min(1200, input.weekly_minutes_saved)),
        status: input.status ?? 'planned',
        outcome_note: '',
        target_date: input.target_date ?? due,
      });
      setActionCommitments((prev) => [created, ...prev]);
      return created;
    },
    [dataService, currentUser]
  );

  const updateActionCommitment = useCallback(
    async (
      commitmentId: string,
      patch: Partial<Pick<ActionCommitmentRecord, 'status' | 'outcome_note' | 'weekly_minutes_saved' | 'title'>>
    ) => {
      if (!dataService) return null;
      const updated = await dataService.updateActionCommitment(commitmentId, patch);
      setActionCommitments((prev) =>
        prev.map((c) => (c.id === commitmentId ? updated : c))
      );
      return updated;
    },
    [dataService]
  );

  const deleteActionCommitment = useCallback(
    async (commitmentId: string) => {
      if (!dataService) return;
      await dataService.deleteActionCommitment(commitmentId);
      setActionCommitments((prev) => prev.filter((c) => c.id !== commitmentId));
    },
    [dataService]
  );

  const saveSessionPulse = useCallback(
    async (input: {
      session_number: number;
      relevance_score: number;
      engagement_score: number;
      apply_intent: SessionPulseIntent;
      feedback_note: string;
    }) => {
      if (!dataService || !currentUser) return null;
      const saved = await dataService.saveSessionPulse({
        user_id: currentUser.id,
        ...input,
      });
      setSessionPulses((prev) => {
        const idx = prev.findIndex(
          (p) => p.user_id === currentUser.id && p.session_number === input.session_number
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [saved, ...prev];
      });
      return saved;
    },
    [dataService, currentUser]
  );

  const createLivePoll = useCallback(
    async (input: {
      session_number: number;
      question: string;
      options_json: string[];
      instructor_takeaway: string;
      is_active?: boolean;
    }) => {
      if (!dataService) return null;
      const created = await dataService.createLivePoll(input);
      const fresh = await dataService.getLivePolls();
      setLivePolls(fresh);
      return created;
    },
    [dataService]
  );

  const setActiveLivePoll = useCallback(
    async (pollId: string | null) => {
      if (!dataService) return;
      const fresh = await dataService.setActiveLivePoll(pollId);
      setLivePolls(fresh);
    },
    [dataService]
  );

  const voteLivePoll = useCallback(
    async (pollId: string, optionIndex: number) => {
      if (!dataService || !currentUser) return null;
      const updated = await dataService.voteLivePoll(
        pollId,
        currentUser.id,
        currentUser.department_name,
        optionIndex
      );
      setLivePolls((prev) => prev.map((p) => (p.id === pollId ? updated : p)));
      return updated;
    },
    [dataService, currentUser]
  );

  const deleteLivePoll = useCallback(
    async (pollId: string) => {
      if (!dataService) return;
      await dataService.deleteLivePoll(pollId);
      setLivePolls((prev) => prev.filter((p) => p.id !== pollId));
    },
    [dataService]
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
      setAllUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? { ...u, total_study_seconds: result.totalUserSeconds }
            : u
        )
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

  const saveItOrderCanvas = useCallback(
    async (
      input: Omit<
        SaveItOrderCanvasInput,
        'user_id' | 'user_full_name' | 'department_id' | 'department_name' | 'cluster_id'
      > & {
        user_id?: string;
        user_full_name?: string;
        department_id?: string;
        department_name?: string;
        cluster_id?: SoftwareClusterConfig['id'];
      }
    ) => {
      if (!dataService || !currentUser) return null;
      const saved = await dataService.saveItOrderCanvas({
        ...input,
        user_id: input.user_id ?? currentUser.id,
        user_full_name:
          input.user_full_name ?? `${currentUser.full_name} (${currentUser.job_title})`,
        department_id: input.department_id ?? currentUser.department_id,
        department_name: input.department_name ?? currentUser.department_name,
        cluster_id: input.cluster_id ?? userCluster.id,
      });
      setItOrderCanvases((prev) => {
        const idx = prev.findIndex((c) => c.id === saved.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [saved, ...prev];
      });
      return saved;
    },
    [dataService, currentUser, userCluster.id]
  );

  const deleteItOrderCanvas = useCallback(
    async (canvasId: string) => {
      if (!dataService) return;
      await dataService.deleteItOrderCanvas(canvasId);
      setItOrderCanvases((prev) => prev.filter((c) => c.id !== canvasId));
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
        userCluster,
        allUsers,
        sessions,
        visibleSessions,
        getSessionVisibility,
        instructorPreviewAsManager,
        setInstructorPreviewAsManager,
        announcements,
        settings,
        publishedFiles,
        moduleProgress,
        fileViews,
        sessionTimeLogs,
        quizAttempts,
        allQuizAttempts,
        assignmentSubmissions,
        bottlenecks,
        itOrderCanvases,
        actionCommitments,
        sessionPulses,
        livePolls,
        activeLivePoll,
        unitLeaderboard,
        kirkpatrickSummary,
        kpis,
        route,
        setRoute,
        activeTrack,
        setActiveTrack,
        presentationMode,
        setPresentationMode,
        presentationSession,
        setPresentationSession,
        openPresentation,
        handoutPrintSession,
        triggerHandoutPrint,
        clearHandoutPrint,
        certificateTargetUserId,
        certificateInstructorMode,
        openCertificateModal,
        closeCertificateModal,
        reportCardOpen,
        setReportCardOpen,
        instructorGateOpen,
        setInstructorGateOpen,
        instructorUnlockedForSession,
        setInstructorUnlockedForSession,
        evaluateSessionGate,
        saveItOrderCanvas,
        deleteItOrderCanvas,
        login,
        logout,
        refreshUserData,
        toggleModule,
        recordFileAction,
        submitQuiz,
        submitAssignment,
        addBottleneck,
        updateBottleneck,
        deleteBottleneck,
        addActionCommitment,
        updateActionCommitment,
        deleteActionCommitment,
        saveSessionPulse,
        createLivePoll,
        setActiveLivePoll,
        voteLivePoll,
        deleteLivePoll,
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
