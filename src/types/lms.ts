export type UserRole = 'manager' | 'instructor';
export type AiLevel = 'beginner' | 'intermediate' | 'advanced';
export type SessionStatus = 'published' | 'coming_soon';
export type SessionTrack = 'managerial' | 'technical';
export type FileType = 'pdf' | 'pptx' | 'xlsx' | 'video' | 'other';
export type FileActionType = 'view' | 'download';
export type SubmissionStatus = 'submitted' | 'graded' | 'needs_revision';
export type BottleneckFrequency = 'daily' | 'weekly' | 'monthly';
export type AnnouncementPriority = 'normal' | 'important';
export type AttendanceStatus = 'present' | 'absent' | 'late';
export type ConnectionMode = 'supabase_proxy' | 'supabase_client' | 'local_preview';

export type SessionWorkspaceTab =
  | 'content'
  | 'files'
  | 'quiz'
  | 'assignment'
  | 'discussions';

export type ClusterId = 'blue' | 'green' | 'orange' | 'purple' | 'it';
export type SessionVisibilityState = 'visible' | 'locked_preview' | 'hidden';

export interface SoftwareClusterConfig {
  id: ClusterId;
  name: string;
  shortLabel: string;
  shortTitle: string;
  badgeText: string;
  colorHex: string;
  hexColor: string;
  dotClass: string;
  badgeClass: string;
  bgTintClass: string;
  textClass: string;
  borderClass: string;
  surfaceClass: string;
  systemsSummary: string;
  softwareIds: string[];
  description: string;
}

export interface TrainingDayConfig {
  dayNumber: 1 | 2 | 3 | 4;
  label: string;
  title: string;
  subtitle: string;
  sessionNumbers: number[];
}

export interface CourseVisibilityConfig {
  session_visibility: Record<number, SessionVisibilityState>;
  feature_visibility: {
    show_assignment_tab: boolean;
    show_discussions_tab: boolean;
    show_phase0_checklist: boolean;
  };
}

export interface OrganizationalUnit {
  id: string;
  name: string;
  parentDivision: string;
  clusterId: ClusterId;
  domain: string;
  keyDuties: string[];
  primaryOutputs: string[];
  softwareIds: string[];
}

export interface SoftwareSystem {
  id: string;
  name: string;
  englishName?: string;
  category: 'online' | 'offline';
  integrationPattern: string;
  description: string;
  securityNote: string;
}

export interface SessionModuleOutline {
  id: string;
  order: number;
  title: string;
  durationMinutes: number;
  summary: string;
  managerialFocus: string;
  technicalFocus: string;
  simulatorKey: string;
}

export interface UserRecord {
  id: string;
  username: string;
  email: string;
  password_plain_or_hash: string;
  full_name: string;
  job_title: string;
  department_id: string;
  department_name: string;
  role: UserRole;
  ai_level: AiLevel;
  software_stack_json: string[];
  last_login: string | null;
  total_study_seconds: number;
  created_at: string;
}

export interface SessionRecord {
  id: string;
  session_number: number;
  day_number: 1 | 2 | 3 | 4;
  title: string;
  duration_minutes: number;
  phase: 1 | 2;
  status: SessionStatus;
  summary: string;
  topics_json: string[];
  outcome: string;
  is_unlocked_globally: boolean;
  modules?: SessionModuleOutline[];
}

export interface ModuleProgressRecord {
  id: string;
  user_id: string;
  session_number: number;
  module_id: string;
  is_completed: boolean;
  completed_at: string | null;
}

export interface SessionFileRecord {
  id: string;
  session_number: number;
  title: string;
  description: string;
  file_type: FileType;
  file_url: string;
  file_size: string;
  is_published: boolean;
  uploaded_at: string;
}

export interface FileViewRecord {
  id: string;
  file_id: string;
  user_id: string;
  action_type: FileActionType;
  view_count: number;
  first_viewed_at: string;
  last_viewed_at: string;
}

export interface SessionTimeLogRecord {
  id: string;
  user_id: string;
  session_number: number;
  seconds_spent: number;
  last_ping_at: string;
}

export interface QuizQuestionRecord {
  id: string;
  session_number: number;
  question_text: string;
  options_json: string[];
  correct_option_index: number;
  explanation: string;
  order_index: number;
}

export interface QuizAttemptRecord {
  id: string;
  user_id: string;
  session_number: number;
  score: number;
  passed: boolean;
  answers_json: Record<string, number>;
  attempted_at: string;
}

export interface AssignmentRecord {
  id: string;
  session_number: number;
  title: string;
  description: string;
  due_date: string | null;
  max_score: number;
}

export interface AssignmentSubmissionRecord {
  id: string;
  assignment_id: string;
  user_id: string;
  text_answer: string;
  file_name: string | null;
  file_url: string | null;
  score: number | null;
  instructor_feedback: string | null;
  status: SubmissionStatus;
  submitted_at: string;
  graded_at: string | null;
}

export interface BottleneckRecord {
  id: string;
  user_id: string;
  task_name: string;
  department_name: string;
  software_used: string;
  frequency: BottleneckFrequency;
  minutes_per_occurrence: number;
  annual_hours_saved: number;
  description: string;
  created_at: string;
}

export interface DiscussionRecord {
  id: string;
  session_number: number;
  user_id: string;
  parent_id: string | null;
  message: string;
  created_at: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  session_number: number;
  user_id: string;
  status: AttendanceStatus;
  note: string;
  updated_at: string;
}

export interface CustomLogosConfig {
  seadulf: string;
  epsilon: string;
  hormozganStp: string;
}

export interface AppSettingsState {
  unlock_all_published_sessions: boolean;
  quiz_pass_threshold: number;
  custom_logos: CustomLogosConfig;
  visibility_config: CourseVisibilityConfig;
}

export type ItOrderCanvasValidationStatus =
  | 'pending'
  | 'reviewed'
  | 'approved_poc'
  | 'needs_clarification';

export interface ItOrderCanvasRecord {
  id: string;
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
  it_validation_status: ItOrderCanvasValidationStatus;
  it_notes: string;
  created_at: string;
  updated_at: string;
}

export type ActionCommitmentStatus = 'planned' | 'in_progress' | 'completed';
export type SessionPulseIntent = 'today' | 'this_week' | 'need_help';

export interface ActionCommitmentRecord {
  id: string;
  user_id: string;
  session_number: number;
  department_name: string;
  title: string;
  software_used: string;
  weekly_minutes_saved: number;
  status: ActionCommitmentStatus;
  outcome_note: string;
  target_date: string;
  created_at: string;
  updated_at: string;
}

export interface SessionPulseRecord {
  id: string;
  user_id: string;
  session_number: number;
  relevance_score: number; // 1..5
  engagement_score: number; // 1..5
  apply_intent: SessionPulseIntent;
  feedback_note: string;
  created_at: string;
}

export interface LivePollVote {
  user_id: string;
  department_name: string;
  option_index: number;
  voted_at: string;
}

export interface LivePollRecord {
  id: string;
  session_number: number;
  question: string;
  options_json: string[];
  instructor_takeaway: string;
  is_active: boolean;
  votes_json: LivePollVote[];
  created_at: string;
}

export interface UnitLeaderboardEntry {
  department_name: string;
  managersCount: number;
  annualHoursSaved: number;
  completedCommitments: number;
  activeCommitments: number;
  bottlenecksCount: number;
  passedQuizzes: number;
  impactPoints: number;
  rank: number;
}

export interface KirkpatrickSummary {
  level1AvgRelevance: number | null;
  level1AvgEngagement: number | null;
  level1ResponseCount: number;
  level1ImmediateApplyRate: number;
  level2AvgScore: number | null;
  level2PassCount: number;
  level3TotalCommitments: number;
  level3CompletedCommitments: number;
  level3InProgressCommitments: number;
  level4TotalAnnualHoursSaved: number;
  level4ActiveUnitsCount: number;
}

export interface ManagerKpiSummary {
  completedSessionsCount: number;
  totalSessionsCount: number;
  overallProgressPercent: number;
  averageScorePercent: number | null;
  studiedFilesCount: number;
  totalPublishedFilesCount: number;
  totalStudySeconds: number;
  annualHoursSaved: number;
  activeCommitmentsCount: number;
  completedCommitmentsCount: number;
  unitRank: number | null;
  totalRankedUnits: number;
}

export interface SessionGateEvaluation {
  isUnlocked: boolean;
  isCompleted: boolean;
  completedModules: number;
  totalModules: number;
  bestQuizScore: number | null;
  quizPassed: boolean;
  lockReason: string | null;
}

export interface DemoAccountPreset {
  username: string;
  password: string;
  label: string;
  roleTag: string;
}
