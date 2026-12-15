import {
  ANNOUNCEMENTS_SEED,
  ASSIGNMENTS_SEED,
  ATTENDANCE_SEED,
  BOTTLENECKS_SEED,
  DEFAULT_VISIBILITY_CONFIG,
  DISCUSSIONS_SEED,
  FILE_VIEWS_SEED,
  IT_ORDER_CANVASES_SEED,
  MODULE_PROGRESS_SEED,
  QUIZ_ATTEMPTS_SEED,
  QUIZ_QUESTIONS_SEED,
  SESSIONS_SEED,
  SESSION_FILES_SEED,
  SESSION_TIME_LOGS_SEED,
  USERS_SEED,
} from '../data/seadulfOrg';
import {
  detectConnectionMode,
  getBrowserSupabaseClient,
  runServerSupabaseQuery,
  type ProxyQueryParams,
} from '../lib/supabase';
import {
  ACTION_COMMITMENTS_SEED,
  LIVE_POLLS_SEED,
  SESSION_PULSES_SEED,
} from '../data/executiveStandardsData';
import type {
  ActionCommitmentRecord,
  ActionCommitmentStatus,
  AnnouncementPriority,
  AnnouncementRecord,
  AppSettingsState,
  AssignmentRecord,
  AssignmentSubmissionRecord,
  AttendanceRecord,
  AttendanceStatus,
  BottleneckRecord,
  ClusterId,
  ConnectionMode,
  CourseVisibilityConfig,
  DiscussionRecord,
  FileActionType,
  FileType,
  FileViewRecord,
  ItOrderCanvasRecord,
  ItOrderCanvasValidationStatus,
  LivePollRecord,
  ModuleProgressRecord,
  QuizAttemptRecord,
  QuizQuestionRecord,
  SessionFileRecord,
  SessionPulseIntent,
  SessionPulseRecord,
  SessionRecord,
  SessionTimeLogRecord,
  SessionVisibilityState,
  SubmissionStatus,
  UserRecord,
} from '../types/lms';

export interface SaveItOrderCanvasInput {
  id?: string;
  user_id: string;
  user_full_name: string;
  department_id: string;
  department_name: string;
  cluster_id: ClusterId;
  tool_title: string;
  source_systems_json: string[];
  real_input: string;
  expected_logic: string;
  desired_nexus_output: string;
  human_approval_point: string;
  estimated_annual_hours_saved: number;
  ambassador_name: string;
  ambassador_role: string;
  it_validation_status?: ItOrderCanvasValidationStatus;
  it_notes?: string;
}

export function normalizeVisibilityConfig(raw: unknown): CourseVisibilityConfig {
  const base = structuredClone(DEFAULT_VISIBILITY_CONFIG);
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<CourseVisibilityConfig>;
  if (obj.session_visibility && typeof obj.session_visibility === 'object') {
    for (let i = 1; i <= 8; i += 1) {
      const val =
        (obj.session_visibility as Record<string | number, unknown>)[i] ??
        (obj.session_visibility as Record<string | number, unknown>)[String(i)];
      if (val === 'visible' || val === 'locked_preview' || val === 'hidden') {
        base.session_visibility[i] = val as SessionVisibilityState;
      }
    }
  }
  if (obj.feature_visibility && typeof obj.feature_visibility === 'object') {
    if (typeof obj.feature_visibility.show_assignment_tab === 'boolean') {
      base.feature_visibility.show_assignment_tab = obj.feature_visibility.show_assignment_tab;
    }
    if (typeof obj.feature_visibility.show_discussions_tab === 'boolean') {
      base.feature_visibility.show_discussions_tab = obj.feature_visibility.show_discussions_tab;
    }
    if (typeof obj.feature_visibility.show_phase0_checklist === 'boolean') {
      base.feature_visibility.show_phase0_checklist = obj.feature_visibility.show_phase0_checklist;
    }
  }
  return base;
}

export interface SaveUserInput {
  id?: string;
  username: string;
  email: string;
  password_plain_or_hash: string;
  full_name: string;
  job_title: string;
  department_id: string;
  department_name: string;
  role: 'manager' | 'instructor';
  ai_level: 'beginner' | 'intermediate' | 'advanced';
  software_stack_json: string[];
}

export interface SaveSessionFileInput {
  id?: string;
  session_number: number;
  title: string;
  description: string;
  file_type: FileType;
  file_url: string;
  file_size: string;
  is_published: boolean;
}

export interface SaveQuizQuestionInput {
  id?: string;
  session_number: number;
  question_text: string;
  options_json: string[];
  correct_option_index: number;
  explanation: string;
  order_index: number;
}

export interface IDataService {
  readonly mode: ConnectionMode;
  authenticate(identifier: string, password: string): Promise<UserRecord | null>;
  getUserById(userId: string): Promise<UserRecord | null>;
  getAllUsers(): Promise<UserRecord[]>;
  saveUser(input: SaveUserInput): Promise<UserRecord>;
  deleteUser(userId: string): Promise<void>;
  replaceManagersBulk(managers: Array<Omit<SaveUserInput, 'id'>>): Promise<UserRecord[]>;
  getSessions(): Promise<SessionRecord[]>;
  updateSessionUnlock(sessionNumber: number, isUnlockedGlobally: boolean): Promise<SessionRecord>;
  getAnnouncements(): Promise<AnnouncementRecord[]>;
  createAnnouncement(input: {
    title: string;
    content: string;
    priority: AnnouncementPriority;
  }): Promise<AnnouncementRecord>;
  deleteAnnouncement(announcementId: string): Promise<void>;
  getAppSettings(): Promise<AppSettingsState>;
  updateAppSetting<K extends keyof AppSettingsState>(
    key: K,
    value: AppSettingsState[K]
  ): Promise<AppSettingsState>;
  getModuleProgress(userId: string): Promise<ModuleProgressRecord[]>;
  getAllModuleProgress(): Promise<ModuleProgressRecord[]>;
  toggleModuleCompletion(
    userId: string,
    sessionNumber: number,
    moduleId: string,
    isCompleted: boolean
  ): Promise<ModuleProgressRecord>;
  getSessionFiles(sessionNumber?: number): Promise<SessionFileRecord[]>;
  getAllSessionFiles(sessionNumber?: number): Promise<SessionFileRecord[]>;
  saveSessionFile(input: SaveSessionFileInput): Promise<SessionFileRecord>;
  deleteSessionFile(fileId: string): Promise<void>;
  uploadCourseFile(
    file: File,
    sessionNumber: number
  ): Promise<{ publicUrl: string; sizeLabel: string; uploadedToStorage: boolean }>;
  getFileViews(userId: string): Promise<FileViewRecord[]>;
  getAllFileViews(): Promise<FileViewRecord[]>;
  recordFileView(
    fileId: string,
    userId: string,
    actionType: FileActionType
  ): Promise<FileViewRecord>;
  getSessionTimeLogs(userId: string): Promise<SessionTimeLogRecord[]>;
  getAllSessionTimeLogs(): Promise<SessionTimeLogRecord[]>;
  recordStudyTime(
    userId: string,
    sessionNumber: number,
    deltaSeconds: number
  ): Promise<{ sessionSeconds: number; totalUserSeconds: number }>;
  getQuizQuestions(sessionNumber: number): Promise<QuizQuestionRecord[]>;
  saveQuizQuestion(input: SaveQuizQuestionInput): Promise<QuizQuestionRecord>;
  deleteQuizQuestion(questionId: string): Promise<void>;
  getQuizAttempts(userId: string): Promise<QuizAttemptRecord[]>;
  getAllQuizAttempts(): Promise<QuizAttemptRecord[]>;
  submitQuizAttempt(
    userId: string,
    sessionNumber: number,
    answers: Record<string, number>,
    passThreshold: number
  ): Promise<QuizAttemptRecord>;
  getAssignments(sessionNumber?: number): Promise<AssignmentRecord[]>;
  getAssignmentSubmissions(userId: string): Promise<AssignmentSubmissionRecord[]>;
  getAllAssignmentSubmissions(): Promise<AssignmentSubmissionRecord[]>;
  submitAssignment(
    assignmentId: string,
    userId: string,
    textAnswer: string,
    fileName?: string | null
  ): Promise<AssignmentSubmissionRecord>;
  gradeAssignmentSubmission(
    submissionId: string,
    score: number,
    feedback: string,
    status: SubmissionStatus
  ): Promise<AssignmentSubmissionRecord>;
  getDiscussions(sessionNumber: number): Promise<DiscussionRecord[]>;
  addDiscussion(
    sessionNumber: number,
    userId: string,
    message: string,
    parentId?: string | null
  ): Promise<DiscussionRecord>;
  getBottlenecks(userId?: string): Promise<BottleneckRecord[]>;
  addBottleneck(
    input: Omit<BottleneckRecord, 'id' | 'created_at'>
  ): Promise<BottleneckRecord>;
  updateBottleneck(
    bottleneckId: string,
    patch: Partial<Omit<BottleneckRecord, 'id' | 'user_id' | 'created_at'>>
  ): Promise<BottleneckRecord>;
  deleteBottleneck(bottleneckId: string): Promise<void>;
  getAttendance(sessionNumber?: number): Promise<AttendanceRecord[]>;
  saveAttendance(
    sessionNumber: number,
    userId: string,
    status: AttendanceStatus,
    note?: string
  ): Promise<AttendanceRecord>;
  getActionCommitments(userId?: string): Promise<ActionCommitmentRecord[]>;
  addActionCommitment(
    input: Omit<ActionCommitmentRecord, 'id' | 'created_at' | 'updated_at'>
  ): Promise<ActionCommitmentRecord>;
  updateActionCommitment(
    commitmentId: string,
    patch: Partial<Pick<ActionCommitmentRecord, 'status' | 'outcome_note' | 'weekly_minutes_saved' | 'title'>>
  ): Promise<ActionCommitmentRecord>;
  deleteActionCommitment(commitmentId: string): Promise<void>;
  getSessionPulses(sessionNumber?: number): Promise<SessionPulseRecord[]>;
  saveSessionPulse(input: {
    user_id: string;
    session_number: number;
    relevance_score: number;
    engagement_score: number;
    apply_intent: SessionPulseIntent;
    feedback_note: string;
  }): Promise<SessionPulseRecord>;
  getLivePolls(): Promise<LivePollRecord[]>;
  createLivePoll(input: {
    session_number: number;
    question: string;
    options_json: string[];
    instructor_takeaway: string;
    is_active?: boolean;
  }): Promise<LivePollRecord>;
  setActiveLivePoll(pollId: string | null): Promise<LivePollRecord[]>;
  voteLivePoll(
    pollId: string,
    userId: string,
    departmentName: string,
    optionIndex: number
  ): Promise<LivePollRecord>;
  deleteLivePoll(pollId: string): Promise<void>;
  getItOrderCanvases(userId?: string): Promise<ItOrderCanvasRecord[]>;
  saveItOrderCanvas(input: SaveItOrderCanvasInput): Promise<ItOrderCanvasRecord>;
  deleteItOrderCanvas(canvasId: string): Promise<void>;
  resetPreviewData?(): Promise<void>;
}

interface LocalStoreSnapshot {
  version: number;
  users: UserRecord[];
  sessions: SessionRecord[];
  module_progress: ModuleProgressRecord[];
  session_files: SessionFileRecord[];
  file_views: FileViewRecord[];
  session_time_logs: SessionTimeLogRecord[];
  quiz_questions: QuizQuestionRecord[];
  quiz_attempts: QuizAttemptRecord[];
  assignments: AssignmentRecord[];
  assignment_submissions: AssignmentSubmissionRecord[];
  bottlenecks: BottleneckRecord[];
  discussions: DiscussionRecord[];
  announcements: AnnouncementRecord[];
  attendance: AttendanceRecord[];
  action_commitments: ActionCommitmentRecord[];
  session_pulses: SessionPulseRecord[];
  live_polls: LivePollRecord[];
  it_order_canvases: ItOrderCanvasRecord[];
  app_settings: AppSettingsState;
}

const STORAGE_KEY = 'seadulf_lms_preview_db_v1';
const SCHEMA_VERSION = 8;

function createSeedSnapshot(): LocalStoreSnapshot {
  return {
    version: SCHEMA_VERSION,
    users: structuredClone(USERS_SEED),
    sessions: structuredClone(SESSIONS_SEED),
    module_progress: structuredClone(MODULE_PROGRESS_SEED),
    session_files: structuredClone(SESSION_FILES_SEED),
    file_views: structuredClone(FILE_VIEWS_SEED),
    session_time_logs: structuredClone(SESSION_TIME_LOGS_SEED),
    quiz_questions: structuredClone(QUIZ_QUESTIONS_SEED),
    quiz_attempts: structuredClone(QUIZ_ATTEMPTS_SEED),
    assignments: structuredClone(ASSIGNMENTS_SEED),
    assignment_submissions: [],
    bottlenecks: structuredClone(BOTTLENECKS_SEED),
    discussions: structuredClone(DISCUSSIONS_SEED),
    announcements: structuredClone(ANNOUNCEMENTS_SEED),
    attendance: structuredClone(ATTENDANCE_SEED),
    action_commitments: structuredClone(ACTION_COMMITMENTS_SEED),
    session_pulses: structuredClone(SESSION_PULSES_SEED),
    live_polls: structuredClone(LIVE_POLLS_SEED),
    it_order_canvases: structuredClone(IT_ORDER_CANVASES_SEED),
    app_settings: {
      unlock_all_published_sessions: true,
      quiz_pass_threshold: 70,
      custom_logos: {
        seadulf: '',
        epsilon: '',
        hormozganStp: '',
      },
      visibility_config: structuredClone(DEFAULT_VISIBILITY_CONFIG),
    },
  };
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// =============================================================================
// 1. LocalPreviewDataService — Full localStorage persistent database
// =============================================================================
export class LocalPreviewDataService implements IDataService {
  readonly mode: ConnectionMode = 'local_preview';
  private store: LocalStoreSnapshot;

  constructor() {
    this.store = this.loadStore();
  }

  private loadStore(): LocalStoreSnapshot {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LocalStoreSnapshot;
        if (parsed && Array.isArray(parsed.users) && parsed.users.length >= 31) {
          if (parsed.version === SCHEMA_VERSION) {
            parsed.app_settings = {
              ...parsed.app_settings,
              visibility_config: normalizeVisibilityConfig(parsed.app_settings?.visibility_config),
            };
            if (!Array.isArray(parsed.it_order_canvases)) {
              parsed.it_order_canvases = structuredClone(IT_ORDER_CANVASES_SEED);
            }
            return parsed;
          }
          // Non-destructive migration to v8: upgrade 8-session 4-day curriculum, 3-step module IDs, 8-session quizzes, visibility_config, and IT order canvases
          const normalizedProgressMap = new Map<string, ModuleProgressRecord>();
          for (const mp of parsed.module_progress || []) {
            let normModuleId = mp.module_id.replace(/-/g, '_');
            // Map legacy s1_m1..m4 and s2_m1..m4 to new 3-step IDs cleanly
            if (normModuleId === 's1_m1') normModuleId = 's1_step1';
            else if (normModuleId === 's1_m2' || normModuleId === 's1_m3') normModuleId = 's1_step2';
            else if (normModuleId === 's1_m4') normModuleId = 's1_step3';
            else if (normModuleId === 's2_m1') normModuleId = 's2_step1';
            else if (normModuleId === 's2_m2' || normModuleId === 's2_m3') normModuleId = 's2_step2';
            else if (normModuleId === 's2_m4') normModuleId = 's2_step3';

            const key = `${mp.user_id}::${mp.session_number}::${normModuleId}`;
            const prev = normalizedProgressMap.get(key);
            if (!prev || (!prev.is_completed && mp.is_completed)) {
              normalizedProgressMap.set(key, { ...mp, module_id: normModuleId });
            }
          }
          const existingFileIds = new Set((parsed.session_files || []).map((f) => f.id));
          const mergedFiles = [
            ...(parsed.session_files || []),
            ...structuredClone(SESSION_FILES_SEED).filter((f) => !existingFileIds.has(f.id)),
          ];
          const existingAsgIds = new Set((parsed.assignments || []).map((a) => a.id));
          const mergedAssignments = [
            ...(parsed.assignments || []),
            ...structuredClone(ASSIGNMENTS_SEED).filter((a) => !existingAsgIds.has(a.id)),
          ];
          const seedAttemptById = new Map(QUIZ_ATTEMPTS_SEED.map((a) => [a.id, a]));
          const migrated: LocalStoreSnapshot = {
            ...parsed,
            version: SCHEMA_VERSION,
            sessions: structuredClone(SESSIONS_SEED),
            module_progress: Array.from(normalizedProgressMap.values()),
            session_files: mergedFiles,
            assignments: mergedAssignments,
            quiz_questions: structuredClone(QUIZ_QUESTIONS_SEED),
            quiz_attempts: (parsed.quiz_attempts || []).map((a) =>
              seedAttemptById.has(a.id) ? structuredClone(seedAttemptById.get(a.id)!) : a
            ),
            action_commitments:
              Array.isArray(parsed.action_commitments) && parsed.action_commitments.length > 0
                ? parsed.action_commitments
                : structuredClone(ACTION_COMMITMENTS_SEED),
            session_pulses:
              Array.isArray(parsed.session_pulses) && parsed.session_pulses.length > 0
                ? parsed.session_pulses
                : structuredClone(SESSION_PULSES_SEED),
            live_polls:
              Array.isArray(parsed.live_polls) && parsed.live_polls.length > 0
                ? parsed.live_polls
                : structuredClone(LIVE_POLLS_SEED),
            it_order_canvases:
              Array.isArray(parsed.it_order_canvases) && parsed.it_order_canvases.length > 0
                ? parsed.it_order_canvases
                : structuredClone(IT_ORDER_CANVASES_SEED),
            app_settings: {
              unlock_all_published_sessions: Boolean(
                parsed.app_settings?.unlock_all_published_sessions ?? true
              ),
              quiz_pass_threshold: Number(parsed.app_settings?.quiz_pass_threshold ?? 70),
              custom_logos: parsed.app_settings?.custom_logos ?? {
                seadulf: '',
                epsilon: '',
                hormozganStp: '',
              },
              visibility_config: normalizeVisibilityConfig(parsed.app_settings?.visibility_config),
            },
          };
          this.saveStore(migrated);
          return migrated;
        }
      }
    } catch {
      // Corrupted or unavailable storage; recreate seed
    }
    const fresh = createSeedSnapshot();
    this.saveStore(fresh);
    return fresh;
  }

  private saveStore(next?: LocalStoreSnapshot): void {
    const data = next ?? this.store;
    this.store = data;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }

  async resetPreviewData(): Promise<void> {
    const fresh = createSeedSnapshot();
    this.saveStore(fresh);
  }

  async authenticate(identifier: string, password: string): Promise<UserRecord | null> {
    const normalized = identifier.trim().toLowerCase();
    const user = this.store.users.find(
      (u) =>
        (u.username.toLowerCase() === normalized || u.email.toLowerCase() === normalized) &&
        u.password_plain_or_hash === password
    );
    if (!user) return null;

    user.last_login = new Date().toISOString();
    this.saveStore();
    return structuredClone(user);
  }

  async getUserById(userId: string): Promise<UserRecord | null> {
    const found = this.store.users.find((u) => u.id === userId);
    return found ? structuredClone(found) : null;
  }

  async getAllUsers(): Promise<UserRecord[]> {
    return structuredClone(this.store.users);
  }

  async getSessions(): Promise<SessionRecord[]> {
    return structuredClone(
      [...this.store.sessions].sort((a, b) => a.session_number - b.session_number)
    );
  }

  async getAnnouncements(): Promise<AnnouncementRecord[]> {
    return structuredClone(
      [...this.store.announcements].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    );
  }

  async getAppSettings(): Promise<AppSettingsState> {
    return structuredClone(this.store.app_settings);
  }

  async updateAppSetting<K extends keyof AppSettingsState>(
    key: K,
    value: AppSettingsState[K]
  ): Promise<AppSettingsState> {
    this.store.app_settings = {
      ...this.store.app_settings,
      [key]: value,
    };
    this.saveStore();
    return structuredClone(this.store.app_settings);
  }

  async getModuleProgress(userId: string): Promise<ModuleProgressRecord[]> {
    return structuredClone(this.store.module_progress.filter((m) => m.user_id === userId));
  }

  async getAllModuleProgress(): Promise<ModuleProgressRecord[]> {
    return structuredClone(this.store.module_progress);
  }

  async toggleModuleCompletion(
    userId: string,
    sessionNumber: number,
    moduleId: string,
    isCompleted: boolean
  ): Promise<ModuleProgressRecord> {
    const existing = this.store.module_progress.find(
      (m) => m.user_id === userId && m.session_number === sessionNumber && m.module_id === moduleId
    );
    const now = new Date().toISOString();
    if (existing) {
      existing.is_completed = isCompleted;
      existing.completed_at = isCompleted ? now : null;
      this.saveStore();
      return structuredClone(existing);
    }
    const created: ModuleProgressRecord = {
      id: generateId('mp'),
      user_id: userId,
      session_number: sessionNumber,
      module_id: moduleId,
      is_completed: isCompleted,
      completed_at: isCompleted ? now : null,
    };
    this.store.module_progress.push(created);
    this.saveStore();
    return structuredClone(created);
  }

  async getSessionFiles(sessionNumber?: number): Promise<SessionFileRecord[]> {
    const files =
      typeof sessionNumber === 'number'
        ? this.store.session_files.filter((f) => f.session_number === sessionNumber && f.is_published)
        : this.store.session_files.filter((f) => f.is_published);
    return structuredClone(files);
  }

  async getFileViews(userId: string): Promise<FileViewRecord[]> {
    return structuredClone(this.store.file_views.filter((v) => v.user_id === userId));
  }

  async recordFileView(
    fileId: string,
    userId: string,
    actionType: FileActionType
  ): Promise<FileViewRecord> {
    const now = new Date().toISOString();
    const existing = this.store.file_views.find(
      (v) => v.file_id === fileId && v.user_id === userId && v.action_type === actionType
    );
    if (existing) {
      existing.view_count += 1;
      existing.last_viewed_at = now;
      this.saveStore();
      return structuredClone(existing);
    }
    const created: FileViewRecord = {
      id: generateId('fv'),
      file_id: fileId,
      user_id: userId,
      action_type: actionType,
      view_count: 1,
      first_viewed_at: now,
      last_viewed_at: now,
    };
    this.store.file_views.push(created);
    this.saveStore();
    return structuredClone(created);
  }

  async getSessionTimeLogs(userId: string): Promise<SessionTimeLogRecord[]> {
    return structuredClone(this.store.session_time_logs.filter((t) => t.user_id === userId));
  }

  async recordStudyTime(
    userId: string,
    sessionNumber: number,
    deltaSeconds: number
  ): Promise<{ sessionSeconds: number; totalUserSeconds: number }> {
    const safeDelta = Math.max(0, Math.floor(deltaSeconds));
    const now = new Date().toISOString();

    let log = this.store.session_time_logs.find(
      (t) => t.user_id === userId && t.session_number === sessionNumber
    );
    if (!log) {
      log = {
        id: generateId('tl'),
        user_id: userId,
        session_number: sessionNumber,
        seconds_spent: 0,
        last_ping_at: now,
      };
      this.store.session_time_logs.push(log);
    }
    log.seconds_spent += safeDelta;
    log.last_ping_at = now;

    const user = this.store.users.find((u) => u.id === userId);
    if (user) {
      user.total_study_seconds += safeDelta;
    }

    this.saveStore();
    return {
      sessionSeconds: log.seconds_spent,
      totalUserSeconds: user ? user.total_study_seconds : log.seconds_spent,
    };
  }

  async getQuizQuestions(sessionNumber: number): Promise<QuizQuestionRecord[]> {
    return structuredClone(
      this.store.quiz_questions
        .filter((q) => q.session_number === sessionNumber)
        .sort((a, b) => a.order_index - b.order_index)
    );
  }

  async getQuizAttempts(userId: string): Promise<QuizAttemptRecord[]> {
    return structuredClone(
      this.store.quiz_attempts
        .filter((a) => a.user_id === userId)
        .sort((a, b) => new Date(b.attempted_at).getTime() - new Date(a.attempted_at).getTime())
    );
  }

  async getAllQuizAttempts(): Promise<QuizAttemptRecord[]> {
    return structuredClone(this.store.quiz_attempts);
  }

  async submitQuizAttempt(
    userId: string,
    sessionNumber: number,
    answers: Record<string, number>,
    passThreshold: number
  ): Promise<QuizAttemptRecord> {
    const questions = this.store.quiz_questions.filter((q) => q.session_number === sessionNumber);
    const total = questions.length;
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correct_option_index) {
        correct += 1;
      }
    }
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = score >= passThreshold;
    const attempt: QuizAttemptRecord = {
      id: generateId('qa'),
      user_id: userId,
      session_number: sessionNumber,
      score,
      passed,
      answers_json: { ...answers },
      attempted_at: new Date().toISOString(),
    };
    this.store.quiz_attempts.push(attempt);
    this.saveStore();
    return structuredClone(attempt);
  }

  async getAssignments(sessionNumber?: number): Promise<AssignmentRecord[]> {
    const list =
      typeof sessionNumber === 'number'
        ? this.store.assignments.filter((a) => a.session_number === sessionNumber)
        : this.store.assignments;
    return structuredClone(list);
  }

  async getAssignmentSubmissions(userId: string): Promise<AssignmentSubmissionRecord[]> {
    return structuredClone(this.store.assignment_submissions.filter((s) => s.user_id === userId));
  }

  async submitAssignment(
    assignmentId: string,
    userId: string,
    textAnswer: string,
    fileName?: string | null
  ): Promise<AssignmentSubmissionRecord> {
    const now = new Date().toISOString();
    const existing = this.store.assignment_submissions.find(
      (s) => s.assignment_id === assignmentId && s.user_id === userId
    );
    if (existing) {
      existing.text_answer = textAnswer;
      existing.file_name = fileName ?? existing.file_name;
      existing.status = 'submitted';
      existing.submitted_at = now;
      this.saveStore();
      return structuredClone(existing);
    }
    const created: AssignmentSubmissionRecord = {
      id: generateId('sub'),
      assignment_id: assignmentId,
      user_id: userId,
      text_answer: textAnswer,
      file_name: fileName ?? null,
      file_url: null,
      score: null,
      instructor_feedback: null,
      status: 'submitted',
      submitted_at: now,
      graded_at: null,
    };
    this.store.assignment_submissions.push(created);
    this.saveStore();
    return structuredClone(created);
  }

  async getDiscussions(sessionNumber: number): Promise<DiscussionRecord[]> {
    return structuredClone(
      this.store.discussions
        .filter((d) => d.session_number === sessionNumber)
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    );
  }

  async addDiscussion(
    sessionNumber: number,
    userId: string,
    message: string,
    parentId?: string | null
  ): Promise<DiscussionRecord> {
    const created: DiscussionRecord = {
      id: generateId('disc'),
      session_number: sessionNumber,
      user_id: userId,
      parent_id: parentId ?? null,
      message: message.trim(),
      created_at: new Date().toISOString(),
    };
    this.store.discussions.push(created);
    this.saveStore();
    return structuredClone(created);
  }

  async getBottlenecks(userId?: string): Promise<BottleneckRecord[]> {
    const list = userId
      ? this.store.bottlenecks.filter((b) => b.user_id === userId)
      : this.store.bottlenecks;
    return structuredClone(
      [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    );
  }

  async addBottleneck(
    input: Omit<BottleneckRecord, 'id' | 'created_at'>
  ): Promise<BottleneckRecord> {
    const created: BottleneckRecord = {
      ...input,
      id: generateId('bn'),
      created_at: new Date().toISOString(),
    };
    this.store.bottlenecks.unshift(created);
    this.saveStore();
    return structuredClone(created);
  }

  async updateBottleneck(
    bottleneckId: string,
    patch: Partial<Omit<BottleneckRecord, 'id' | 'user_id' | 'created_at'>>
  ): Promise<BottleneckRecord> {
    const idx = this.store.bottlenecks.findIndex((b) => b.id === bottleneckId);
    if (idx >= 0) {
      this.store.bottlenecks[idx] = {
        ...this.store.bottlenecks[idx],
        ...patch,
      };
      this.saveStore();
      return structuredClone(this.store.bottlenecks[idx]);
    }
    throw new Error('گلوگاه مورد نظر یافت نشد.');
  }

  async deleteBottleneck(bottleneckId: string): Promise<void> {
    this.store.bottlenecks = this.store.bottlenecks.filter((b) => b.id !== bottleneckId);
    this.saveStore();
  }

  async getAttendance(sessionNumber?: number): Promise<AttendanceRecord[]> {
    const list =
      typeof sessionNumber === 'number'
        ? this.store.attendance.filter((a) => a.session_number === sessionNumber)
        : this.store.attendance;
    return structuredClone(list);
  }

  async saveUser(input: SaveUserInput): Promise<UserRecord> {
    const now = new Date().toISOString();
    if (input.id) {
      const idx = this.store.users.findIndex((u) => u.id === input.id);
      if (idx >= 0) {
        this.store.users[idx] = {
          ...this.store.users[idx],
          ...input,
        };
        this.saveStore();
        return structuredClone(this.store.users[idx]);
      }
    }
    const duplicate = this.store.users.find(
      (u) =>
        u.username.toLowerCase() === input.username.trim().toLowerCase() ||
        u.email.toLowerCase() === input.email.trim().toLowerCase()
    );
    if (duplicate) {
      Object.assign(duplicate, input, { id: duplicate.id });
      this.saveStore();
      return structuredClone(duplicate);
    }
    const created: UserRecord = {
      id: generateId('usr'),
      username: input.username.trim(),
      email: input.email.trim(),
      password_plain_or_hash: input.password_plain_or_hash,
      full_name: input.full_name.trim(),
      job_title: input.job_title.trim(),
      department_id: input.department_id,
      department_name: input.department_name,
      role: input.role,
      ai_level: input.ai_level,
      software_stack_json: input.software_stack_json,
      last_login: null,
      total_study_seconds: 0,
      created_at: now,
    };
    this.store.users.push(created);
    this.saveStore();
    return structuredClone(created);
  }

  async deleteUser(userId: string): Promise<void> {
    this.store.users = this.store.users.filter((u) => u.id !== userId || u.role === 'instructor');
    this.saveStore();
  }

  async replaceManagersBulk(managers: Array<Omit<SaveUserInput, 'id'>>): Promise<UserRecord[]> {
    const instructors = this.store.users.filter((u) => u.role === 'instructor');
    const now = new Date().toISOString();
    const newManagers: UserRecord[] = managers
      .filter((m) => m.role !== 'instructor')
      .map((m, i) => ({
        id: generateId(`mgr${i + 1}`),
        username: m.username.trim(),
        email: m.email.trim(),
        password_plain_or_hash: m.password_plain_or_hash || 'Seadulf@1405',
        full_name: m.full_name.trim(),
        job_title: m.job_title.trim(),
        department_id: m.department_id,
        department_name: m.department_name,
        role: 'manager',
        ai_level: m.ai_level || 'beginner',
        software_stack_json: m.software_stack_json || ['nexus', 'ms_office'],
        last_login: null,
        total_study_seconds: 0,
        created_at: now,
      }));
    this.store.users = [...instructors, ...newManagers];
    this.saveStore();
    return structuredClone(this.store.users);
  }

  async updateSessionUnlock(
    sessionNumber: number,
    isUnlockedGlobally: boolean
  ): Promise<SessionRecord> {
    const idx = this.store.sessions.findIndex((s) => s.session_number === sessionNumber);
    if (idx >= 0) {
      this.store.sessions[idx] = {
        ...this.store.sessions[idx],
        is_unlocked_globally: isUnlockedGlobally,
      };
      this.saveStore();
      return structuredClone(this.store.sessions[idx]);
    }
    throw new Error('جلسه مورد نظر یافت نشد.');
  }

  async createAnnouncement(input: {
    title: string;
    content: string;
    priority: AnnouncementPriority;
  }): Promise<AnnouncementRecord> {
    const created: AnnouncementRecord = {
      id: generateId('ann'),
      title: input.title.trim(),
      content: input.content.trim(),
      priority: input.priority,
      created_at: new Date().toISOString(),
    };
    this.store.announcements.unshift(created);
    this.saveStore();
    return structuredClone(created);
  }

  async deleteAnnouncement(announcementId: string): Promise<void> {
    this.store.announcements = this.store.announcements.filter((a) => a.id !== announcementId);
    this.saveStore();
  }

  async getAllSessionFiles(sessionNumber?: number): Promise<SessionFileRecord[]> {
    const files =
      typeof sessionNumber === 'number'
        ? this.store.session_files.filter((f) => f.session_number === sessionNumber)
        : this.store.session_files;
    return structuredClone(files);
  }

  async saveSessionFile(input: SaveSessionFileInput): Promise<SessionFileRecord> {
    const now = new Date().toISOString();
    if (input.id) {
      const idx = this.store.session_files.findIndex((f) => f.id === input.id);
      if (idx >= 0) {
        this.store.session_files[idx] = {
          ...this.store.session_files[idx],
          ...input,
        };
        this.saveStore();
        return structuredClone(this.store.session_files[idx]);
      }
    }
    const created: SessionFileRecord = {
      id: generateId('file'),
      session_number: input.session_number,
      title: input.title.trim(),
      description: input.description.trim(),
      file_type: input.file_type,
      file_url: input.file_url.trim(),
      file_size: input.file_size.trim() || '۱ مگابایت',
      is_published: input.is_published,
      uploaded_at: now,
    };
    this.store.session_files.unshift(created);
    this.saveStore();
    return structuredClone(created);
  }

  async deleteSessionFile(fileId: string): Promise<void> {
    this.store.session_files = this.store.session_files.filter((f) => f.id !== fileId);
    this.saveStore();
  }

  async uploadCourseFile(
    file: File
  ): Promise<{ publicUrl: string; sizeLabel: string; uploadedToStorage: boolean }> {
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel =
      sizeKb >= 1024
        ? `${(sizeKb / 1024).toFixed(1)} مگابایت`
        : `${sizeKb} کیلوبایت`;
    const publicUrl = await new Promise<string>((resolve) => {
      if (file.size <= 1_500_000) {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : `#uploaded-${file.name}`);
        reader.onerror = () => resolve(`#uploaded-${file.name}`);
        reader.readAsDataURL(file);
      } else {
        resolve(`#uploaded-${file.name}`);
      }
    });
    return { publicUrl, sizeLabel, uploadedToStorage: false };
  }

  async getAllFileViews(): Promise<FileViewRecord[]> {
    return structuredClone(this.store.file_views);
  }

  async getAllSessionTimeLogs(): Promise<SessionTimeLogRecord[]> {
    return structuredClone(this.store.session_time_logs);
  }

  async saveQuizQuestion(input: SaveQuizQuestionInput): Promise<QuizQuestionRecord> {
    if (input.id) {
      const idx = this.store.quiz_questions.findIndex((q) => q.id === input.id);
      if (idx >= 0) {
        this.store.quiz_questions[idx] = {
          ...this.store.quiz_questions[idx],
          ...input,
        };
        this.saveStore();
        return structuredClone(this.store.quiz_questions[idx]);
      }
    }
    const created: QuizQuestionRecord = {
      id: generateId('qq'),
      session_number: input.session_number,
      question_text: input.question_text.trim(),
      options_json: input.options_json.map((o) => o.trim()),
      correct_option_index: input.correct_option_index,
      explanation: input.explanation.trim(),
      order_index: input.order_index,
    };
    this.store.quiz_questions.push(created);
    this.saveStore();
    return structuredClone(created);
  }

  async deleteQuizQuestion(questionId: string): Promise<void> {
    this.store.quiz_questions = this.store.quiz_questions.filter((q) => q.id !== questionId);
    this.saveStore();
  }

  async getAllAssignmentSubmissions(): Promise<AssignmentSubmissionRecord[]> {
    return structuredClone(this.store.assignment_submissions);
  }

  async gradeAssignmentSubmission(
    submissionId: string,
    score: number,
    feedback: string,
    status: SubmissionStatus
  ): Promise<AssignmentSubmissionRecord> {
    const idx = this.store.assignment_submissions.findIndex((s) => s.id === submissionId);
    if (idx < 0) {
      throw new Error('پاسخ تکلیف یافت نشد.');
    }
    this.store.assignment_submissions[idx] = {
      ...this.store.assignment_submissions[idx],
      score,
      instructor_feedback: feedback.trim(),
      status,
      graded_at: new Date().toISOString(),
    };
    this.saveStore();
    return structuredClone(this.store.assignment_submissions[idx]);
  }

  async saveAttendance(
    sessionNumber: number,
    userId: string,
    status: AttendanceStatus,
    note = ''
  ): Promise<AttendanceRecord> {
    const now = new Date().toISOString();
    const existing = this.store.attendance.find(
      (a) => a.session_number === sessionNumber && a.user_id === userId
    );
    if (existing) {
      existing.status = status;
      existing.note = note;
      existing.updated_at = now;
      this.saveStore();
      return structuredClone(existing);
    }
    const created: AttendanceRecord = {
      id: generateId('att'),
      session_number: sessionNumber,
      user_id: userId,
      status,
      note,
      updated_at: now,
    };
    this.store.attendance.push(created);
    this.saveStore();
    return structuredClone(created);
  }

  async getActionCommitments(userId?: string): Promise<ActionCommitmentRecord[]> {
    const list = this.store.action_commitments ?? [];
    const filtered = userId ? list.filter((c) => c.user_id === userId) : list;
    return structuredClone(
      [...filtered].sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    );
  }

  async addActionCommitment(
    input: Omit<ActionCommitmentRecord, 'id' | 'created_at' | 'updated_at'>
  ): Promise<ActionCommitmentRecord> {
    const now = new Date().toISOString();
    const created: ActionCommitmentRecord = {
      ...input,
      id: generateId('ac'),
      created_at: now,
      updated_at: now,
    };
    if (!Array.isArray(this.store.action_commitments)) {
      this.store.action_commitments = [];
    }
    this.store.action_commitments.unshift(created);
    this.saveStore();
    return structuredClone(created);
  }

  async updateActionCommitment(
    commitmentId: string,
    patch: Partial<Pick<ActionCommitmentRecord, 'status' | 'outcome_note' | 'weekly_minutes_saved' | 'title'>>
  ): Promise<ActionCommitmentRecord> {
    const list = this.store.action_commitments ?? [];
    const idx = list.findIndex((c) => c.id === commitmentId);
    if (idx < 0) throw new Error('تعهد اقدام یافت نشد.');
    const updated: ActionCommitmentRecord = {
      ...list[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    list[idx] = updated;
    this.saveStore();
    return structuredClone(updated);
  }

  async deleteActionCommitment(commitmentId: string): Promise<void> {
    this.store.action_commitments = (this.store.action_commitments ?? []).filter(
      (c) => c.id !== commitmentId
    );
    this.saveStore();
  }

  async getSessionPulses(sessionNumber?: number): Promise<SessionPulseRecord[]> {
    const list = this.store.session_pulses ?? [];
    const filtered =
      typeof sessionNumber === 'number'
        ? list.filter((p) => p.session_number === sessionNumber)
        : list;
    return structuredClone(
      [...filtered].sort((a, b) => b.created_at.localeCompare(a.created_at))
    );
  }

  async saveSessionPulse(input: {
    user_id: string;
    session_number: number;
    relevance_score: number;
    engagement_score: number;
    apply_intent: SessionPulseIntent;
    feedback_note: string;
  }): Promise<SessionPulseRecord> {
    if (!Array.isArray(this.store.session_pulses)) {
      this.store.session_pulses = [];
    }
    const now = new Date().toISOString();
    const idx = this.store.session_pulses.findIndex(
      (p) => p.user_id === input.user_id && p.session_number === input.session_number
    );
    if (idx >= 0) {
      this.store.session_pulses[idx] = {
        ...this.store.session_pulses[idx],
        ...input,
        created_at: now,
      };
      this.saveStore();
      return structuredClone(this.store.session_pulses[idx]);
    }
    const created: SessionPulseRecord = {
      id: generateId('sp'),
      ...input,
      created_at: now,
    };
    this.store.session_pulses.unshift(created);
    this.saveStore();
    return structuredClone(created);
  }

  async getLivePolls(): Promise<LivePollRecord[]> {
    const list = this.store.live_polls ?? [];
    return structuredClone([...list].sort((a, b) => b.created_at.localeCompare(a.created_at)));
  }

  async createLivePoll(input: {
    session_number: number;
    question: string;
    options_json: string[];
    instructor_takeaway: string;
    is_active?: boolean;
  }): Promise<LivePollRecord> {
    if (!Array.isArray(this.store.live_polls)) {
      this.store.live_polls = [];
    }
    if (input.is_active) {
      this.store.live_polls = this.store.live_polls.map((p) => ({ ...p, is_active: false }));
    }
    const created: LivePollRecord = {
      id: generateId('poll'),
      session_number: input.session_number,
      question: input.question.trim(),
      options_json: input.options_json.map((o) => o.trim()).filter(Boolean),
      instructor_takeaway: input.instructor_takeaway.trim(),
      is_active: Boolean(input.is_active),
      votes_json: [],
      created_at: new Date().toISOString(),
    };
    this.store.live_polls.unshift(created);
    this.saveStore();
    return structuredClone(created);
  }

  async setActiveLivePoll(pollId: string | null): Promise<LivePollRecord[]> {
    this.store.live_polls = (this.store.live_polls ?? []).map((p) => ({
      ...p,
      is_active: pollId !== null && p.id === pollId,
    }));
    this.saveStore();
    return structuredClone(this.store.live_polls);
  }

  async voteLivePoll(
    pollId: string,
    userId: string,
    departmentName: string,
    optionIndex: number
  ): Promise<LivePollRecord> {
    const list = this.store.live_polls ?? [];
    const poll = list.find((p) => p.id === pollId);
    if (!poll) throw new Error('نظرسنجی یافت نشد.');
    const now = new Date().toISOString();
    const filteredVotes = poll.votes_json.filter((v) => v.user_id !== userId);
    filteredVotes.push({
      user_id: userId,
      department_name: departmentName,
      option_index: optionIndex,
      voted_at: now,
    });
    poll.votes_json = filteredVotes;
    this.saveStore();
    return structuredClone(poll);
  }

  async deleteLivePoll(pollId: string): Promise<void> {
    this.store.live_polls = (this.store.live_polls ?? []).filter((p) => p.id !== pollId);
    this.saveStore();
  }

  async getItOrderCanvases(userId?: string): Promise<ItOrderCanvasRecord[]> {
    const list = this.store.it_order_canvases ?? [];
    const filtered = userId ? list.filter((c) => c.user_id === userId) : list;
    return structuredClone(filtered).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }

  async saveItOrderCanvas(input: SaveItOrderCanvasInput): Promise<ItOrderCanvasRecord> {
    if (!Array.isArray(this.store.it_order_canvases)) {
      this.store.it_order_canvases = [];
    }
    const now = new Date().toISOString();
    const existingIdx = input.id
      ? this.store.it_order_canvases.findIndex((c) => c.id === input.id)
      : -1;

    if (existingIdx >= 0) {
      const existing = this.store.it_order_canvases[existingIdx];
      const updated: ItOrderCanvasRecord = {
        ...existing,
        ...input,
        id: existing.id,
        it_validation_status: input.it_validation_status ?? existing.it_validation_status,
        it_notes: input.it_notes ?? existing.it_notes,
        updated_at: now,
      };
      this.store.it_order_canvases[existingIdx] = updated;
      this.saveStore();
      return structuredClone(updated);
    }

    const created: ItOrderCanvasRecord = {
      id: generateId('canvas'),
      user_id: input.user_id,
      user_full_name: input.user_full_name,
      department_id: input.department_id,
      department_name: input.department_name,
      cluster_id: input.cluster_id,
      tool_title: input.tool_title.trim(),
      source_systems_json: input.source_systems_json,
      real_input: input.real_input.trim(),
      expected_logic: input.expected_logic.trim(),
      desired_nexus_output: input.desired_nexus_output.trim(),
      human_approval_point: input.human_approval_point.trim(),
      estimated_annual_hours_saved: Number(input.estimated_annual_hours_saved || 0),
      ambassador_name: input.ambassador_name.trim(),
      ambassador_role: input.ambassador_role.trim(),
      it_validation_status: input.it_validation_status ?? 'pending',
      it_notes: input.it_notes ?? '',
      created_at: now,
      updated_at: now,
    };
    this.store.it_order_canvases.unshift(created);
    this.saveStore();
    return structuredClone(created);
  }

  async deleteItOrderCanvas(canvasId: string): Promise<void> {
    this.store.it_order_canvases = (this.store.it_order_canvases ?? []).filter(
      (c) => c.id !== canvasId
    );
    this.saveStore();
  }
}

// =============================================================================
// 2. SupabaseDataService — Live PostgreSQL (auto-supports Proxy & Direct Client)
// =============================================================================
export class SupabaseDataService implements IDataService {
  readonly mode: ConnectionMode;
  private fallback: LocalPreviewDataService;

  constructor(mode: 'supabase_proxy' | 'supabase_client') {
    this.mode = mode;
    this.fallback = new LocalPreviewDataService();
  }

  private async exec<T = Record<string, unknown>>(params: ProxyQueryParams): Promise<T[]> {
    if (this.mode === 'supabase_proxy') {
      return runServerSupabaseQuery<T>(params);
    }

    const client = getBrowserSupabaseClient();
    if (!client) {
      throw new Error('کلاینت Supabase در دسترس نیست.');
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any;
    const fromTable = client.from(params.table);

    if (params.action === 'select') {
      query = fromTable.select(params.columns || '*');
    } else if (params.action === 'insert') {
      query = fromTable.insert(params.payload!).select('*');
    } else if (params.action === 'upsert') {
      query = fromTable
        .upsert(params.payload!, params.onConflict ? { onConflict: params.onConflict } : undefined)
        .select('*');
    } else if (params.action === 'update') {
      query = fromTable.update(params.payload!).select('*');
    } else {
      query = fromTable.delete().select('*');
    }

    for (const f of params.filters || []) {
      if (f.op === 'eq') query = query.eq(f.column, f.value);
      else if (f.op === 'neq') query = query.neq(f.column, f.value);
      else if (f.op === 'in' && Array.isArray(f.value)) query = query.in(f.column, f.value);
      else if (f.op === 'gte') query = query.gte(f.column, f.value);
      else if (f.op === 'lte') query = query.lte(f.column, f.value);
    }

    if (params.orderBy) {
      query = query.order(params.orderBy.column, { ascending: params.orderBy.ascending ?? true });
    }
    if (params.limit) {
      query = query.limit(params.limit);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(error.message);
    }
    return (data ?? []) as T[];
  }

  async authenticate(identifier: string, password: string): Promise<UserRecord | null> {
    try {
      const normalized = identifier.trim().toLowerCase();
      const users = await this.exec<UserRecord>({
        table: 'users',
        action: 'select',
      });
      const matched = users.find(
        (u) =>
          (u.username.toLowerCase() === normalized || u.email.toLowerCase() === normalized) &&
          u.password_plain_or_hash === password
      );
      if (!matched) {
        // If remote users table is empty (freshly provisioned Supabase), fallback to local seed
        if (users.length === 0) {
          return this.fallback.authenticate(identifier, password);
        }
        return null;
      }
      const now = new Date().toISOString();
      await this.exec({
        table: 'users',
        action: 'update',
        filters: [{ column: 'id', op: 'eq', value: matched.id }],
        payload: { last_login: now },
      });
      return { ...matched, last_login: now };
    } catch {
      return this.fallback.authenticate(identifier, password);
    }
  }

  async getUserById(userId: string): Promise<UserRecord | null> {
    try {
      const rows = await this.exec<UserRecord>({
        table: 'users',
        action: 'select',
        filters: [{ column: 'id', op: 'eq', value: userId }],
        limit: 1,
      });
      return rows[0] ?? this.fallback.getUserById(userId);
    } catch {
      return this.fallback.getUserById(userId);
    }
  }

  async getAllUsers(): Promise<UserRecord[]> {
    try {
      const rows = await this.exec<UserRecord>({
        table: 'users',
        action: 'select',
        orderBy: { column: 'created_at', ascending: true },
      });
      return rows.length > 0 ? rows : this.fallback.getAllUsers();
    } catch {
      return this.fallback.getAllUsers();
    }
  }

  async getSessions(): Promise<SessionRecord[]> {
    try {
      const rows = await this.exec<SessionRecord>({
        table: 'sessions',
        action: 'select',
        orderBy: { column: 'session_number', ascending: true },
      });
      if (rows.length === 0) return this.fallback.getSessions();
      // Merge updated 8-session 4-day curriculum metadata & 3-step outlines onto live session records
      const seedByNum = new Map(SESSIONS_SEED.map((s) => [s.session_number, s]));
      return rows.map((r) => {
        const seed = seedByNum.get(r.session_number);
        if (!seed) {
          return {
            ...r,
            day_number: (Math.ceil(r.session_number / 2) as 1 | 2 | 3 | 4),
          };
        }
        return {
          ...seed,
          id: r.id || seed.id,
          is_unlocked_globally: r.is_unlocked_globally,
        };
      });
    } catch {
      return this.fallback.getSessions();
    }
  }

  async getAnnouncements(): Promise<AnnouncementRecord[]> {
    try {
      const rows = await this.exec<AnnouncementRecord>({
        table: 'announcements',
        action: 'select',
        orderBy: { column: 'created_at', ascending: false },
      });
      return rows.length > 0 ? rows : this.fallback.getAnnouncements();
    } catch {
      return this.fallback.getAnnouncements();
    }
  }

  async getAppSettings(): Promise<AppSettingsState> {
    try {
      const rows = await this.exec<{ key: string; value_json: unknown }>({
        table: 'app_settings',
        action: 'select',
      });
      if (rows.length === 0) return this.fallback.getAppSettings();
      const map = new Map(rows.map((r) => [r.key, r.value_json]));
      return {
        unlock_all_published_sessions: Boolean(map.get('unlock_all_published_sessions') ?? false),
        quiz_pass_threshold: Number(map.get('quiz_pass_threshold') ?? 70),
        custom_logos: (map.get('custom_logos') as AppSettingsState['custom_logos']) ?? {
          seadulf: '',
          epsilon: '',
          hormozganStp: '',
        },
        visibility_config: normalizeVisibilityConfig(map.get('visibility_config')),
      };
    } catch {
      return this.fallback.getAppSettings();
    }
  }

  async updateAppSetting<K extends keyof AppSettingsState>(
    key: K,
    value: AppSettingsState[K]
  ): Promise<AppSettingsState> {
    try {
      await this.exec({
        table: 'app_settings',
        action: 'upsert',
        onConflict: 'key',
        payload: {
          key,
          value_json: value,
          updated_at: new Date().toISOString(),
        },
      });
      return this.getAppSettings();
    } catch {
      return this.fallback.updateAppSetting(key, value);
    }
  }

  async getModuleProgress(userId: string): Promise<ModuleProgressRecord[]> {
    try {
      return await this.exec<ModuleProgressRecord>({
        table: 'module_progress',
        action: 'select',
        filters: [{ column: 'user_id', op: 'eq', value: userId }],
      });
    } catch {
      return this.fallback.getModuleProgress(userId);
    }
  }

  async getAllModuleProgress(): Promise<ModuleProgressRecord[]> {
    try {
      return await this.exec<ModuleProgressRecord>({
        table: 'module_progress',
        action: 'select',
      });
    } catch {
      return this.fallback.getAllModuleProgress();
    }
  }

  async toggleModuleCompletion(
    userId: string,
    sessionNumber: number,
    moduleId: string,
    isCompleted: boolean
  ): Promise<ModuleProgressRecord> {
    try {
      const now = new Date().toISOString();
      const rows = await this.exec<ModuleProgressRecord>({
        table: 'module_progress',
        action: 'upsert',
        onConflict: 'user_id,session_number,module_id',
        payload: {
          user_id: userId,
          session_number: sessionNumber,
          module_id: moduleId,
          is_completed: isCompleted,
          completed_at: isCompleted ? now : null,
        },
      });
      if (rows[0]) return rows[0];
      return this.fallback.toggleModuleCompletion(userId, sessionNumber, moduleId, isCompleted);
    } catch {
      return this.fallback.toggleModuleCompletion(userId, sessionNumber, moduleId, isCompleted);
    }
  }

  async getSessionFiles(sessionNumber?: number): Promise<SessionFileRecord[]> {
    try {
      const filters = [
        { column: 'is_published', op: 'eq' as const, value: true },
        ...(typeof sessionNumber === 'number'
          ? [{ column: 'session_number', op: 'eq' as const, value: sessionNumber }]
          : []),
      ];
      const rows = await this.exec<SessionFileRecord>({
        table: 'session_files',
        action: 'select',
        filters,
      });
      return rows.length > 0 ? rows : this.fallback.getSessionFiles(sessionNumber);
    } catch {
      return this.fallback.getSessionFiles(sessionNumber);
    }
  }

  async getFileViews(userId: string): Promise<FileViewRecord[]> {
    try {
      return await this.exec<FileViewRecord>({
        table: 'file_views',
        action: 'select',
        filters: [{ column: 'user_id', op: 'eq', value: userId }],
      });
    } catch {
      return this.fallback.getFileViews(userId);
    }
  }

  async recordFileView(
    fileId: string,
    userId: string,
    actionType: FileActionType
  ): Promise<FileViewRecord> {
    try {
      const existing = await this.exec<FileViewRecord>({
        table: 'file_views',
        action: 'select',
        filters: [
          { column: 'file_id', op: 'eq', value: fileId },
          { column: 'user_id', op: 'eq', value: userId },
          { column: 'action_type', op: 'eq', value: actionType },
        ],
        limit: 1,
      });
      const now = new Date().toISOString();
      if (existing[0]) {
        const updated = await this.exec<FileViewRecord>({
          table: 'file_views',
          action: 'update',
          filters: [{ column: 'id', op: 'eq', value: existing[0].id }],
          payload: {
            view_count: existing[0].view_count + 1,
            last_viewed_at: now,
          },
        });
        if (updated[0]) return updated[0];
      }
      const inserted = await this.exec<FileViewRecord>({
        table: 'file_views',
        action: 'insert',
        payload: {
          file_id: fileId,
          user_id: userId,
          action_type: actionType,
          view_count: 1,
          first_viewed_at: now,
          last_viewed_at: now,
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.recordFileView(fileId, userId, actionType);
    } catch {
      return this.fallback.recordFileView(fileId, userId, actionType);
    }
  }

  async getSessionTimeLogs(userId: string): Promise<SessionTimeLogRecord[]> {
    try {
      return await this.exec<SessionTimeLogRecord>({
        table: 'session_time_logs',
        action: 'select',
        filters: [{ column: 'user_id', op: 'eq', value: userId }],
      });
    } catch {
      return this.fallback.getSessionTimeLogs(userId);
    }
  }

  async recordStudyTime(
    userId: string,
    sessionNumber: number,
    deltaSeconds: number
  ): Promise<{ sessionSeconds: number; totalUserSeconds: number }> {
    try {
      const safeDelta = Math.max(0, Math.floor(deltaSeconds));
      const now = new Date().toISOString();
      const logs = await this.exec<SessionTimeLogRecord>({
        table: 'session_time_logs',
        action: 'select',
        filters: [
          { column: 'user_id', op: 'eq', value: userId },
          { column: 'session_number', op: 'eq', value: sessionNumber },
        ],
        limit: 1,
      });
      const nextSessionSeconds = (logs[0]?.seconds_spent ?? 0) + safeDelta;
      await this.exec({
        table: 'session_time_logs',
        action: 'upsert',
        onConflict: 'user_id,session_number',
        payload: {
          user_id: userId,
          session_number: sessionNumber,
          seconds_spent: nextSessionSeconds,
          last_ping_at: now,
        },
      });

      const user = await this.getUserById(userId);
      const nextTotalSeconds = (user?.total_study_seconds ?? 0) + safeDelta;
      await this.exec({
        table: 'users',
        action: 'update',
        filters: [{ column: 'id', op: 'eq', value: userId }],
        payload: { total_study_seconds: nextTotalSeconds },
      });

      return { sessionSeconds: nextSessionSeconds, totalUserSeconds: nextTotalSeconds };
    } catch {
      return this.fallback.recordStudyTime(userId, sessionNumber, deltaSeconds);
    }
  }

  async getQuizQuestions(sessionNumber: number): Promise<QuizQuestionRecord[]> {
    try {
      const rows = await this.exec<QuizQuestionRecord>({
        table: 'quiz_questions',
        action: 'select',
        filters: [{ column: 'session_number', op: 'eq', value: sessionNumber }],
        orderBy: { column: 'order_index', ascending: true },
      });
      return rows.length > 0 ? rows : this.fallback.getQuizQuestions(sessionNumber);
    } catch {
      return this.fallback.getQuizQuestions(sessionNumber);
    }
  }

  async getQuizAttempts(userId: string): Promise<QuizAttemptRecord[]> {
    try {
      return await this.exec<QuizAttemptRecord>({
        table: 'quiz_attempts',
        action: 'select',
        filters: [{ column: 'user_id', op: 'eq', value: userId }],
        orderBy: { column: 'attempted_at', ascending: false },
      });
    } catch {
      return this.fallback.getQuizAttempts(userId);
    }
  }

  async getAllQuizAttempts(): Promise<QuizAttemptRecord[]> {
    try {
      return await this.exec<QuizAttemptRecord>({
        table: 'quiz_attempts',
        action: 'select',
      });
    } catch {
      return this.fallback.getAllQuizAttempts();
    }
  }

  async submitQuizAttempt(
    userId: string,
    sessionNumber: number,
    answers: Record<string, number>,
    passThreshold: number
  ): Promise<QuizAttemptRecord> {
    try {
      const questions = await this.getQuizQuestions(sessionNumber);
      const total = questions.length;
      const correct = questions.filter((q) => answers[q.id] === q.correct_option_index).length;
      const score = total > 0 ? Math.round((correct / total) * 100) : 0;
      const passed = score >= passThreshold;
      const inserted = await this.exec<QuizAttemptRecord>({
        table: 'quiz_attempts',
        action: 'insert',
        payload: {
          user_id: userId,
          session_number: sessionNumber,
          score,
          passed,
          answers_json: answers,
          attempted_at: new Date().toISOString(),
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.submitQuizAttempt(userId, sessionNumber, answers, passThreshold);
    } catch {
      return this.fallback.submitQuizAttempt(userId, sessionNumber, answers, passThreshold);
    }
  }

  async getAssignments(sessionNumber?: number): Promise<AssignmentRecord[]> {
    try {
      const rows = await this.exec<AssignmentRecord>({
        table: 'assignments',
        action: 'select',
        filters:
          typeof sessionNumber === 'number'
            ? [{ column: 'session_number', op: 'eq', value: sessionNumber }]
            : undefined,
      });
      return rows.length > 0 ? rows : this.fallback.getAssignments(sessionNumber);
    } catch {
      return this.fallback.getAssignments(sessionNumber);
    }
  }

  async getAssignmentSubmissions(userId: string): Promise<AssignmentSubmissionRecord[]> {
    try {
      return await this.exec<AssignmentSubmissionRecord>({
        table: 'assignment_submissions',
        action: 'select',
        filters: [{ column: 'user_id', op: 'eq', value: userId }],
      });
    } catch {
      return this.fallback.getAssignmentSubmissions(userId);
    }
  }

  async submitAssignment(
    assignmentId: string,
    userId: string,
    textAnswer: string,
    fileName?: string | null
  ): Promise<AssignmentSubmissionRecord> {
    try {
      const now = new Date().toISOString();
      const existing = await this.exec<AssignmentSubmissionRecord>({
        table: 'assignment_submissions',
        action: 'select',
        filters: [
          { column: 'assignment_id', op: 'eq', value: assignmentId },
          { column: 'user_id', op: 'eq', value: userId },
        ],
        limit: 1,
      });

      if (existing[0]) {
        const updated = await this.exec<AssignmentSubmissionRecord>({
          table: 'assignment_submissions',
          action: 'update',
          filters: [{ column: 'id', op: 'eq', value: existing[0].id }],
          payload: {
            text_answer: textAnswer,
            file_name: fileName ?? existing[0].file_name,
            status: 'submitted',
            submitted_at: now,
          },
        });
        if (updated[0]) return updated[0];
      }

      const inserted = await this.exec<AssignmentSubmissionRecord>({
        table: 'assignment_submissions',
        action: 'insert',
        payload: {
          assignment_id: assignmentId,
          user_id: userId,
          text_answer: textAnswer,
          file_name: fileName ?? null,
          status: 'submitted',
          submitted_at: now,
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.submitAssignment(assignmentId, userId, textAnswer, fileName);
    } catch {
      return this.fallback.submitAssignment(assignmentId, userId, textAnswer, fileName);
    }
  }

  async getDiscussions(sessionNumber: number): Promise<DiscussionRecord[]> {
    try {
      const rows = await this.exec<DiscussionRecord>({
        table: 'discussions',
        action: 'select',
        filters: [{ column: 'session_number', op: 'eq', value: sessionNumber }],
        orderBy: { column: 'created_at', ascending: true },
      });
      return rows.length > 0 ? rows : this.fallback.getDiscussions(sessionNumber);
    } catch {
      return this.fallback.getDiscussions(sessionNumber);
    }
  }

  async addDiscussion(
    sessionNumber: number,
    userId: string,
    message: string,
    parentId?: string | null
  ): Promise<DiscussionRecord> {
    try {
      const inserted = await this.exec<DiscussionRecord>({
        table: 'discussions',
        action: 'insert',
        payload: {
          session_number: sessionNumber,
          user_id: userId,
          parent_id: parentId ?? null,
          message: message.trim(),
          created_at: new Date().toISOString(),
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.addDiscussion(sessionNumber, userId, message, parentId);
    } catch {
      return this.fallback.addDiscussion(sessionNumber, userId, message, parentId);
    }
  }

  async getBottlenecks(userId?: string): Promise<BottleneckRecord[]> {
    try {
      const rows = await this.exec<BottleneckRecord>({
        table: 'bottlenecks',
        action: 'select',
        filters: userId ? [{ column: 'user_id', op: 'eq', value: userId }] : undefined,
        orderBy: { column: 'created_at', ascending: false },
      });
      return rows.length > 0 ? rows : this.fallback.getBottlenecks(userId);
    } catch {
      return this.fallback.getBottlenecks(userId);
    }
  }

  async addBottleneck(
    input: Omit<BottleneckRecord, 'id' | 'created_at'>
  ): Promise<BottleneckRecord> {
    try {
      const inserted = await this.exec<BottleneckRecord>({
        table: 'bottlenecks',
        action: 'insert',
        payload: {
          ...input,
          created_at: new Date().toISOString(),
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.addBottleneck(input);
    } catch {
      return this.fallback.addBottleneck(input);
    }
  }

  async updateBottleneck(
    bottleneckId: string,
    patch: Partial<Omit<BottleneckRecord, 'id' | 'user_id' | 'created_at'>>
  ): Promise<BottleneckRecord> {
    try {
      const updated = await this.exec<BottleneckRecord>({
        table: 'bottlenecks',
        action: 'update',
        filters: [{ column: 'id', op: 'eq', value: bottleneckId }],
        payload: patch,
      });
      if (updated[0]) return updated[0];
      return this.fallback.updateBottleneck(bottleneckId, patch);
    } catch {
      return this.fallback.updateBottleneck(bottleneckId, patch);
    }
  }

  async deleteBottleneck(bottleneckId: string): Promise<void> {
    try {
      await this.exec({
        table: 'bottlenecks',
        action: 'delete',
        filters: [{ column: 'id', op: 'eq', value: bottleneckId }],
      });
    } catch {
      await this.fallback.deleteBottleneck(bottleneckId);
    }
  }

  async getAttendance(sessionNumber?: number): Promise<AttendanceRecord[]> {
    try {
      const rows = await this.exec<AttendanceRecord>({
        table: 'attendance',
        action: 'select',
        filters:
          typeof sessionNumber === 'number'
            ? [{ column: 'session_number', op: 'eq', value: sessionNumber }]
            : undefined,
      });
      return rows.length > 0 ? rows : this.fallback.getAttendance(sessionNumber);
    } catch {
      return this.fallback.getAttendance(sessionNumber);
    }
  }

  async saveUser(input: SaveUserInput): Promise<UserRecord> {
    try {
      if (input.id) {
        const updated = await this.exec<UserRecord>({
          table: 'users',
          action: 'update',
          filters: [{ column: 'id', op: 'eq', value: input.id }],
          payload: {
            username: input.username.trim(),
            email: input.email.trim(),
            password_plain_or_hash: input.password_plain_or_hash,
            full_name: input.full_name.trim(),
            job_title: input.job_title.trim(),
            department_id: input.department_id,
            department_name: input.department_name,
            role: input.role,
            ai_level: input.ai_level,
            software_stack_json: input.software_stack_json,
          },
        });
        if (updated[0]) return updated[0];
      }
      const inserted = await this.exec<UserRecord>({
        table: 'users',
        action: 'upsert',
        onConflict: 'username',
        payload: {
          username: input.username.trim(),
          email: input.email.trim(),
          password_plain_or_hash: input.password_plain_or_hash,
          full_name: input.full_name.trim(),
          job_title: input.job_title.trim(),
          department_id: input.department_id,
          department_name: input.department_name,
          role: input.role,
          ai_level: input.ai_level,
          software_stack_json: input.software_stack_json,
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.saveUser(input);
    } catch {
      return this.fallback.saveUser(input);
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      await this.exec({
        table: 'users',
        action: 'delete',
        filters: [
          { column: 'id', op: 'eq', value: userId },
          { column: 'role', op: 'neq', value: 'instructor' },
        ],
      });
    } catch {
      await this.fallback.deleteUser(userId);
    }
  }

  async replaceManagersBulk(managers: Array<Omit<SaveUserInput, 'id'>>): Promise<UserRecord[]> {
    try {
      await this.exec({
        table: 'users',
        action: 'delete',
        filters: [{ column: 'role', op: 'eq', value: 'manager' }],
      });
      if (managers.length > 0) {
        await this.exec({
          table: 'users',
          action: 'insert',
          payload: managers
            .filter((m) => m.role !== 'instructor')
            .map((m) => ({
              username: m.username.trim(),
              email: m.email.trim(),
              password_plain_or_hash: m.password_plain_or_hash || 'Seadulf@1405',
              full_name: m.full_name.trim(),
              job_title: m.job_title.trim(),
              department_id: m.department_id,
              department_name: m.department_name,
              role: 'manager',
              ai_level: m.ai_level || 'beginner',
              software_stack_json: m.software_stack_json || ['nexus', 'ms_office'],
            })),
        });
      }
      return this.getAllUsers();
    } catch {
      return this.fallback.replaceManagersBulk(managers);
    }
  }

  async updateSessionUnlock(
    sessionNumber: number,
    isUnlockedGlobally: boolean
  ): Promise<SessionRecord> {
    try {
      const updated = await this.exec<SessionRecord>({
        table: 'sessions',
        action: 'update',
        filters: [{ column: 'session_number', op: 'eq', value: sessionNumber }],
        payload: { is_unlocked_globally: isUnlockedGlobally },
      });
      if (updated[0]) {
        const seedByNum = new Map(SESSIONS_SEED.map((s) => [s.session_number, s]));
        return {
          ...updated[0],
          modules: seedByNum.get(updated[0].session_number)?.modules,
        };
      }
      return this.fallback.updateSessionUnlock(sessionNumber, isUnlockedGlobally);
    } catch {
      return this.fallback.updateSessionUnlock(sessionNumber, isUnlockedGlobally);
    }
  }

  async createAnnouncement(input: {
    title: string;
    content: string;
    priority: AnnouncementPriority;
  }): Promise<AnnouncementRecord> {
    try {
      const inserted = await this.exec<AnnouncementRecord>({
        table: 'announcements',
        action: 'insert',
        payload: {
          title: input.title.trim(),
          content: input.content.trim(),
          priority: input.priority,
          created_at: new Date().toISOString(),
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.createAnnouncement(input);
    } catch {
      return this.fallback.createAnnouncement(input);
    }
  }

  async deleteAnnouncement(announcementId: string): Promise<void> {
    try {
      await this.exec({
        table: 'announcements',
        action: 'delete',
        filters: [{ column: 'id', op: 'eq', value: announcementId }],
      });
    } catch {
      await this.fallback.deleteAnnouncement(announcementId);
    }
  }

  async getAllSessionFiles(sessionNumber?: number): Promise<SessionFileRecord[]> {
    try {
      const rows = await this.exec<SessionFileRecord>({
        table: 'session_files',
        action: 'select',
        filters:
          typeof sessionNumber === 'number'
            ? [{ column: 'session_number', op: 'eq', value: sessionNumber }]
            : undefined,
        orderBy: { column: 'uploaded_at', ascending: false },
      });
      return rows.length > 0 ? rows : this.fallback.getAllSessionFiles(sessionNumber);
    } catch {
      return this.fallback.getAllSessionFiles(sessionNumber);
    }
  }

  async saveSessionFile(input: SaveSessionFileInput): Promise<SessionFileRecord> {
    try {
      if (input.id) {
        const updated = await this.exec<SessionFileRecord>({
          table: 'session_files',
          action: 'update',
          filters: [{ column: 'id', op: 'eq', value: input.id }],
          payload: {
            session_number: input.session_number,
            title: input.title.trim(),
            description: input.description.trim(),
            file_type: input.file_type,
            file_url: input.file_url.trim(),
            file_size: input.file_size.trim(),
            is_published: input.is_published,
          },
        });
        if (updated[0]) return updated[0];
      }
      const inserted = await this.exec<SessionFileRecord>({
        table: 'session_files',
        action: 'insert',
        payload: {
          session_number: input.session_number,
          title: input.title.trim(),
          description: input.description.trim(),
          file_type: input.file_type,
          file_url: input.file_url.trim(),
          file_size: input.file_size.trim() || '۱ مگابایت',
          is_published: input.is_published,
          uploaded_at: new Date().toISOString(),
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.saveSessionFile(input);
    } catch {
      return this.fallback.saveSessionFile(input);
    }
  }

  async deleteSessionFile(fileId: string): Promise<void> {
    try {
      await this.exec({
        table: 'session_files',
        action: 'delete',
        filters: [{ column: 'id', op: 'eq', value: fileId }],
      });
    } catch {
      await this.fallback.deleteSessionFile(fileId);
    }
  }

  async uploadCourseFile(
    file: File,
    sessionNumber: number
  ): Promise<{ publicUrl: string; sizeLabel: string; uploadedToStorage: boolean }> {
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel =
      sizeKb >= 1024
        ? `${(sizeKb / 1024).toFixed(1)} مگابایت`
        : `${sizeKb} کیلوبایت`;

    try {
      const client = getBrowserSupabaseClient();
      if (client) {
        const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `session-${sessionNumber}/${Date.now()}-${cleanName}`;
        const { error } = await client.storage.from('course-files').upload(path, file, {
          upsert: true,
        });
        if (!error) {
          const { data } = client.storage.from('course-files').getPublicUrl(path);
          if (data?.publicUrl) {
            return { publicUrl: data.publicUrl, sizeLabel, uploadedToStorage: true };
          }
        }
      }
    } catch {
      // Fallback to local file handling if bucket doesn't exist or direct client unavailable
    }
    return this.fallback.uploadCourseFile(file);
  }

  async getAllFileViews(): Promise<FileViewRecord[]> {
    try {
      return await this.exec<FileViewRecord>({
        table: 'file_views',
        action: 'select',
      });
    } catch {
      return this.fallback.getAllFileViews();
    }
  }

  async getAllSessionTimeLogs(): Promise<SessionTimeLogRecord[]> {
    try {
      return await this.exec<SessionTimeLogRecord>({
        table: 'session_time_logs',
        action: 'select',
      });
    } catch {
      return this.fallback.getAllSessionTimeLogs();
    }
  }

  async saveQuizQuestion(input: SaveQuizQuestionInput): Promise<QuizQuestionRecord> {
    try {
      if (input.id) {
        const updated = await this.exec<QuizQuestionRecord>({
          table: 'quiz_questions',
          action: 'update',
          filters: [{ column: 'id', op: 'eq', value: input.id }],
          payload: {
            session_number: input.session_number,
            question_text: input.question_text.trim(),
            options_json: input.options_json.map((o) => o.trim()),
            correct_option_index: input.correct_option_index,
            explanation: input.explanation.trim(),
            order_index: input.order_index,
          },
        });
        if (updated[0]) return updated[0];
      }
      const inserted = await this.exec<QuizQuestionRecord>({
        table: 'quiz_questions',
        action: 'insert',
        payload: {
          session_number: input.session_number,
          question_text: input.question_text.trim(),
          options_json: input.options_json.map((o) => o.trim()),
          correct_option_index: input.correct_option_index,
          explanation: input.explanation.trim(),
          order_index: input.order_index,
        },
      });
      if (inserted[0]) return inserted[0];
      return this.fallback.saveQuizQuestion(input);
    } catch {
      return this.fallback.saveQuizQuestion(input);
    }
  }

  async deleteQuizQuestion(questionId: string): Promise<void> {
    try {
      await this.exec({
        table: 'quiz_questions',
        action: 'delete',
        filters: [{ column: 'id', op: 'eq', value: questionId }],
      });
    } catch {
      await this.fallback.deleteQuizQuestion(questionId);
    }
  }

  async getAllAssignmentSubmissions(): Promise<AssignmentSubmissionRecord[]> {
    try {
      return await this.exec<AssignmentSubmissionRecord>({
        table: 'assignment_submissions',
        action: 'select',
        orderBy: { column: 'submitted_at', ascending: false },
      });
    } catch {
      return this.fallback.getAllAssignmentSubmissions();
    }
  }

  async gradeAssignmentSubmission(
    submissionId: string,
    score: number,
    feedback: string,
    status: SubmissionStatus
  ): Promise<AssignmentSubmissionRecord> {
    try {
      const updated = await this.exec<AssignmentSubmissionRecord>({
        table: 'assignment_submissions',
        action: 'update',
        filters: [{ column: 'id', op: 'eq', value: submissionId }],
        payload: {
          score,
          instructor_feedback: feedback.trim(),
          status,
          graded_at: new Date().toISOString(),
        },
      });
      if (updated[0]) return updated[0];
      return this.fallback.gradeAssignmentSubmission(submissionId, score, feedback, status);
    } catch {
      return this.fallback.gradeAssignmentSubmission(submissionId, score, feedback, status);
    }
  }

  async saveAttendance(
    sessionNumber: number,
    userId: string,
    status: AttendanceStatus,
    note = ''
  ): Promise<AttendanceRecord> {
    try {
      const rows = await this.exec<AttendanceRecord>({
        table: 'attendance',
        action: 'upsert',
        onConflict: 'session_number,user_id',
        payload: {
          session_number: sessionNumber,
          user_id: userId,
          status,
          note,
          updated_at: new Date().toISOString(),
        },
      });
      if (rows[0]) return rows[0];
      return this.fallback.saveAttendance(sessionNumber, userId, status, note);
    } catch {
      return this.fallback.saveAttendance(sessionNumber, userId, status, note);
    }
  }

  async getActionCommitments(userId?: string): Promise<ActionCommitmentRecord[]> {
    try {
      const rows = await this.exec<ActionCommitmentRecord>({
        table: 'action_commitments',
        action: 'select',
        filters: userId ? [{ column: 'user_id', op: 'eq', value: userId }] : undefined,
        orderBy: { column: 'updated_at', ascending: false },
      });
      return rows;
    } catch {
      return this.fallback.getActionCommitments(userId);
    }
  }

  async addActionCommitment(
    input: Omit<ActionCommitmentRecord, 'id' | 'created_at' | 'updated_at'>
  ): Promise<ActionCommitmentRecord> {
    try {
      const now = new Date().toISOString();
      const rows = await this.exec<ActionCommitmentRecord>({
        table: 'action_commitments',
        action: 'insert',
        payload: { ...input, created_at: now, updated_at: now },
      });
      if (rows[0]) return rows[0];
      return this.fallback.addActionCommitment(input);
    } catch {
      return this.fallback.addActionCommitment(input);
    }
  }

  async updateActionCommitment(
    commitmentId: string,
    patch: Partial<Pick<ActionCommitmentRecord, 'status' | 'outcome_note' | 'weekly_minutes_saved' | 'title'>>
  ): Promise<ActionCommitmentRecord> {
    try {
      const rows = await this.exec<ActionCommitmentRecord>({
        table: 'action_commitments',
        action: 'update',
        filters: [{ column: 'id', op: 'eq', value: commitmentId }],
        payload: { ...patch, updated_at: new Date().toISOString() },
      });
      if (rows[0]) return rows[0];
      return this.fallback.updateActionCommitment(commitmentId, patch);
    } catch {
      return this.fallback.updateActionCommitment(commitmentId, patch);
    }
  }

  async deleteActionCommitment(commitmentId: string): Promise<void> {
    try {
      await this.exec({
        table: 'action_commitments',
        action: 'delete',
        filters: [{ column: 'id', op: 'eq', value: commitmentId }],
      });
    } catch {
      await this.fallback.deleteActionCommitment(commitmentId);
    }
  }

  async getSessionPulses(sessionNumber?: number): Promise<SessionPulseRecord[]> {
    try {
      return await this.exec<SessionPulseRecord>({
        table: 'session_pulses',
        action: 'select',
        filters:
          typeof sessionNumber === 'number'
            ? [{ column: 'session_number', op: 'eq', value: sessionNumber }]
            : undefined,
        orderBy: { column: 'created_at', ascending: false },
      });
    } catch {
      return this.fallback.getSessionPulses(sessionNumber);
    }
  }

  async saveSessionPulse(input: {
    user_id: string;
    session_number: number;
    relevance_score: number;
    engagement_score: number;
    apply_intent: SessionPulseIntent;
    feedback_note: string;
  }): Promise<SessionPulseRecord> {
    try {
      const rows = await this.exec<SessionPulseRecord>({
        table: 'session_pulses',
        action: 'upsert',
        onConflict: 'user_id,session_number',
        payload: { ...input, created_at: new Date().toISOString() },
      });
      if (rows[0]) return rows[0];
      return this.fallback.saveSessionPulse(input);
    } catch {
      return this.fallback.saveSessionPulse(input);
    }
  }

  async getLivePolls(): Promise<LivePollRecord[]> {
    try {
      const rows = await this.exec<LivePollRecord>({
        table: 'live_polls',
        action: 'select',
        orderBy: { column: 'created_at', ascending: false },
      });
      if (rows.length > 0) return rows;
      return this.fallback.getLivePolls();
    } catch {
      return this.fallback.getLivePolls();
    }
  }

  async createLivePoll(input: {
    session_number: number;
    question: string;
    options_json: string[];
    instructor_takeaway: string;
    is_active?: boolean;
  }): Promise<LivePollRecord> {
    try {
      if (input.is_active) {
        const existing = await this.getLivePolls();
        for (const p of existing.filter((x) => x.is_active)) {
          await this.exec({
            table: 'live_polls',
            action: 'update',
            filters: [{ column: 'id', op: 'eq', value: p.id }],
            payload: { is_active: false },
          });
        }
      }
      const rows = await this.exec<LivePollRecord>({
        table: 'live_polls',
        action: 'insert',
        payload: {
          session_number: input.session_number,
          question: input.question.trim(),
          options_json: input.options_json.map((o) => o.trim()).filter(Boolean),
          instructor_takeaway: input.instructor_takeaway.trim(),
          is_active: Boolean(input.is_active),
          votes_json: [],
          created_at: new Date().toISOString(),
        },
      });
      if (rows[0]) return rows[0];
      return this.fallback.createLivePoll(input);
    } catch {
      return this.fallback.createLivePoll(input);
    }
  }

  async setActiveLivePoll(pollId: string | null): Promise<LivePollRecord[]> {
    try {
      const existing = await this.exec<LivePollRecord>({ table: 'live_polls', action: 'select' });
      for (const p of existing) {
        const nextActive = pollId !== null && p.id === pollId;
        if (p.is_active !== nextActive) {
          await this.exec({
            table: 'live_polls',
            action: 'update',
            filters: [{ column: 'id', op: 'eq', value: p.id }],
            payload: { is_active: nextActive },
          });
        }
      }
      return await this.getLivePolls();
    } catch {
      return this.fallback.setActiveLivePoll(pollId);
    }
  }

  async voteLivePoll(
    pollId: string,
    userId: string,
    departmentName: string,
    optionIndex: number
  ): Promise<LivePollRecord> {
    try {
      const rows = await this.exec<LivePollRecord>({
        table: 'live_polls',
        action: 'select',
        filters: [{ column: 'id', op: 'eq', value: pollId }],
      });
      const target = rows[0];
      if (!target) return this.fallback.voteLivePoll(pollId, userId, departmentName, optionIndex);
      const nextVotes = (target.votes_json || []).filter((v) => v.user_id !== userId);
      nextVotes.push({
        user_id: userId,
        department_name: departmentName,
        option_index: optionIndex,
        voted_at: new Date().toISOString(),
      });
      const updated = await this.exec<LivePollRecord>({
        table: 'live_polls',
        action: 'update',
        filters: [{ column: 'id', op: 'eq', value: pollId }],
        payload: { votes_json: nextVotes },
      });
      if (updated[0]) return updated[0];
      return this.fallback.voteLivePoll(pollId, userId, departmentName, optionIndex);
    } catch {
      return this.fallback.voteLivePoll(pollId, userId, departmentName, optionIndex);
    }
  }

  async deleteLivePoll(pollId: string): Promise<void> {
    try {
      await this.exec({
        table: 'live_polls',
        action: 'delete',
        filters: [{ column: 'id', op: 'eq', value: pollId }],
      });
    } catch {
      await this.fallback.deleteLivePoll(pollId);
    }
  }

  private async getCanvasesFromAppSettingsFallback(userId?: string): Promise<ItOrderCanvasRecord[]> {
    const rows = await this.exec<{ key: string; value_json: unknown }>({
      table: 'app_settings',
      action: 'select',
      filters: [{ column: 'key', op: 'eq', value: 'it_order_canvases_fallback' }],
      limit: 1,
    });
    const list = Array.isArray(rows[0]?.value_json)
      ? (rows[0].value_json as ItOrderCanvasRecord[])
      : [];
    const filtered = userId ? list.filter((c) => c.user_id === userId) : list;
    return filtered.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }

  async getItOrderCanvases(userId?: string): Promise<ItOrderCanvasRecord[]> {
    try {
      const rows = await this.exec<ItOrderCanvasRecord>({
        table: 'it_order_canvases',
        action: 'select',
        filters: userId ? [{ column: 'user_id', op: 'eq', value: userId }] : undefined,
        orderBy: { column: 'updated_at', ascending: false },
      });
      return rows;
    } catch {
      // Safe non-breaking fallback via app_settings JSON if it_order_canvases table is not created yet
      try {
        return await this.getCanvasesFromAppSettingsFallback(userId);
      } catch {
        return this.fallback.getItOrderCanvases(userId);
      }
    }
  }

  async saveItOrderCanvas(input: SaveItOrderCanvasInput): Promise<ItOrderCanvasRecord> {
    const now = new Date().toISOString();
    try {
      if (input.id) {
        const updated = await this.exec<ItOrderCanvasRecord>({
          table: 'it_order_canvases',
          action: 'update',
          filters: [{ column: 'id', op: 'eq', value: input.id }],
          payload: {
            tool_title: input.tool_title.trim(),
            source_systems_json: input.source_systems_json,
            real_input: input.real_input.trim(),
            expected_logic: input.expected_logic.trim(),
            desired_nexus_output: input.desired_nexus_output.trim(),
            human_approval_point: input.human_approval_point.trim(),
            estimated_annual_hours_saved: Number(input.estimated_annual_hours_saved || 0),
            ambassador_name: input.ambassador_name.trim(),
            ambassador_role: input.ambassador_role.trim(),
            it_validation_status: input.it_validation_status ?? 'pending',
            it_notes: input.it_notes ?? '',
            updated_at: now,
          },
        });
        if (updated[0]) return updated[0];
      }
      const inserted = await this.exec<ItOrderCanvasRecord>({
        table: 'it_order_canvases',
        action: 'insert',
        payload: {
          user_id: input.user_id,
          user_full_name: input.user_full_name,
          department_id: input.department_id,
          department_name: input.department_name,
          cluster_id: input.cluster_id,
          tool_title: input.tool_title.trim(),
          source_systems_json: input.source_systems_json,
          real_input: input.real_input.trim(),
          expected_logic: input.expected_logic.trim(),
          desired_nexus_output: input.desired_nexus_output.trim(),
          human_approval_point: input.human_approval_point.trim(),
          estimated_annual_hours_saved: Number(input.estimated_annual_hours_saved || 0),
          ambassador_name: input.ambassador_name.trim(),
          ambassador_role: input.ambassador_role.trim(),
          it_validation_status: input.it_validation_status ?? 'pending',
          it_notes: input.it_notes ?? '',
          created_at: now,
          updated_at: now,
        },
      });
      if (inserted[0]) return inserted[0];
      throw new Error('empty_insert');
    } catch {
      try {
        const list = await this.getCanvasesFromAppSettingsFallback();
        const existingIdx = input.id ? list.findIndex((c) => c.id === input.id) : -1;
        let saved: ItOrderCanvasRecord;
        if (existingIdx >= 0) {
          saved = {
            ...list[existingIdx],
            ...input,
            id: list[existingIdx].id,
            it_validation_status:
              input.it_validation_status ?? list[existingIdx].it_validation_status,
            it_notes: input.it_notes ?? list[existingIdx].it_notes,
            updated_at: now,
          };
          list[existingIdx] = saved;
        } else {
          saved = {
            id: generateId('canvas'),
            user_id: input.user_id,
            user_full_name: input.user_full_name,
            department_id: input.department_id,
            department_name: input.department_name,
            cluster_id: input.cluster_id,
            tool_title: input.tool_title.trim(),
            source_systems_json: input.source_systems_json,
            real_input: input.real_input.trim(),
            expected_logic: input.expected_logic.trim(),
            desired_nexus_output: input.desired_nexus_output.trim(),
            human_approval_point: input.human_approval_point.trim(),
            estimated_annual_hours_saved: Number(input.estimated_annual_hours_saved || 0),
            ambassador_name: input.ambassador_name.trim(),
            ambassador_role: input.ambassador_role.trim(),
            it_validation_status: input.it_validation_status ?? 'pending',
            it_notes: input.it_notes ?? '',
            created_at: now,
            updated_at: now,
          };
          list.unshift(saved);
        }
        await this.exec({
          table: 'app_settings',
          action: 'upsert',
          onConflict: 'key',
          payload: {
            key: 'it_order_canvases_fallback',
            value_json: list,
            updated_at: now,
          },
        });
        return saved;
      } catch {
        return this.fallback.saveItOrderCanvas(input);
      }
    }
  }

  async deleteItOrderCanvas(canvasId: string): Promise<void> {
    try {
      await this.exec({
        table: 'it_order_canvases',
        action: 'delete',
        filters: [{ column: 'id', op: 'eq', value: canvasId }],
      });
    } catch {
      try {
        const list = await this.getCanvasesFromAppSettingsFallback();
        const next = list.filter((c) => c.id !== canvasId);
        await this.exec({
          table: 'app_settings',
          action: 'upsert',
          onConflict: 'key',
          payload: {
            key: 'it_order_canvases_fallback',
            value_json: next,
            updated_at: new Date().toISOString(),
          },
        });
      } catch {
        await this.fallback.deleteItOrderCanvas(canvasId);
      }
    }
  }
}

let activeDataServicePromise: Promise<IDataService> | null = null;

export async function getDataService(): Promise<IDataService> {
  if (!activeDataServicePromise) {
    activeDataServicePromise = detectConnectionMode().then((mode) => {
      if (mode === 'supabase_proxy' || mode === 'supabase_client') {
        return new SupabaseDataService(mode);
      }
      return new LocalPreviewDataService();
    });
  }
  return activeDataServicePromise;
}
