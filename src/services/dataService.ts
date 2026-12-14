import {
  ANNOUNCEMENTS_SEED,
  ASSIGNMENTS_SEED,
  ATTENDANCE_SEED,
  BOTTLENECKS_SEED,
  DISCUSSIONS_SEED,
  FILE_VIEWS_SEED,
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
import type {
  AnnouncementRecord,
  AppSettingsState,
  AssignmentRecord,
  AssignmentSubmissionRecord,
  AttendanceRecord,
  BottleneckRecord,
  ConnectionMode,
  DiscussionRecord,
  FileActionType,
  FileViewRecord,
  ModuleProgressRecord,
  QuizAttemptRecord,
  QuizQuestionRecord,
  SessionFileRecord,
  SessionRecord,
  SessionTimeLogRecord,
  UserRecord,
} from '../types/lms';

export interface IDataService {
  readonly mode: ConnectionMode;
  authenticate(identifier: string, password: string): Promise<UserRecord | null>;
  getUserById(userId: string): Promise<UserRecord | null>;
  getAllUsers(): Promise<UserRecord[]>;
  getSessions(): Promise<SessionRecord[]>;
  getAnnouncements(): Promise<AnnouncementRecord[]>;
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
  getFileViews(userId: string): Promise<FileViewRecord[]>;
  recordFileView(
    fileId: string,
    userId: string,
    actionType: FileActionType
  ): Promise<FileViewRecord>;
  getSessionTimeLogs(userId: string): Promise<SessionTimeLogRecord[]>;
  recordStudyTime(
    userId: string,
    sessionNumber: number,
    deltaSeconds: number
  ): Promise<{ sessionSeconds: number; totalUserSeconds: number }>;
  getQuizQuestions(sessionNumber: number): Promise<QuizQuestionRecord[]>;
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
  submitAssignment(
    assignmentId: string,
    userId: string,
    textAnswer: string,
    fileName?: string | null
  ): Promise<AssignmentSubmissionRecord>;
  getDiscussions(sessionNumber: number): Promise<DiscussionRecord[]>;
  addDiscussion(
    sessionNumber: number,
    userId: string,
    message: string,
    parentId?: string | null
  ): Promise<DiscussionRecord>;
  getBottlenecks(userId?: string): Promise<BottleneckRecord[]>;
  getAttendance(sessionNumber?: number): Promise<AttendanceRecord[]>;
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
  app_settings: AppSettingsState;
}

const STORAGE_KEY = 'seadulf_lms_preview_db_v1';
const SCHEMA_VERSION = 1;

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
    app_settings: {
      unlock_all_published_sessions: false,
      quiz_pass_threshold: 70,
      custom_logos: {
        seadulf: '',
        epsilon: '',
        hormozganStp: '',
      },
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
// 1. LocalPreviewDataService — Full 15-table localStorage persistent database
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
        if (parsed && parsed.version === SCHEMA_VERSION && Array.isArray(parsed.users) && parsed.users.length >= 31) {
          return parsed;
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
    return structuredClone(list);
  }

  async getAttendance(sessionNumber?: number): Promise<AttendanceRecord[]> {
    const list =
      typeof sessionNumber === 'number'
        ? this.store.attendance.filter((a) => a.session_number === sessionNumber)
        : this.store.attendance;
    return structuredClone(list);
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
      // Merge structured Stage 1 module outlines onto live session records
      const seedByNum = new Map(SESSIONS_SEED.map((s) => [s.session_number, s]));
      return rows.map((r) => ({
        ...r,
        modules: seedByNum.get(r.session_number)?.modules,
      }));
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
      const inserted = await this.exec<AssignmentSubmissionRecord>({
        table: 'assignment_submissions',
        action: 'insert',
        payload: {
          assignment_id: assignmentId,
          user_id: userId,
          text_answer: textAnswer,
          file_name: fileName ?? null,
          status: 'submitted',
          submitted_at: new Date().toISOString(),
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
      });
      return rows.length > 0 ? rows : this.fallback.getBottlenecks(userId);
    } catch {
      return this.fallback.getBottlenecks(userId);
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
