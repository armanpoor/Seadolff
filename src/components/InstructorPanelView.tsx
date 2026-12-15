import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Database,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HelpCircle,
  Image as ImageIcon,
  Lock,
  Megaphone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Unlock,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ORG_UNITS,
  SOFTWARE_CLUSTERS,
  getClusterForDepartment,
} from '../data/seadulfOrg';
import { SUPABASE_SCHEMA_SQL } from '../data/supabaseSchema';
import { useLms } from '../context/LmsContext';
import { useToast } from '../context/ToastContext';
import type {
  AiLevel,
  AnnouncementPriority,
  AssignmentRecord,
  AssignmentSubmissionRecord,
  AttendanceRecord,
  AttendanceStatus,
  ClusterId,
  FileType,
  FileViewRecord,
  ModuleProgressRecord,
  QuizAttemptRecord,
  QuizQuestionRecord,
  SessionFileRecord,
  SubmissionStatus,
  UserRecord,
} from '../types/lms';
import { copyToClipboard } from '../utils/clipboard';
import { formatPersianDateTime, formatStudyDuration, toPersianDigits } from '../utils/persian';
import { BrandLogos } from './BrandLogos';
import { InstructorKirkpatrickPanel } from './executive/InstructorKirkpatrickPanel';
import { InstructorVisibilityPanel } from './instructor/InstructorVisibilityPanel';
import {
  InstructorItQueuePanel,
  exportItOrderCanvasesCsv,
} from './instructor/InstructorItQueuePanel';

type InstructorTab =
  | 'analytics'
  | 'impact'
  | 'files'
  | 'quizzes'
  | 'assignments'
  | 'users'
  | 'operations';

function downloadCsvWithBom(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface SlideOverDrawerProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}

const SlideOverDrawer: React.FC<SlideOverDrawerProps> = ({
  open,
  title,
  subtitle,
  onClose,
  children,
  wide = false,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          wide ? 'max-w-2xl' : 'max-w-lg'
        } bg-[#0F172A] border-r border-slate-800 h-full overflow-y-auto p-6 space-y-5 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">{title}</h3>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer shrink-0"
            aria-label="بستن کشو"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const InstructorPanelView: React.FC = () => {
  const {
    connectionMode,
    dataService,
    allUsers,
    sessions,
    announcements,
    bottlenecks,
    itOrderCanvases,
    settings,
    setRoute,
    setInstructorPreviewAsManager,
    updateSetting,
    refreshUserData,
    resetPreviewDatabase,
    openCertificateModal,
  } = useLms();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<InstructorTab>('analytics');
  const [busy, setBusy] = useState(false);

  // Global Instructor Datasets
  const [allProgress, setAllProgress] = useState<ModuleProgressRecord[]>([]);
  const [allAttempts, setAllAttempts] = useState<QuizAttemptRecord[]>([]);
  const [allFiles, setAllFiles] = useState<SessionFileRecord[]>([]);
  const [allFileViews, setAllFileViews] = useState<FileViewRecord[]>([]);
  const [allAssignments, setAllAssignments] = useState<AssignmentRecord[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<AssignmentSubmissionRecord[]>([]);
  const [allAttendance, setAllAttendance] = useState<AttendanceRecord[]>([]);

  // Analytics & «کی دیده / کی ندیده»
  const [analyticsSearch, setAnalyticsSearch] = useState('');
  const [analyticsDeptFilter, setAnalyticsDeptFilter] = useState('all');
  const [analyticsClusterFilter, setAnalyticsClusterFilter] = useState<'all' | ClusterId>('all');
  const [selectedFileIdForMatrix, setSelectedFileIdForMatrix] = useState<string>('all');

  // Users + Drawers
  const [userSearch, setUserSearch] = useState('');
  const [userClusterFilter, setUserClusterFilter] = useState<'all' | ClusterId>('all');
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [bulkCsvDrawerOpen, setBulkCsvDrawerOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userForm, setUserForm] = useState<{
    username: string;
    email: string;
    password_plain_or_hash: string;
    full_name: string;
    job_title: string;
    department_id: string;
    ai_level: AiLevel;
  }>({
    username: '',
    email: '',
    password_plain_or_hash: 'Seadulf@1405',
    full_name: '',
    job_title: '',
    department_id: ORG_UNITS[0]?.id ?? 'mgmt_board',
    ai_level: 'beginner',
  });
  const [csvBulkText, setCsvBulkText] = useState('');

  // File CMS + Drawer
  const [fileSessionFilter, setFileSessionFilter] = useState<number>(0);
  const [fileDrawerOpen, setFileDrawerOpen] = useState(false);
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [fileForm, setFileForm] = useState<{
    session_number: number;
    title: string;
    description: string;
    file_type: FileType;
    file_url: string;
    file_size: string;
    is_published: boolean;
  }>({
    session_number: 1,
    title: '',
    description: '',
    file_type: 'pdf',
    file_url: '',
    file_size: '۱.۵ مگابایت',
    is_published: true,
  });
  const [uploadingFile, setUploadingFile] = useState(false);

  // Quiz Builder + Drawer
  const [quizSessionNum, setQuizSessionNum] = useState<number>(1);
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestionRecord[]>([]);
  const [questionDrawerOpen, setQuestionDrawerOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionForm, setQuestionForm] = useState<{
    question_text: string;
    opt0: string;
    opt1: string;
    opt2: string;
    opt3: string;
    correct_option_index: number;
    explanation: string;
    order_index: number;
  }>({
    question_text: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correct_option_index: 0,
    explanation: '',
    order_index: 1,
  });
  const [thresholdDraft, setThresholdDraft] = useState<number>(settings.quiz_pass_threshold);

  // Assignment Grading & ROI
  const [submissionFilter, setSubmissionFilter] = useState<'all' | SubmissionStatus>('all');
  const [gradingDrafts, setGradingDrafts] = useState<
    Record<string, { score: number; feedback: string; status: SubmissionStatus }>
  >({});

  // Operations + Drawers
  const [attendanceSession, setAttendanceSession] = useState<number>(1);
  const [announcementDrawerOpen, setAnnouncementDrawerOpen] = useState(false);
  const [annForm, setAnnForm] = useState<{
    title: string;
    content: string;
    priority: AnnouncementPriority;
  }>({
    title: '',
    content: '',
    priority: 'important',
  });
  const [logoDraft, setLogoDraft] = useState(settings.custom_logos);
  const [showSqlDrawer, setShowSqlDrawer] = useState(false);

  useEffect(() => {
    setThresholdDraft(settings.quiz_pass_threshold);
  }, [settings.quiz_pass_threshold]);

  useEffect(() => {
    setLogoDraft(settings.custom_logos);
  }, [settings.custom_logos]);

  const loadInstructorDatasets = useCallback(async () => {
    if (!dataService) return;
    const [mp, qa, files, fv, asgs, subs, att] = await Promise.all([
      dataService.getAllModuleProgress(),
      dataService.getAllQuizAttempts(),
      dataService.getAllSessionFiles(),
      dataService.getAllFileViews(),
      dataService.getAssignments(),
      dataService.getAllAssignmentSubmissions(),
      dataService.getAttendance(),
    ]);
    setAllProgress(mp);
    setAllAttempts(qa);
    setAllFiles(files);
    setAllFileViews(fv);
    setAllAssignments(asgs);
    setAllSubmissions(subs);
    setAllAttendance(att);
  }, [dataService]);

  useEffect(() => {
    void loadInstructorDatasets();
  }, [loadInstructorDatasets]);

  const loadQuizQuestions = useCallback(async () => {
    if (!dataService) return;
    const qs = await dataService.getQuizQuestions(quizSessionNum);
    setSessionQuestions(qs);
    setQuestionForm((prev) => ({
      ...prev,
      order_index: editingQuestionId ? prev.order_index : qs.length + 1,
    }));
  }, [dataService, quizSessionNum, editingQuestionId]);

  useEffect(() => {
    void loadQuizQuestions();
  }, [loadQuizQuestions]);

  const managers = useMemo(() => allUsers.filter((u) => u.role === 'manager'), [allUsers]);
  const userById = useMemo(() => new Map(allUsers.map((u) => [u.id, u])), [allUsers]);
  const assignmentById = useMemo(
    () => new Map(allAssignments.map((a) => [a.id, a])),
    [allAssignments]
  );

  const getManagerMetrics = useCallback(
    (mgr: UserRecord) => {
      const s1Done = new Set(
        allProgress
          .filter((p) => p.user_id === mgr.id && p.session_number === 1 && p.is_completed)
          .map((p) => p.module_id.replace(/-/g, '_'))
      ).size;
      const s2Done = new Set(
        allProgress
          .filter((p) => p.user_id === mgr.id && p.session_number === 2 && p.is_completed)
          .map((p) => p.module_id.replace(/-/g, '_'))
      ).size;

      const s1Att = allAttempts.filter((a) => a.user_id === mgr.id && a.session_number === 1);
      const bestS1 = s1Att.length > 0 ? Math.max(...s1Att.map((a) => a.score)) : null;

      const s2Att = allAttempts.filter((a) => a.user_id === mgr.id && a.session_number === 2);
      const bestS2 = s2Att.length > 0 ? Math.max(...s2Att.map((a) => a.score)) : null;

      const viewedFilesCount = new Set(
        allFileViews.filter((v) => v.user_id === mgr.id).map((v) => v.file_id)
      ).size;

      return { s1Done, s2Done, bestS1, bestS2, viewedFilesCount };
    },
    [allProgress, allAttempts, allFileViews]
  );

  const filteredAnalyticsManagers = useMemo(() => {
    const q = analyticsSearch.trim().toLowerCase();
    return managers.filter((m) => {
      if (analyticsDeptFilter !== 'all' && m.department_id !== analyticsDeptFilter) return false;
      if (
        analyticsClusterFilter !== 'all' &&
        getClusterForDepartment(m.department_id).id !== analyticsClusterFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.job_title.toLowerCase().includes(q) ||
        m.department_name.toLowerCase().includes(q) ||
        m.username.toLowerCase().includes(q)
      );
    });
  }, [managers, analyticsSearch, analyticsDeptFilter, analyticsClusterFilter]);

  const filteredUsersList = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return managers.filter((m) => {
      if (
        userClusterFilter !== 'all' &&
        getClusterForDepartment(m.department_id).id !== userClusterFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.job_title.toLowerCase().includes(q) ||
        m.department_name.toLowerCase().includes(q) ||
        m.username.toLowerCase().includes(q)
      );
    });
  }, [managers, userSearch, userClusterFilter]);

  const targetMatrixFile = useMemo(() => {
    if (selectedFileIdForMatrix === 'all') return allFiles[0] ?? null;
    return allFiles.find((f) => f.id === selectedFileIdForMatrix) ?? allFiles[0] ?? null;
  }, [allFiles, selectedFileIdForMatrix]);

  const fileMatrixStats = useMemo(() => {
    if (!targetMatrixFile) {
      return {
        seen: [] as Array<{ user: UserRecord; count: number; lastAt: string }>,
        unseen: [] as UserRecord[],
      };
    }
    const viewsByUser = new Map<string, { count: number; lastAt: string }>();
    for (const fv of allFileViews) {
      if (fv.file_id !== targetMatrixFile.id) continue;
      const prev = viewsByUser.get(fv.user_id);
      if (!prev) {
        viewsByUser.set(fv.user_id, { count: fv.view_count, lastAt: fv.last_viewed_at });
      } else {
        viewsByUser.set(fv.user_id, {
          count: prev.count + fv.view_count,
          lastAt:
            new Date(fv.last_viewed_at).getTime() > new Date(prev.lastAt).getTime()
              ? fv.last_viewed_at
              : prev.lastAt,
        });
      }
    }
    const seen: Array<{ user: UserRecord; count: number; lastAt: string }> = [];
    const unseen: UserRecord[] = [];
    for (const m of managers) {
      const info = viewsByUser.get(m.id);
      if (info) seen.push({ user: m, count: info.count, lastAt: info.lastAt });
      else unseen.push(m);
    }
    return { seen, unseen };
  }, [targetMatrixFile, allFileViews, managers]);

  const roiStats = useMemo(() => {
    const totalHours = bottlenecks.reduce((acc, b) => acc + Number(b.annual_hours_saved || 0), 0);
    const byDeptMap = new Map<string, { count: number; hours: number }>();
    for (const b of bottlenecks) {
      const prev = byDeptMap.get(b.department_name) ?? { count: 0, hours: 0 };
      byDeptMap.set(b.department_name, {
        count: prev.count + 1,
        hours: Math.round((prev.hours + Number(b.annual_hours_saved || 0)) * 10) / 10,
      });
    }
    return {
      totalHours: Math.round(totalHours * 10) / 10,
      byDept: Array.from(byDeptMap.entries()).sort((a, b) => b[1].hours - a[1].hours),
    };
  }, [bottlenecks]);

  // --- Handlers: Users ---
  const openNewUserDrawer = () => {
    setEditingUserId(null);
    setUserForm({
      username: '',
      email: '',
      password_plain_or_hash: 'Seadulf@1405',
      full_name: '',
      job_title: '',
      department_id: ORG_UNITS[0]?.id ?? 'mgmt_board',
      ai_level: 'beginner',
    });
    setUserDrawerOpen(true);
  };

  const handleEditUser = (u: UserRecord) => {
    setEditingUserId(u.id);
    setUserForm({
      username: u.username,
      email: u.email,
      password_plain_or_hash: u.password_plain_or_hash,
      full_name: u.full_name,
      job_title: u.job_title,
      department_id: u.department_id,
      ai_level: u.ai_level,
    });
    setUserDrawerOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataService) return;
    if (!userForm.username.trim() || !userForm.full_name.trim() || !userForm.job_title.trim()) {
      showToast('لطفاً نام کاربری، نام کامل و سمت سازمانی را تکمیل کنید.', 'warning');
      return;
    }
    const unit = ORG_UNITS.find((o) => o.id === userForm.department_id);
    setBusy(true);
    try {
      await dataService.saveUser({
        id: editingUserId ?? undefined,
        username: userForm.username.trim(),
        email: userForm.email.trim() || `${userForm.username.trim()}@seadulf.ir`,
        password_plain_or_hash: userForm.password_plain_or_hash || 'Seadulf@1405',
        full_name: userForm.full_name.trim(),
        job_title: userForm.job_title.trim(),
        department_id: userForm.department_id,
        department_name: unit?.name ?? userForm.department_id,
        role: 'manager',
        ai_level: userForm.ai_level,
        software_stack_json: unit?.softwareIds ?? ['nexus', 'ms_office'],
      });
      await refreshUserData();
      showToast(
        editingUserId ? 'اطلاعات مدیر بروزرسانی شد ✓' : 'مدیر جدید به سامانه اضافه شد ✓',
        'success'
      );
      setUserDrawerOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteUser = async (u: UserRecord) => {
    if (!dataService) return;
    setBusy(true);
    try {
      await dataService.deleteUser(u.id);
      await refreshUserData();
      showToast(`حساب کاربری «${u.full_name}» حذف شد.`, 'info');
    } finally {
      setBusy(false);
    }
  };

  const handleBulkReplaceCsv = async () => {
    if (!dataService) return;
    const lines = csvBulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      showToast('لطفاً متن CSV فهرست مدیران را وارد کنید.', 'warning');
      return;
    }
    const startIdx = lines[0].toLowerCase().includes('username') ? 1 : 0;
    const parsedManagers = lines.slice(startIdx).map((line, i) => {
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const username = cols[0] || `manager_${i + 1}`;
      const email = cols[1] || `${username}@seadulf.ir`;
      const password_plain_or_hash = cols[2] || 'Seadulf@1405';
      const full_name = cols[3] || username;
      const job_title = cols[4] || 'مدیر واحد';
      const deptInput = cols[5] || 'ops_div';
      const unit =
        ORG_UNITS.find((u) => u.id === deptInput || u.name === deptInput) ?? ORG_UNITS[0];
      const aiLevelRaw = cols[6] as AiLevel | undefined;
      const ai_level: AiLevel =
        aiLevelRaw === 'advanced' || aiLevelRaw === 'intermediate' ? aiLevelRaw : 'beginner';
      return {
        username,
        email,
        password_plain_or_hash,
        full_name,
        job_title,
        department_id: unit.id,
        department_name: unit.name,
        role: 'manager' as const,
        ai_level,
        software_stack_json: unit.softwareIds,
      };
    });

    if (parsedManagers.length === 0) {
      showToast('ردیف معتبری در CSV یافت نشد.', 'warning');
      return;
    }

    setBusy(true);
    try {
      await dataService.replaceManagersBulk(parsedManagers);
      await refreshUserData();
      setBulkCsvDrawerOpen(false);
      setCsvBulkText('');
      showToast(
        `${toPersianDigits(parsedManagers.length)} مدیر جایگزین شدند (حساب مدرس محفوظ ماند) ✓`,
        'success'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadCsvTemplate = () => {
    downloadCsvWithBom(
      'seadulf_managers_template.csv',
      ['username', 'email', 'password', 'full_name', 'job_title', 'department_id', 'ai_level'],
      [
        [
          'ops_lead',
          'ops_lead@seadulf.ir',
          'Seadulf@1405',
          'نمونه مدیر عملیات',
          'مدیر عملیات بندری',
          'ops_div',
          'intermediate',
        ],
      ]
    );
    showToast('قالب CSV استاندارد مدیران دانلود شد.', 'info');
  };

  // --- Handlers: File CMS ---
  const openNewFileDrawer = () => {
    setEditingFileId(null);
    setFileForm({
      session_number: fileSessionFilter || 1,
      title: '',
      description: '',
      file_type: 'pdf',
      file_url: '',
      file_size: '۱.۵ مگابایت',
      is_published: true,
    });
    setFileDrawerOpen(true);
  };

  const openEditFileDrawer = (f: SessionFileRecord) => {
    setEditingFileId(f.id);
    setFileForm({
      session_number: f.session_number,
      title: f.title,
      description: f.description,
      file_type: f.file_type,
      file_url: f.file_url,
      file_size: f.file_size,
      is_published: f.is_published,
    });
    setFileDrawerOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !dataService) return;
    setUploadingFile(true);
    try {
      const res = await dataService.uploadCourseFile(file, fileForm.session_number);
      const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
      const inferredType: FileType =
        ext === 'pdf'
          ? 'pdf'
          : ext === 'pptx' || ext === 'ppt'
          ? 'pptx'
          : ext === 'xlsx' || ext === 'xls' || ext === 'csv'
          ? 'xlsx'
          : ext === 'mp4' || ext === 'webm'
          ? 'video'
          : 'other';

      setFileForm((prev) => ({
        ...prev,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
        file_type: inferredType,
        file_url: res.publicUrl,
        file_size: res.sizeLabel,
      }));
      showToast(
        res.uploadedToStorage
          ? 'فایل با موفقیت در باکت course-files آپلود شد ✓'
          : 'فایل برای انتشار آماده شد (ذخیره‌سازی محلی پیش‌نمایش).',
        'success'
      );
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleSaveSessionFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataService) return;
    if (!fileForm.title.trim()) {
      showToast('لطفاً عنوان منبع آموزشی را وارد کنید.', 'warning');
      return;
    }
    setBusy(true);
    try {
      await dataService.saveSessionFile({
        id: editingFileId ?? undefined,
        session_number: fileForm.session_number,
        title: fileForm.title.trim(),
        description: fileForm.description.trim(),
        file_type: fileForm.file_type,
        file_url: fileForm.file_url.trim() || `#file-s${fileForm.session_number}-${Date.now()}`,
        file_size: fileForm.file_size.trim() || '۱ مگابایت',
        is_published: fileForm.is_published,
      });
      await Promise.all([loadInstructorDatasets(), refreshUserData()]);
      showToast(editingFileId ? 'فایل بروزرسانی شد ✓' : 'منبع جدید اضافه شد ✓', 'success');
      setFileDrawerOpen(false);
      setEditingFileId(null);
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublishFile = async (f: SessionFileRecord) => {
    if (!dataService) return;
    setBusy(true);
    try {
      await dataService.saveSessionFile({ ...f, is_published: !f.is_published });
      await Promise.all([loadInstructorDatasets(), refreshUserData()]);
      showToast(f.is_published ? 'منبع به پیش‌نویس منتقل شد.' : 'منبع منتشر شد ✓', 'info');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSessionFile = async (fileId: string) => {
    if (!dataService) return;
    setBusy(true);
    try {
      await dataService.deleteSessionFile(fileId);
      await Promise.all([loadInstructorDatasets(), refreshUserData()]);
      showToast('منبع آموزشی حذف شد.', 'info');
    } finally {
      setBusy(false);
    }
  };

  // --- Handlers: Quiz Builder ---
  const openNewQuestionDrawer = () => {
    setEditingQuestionId(null);
    setQuestionForm({
      question_text: '',
      opt0: '',
      opt1: '',
      opt2: '',
      opt3: '',
      correct_option_index: 0,
      explanation: '',
      order_index: sessionQuestions.length + 1,
    });
    setQuestionDrawerOpen(true);
  };

  const openEditQuestionDrawer = (q: QuizQuestionRecord) => {
    setEditingQuestionId(q.id);
    setQuestionForm({
      question_text: q.question_text,
      opt0: q.options_json[0] ?? '',
      opt1: q.options_json[1] ?? '',
      opt2: q.options_json[2] ?? '',
      opt3: q.options_json[3] ?? '',
      correct_option_index: q.correct_option_index,
      explanation: q.explanation,
      order_index: q.order_index,
    });
    setQuestionDrawerOpen(true);
  };

  const handleSaveQuizQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataService) return;
    const opts = [questionForm.opt0, questionForm.opt1, questionForm.opt2, questionForm.opt3].map(
      (o) => o.trim()
    );
    if (!questionForm.question_text.trim() || opts.some((o) => !o)) {
      showToast('متن پرسش و هر ۴ گزینه باید تکمیل شوند.', 'warning');
      return;
    }
    setBusy(true);
    try {
      await dataService.saveQuizQuestion({
        id: editingQuestionId ?? undefined,
        session_number: quizSessionNum,
        question_text: questionForm.question_text.trim(),
        options_json: opts,
        correct_option_index: questionForm.correct_option_index,
        explanation: questionForm.explanation.trim(),
        order_index: questionForm.order_index,
      });
      await loadQuizQuestions();
      showToast(
        editingQuestionId ? 'سوال آزمون ویرایش شد ✓' : 'سوال جدید به آزمون اضافه شد ✓',
        'success'
      );
      setQuestionDrawerOpen(false);
      setEditingQuestionId(null);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteQuizQuestion = async (qid: string) => {
    if (!dataService) return;
    setBusy(true);
    try {
      await dataService.deleteQuizQuestion(qid);
      await loadQuizQuestions();
      showToast('سوال از آزمون حذف شد.', 'info');
    } finally {
      setBusy(false);
    }
  };

  // --- Handlers: Assignments Grading ---
  const handleGradeSubmission = async (sub: AssignmentSubmissionRecord) => {
    if (!dataService) return;
    const draft = gradingDrafts[sub.id] ?? {
      score: sub.score ?? 90,
      feedback: sub.instructor_feedback ?? '',
      status: 'graded' as SubmissionStatus,
    };
    setBusy(true);
    try {
      await dataService.gradeAssignmentSubmission(
        sub.id,
        Math.max(0, Math.min(100, Number(draft.score) || 0)),
        draft.feedback,
        draft.status
      );
      await Promise.all([loadInstructorDatasets(), refreshUserData()]);
      showToast('نمره و بازخورد مدرس ثبت شد ✓', 'success');
    } finally {
      setBusy(false);
    }
  };

  // --- Handlers: Operations ---
  const handleSaveAttendance = async (
    userId: string,
    status: AttendanceStatus,
    note?: string
  ) => {
    if (!dataService) return;
    const saved = await dataService.saveAttendance(attendanceSession, userId, status, note ?? '');
    setAllAttendance((prev) => {
      const idx = prev.findIndex(
        (a) => a.session_number === attendanceSession && a.user_id === userId
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
    showToast('وضعیت حضوروغیاب ذخیره شد ✓', 'success');
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataService || !annForm.title.trim() || !annForm.content.trim()) {
      showToast('عنوان و متن اطلاعیه الزامی است.', 'warning');
      return;
    }
    setBusy(true);
    try {
      await dataService.createAnnouncement(annForm);
      await refreshUserData();
      setAnnForm({ title: '', content: '', priority: 'important' });
      setAnnouncementDrawerOpen(false);
      showToast('اطلاعیه جدید در داشبورد مدیران منتشر شد ✓', 'success');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!dataService) return;
    setBusy(true);
    try {
      await dataService.deleteAnnouncement(id);
      await refreshUserData();
      showToast('اطلاعیه حذف شد.', 'info');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleGlobalUnlock = async () => {
    setBusy(true);
    try {
      const nextValue = !settings.unlock_all_published_sessions;
      await updateSetting('unlock_all_published_sessions', nextValue);
      showToast(
        nextValue
          ? 'قفل تمامی جلسات منتشرشده برای همه مدیران باز شد.'
          : 'قفل مرحله‌ای جلسات (پیش‌نیاز جلسه ۱) مجدداً فعال شد.',
        'success'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSingleSessionUnlock = async (
    sessionNumber: number,
    currentUnlocked: boolean
  ) => {
    if (!dataService) return;
    setBusy(true);
    try {
      await dataService.updateSessionUnlock(sessionNumber, !currentUnlocked);
      await refreshUserData();
      showToast(
        !currentUnlocked
          ? `جلسه ${toPersianDigits(sessionNumber)} به‌صورت عمومی بازگشایی شد.`
          : `بازگشایی عمومی جلسه ${toPersianDigits(sessionNumber)} لغو شد.`,
        'info'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveThreshold = async (e: React.FormEvent) => {
    e.preventDefault();
    const clamped = Math.max(40, Math.min(100, Number(thresholdDraft) || 70));
    setBusy(true);
    try {
      await updateSetting('quiz_pass_threshold', clamped);
      showToast(`حد نصاب قبولی آزمون روی ${toPersianDigits(clamped)}٪ ذخیره شد.`, 'success');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCustomLogos = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateSetting('custom_logos', logoDraft);
      showToast(
        'تنظیمات ۳ لوگوی سازمانی در سراسر سامانه، اسلایدها و گواهینامه بروزرسانی شد ✓',
        'success'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResetCustomLogos = async () => {
    const empty = { seadulf: '', epsilon: '', hormozganStp: '' };
    setLogoDraft(empty);
    setBusy(true);
    try {
      await updateSetting('custom_logos', empty);
      showToast('لوگوهای ۳گانه به نشان‌های پیش‌فرض رسمی بازگردانده شدند.', 'info');
    } finally {
      setBusy(false);
    }
  };

  const handleExportManagersProgressCsv = () => {
    const headers = [
      'نام کاربری',
      'نام و نام خانوادگی',
      'سمت سازمانی',
      'واحد سازمانی',
      'سطح فعلی',
      'ماژول‌های جلسه ۱',
      'بهترین نمره آزمون ۱ (٪)',
      'ماژول‌های جلسه ۲',
      'بهترین نمره آزمون ۲ (٪)',
      'فایل‌های مطالعه‌شده',
      'زمان مطالعه (دقیقه)',
      'آخرین ورود',
    ];
    const rows = managers.map((mgr) => {
      const m = getManagerMetrics(mgr);
      return [
        mgr.username,
        mgr.full_name,
        mgr.job_title,
        mgr.department_name,
        mgr.ai_level,
        `${m.s1Done}/4`,
        m.bestS1 !== null ? m.bestS1 : '—',
        `${m.s2Done}/4`,
        m.bestS2 !== null ? m.bestS2 : '—',
        m.viewedFilesCount,
        Math.round(mgr.total_study_seconds / 60),
        formatPersianDateTime(mgr.last_login),
      ];
    });
    downloadCsvWithBom('seadulf_managers_progress_report.csv', headers, rows);
    showToast('گزارش CSV پیشرفت و نمرات مدیران با رمزگذاری UTF-8 BOM دانلود شد ✓', 'success');
  };

  const handleExportAttendanceAndRoiCsv = () => {
    const headers = [
      'نوع رکورد',
      'جلسه / واحد',
      'مدیر / فرآیند',
      'جزئیات وضعیت / سامانه',
      'صرفه‌جویی سالانه (ساعت) / یادداشت',
      'تاریخ ثبت',
    ];
    const attRows = allAttendance.map((att) => {
      const u = userById.get(att.user_id);
      const stLabel =
        att.status === 'present' ? 'حاضر' : att.status === 'late' ? 'تأخیر' : 'غایب';
      return [
        'حضور و غیاب',
        `جلسه ${att.session_number}`,
        u ? `${u.full_name} (${u.job_title})` : att.user_id,
        stLabel,
        att.note || '—',
        formatPersianDateTime(att.updated_at),
      ];
    });
    const bnRows = bottlenecks.map((bn) => [
      'گلوگاه و ROI',
      bn.department_name,
      bn.task_name,
      bn.software_used,
      bn.annual_hours_saved,
      formatPersianDateTime(bn.created_at),
    ]);
    downloadCsvWithBom('seadulf_attendance_and_roi_report.csv', headers, [...attRows, ...bnRows]);
    showToast('گزارش CSV حضوروغیاب و ROI گلوگاه‌ها با UTF-8 BOM دانلود شد ✓', 'success');
  };

  const handleCopySql = async () => {
    const ok = await copyToClipboard(SUPABASE_SCHEMA_SQL);
    showToast(ok ? 'اسکریپت SQL کپی شد ✓' : 'خطا در کپی اسکریپت SQL.', ok ? 'success' : 'error');
  };

  const handleDownloadSql = () => {
    const blob = new Blob([SUPABASE_SCHEMA_SQL], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'supabase_schema.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('فایل supabase_schema.sql دانلود شد ✓', 'success');
  };

  const handleResetPreview = async () => {
    setBusy(true);
    try {
      await resetPreviewDatabase();
      await loadInstructorDatasets();
      showToast('داده‌های پیش‌نمایش محلی به حالت اولیه بازنشانی شد.', 'info');
    } finally {
      setBusy(false);
    }
  };

  const pendingSubmissionsCount = allSubmissions.filter((s) => s.status === 'submitted').length;

  const sidebarGroups: Array<{
    groupTitle: string;
    items: Array<{
      id: InstructorTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      meta?: string;
    }>;
  }> = [
    {
      groupTitle: 'پایش و اثربخشی',
      items: [
        { id: 'analytics', label: 'پایش مدیران و کی دیده', icon: BarChart3 },
        { id: 'impact', label: 'اثربخشی و نظرسنجی زنده', icon: Target },
      ],
    },
    {
      groupTitle: 'مدیریت محتوا و آزمون',
      items: [
        {
          id: 'files',
          label: 'کتابخانه فایل‌ها (CMS)',
          icon: FolderOpen,
          meta: toPersianDigits(allFiles.length),
        },
        { id: 'quizzes', label: 'طراح آزمون پویا', icon: HelpCircle },
        {
          id: 'assignments',
          label: 'تکالیف عملی و ROI',
          icon: ClipboardCheck,
          meta:
            pendingSubmissionsCount > 0
              ? `${toPersianDigits(pendingSubmissionsCount)} جدید`
              : undefined,
        },
      ],
    },
    {
      groupTitle: 'عملیات و کاربران',
      items: [
        {
          id: 'users',
          label: 'حساب‌های مدیران و CSV',
          icon: Users,
          meta: toPersianDigits(managers.length),
        },
        { id: 'operations', label: 'حضور، اطلاعیه‌ها و تنظیمات', icon: Settings },
      ],
    },
  ];

  const flatSidebarItems = sidebarGroups.flatMap((g) => g.items);

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Compact Command Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => setRoute({ view: 'dashboard' })}
              className="inline-flex items-center gap-1 hover:text-sky-400 transition-colors cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>داشبورد</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="inline-flex items-center gap-1 text-sky-400 font-medium">
              <Shield className="h-3.5 w-3.5" />
              <span>پنل فرماندهی مدرس</span>
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-50">
            مدیریت دوره، پایش مدیران و اثربخشی
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => {
              document
                .getElementById('instructor-visibility-control')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="inline-flex items-center gap-1.5 h-9 rounded-xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 px-3.5 font-semibold text-amber-200 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>مدیریت دید مدیران</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setInstructorPreviewAsManager(true);
              setRoute({ view: 'dashboard' });
            }}
            className="inline-flex items-center gap-1.5 h-9 rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 font-bold text-slate-950 transition-colors cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>پیش‌نمایش دقیق دید مدیران</span>
          </button>

          <span className="hidden xl:inline text-slate-500 tabular-nums">
            {toPersianDigits(managers.length)} مدیر · {toPersianDigits(itOrderCanvases.length)} بوم IT
          </span>
        </div>
      </div>

      {/* Prominent Visibility Control Panel at Top of Instructor Command Center */}
      <InstructorVisibilityPanel />

      {/* Mobile Compact Navigation Select */}
      <div className="lg:hidden">
        <label htmlFor="instructor-mobile-nav" className="sr-only">
          بخش پنل مدرس
        </label>
        <select
          id="instructor-mobile-nav"
          value={activeTab}
          onChange={(e) => setActiveTab(e.target.value as InstructorTab)}
          className="exec-input w-full rounded-xl px-4 h-11 text-sm font-medium"
        >
          {flatSidebarItems.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label} {item.meta ? `(${item.meta})` : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Main Split: Categorized Vertical Sidebar (Desktop) + Content Area */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Categorized Vertical Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 sticky top-20 space-y-5">
          <nav
            aria-label="منوی مدیریت مدرس"
            className="exec-surface rounded-2xl p-3 space-y-5"
          >
            {sidebarGroups.map((group) => (
              <div key={group.groupTitle} className="space-y-1">
                <p className="px-3 text-[11px] font-semibold text-slate-500">
                  {group.groupTitle}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 h-10 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-500/15 text-sky-300 font-semibold'
                            : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? 'text-sky-400' : 'text-slate-500'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.meta && (
                          <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                            {item.meta}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Active Section Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* ================================================================
              VIEW 1: ANALYTICS & SEEN/UNSEEN MATRIX
             ================================================================ */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Flat Hairline 4-KPI Strip */}
              <div className="exec-surface rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-800/80 tabular-nums">
                <div className="p-5 space-y-1">
                  <p className="text-xs text-slate-400">کل مدیران دوره</p>
                  <p className="text-2xl font-bold text-slate-50">
                    {toPersianDigits(managers.length)} نفر
                  </p>
                </div>
                <div className="p-5 space-y-1">
                  <p className="text-xs text-slate-400">قبولی آزمون جلسه ۱</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {toPersianDigits(
                      managers.filter(
                        (m) => (getManagerMetrics(m).bestS1 ?? 0) >= settings.quiz_pass_threshold
                      ).length
                    )}{' '}
                    نفر
                  </p>
                </div>
                <div className="p-5 space-y-1">
                  <p className="text-xs text-slate-400">قبولی آزمون جلسه ۲</p>
                  <p className="text-2xl font-bold text-sky-400">
                    {toPersianDigits(
                      managers.filter(
                        (m) => (getManagerMetrics(m).bestS2 ?? 0) >= settings.quiz_pass_threshold
                      ).length
                    )}{' '}
                    نفر
                  </p>
                </div>
                <div className="p-5 space-y-1">
                  <p className="text-xs text-slate-400">ثبت بازدید فایل‌ها</p>
                  <p className="text-2xl font-bold text-slate-50">
                    {toPersianDigits(allFileViews.reduce((acc, v) => acc + v.view_count, 0))} رویداد
                  </p>
                </div>
              </div>

              {/* «کی دیده / کی ندیده» Live File View Matrix */}
              <section className="exec-surface rounded-2xl overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
                      <Eye className="h-4 w-4 text-sky-400" />
                      <span>پایش مطالعه منابع: «کی دیده / کی ندیده»</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      منبع را انتخاب کنید تا مدیران مطالعه‌کننده و مطالعه‌نکرده جداگانه نمایش داده
                      شوند.
                    </p>
                  </div>

                  <select
                    value={targetMatrixFile?.id ?? ''}
                    onChange={(e) => setSelectedFileIdForMatrix(e.target.value)}
                    aria-label="انتخاب فایل برای ماتریس کی دیده کی ندیده"
                    className="exec-input w-full md:w-80 rounded-xl px-3.5 h-10 text-xs"
                  >
                    {allFiles.map((f) => (
                      <option key={f.id} value={f.id}>
                        جلسه {toPersianDigits(f.session_number)} — {f.title}
                      </option>
                    ))}
                  </select>
                </div>

                {targetMatrixFile ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-slate-800/80">
                    {/* Seen Column */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 tabular-nums">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>مشاهده یا دانلود کرده‌اند</span>
                        </span>
                        <span>
                          {toPersianDigits(fileMatrixStats.seen.length)} از{' '}
                          {toPersianDigits(managers.length)}
                        </span>
                      </div>
                      <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/60">
                        {fileMatrixStats.seen.length === 0 ? (
                          <p className="text-xs text-slate-500 py-6 text-center">
                            هنوز مدیری این فایل را باز نکرده است.
                          </p>
                        ) : (
                          fileMatrixStats.seen.map(({ user, count, lastAt }) => (
                            <div
                              key={user.id}
                              className="py-2.5 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-slate-100 truncate">
                                  {user.full_name}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {user.job_title} · {user.department_name}
                                </p>
                              </div>
                              <div className="text-left tabular-nums shrink-0">
                                <p className="font-semibold text-emerald-400">
                                  {toPersianDigits(count)} بار
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {formatPersianDateTime(lastAt)}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Unseen Column */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs font-semibold text-rose-400 tabular-nums">
                        <span className="flex items-center gap-1.5">
                          <EyeOff className="h-4 w-4" />
                          <span>هنوز ندیده‌اند</span>
                        </span>
                        <span>{toPersianDigits(fileMatrixStats.unseen.length)} مدیر</span>
                      </div>
                      <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/60">
                        {fileMatrixStats.unseen.length === 0 ? (
                          <p className="text-xs text-emerald-400 py-6 text-center">
                            همه مدیران این منبع را مطالعه کرده‌اند ✓
                          </p>
                        ) : (
                          fileMatrixStats.unseen.map((user) => (
                            <div
                              key={user.id}
                              className="py-2.5 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-slate-200 truncate">
                                  {user.full_name}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {user.job_title} · {user.department_name}
                                </p>
                              </div>
                              <span className="text-[11px] text-rose-400 shrink-0">دیده نشده</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 p-6">فایلی برای پایش ثبت نشده است.</p>
                )}
              </section>

              {/* Full 30-Manager Progress Table */}
              <section className="exec-surface rounded-2xl overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <h2 className="text-sm sm:text-base font-semibold text-slate-100">
                    کارنامه تجمیعی مدیران ({toPersianDigits(filteredAnalyticsManagers.length)} نفر)
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-56">
                      <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        value={analyticsSearch}
                        onChange={(e) => setAnalyticsSearch(e.target.value)}
                        placeholder="جستجوی نام، سمت یا واحد..."
                        className="exec-input w-full rounded-xl pr-9 pl-3 h-9 text-xs"
                      />
                    </div>
                    <select
                      value={analyticsClusterFilter}
                      onChange={(e) =>
                        setAnalyticsClusterFilter(e.target.value as 'all' | ClusterId)
                      }
                      aria-label="فیلتر بر اساس میز خوشه‌ای"
                      className="exec-input rounded-xl px-3 h-9 text-xs"
                    >
                      <option value="all">همه میزهای خوشه‌ای</option>
                      {SOFTWARE_CLUSTERS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.badgeText}
                        </option>
                      ))}
                    </select>
                    <select
                      value={analyticsDeptFilter}
                      onChange={(e) => setAnalyticsDeptFilter(e.target.value)}
                      className="exec-input rounded-xl px-3 h-9 text-xs"
                    >
                      <option value="all">همه واحدها</option>
                      {ORG_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800/80">
                      <tr>
                        <th className="px-4 py-3 font-medium">#</th>
                        <th className="px-4 py-3 font-medium">مدیر / سمت</th>
                        <th className="px-4 py-3 font-medium">میز خوشه‌ای و واحد</th>
                        <th className="px-4 py-3 font-medium">جلسه ۱</th>
                        <th className="px-4 py-3 font-medium">جلسه ۲</th>
                        <th className="px-4 py-3 font-medium">فایل</th>
                        <th className="px-4 py-3 font-medium">حضور</th>
                        <th className="px-4 py-3 font-medium">گواهینامه</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 tabular-nums">
                      {filteredAnalyticsManagers.map((mgr, idx) => {
                        const m = getManagerMetrics(mgr);
                        const cluster = getClusterForDepartment(mgr.department_id);
                        return (
                          <tr key={mgr.id} className="hover:bg-slate-800/20">
                            <td className="px-4 py-3 text-slate-500">{toPersianDigits(idx + 1)}</td>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-slate-100">{mgr.full_name}</p>
                              <p className="text-[11px] text-slate-400">
                                {mgr.job_title} ·{' '}
                                <span dir="ltr" className="font-mono text-slate-500">
                                  {mgr.username}
                                </span>
                              </p>
                            </td>
                            <td className="px-4 py-3 space-y-1">
                              <span
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${cluster.bgTintClass} ${cluster.borderClass} ${cluster.textClass}`}
                              >
                                {cluster.badgeText}
                              </span>
                              <p className="text-[11px] text-slate-300">{mgr.department_name}</p>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className={
                                  m.s1Done >= 3 ? 'text-emerald-400 font-semibold' : 'text-slate-300'
                                }
                              >
                                {toPersianDigits(m.s1Done)}/۳
                              </span>
                              <span className="text-slate-600 mx-1">·</span>
                              <span
                                className={
                                  m.bestS1 !== null && m.bestS1 >= settings.quiz_pass_threshold
                                    ? 'text-emerald-400 font-semibold'
                                    : 'text-slate-400'
                                }
                              >
                                {m.bestS1 !== null ? `${toPersianDigits(m.bestS1)}٪` : '—'}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className={
                                  m.s2Done >= 3 ? 'text-emerald-400 font-semibold' : 'text-slate-300'
                                }
                              >
                                {toPersianDigits(m.s2Done)}/۳
                              </span>
                              <span className="text-slate-600 mx-1">·</span>
                              <span
                                className={
                                  m.bestS2 !== null && m.bestS2 >= settings.quiz_pass_threshold
                                    ? 'text-emerald-400 font-semibold'
                                    : 'text-slate-400'
                                }
                              >
                                {m.bestS2 !== null ? `${toPersianDigits(m.bestS2)}٪` : '—'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sky-400 font-medium">
                              {toPersianDigits(m.viewedFilesCount)}
                            </td>
                            <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                              {formatStudyDuration(mgr.total_study_seconds)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openCertificateModal(mgr.id, true)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/70 hover:border-sky-400/50 px-2.5 h-8 text-[11px] font-medium text-slate-200 transition-colors cursor-pointer"
                              >
                                <Award className="h-3.5 w-3.5 text-amber-400" />
                                <span>صدور</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ================================================================
              VIEW 2: KIRKPATRICK L1-L4 & LIVE POLLS
             ================================================================ */}
          {activeTab === 'impact' && <InstructorKirkpatrickPanel />}

          {/* ================================================================
              VIEW 3: FILE CMS (FULL-WIDTH LIBRARY + SLIDE-OVER DRAWER)
             ================================================================ */}
          {activeTab === 'files' && (
            <section className="exec-surface rounded-2xl overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-100">
                    کتابخانه فایل‌ها و منابع دوره ({toPersianDigits(allFiles.length)} فایل)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    مدیریت منابع جلسات و آپلود مستقیم در باکت course-files
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={fileSessionFilter}
                    onChange={(e) => setFileSessionFilter(Number(e.target.value))}
                    aria-label="فیلتر فایل‌ها بر اساس جلسه"
                    className="exec-input rounded-xl px-3 h-9 text-xs"
                  >
                    <option value={0}>همه جلسات (۱ تا ۸)</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sn) => (
                      <option key={sn} value={sn}>
                        جلسه {toPersianDigits(sn)}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={openNewFileDrawer}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-4 h-9 transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>افزودن / آپلود فایل</span>
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-800/80">
                {allFiles
                  .filter((f) => fileSessionFilter === 0 || f.session_number === fileSessionFilter)
                  .map((f) => (
                    <div
                      key={f.id}
                      className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/20 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                          <span className="font-semibold text-sky-400">
                            جلسه {toPersianDigits(f.session_number)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="uppercase font-mono text-slate-400">{f.file_type}</span>
                          <span aria-hidden="true">·</span>
                          <span>{f.file_size}</span>
                          <span aria-hidden="true">·</span>
                          <span className={f.is_published ? 'text-emerald-400' : 'text-amber-300'}>
                            {f.is_published ? 'منتشرشده' : 'پیش‌نویس'}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-100">{f.title}</h3>
                        <p className="text-xs text-slate-400">{f.description}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTogglePublishFile(f)}
                          className="rounded-lg border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-3 h-8 text-xs font-medium text-slate-200 cursor-pointer"
                        >
                          {f.is_published ? 'مخفی‌سازی' : 'انتشار'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditFileDrawer(f)}
                          className="rounded-lg border border-slate-700/80 bg-slate-900/70 hover:border-sky-400/50 px-3 h-8 text-xs font-medium text-sky-300 cursor-pointer"
                        >
                          ویرایش
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSessionFile(f.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/70 cursor-pointer"
                          aria-label={`حذف ${f.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* ================================================================
              VIEW 4: DYNAMIC QUIZ BUILDER (FULL-WIDTH BANK + SLIDE-OVER DRAWER)
             ================================================================ */}
          {activeTab === 'quizzes' && (
            <div className="space-y-6">
              <div className="exec-surface rounded-2xl px-5 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex flex-wrap items-center p-0.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sn) => (
                      <button
                        key={sn}
                        type="button"
                        onClick={() => {
                          setQuizSessionNum(sn);
                          setEditingQuestionId(null);
                        }}
                        className={`rounded-lg px-3 h-8 font-medium cursor-pointer transition-colors tabular-nums ${
                          quizSessionNum === sn
                            ? 'bg-slate-800 text-slate-50 font-semibold'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        جلسه {toPersianDigits(sn)}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={openNewQuestionDrawer}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-4 h-9 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>افزودن سوال جدید</span>
                  </button>
                </div>

                <form onSubmit={handleSaveThreshold} className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">حد نصاب قبولی:</span>
                  <input
                    type="number"
                    min={40}
                    max={100}
                    value={thresholdDraft}
                    onChange={(e) => setThresholdDraft(Number(e.target.value))}
                    className="exec-input w-20 rounded-xl px-3 h-9 tabular-nums"
                  />
                  <span className="text-slate-400">٪</span>
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-sky-400/50 text-slate-200 font-medium px-3.5 h-9 cursor-pointer"
                  >
                    ذخیره
                  </button>
                </form>
              </div>

              <section className="exec-surface rounded-2xl overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80">
                  <h2 className="text-sm sm:text-base font-semibold text-slate-100 tabular-nums">
                    بانک سوالات جلسه {toPersianDigits(quizSessionNum)} (
                    {toPersianDigits(sessionQuestions.length)} سوال)
                  </h2>
                </div>

                <div className="divide-y divide-slate-800/80">
                  {sessionQuestions.map((q, idx) => (
                    <div key={q.id} className="px-5 sm:px-6 py-4 space-y-3 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-100 leading-7">
                          <span className="text-sky-400 tabular-nums ml-1.5">
                            {toPersianDigits(idx + 1)}.
                          </span>
                          {q.question_text}
                        </p>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditQuestionDrawer(q)}
                            className="rounded-lg border border-slate-700/80 bg-slate-900/70 hover:border-sky-400/50 px-3 h-8 text-xs font-medium text-sky-300 cursor-pointer"
                          >
                            ویرایش
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuizQuestion(q.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/70 cursor-pointer"
                            aria-label="حذف سوال"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options_json.map((opt, oIdx) => (
                          <div
                            key={oIdx}
                            className={`rounded-lg px-3 py-2 border ${
                              oIdx === q.correct_option_index
                                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200 font-medium'
                                : 'bg-slate-950/50 border-slate-800/80 text-slate-400'
                            }`}
                          >
                            {toPersianDigits(oIdx + 1)}) {opt}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ================================================================
              VIEW 5: ASSIGNMENTS GRADING & ROI
             ================================================================ */}
          {activeTab === 'assignments' && (
            <div className="space-y-6">
              {/* ROI Summary */}
              <section className="exec-surface rounded-2xl overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-emerald-400" />
                      <span>برآورد تجمیعی ROI شکار گلوگاه‌های سی‌دلف</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      مجموع صرفه‌جویی زمان ثبت‌شده توسط مدیران در کارگاه ماژول ۴ جلسه اول
                    </p>
                  </div>
                  <div className="text-sm tabular-nums">
                    <span className="text-slate-400 ml-1">کل صرفه‌جویی سالانه:</span>
                    <strong className="text-lg font-bold text-emerald-400">
                      {toPersianDigits(roiStats.totalHours)} نفر-ساعت
                    </strong>
                  </div>
                </div>

                {roiStats.byDept.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-800/80 tabular-nums">
                    {roiStats.byDept.slice(0, 6).map(([deptName, info]) => (
                      <div
                        key={deptName}
                        className="px-5 py-3.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-100">{deptName}</p>
                          <p className="text-[11px] text-slate-400">
                            {toPersianDigits(info.count)} گلوگاه ثبت‌شده
                          </p>
                        </div>
                        <span className="font-semibold text-sky-400">
                          {toPersianDigits(info.hours)} ساعت/سال
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Assignments Grading Inbox */}
              <section className="exec-surface rounded-2xl overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm sm:text-base font-semibold text-slate-100 tabular-nums">
                    کارتابل تصحیح تکالیف عملی ({toPersianDigits(allSubmissions.length)} ارسال)
                  </h2>
                  <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                    {(
                      [
                        { id: 'all', label: 'همه' },
                        { id: 'submitted', label: 'در انتظار' },
                        { id: 'graded', label: 'تصحیح‌شده' },
                        { id: 'needs_revision', label: 'نیازمند اصلاح' },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSubmissionFilter(st.id)}
                        className={`rounded-lg px-3 h-8 font-medium cursor-pointer transition-colors ${
                          submissionFilter === st.id
                            ? 'bg-slate-800 text-slate-50 font-semibold'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {allSubmissions.filter(
                  (s) => submissionFilter === 'all' || s.status === submissionFilter
                ).length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-400">
                    هنوز پاسخ تکلیفی در این وضعیت ثبت نشده است.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800/80">
                    {allSubmissions
                      .filter((s) => submissionFilter === 'all' || s.status === submissionFilter)
                      .map((sub) => {
                        const author = userById.get(sub.user_id);
                        const asg = assignmentById.get(sub.assignment_id);
                        const draft = gradingDrafts[sub.id] ?? {
                          score: sub.score ?? 90,
                          feedback: sub.instructor_feedback ?? '',
                          status: (sub.status === 'submitted'
                            ? 'graded'
                            : sub.status) as SubmissionStatus,
                        };

                        return (
                          <div key={sub.id} className="p-5 sm:p-6 space-y-4 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="font-semibold text-slate-100 text-sm">
                                  {author?.full_name ?? 'مدیر'} — {author?.job_title ?? ''} (
                                  {author?.department_name ?? ''})
                                </p>
                                <p className="text-sky-400 mt-0.5">
                                  {asg
                                    ? `جلسه ${toPersianDigits(asg.session_number)}: ${asg.title}`
                                    : sub.assignment_id}
                                </p>
                              </div>
                              <span className="text-slate-500 tabular-nums">
                                ارسال: {formatPersianDateTime(sub.submitted_at)}
                              </span>
                            </div>

                            <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-4 text-slate-200 leading-7 whitespace-pre-wrap">
                              {sub.text_answer}
                              {sub.file_name && (
                                <p className="mt-2 text-sky-400 font-mono text-[11px]">
                                  فایل پیوست: {sub.file_name}
                                </p>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                              <div className="md:col-span-2 space-y-1">
                                <label className="text-slate-400 font-medium">نمره (از ۱۰۰)</label>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={draft.score}
                                  onChange={(e) =>
                                    setGradingDrafts((prev) => ({
                                      ...prev,
                                      [sub.id]: { ...draft, score: Number(e.target.value) },
                                    }))
                                  }
                                  className="exec-input w-full rounded-xl px-3 h-10 tabular-nums"
                                />
                              </div>
                              <div className="md:col-span-2 space-y-1">
                                <label className="text-slate-400 font-medium">وضعیت</label>
                                <select
                                  value={draft.status}
                                  onChange={(e) =>
                                    setGradingDrafts((prev) => ({
                                      ...prev,
                                      [sub.id]: {
                                        ...draft,
                                        status: e.target.value as SubmissionStatus,
                                      },
                                    }))
                                  }
                                  className="exec-input w-full rounded-xl px-3 h-10"
                                >
                                  <option value="graded">تصحیح‌شده</option>
                                  <option value="needs_revision">نیازمند اصلاح</option>
                                </select>
                              </div>
                              <div className="md:col-span-6 space-y-1">
                                <label className="text-slate-400 font-medium">بازخورد مدرس</label>
                                <input
                                  type="text"
                                  value={draft.feedback}
                                  onChange={(e) =>
                                    setGradingDrafts((prev) => ({
                                      ...prev,
                                      [sub.id]: { ...draft, feedback: e.target.value },
                                    }))
                                  }
                                  placeholder="بازخورد عملیاتی برای مدیر..."
                                  className="exec-input w-full rounded-xl px-3 h-10"
                                />
                              </div>
                              <div className="md:col-span-2">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleGradeSubmission(sub)}
                                  className="w-full rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold h-10 cursor-pointer"
                                >
                                  ثبت نمره
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </section>

              {/* Session 8 IT Order Canvases Queue & AI Ambassadors Directory */}
              <InstructorItQueuePanel />
            </div>
          )}

          {/* ================================================================
              VIEW 6: USER MANAGEMENT (FULL-WIDTH DIRECTORY + DRAWERS)
             ================================================================ */}
          {activeTab === 'users' && (
            <section className="exec-surface rounded-2xl overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-100 tabular-nums">
                    حساب‌های مدیران سی‌دلف ({toPersianDigits(filteredUsersList.length)} نفر)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    افزودن تکی، جایگزینی گروهی CSV و صدور گواهینامه برای هر مدیر
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-52">
                    <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="جستجوی نام یا نام کاربری..."
                      className="exec-input w-full rounded-xl pr-9 pl-3 h-9 text-xs"
                    />
                  </div>

                  <select
                    value={userClusterFilter}
                    onChange={(e) => setUserClusterFilter(e.target.value as 'all' | ClusterId)}
                    aria-label="فیلتر مدیران بر اساس میز خوشه‌ای"
                    className="exec-input rounded-xl px-3 h-9 text-xs"
                  >
                    <option value="all">همه میزهای خوشه‌ای</option>
                    {SOFTWARE_CLUSTERS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.badgeText}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setBulkCsvDrawerOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-3.5 h-9 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-sky-400" />
                    <span>ورود گروهی CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={openNewUserDrawer}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-4 h-9 text-xs cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>افزودن مدیر</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800/80">
                    <tr>
                      <th className="px-5 py-3 font-medium">مدیر و سمت</th>
                      <th className="px-5 py-3 font-medium">میز خوشه‌ای و واحد</th>
                      <th className="px-5 py-3 font-medium">نام کاربری</th>
                      <th className="px-5 py-3 font-medium">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredUsersList.map((u) => {
                      const cluster = getClusterForDepartment(u.department_id);
                      return (
                      <tr key={u.id} className="hover:bg-slate-800/20">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-slate-100">{u.full_name}</p>
                          <p className="text-[11px] text-slate-400">{u.job_title}</p>
                        </td>
                        <td className="px-5 py-3 space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${cluster.bgTintClass} ${cluster.borderClass} ${cluster.textClass}`}
                          >
                            {cluster.badgeText}
                          </span>
                          <p className="text-[11px] text-slate-300">{u.department_name}</p>
                        </td>
                        <td className="px-5 py-3 font-mono text-slate-400" dir="ltr">
                          {u.username}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openCertificateModal(u.id, true)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-2.5 h-8 text-[11px] font-medium text-slate-200 cursor-pointer"
                            >
                              <Award className="h-3 w-3 text-amber-400" />
                              <span>گواهینامه</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditUser(u)}
                              className="rounded-lg border border-slate-700/80 bg-slate-900/70 hover:border-sky-400/50 px-2.5 h-8 text-[11px] text-sky-300 cursor-pointer"
                            >
                              ویرایش
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className="rounded-lg p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/70 cursor-pointer"
                              aria-label={`حذف ${u.full_name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ================================================================
              VIEW 7: OPERATIONS (UNLOCKS, EXPORTS, LOGOS, ANNOUNCEMENTS, ATTENDANCE)
             ================================================================ */}
          {activeTab === 'operations' && (
            <div className="space-y-6">
              {/* Row 1: Unlocks & CSV Exports */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <section className="exec-surface rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm sm:text-base font-semibold text-slate-100">
                        کنترل بازگشایی جلسات کارگاه
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        قفل مرحله‌ای دوره یا هر جلسه را برای کارگاه حضوری مدیریت کنید.
                      </p>
                    </div>
                    {settings.unlock_all_published_sessions ? (
                      <Unlock className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="h-4 w-4 text-amber-400 shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3 border-y border-slate-800/80 text-xs">
                    <span className="font-medium text-slate-200">
                      {settings.unlock_all_published_sessions
                        ? 'همه جلسات منتشرشده باز هستند'
                        : 'قفل مرحله‌ای پیش‌نیاز فعال است'}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleToggleGlobalUnlock}
                      className={`rounded-xl px-3.5 h-9 font-semibold cursor-pointer ${
                        settings.unlock_all_published_sessions
                          ? 'border border-amber-400/40 bg-amber-500/10 text-amber-300'
                          : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                      }`}
                    >
                      {settings.unlock_all_published_sessions
                        ? 'فعال‌سازی قفل پیش‌نیاز'
                        : 'بازگشایی همگانی'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {sessions
                      .filter((s) => s.status === 'published')
                      .map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleToggleSingleSessionUnlock(
                              s.session_number,
                              s.is_unlocked_globally
                            )
                          }
                          className={`rounded-xl border px-3.5 h-10 text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
                            s.is_unlocked_globally
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                              : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span>جلسه {toPersianDigits(s.session_number)}</span>
                          <span>{s.is_unlocked_globally ? 'آزاد ✓' : 'پیش‌نیاز'}</span>
                        </button>
                      ))}
                  </div>
                </section>

                {/* CSV Exports & Database Tools */}
                <section className="exec-surface rounded-2xl p-5 sm:p-6 space-y-4">
                  <div>
                    <h2 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
                      <Download className="h-4 w-4 text-sky-400" />
                      <span>خروجی گزارش‌های اکسل (UTF-8 BOM)</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      فایل‌های CSV استاندارد جهت بازگشایی مستقیم با حروف فارسی در Excel
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportManagersProgressCsv}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs h-10 px-4 cursor-pointer"
                    >
                      <FileSpreadsheet className="h-4 w-4" />
                      <span>پیشرفت و نمرات مدیران</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportAttendanceAndRoiCsv}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 text-slate-200 font-medium text-xs h-10 px-4 cursor-pointer"
                    >
                      <FileText className="h-4 w-4 text-sky-400" />
                      <span>حضوروغیاب و ROI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportItOrderCanvasesCsv(itOrderCanvases);
                        showToast(
                          'فایل اکسل صف بوم‌های سفارش به IT و فهرست سفیران AI دانلود شد.',
                          'success'
                        );
                      }}
                      className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/25 hover:bg-emerald-950/45 text-emerald-200 font-semibold text-xs h-10 px-4 cursor-pointer"
                    >
                      <Download className="h-4 w-4 text-emerald-400" />
                      <span>
                        دانلود صف اولویت‌بندی‌شده بوم‌های سفارش به IT و فهرست سفیران AI واحدها (CSV)
                      </span>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowSqlDrawer(true)}
                      className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium cursor-pointer"
                    >
                      <Database className="h-3.5 w-3.5" />
                      <span>اسکریپت SQL پایگاه داده (شامل بوم سفارش IT)</span>
                    </button>

                    {connectionMode === 'local_preview' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleResetPreview}
                        className="inline-flex items-center gap-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>بازنشانی دیتابیس آزمایشی</span>
                      </button>
                    )}
                  </div>
                </section>
              </div>

              {/* Row 2: 3-Logo Corporate Branding Manager */}
              <section className="exec-surface rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <div>
                    <h2 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-sky-400" />
                      <span>مدیریت ۳ لوگوی رسمی دوره</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      در سراسر سامانه، اسلایدها، جزوه PDF و گواهینامه اعمال می‌شود.
                    </p>
                  </div>
                  <BrandLogos variant="compact" customLogos={logoDraft} />
                </div>

                <form
                  onSubmit={handleSaveCustomLogos}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <label className="text-slate-300 font-medium">لوگو ۱: سی‌دلف</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={logoDraft.seadulf}
                      onChange={(e) => setLogoDraft((p) => ({ ...p, seadulf: e.target.value }))}
                      placeholder="/logos/seadulf.jpg"
                      className="exec-input w-full rounded-xl px-3 h-10 text-left font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-300 font-medium">لوگو ۲: آکادمی اپسیلون</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={logoDraft.epsilon}
                      onChange={(e) => setLogoDraft((p) => ({ ...p, epsilon: e.target.value }))}
                      placeholder="/logos/epsilon.jpg"
                      className="exec-input w-full rounded-xl px-3 h-10 text-left font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-300 font-medium">
                      لوگو ۳: پارک علم و فناوری هرمزگان
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={logoDraft.hormozganStp}
                      onChange={(e) =>
                        setLogoDraft((p) => ({ ...p, hormozganStp: e.target.value }))
                      }
                      placeholder="/logos/hormozgan-stp.jpg"
                      className="exec-input w-full rounded-xl px-3 h-10 text-left font-mono"
                    />
                  </div>
                  <div className="md:col-span-3 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleResetCustomLogos}
                      className="rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-4 h-9 font-medium text-slate-300 cursor-pointer"
                    >
                      بازگشت به پیش‌فرض
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-4 h-9 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>ذخیره لوگوها</span>
                    </button>
                  </div>
                </form>
              </section>

              {/* Row 3: Announcements + Attendance */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Announcements */}
                <section className="xl:col-span-5 exec-surface rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-2">
                    <h2 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
                      <Megaphone className="h-4 w-4 text-amber-400" />
                      <span>اطلاعیه‌های داشبورد</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAnnouncementDrawerOpen(true)}
                      className="inline-flex items-center gap-1 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-3 h-8 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>جدید</span>
                    </button>
                  </div>

                  <div className="divide-y divide-slate-800/80 max-h-80 overflow-y-auto">
                    {announcements.length === 0 ? (
                      <p className="p-6 text-xs text-slate-400 text-center">
                        اطلاعیه‌ای ثبت نشده است.
                      </p>
                    ) : (
                      announcements.map((a) => (
                        <div
                          key={a.id}
                          className="px-5 py-3.5 flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <p className="font-semibold text-slate-100">{a.title}</p>
                            <p className="text-slate-400 leading-6">{a.content}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteAnnouncement(a.id)}
                            className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer shrink-0"
                            aria-label="حذف اطلاعیه"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                {/* Attendance Tracker */}
                <section className="xl:col-span-7 exec-surface rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-emerald-400" />
                      <span>حضوروغیاب کلاسی</span>
                    </h2>
                    <select
                      value={attendanceSession}
                      onChange={(e) => setAttendanceSession(Number(e.target.value))}
                      className="exec-input rounded-xl px-3 h-8 text-xs"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((sn) => (
                        <option key={sn} value={sn}>
                          جلسه {toPersianDigits(sn)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
                    {managers.map((mgr) => {
                      const rec = allAttendance.find(
                        (a) => a.session_number === attendanceSession && a.user_id === mgr.id
                      );
                      const currentStatus = rec?.status;

                      return (
                        <div
                          key={mgr.id}
                          className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-slate-100 truncate">{mgr.full_name}</p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {mgr.job_title} · {mgr.department_name}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {(
                              [
                                {
                                  id: 'present',
                                  label: 'حاضر',
                                  activeClass: 'bg-emerald-500 text-slate-950 font-semibold',
                                },
                                {
                                  id: 'late',
                                  label: 'تأخیر',
                                  activeClass: 'bg-amber-400 text-slate-950 font-semibold',
                                },
                                {
                                  id: 'absent',
                                  label: 'غایب',
                                  activeClass: 'bg-rose-500 text-white font-semibold',
                                },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleSaveAttendance(mgr.id, opt.id, rec?.note)}
                                className={`rounded-lg px-2.5 h-7 text-[11px] cursor-pointer transition-colors ${
                                  currentStatus === opt.id
                                    ? opt.activeClass
                                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          SLIDE-OVER DRAWERS (Progressive Disclosure for All Create/Edit Forms)
         ==================================================================== */}

      {/* Drawer 1: Add / Edit Manager */}
      <SlideOverDrawer
        open={userDrawerOpen}
        title={editingUserId ? 'ویرایش مشخصات مدیر' : 'افزودن مدیر جدید'}
        subtitle="مشخصات حساب کاربری و واحد سازمانی مدیر را وارد کنید."
        onClose={() => setUserDrawerOpen(false)}
      >
        <form onSubmit={handleSaveUser} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">نام و نام خانوادگی</label>
              <input
                type="text"
                value={userForm.full_name}
                onChange={(e) => setUserForm((p) => ({ ...p, full_name: e.target.value }))}
                placeholder="مثال: مهندس علی رضایی"
                className="exec-input w-full rounded-xl px-3.5 h-10"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">سمت سازمانی</label>
              <input
                type="text"
                value={userForm.job_title}
                onChange={(e) => setUserForm((p) => ({ ...p, job_title: e.target.value }))}
                placeholder="مثال: رئیس اداره عملیات"
                className="exec-input w-full rounded-xl px-3.5 h-10"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">نام کاربری (انگلیسی)</label>
              <input
                type="text"
                dir="ltr"
                value={userForm.username}
                onChange={(e) => setUserForm((p) => ({ ...p, username: e.target.value }))}
                placeholder="ops_manager"
                className="exec-input w-full rounded-xl px-3.5 h-10 text-left font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">رمز عبور</label>
              <input
                type="text"
                dir="ltr"
                value={userForm.password_plain_or_hash}
                onChange={(e) =>
                  setUserForm((p) => ({ ...p, password_plain_or_hash: e.target.value }))
                }
                className="exec-input w-full rounded-xl px-3.5 h-10 text-left font-mono"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-slate-300 font-medium">واحد سازمانی (۲۳ واحد رسمی)</label>
              <select
                value={userForm.department_id}
                onChange={(e) => setUserForm((p) => ({ ...p, department_id: e.target.value }))}
                className="exec-input w-full rounded-xl px-3.5 h-10"
              >
                {ORG_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">ایمیل سازمانی</label>
              <input
                type="email"
                dir="ltr"
                value={userForm.email}
                onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="user@seadulf.ir"
                className="exec-input w-full rounded-xl px-3.5 h-10 text-left font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">سطح آشنایی با AI</label>
              <select
                value={userForm.ai_level}
                onChange={(e) =>
                  setUserForm((p) => ({ ...p, ai_level: e.target.value as AiLevel }))
                }
                className="exec-input w-full rounded-xl px-3.5 h-10"
              >
                <option value="beginner">مبتدی (مسیر مدیریتی)</option>
                <option value="intermediate">متوسط</option>
                <option value="advanced">پیشرفته (مسیر فنی)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setUserDrawerOpen(false)}
              className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 h-10 text-slate-300 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold px-5 h-10 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{editingUserId ? 'ذخیره تغییرات' : 'ثبت مدیر جدید'}</span>
            </button>
          </div>
        </form>
      </SlideOverDrawer>

      {/* Drawer 2: Bulk CSV Replace */}
      <SlideOverDrawer
        open={bulkCsvDrawerOpen}
        title="جایگزینی گروهی مدیران از فایل CSV"
        subtitle="حساب کاربری مدرس (admin) محفوظ می‌ماند."
        onClose={() => setBulkCsvDrawerOpen(false)}
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-slate-400">
              ستون‌ها:{' '}
              <code dir="ltr" className="text-sky-400">
                username,email,password,full_name,job_title,department_id,ai_level
              </code>
            </p>
            <button
              type="button"
              onClick={handleDownloadCsvTemplate}
              className="text-sky-400 hover:underline shrink-0 cursor-pointer"
            >
              دانلود نمونه CSV
            </button>
          </div>
          <textarea
            dir="ltr"
            rows={8}
            value={csvBulkText}
            onChange={(e) => setCsvBulkText(e.target.value)}
            placeholder="mgr1,mgr1@seadulf.ir,Seadulf@1405,نام مدیر,سمت,ops_div,beginner"
            className="exec-input w-full rounded-xl p-3.5 text-left font-mono text-xs leading-6"
          />
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setBulkCsvDrawerOpen(false)}
              className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 h-10 text-slate-300 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleBulkReplaceCsv}
              className="rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-5 h-10 cursor-pointer"
            >
              اعمال جایگزینی گروهی
            </button>
          </div>
        </div>
      </SlideOverDrawer>

      {/* Drawer 3: Add / Edit Session File */}
      <SlideOverDrawer
        open={fileDrawerOpen}
        title={editingFileId ? 'ویرایش منبع آموزشی' : 'افزودن یا آپلود منبع جدید'}
        subtitle="آپلود مستقیم در باکت course-files یا ثبت لینک منبع"
        onClose={() => setFileDrawerOpen(false)}
      >
        <form onSubmit={handleSaveSessionFile} className="space-y-4 text-xs">
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-center space-y-2">
            <p className="text-slate-300">آپلود مستقیم فایل در باکت course-files</p>
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:border-sky-400/50 text-sky-300 font-medium px-4 h-9 cursor-pointer">
              <Upload className="h-4 w-4" />
              <span>{uploadingFile ? 'در حال آپلود...' : 'انتخاب فایل'}</span>
              <input
                type="file"
                onChange={handleFileUpload}
                disabled={uploadingFile}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">جلسه مربوطه</label>
              <select
                value={fileForm.session_number}
                onChange={(e) =>
                  setFileForm((p) => ({ ...p, session_number: Number(e.target.value) }))
                }
                className="exec-input w-full rounded-xl px-3 h-10"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    جلسه {toPersianDigits(n)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">نوع فایل</label>
              <select
                value={fileForm.file_type}
                onChange={(e) =>
                  setFileForm((p) => ({ ...p, file_type: e.target.value as FileType }))
                }
                className="exec-input w-full rounded-xl px-3 h-10"
              >
                <option value="pdf">PDF</option>
                <option value="pptx">PowerPoint (PPTX)</option>
                <option value="xlsx">Excel (XLSX)</option>
                <option value="video">ویدئو (MP4)</option>
                <option value="other">سایر</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">عنوان منبع</label>
            <input
              type="text"
              value={fileForm.title}
              onChange={(e) => setFileForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="مثال: چک‌لیست ناشناس‌سازی داده‌های اسمارتک"
              className="exec-input w-full rounded-xl px-3.5 h-10"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">توضیحات کوتاه</label>
            <textarea
              rows={2}
              value={fileForm.description}
              onChange={(e) => setFileForm((p) => ({ ...p, description: e.target.value }))}
              className="exec-input w-full rounded-xl p-3"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1.5">
              <label className="text-slate-300 font-medium">آدرس فایل (URL)</label>
              <input
                type="text"
                dir="ltr"
                value={fileForm.file_url}
                onChange={(e) => setFileForm((p) => ({ ...p, file_url: e.target.value }))}
                placeholder="https://.../course-files/..."
                className="exec-input w-full rounded-xl px-3 h-10 text-left font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">حجم</label>
              <input
                type="text"
                value={fileForm.file_size}
                onChange={(e) => setFileForm((p) => ({ ...p, file_size: e.target.value }))}
                className="exec-input w-full rounded-xl px-3 h-10"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={fileForm.is_published}
              onChange={(e) => setFileForm((p) => ({ ...p, is_published: e.target.checked }))}
              className="rounded border-slate-600 accent-sky-400"
            />
            <span>انتشار فوری در تب فایل‌های جلسه</span>
          </label>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setFileDrawerOpen(false)}
              className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 h-10 text-slate-300 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-5 h-10 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{editingFileId ? 'بروزرسانی منبع' : 'ذخیره فایل'}</span>
            </button>
          </div>
        </form>
      </SlideOverDrawer>

      {/* Drawer 4: Add / Edit Quiz Question */}
      <SlideOverDrawer
        open={questionDrawerOpen}
        title={
          editingQuestionId
            ? 'ویرایش سوال آزمون'
            : `افزودن سوال به آزمون جلسه ${toPersianDigits(quizSessionNum)}`
        }
        onClose={() => setQuestionDrawerOpen(false)}
      >
        <form onSubmit={handleSaveQuizQuestion} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">صورت سوال سناریومحور</label>
            <textarea
              rows={3}
              value={questionForm.question_text}
              onChange={(e) => setQuestionForm((p) => ({ ...p, question_text: e.target.value }))}
              className="exec-input w-full rounded-xl p-3.5 leading-6"
            />
          </div>

          <div className="space-y-2">
            <label className="text-slate-300 font-medium block">
              گزینه‌ها (گزینه صحیح را انتخاب کنید)
            </label>
            {[
              { key: 'opt0' as const, label: 'گزینه ۱', idx: 0 },
              { key: 'opt1' as const, label: 'گزینه ۲', idx: 1 },
              { key: 'opt2' as const, label: 'گزینه ۳', idx: 2 },
              { key: 'opt3' as const, label: 'گزینه ۴', idx: 3 },
            ].map((opt) => (
              <div key={opt.key} className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="correctOption"
                  checked={questionForm.correct_option_index === opt.idx}
                  onChange={() =>
                    setQuestionForm((p) => ({ ...p, correct_option_index: opt.idx }))
                  }
                  className="accent-sky-400"
                  title="انتخاب به‌عنوان پاسخ صحیح"
                />
                <input
                  type="text"
                  value={questionForm[opt.key]}
                  onChange={(e) => setQuestionForm((p) => ({ ...p, [opt.key]: e.target.value }))}
                  placeholder={opt.label}
                  className="exec-input flex-1 rounded-xl px-3.5 h-10"
                />
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">توضیح آموزشی پاسخ صحیح</label>
            <textarea
              rows={3}
              value={questionForm.explanation}
              onChange={(e) => setQuestionForm((p) => ({ ...p, explanation: e.target.value }))}
              className="exec-input w-full rounded-xl p-3.5 leading-6"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setQuestionDrawerOpen(false)}
              className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 h-10 text-slate-300 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-5 h-10 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{editingQuestionId ? 'ذخیره ویرایش' : 'افزودن به آزمون'}</span>
            </button>
          </div>
        </form>
      </SlideOverDrawer>

      {/* Drawer 5: Publish Announcement */}
      <SlideOverDrawer
        open={announcementDrawerOpen}
        title="انتشار اطلاعیه جدید"
        subtitle="در تب اطلاعیه‌های داشبورد همه مدیران نمایش داده می‌شود."
        onClose={() => setAnnouncementDrawerOpen(false)}
      >
        <form onSubmit={handleCreateAnnouncement} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">عنوان اطلاعیه</label>
            <input
              type="text"
              value={annForm.title}
              onChange={(e) => setAnnForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="عنوان کوتاه و شفاف..."
              className="exec-input w-full rounded-xl px-3.5 h-10"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">متن اطلاعیه</label>
            <textarea
              rows={4}
              value={annForm.content}
              onChange={(e) => setAnnForm((p) => ({ ...p, content: e.target.value }))}
              placeholder="متن اطلاعیه برای مدیران..."
              className="exec-input w-full rounded-xl p-3.5 leading-6"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">اولویت</label>
            <select
              value={annForm.priority}
              onChange={(e) =>
                setAnnForm((p) => ({
                  ...p,
                  priority: e.target.value as AnnouncementPriority,
                }))
              }
              className="exec-input w-full rounded-xl px-3.5 h-10"
            >
              <option value="important">اطلاعیه مهم کارگاه</option>
              <option value="normal">یادآوری عادی</option>
            </select>
          </div>
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setAnnouncementDrawerOpen(false)}
              className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 h-10 text-slate-300 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-5 h-10 cursor-pointer"
            >
              انتشار اطلاعیه
            </button>
          </div>
        </form>
      </SlideOverDrawer>

      {/* Drawer 6: SQL Schema */}
      <SlideOverDrawer
        open={showSqlDrawer}
        title="اسکریپت SQL پایگاه داده (۱۵ جدول Supabase)"
        onClose={() => setShowSqlDrawer(false)}
        wide
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-4 h-9 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>کپی SQL</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSql}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 text-slate-200 font-medium text-xs px-4 h-9 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>دانلود .sql</span>
            </button>
          </div>
          <pre
            dir="ltr"
            className="max-h-[70vh] overflow-auto rounded-xl bg-slate-950 border border-slate-800 p-4 text-left text-xs font-mono text-sky-100/90"
          >
            {SUPABASE_SCHEMA_SQL}
          </pre>
        </div>
      </SlideOverDrawer>
    </main>
  );
};
