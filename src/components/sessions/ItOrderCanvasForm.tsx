import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Pencil,
  PlusCircle,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CLUSTER_MAP,
  ORG_UNITS,
  SOFTWARE_SYSTEMS,
  getClusterForDepartment,
} from '../../data/seadulfOrg';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import type { ItOrderCanvasRecord, ItOrderCanvasValidationStatus } from '../../types/lms';
import { copyToClipboard } from '../../utils/clipboard';
import { formatPersianDate, toPersianDigits } from '../../utils/persian';

const VALIDATION_STATUS_META: Record<
  ItOrderCanvasValidationStatus,
  { label: string; colorClass: string }
> = {
  pending: { label: 'در انتظار بررسی IT', colorClass: 'text-slate-300' },
  reviewed: { label: 'بررسی فنی شده', colorClass: 'text-sky-300' },
  approved_poc: { label: 'تأیید برای ساخت پایلوت (PoC)', colorClass: 'text-emerald-300' },
  needs_clarification: { label: 'نیازمند تکمیل جزئیات', colorClass: 'text-amber-300' },
};

export const ItOrderCanvasForm: React.FC = () => {
  const {
    currentUser,
    itOrderCanvases,
    saveItOrderCanvas,
    deleteItOrderCanvas,
    instructorUnlockedForSession,
  } = useLms();
  const { showToast } = useToast();

  const defaultDept = useMemo(() => {
    const matched = ORG_UNITS.find((u) => u.id === currentUser?.department_id);
    return matched?.name ?? currentUser?.department_name ?? ORG_UNITS[0].name;
  }, [currentUser]);

  const defaultSwIds = useMemo(() => {
    const matched = ORG_UNITS.find((u) => u.id === currentUser?.department_id);
    return matched ? matched.softwareIds.slice(0, 2) : ['nexus', 'ms_office'];
  }, [currentUser]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [toolTitle, setToolTitle] = useState('');
  const [departmentName, setDepartmentName] = useState(defaultDept);
  const [selectedSwIds, setSelectedSwIds] = useState<string[]>(defaultSwIds);
  const [realInput, setRealInput] = useState('');
  const [expectedLogic, setExpectedLogic] = useState('');
  const [desiredNexusOutput, setDesiredNexusOutput] = useState('');
  const [humanApprovalPoint, setHumanApprovalPoint] = useState(
    'تأیید نهایی و امضای مدیر واحد پیش از انتشار یا ابلاغ در نکسوس'
  );
  const [estimatedHours, setEstimatedHours] = useState<number>(120);
  const [ambassadorName, setAmbassadorName] = useState('');
  const [ambassadorRole, setAmbassadorRole] = useState('');
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listScope, setListScope] = useState<'mine' | 'all'>('mine');

  const isItOrInstructor =
    currentUser?.role === 'instructor' ||
    instructorUnlockedForSession ||
    currentUser?.department_id === 'it';

  const hasOfflineSelected = useMemo(
    () =>
      selectedSwIds.some(
        (id) => SOFTWARE_SYSTEMS.find((s) => s.id === id)?.category === 'offline'
      ),
    [selectedSwIds]
  );

  const hasAxxonSelected = selectedSwIds.includes('axxon_net');

  const toggleSw = (id: string) => {
    setSelectedSwIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetForm = () => {
    setEditingId(null);
    setToolTitle('');
    setDepartmentName(defaultDept);
    setSelectedSwIds(defaultSwIds);
    setRealInput('');
    setExpectedLogic('');
    setDesiredNexusOutput('');
    setHumanApprovalPoint('تأیید نهایی و امضای مدیر واحد پیش از انتشار یا ابلاغ در نکسوس');
    setEstimatedHours(120);
    setAmbassadorName('');
    setAmbassadorRole('');
  };

  const handleEdit = (rec: ItOrderCanvasRecord) => {
    setEditingId(rec.id);
    setToolTitle(rec.tool_title);
    setDepartmentName(rec.department_name);
    setSelectedSwIds(
      rec.source_systems_json && rec.source_systems_json.length > 0
        ? rec.source_systems_json
        : defaultSwIds
    );
    setRealInput(rec.real_input);
    setExpectedLogic(rec.expected_logic);
    setDesiredNexusOutput(rec.desired_nexus_output);
    setHumanApprovalPoint(rec.human_approval_point);
    setEstimatedHours(rec.estimated_annual_hours_saved);
    setAmbassadorName(rec.ambassador_name);
    setAmbassadorRole(rec.ambassador_role);
    document
      .getElementById('it-order-canvas-form')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolTitle.trim()) {
      showToast('لطفاً عنوان ابزار درخواستی را وارد کنید.', 'warning');
      return;
    }
    if (!realInput.trim() || !expectedLogic.trim() || !desiredNexusOutput.trim()) {
      showToast('لطفاً ورودی واقعی، منطق مورد انتظار و خروجی نکسوس را تکمیل کنید.', 'warning');
      return;
    }
    if (!ambassadorName.trim()) {
      showToast('لطفاً نام سفیر هوش مصنوعی (AI Ambassador) واحد را وارد کنید.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const matchedUnit = ORG_UNITS.find((u) => u.name === departmentName);
      const cluster = getClusterForDepartment(matchedUnit?.id ?? currentUser?.department_id ?? '');

      const saved = await saveItOrderCanvas({
        id: editingId ?? undefined,
        department_name: departmentName,
        cluster_id: cluster.id,
        tool_title: toolTitle.trim(),
        source_systems_json: selectedSwIds,
        real_input: realInput.trim(),
        expected_logic: expectedLogic.trim(),
        desired_nexus_output: desiredNexusOutput.trim(),
        human_approval_point: humanApprovalPoint.trim(),
        estimated_annual_hours_saved: Math.max(10, Math.min(5000, Math.round(estimatedHours))),
        ambassador_name: ambassadorName.trim(),
        ambassador_role: ambassadorRole.trim() || 'سفیر هوش مصنوعی واحد',
      });

      if (saved) {
        showToast(
          editingId
            ? 'تغییرات بوم سفارش ابزار با موفقیت ذخیره شد.'
            : 'بوم سفارش ابزار شما در صف اولویت‌بندی واحد IT ثبت شد.',
          'success'
        );
        resetForm();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (
    rec: ItOrderCanvasRecord,
    status: ItOrderCanvasValidationStatus
  ) => {
    await saveItOrderCanvas({
      id: rec.id,
      department_name: rec.department_name,
      cluster_id: rec.cluster_id,
      tool_title: rec.tool_title,
      source_systems_json: rec.source_systems_json,
      real_input: rec.real_input,
      expected_logic: rec.expected_logic,
      desired_nexus_output: rec.desired_nexus_output,
      human_approval_point: rec.human_approval_point,
      estimated_annual_hours_saved: rec.estimated_annual_hours_saved,
      ambassador_name: rec.ambassador_name,
      ambassador_role: rec.ambassador_role,
      it_validation_status: status,
      it_notes: rec.it_notes,
    });
    showToast(`وضعیت بررسی فنی به «${VALIDATION_STATUS_META[status].label}» تغییر یافت.`, 'success');
  };

  const handleCopyPresentationCard = async (rec: ItOrderCanvasRecord) => {
    const swNames = (rec.source_systems_json ?? [])
      .map((id) => SOFTWARE_SYSTEMS.find((s) => s.id === id)?.name ?? id)
      .join('، ');
    const cardText = `بوم سفارش ابزار هوشمند به واحد IT — شرکت خدمات دریایی و بندری سی‌دلف
واحد سازمانی: ${rec.department_name} (${CLUSTER_MAP[rec.cluster_id]?.badgeText ?? ''})
عنوان ابزار پیشنهادی: ${rec.tool_title}
سامانه‌های منبع: ${swNames}
۱. ورودی واقعی: ${rec.real_input}
۲. منطق و پردازش مورد انتظار: ${rec.expected_logic}
۳. خروجی مطلوب در نکسوس: ${rec.desired_nexus_output}
۴. نقطه تأیید انسانی: ${rec.human_approval_point}
۵. برآورد صرفه‌جویی سالانه: ${toPersianDigits(rec.estimated_annual_hours_saved)} ساعت در سال
۶. سفیر هوش مصنوعی (AI Ambassador) واحد: ${rec.ambassador_name} (${rec.ambassador_role})`;

    const ok = await copyToClipboard(cardText);
    if (ok) {
      setCopiedId(rec.id);
      showToast('کارت ارائه ۲ دقیقه‌ای بوم سفارش کپی شد.', 'success');
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const myCanvases = useMemo(
    () => itOrderCanvases.filter((c) => c.user_id === currentUser?.id),
    [itOrderCanvases, currentUser]
  );

  const displayedCanvases =
    listScope === 'mine' && !isItOrInstructor ? myCanvases : listScope === 'mine' ? myCanvases : itOrderCanvases;

  return (
    <div className="space-y-8">
      {/* Main Form */}
      <form
        id="it-order-canvas-form"
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-[#0B111E] p-6 sm:p-7 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-50 flex items-center gap-2">
              {editingId ? (
                <Pencil className="h-4 w-4 text-amber-400" />
              ) : (
                <ClipboardList className="h-4 w-4 text-sky-400" />
              )}
              <span>
                {editingId
                  ? 'ویرایش بوم سفارش ابزار به IT'
                  : 'تکمیل بوم سفارش ابزار به واحد IT و معرفی سفیر AI واحد'}
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              بدون نیاز به کدنویسی، مسئله واقعی واحد خود را با زبان شفاف به واحد فناوری اطلاعات سفارش دهید.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:text-slate-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>انصراف از ویرایش</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="it-tool-title" className="block text-xs font-semibold text-slate-200">
              ۱. عنوان ابزار هوشمند پیشنهادی برای واحد شما
            </label>
            <input
              id="it-tool-title"
              type="text"
              value={toolTitle}
              onChange={(e) => setToolTitle(e.target.value)}
              placeholder="مثال: دستیار مغایرت‌گیری روزانه اکسل تدبیر و اسمارتک در نکسوس"
              className="exec-input w-full h-11 px-4 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="it-dept" className="block text-xs font-semibold text-slate-200">
              واحد سازمانی سفارش‌دهنده
            </label>
            <select
              id="it-dept"
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
              className="exec-input w-full h-11 px-3.5 text-sm cursor-pointer"
            >
              {ORG_UNITS.map((unit) => (
                <option key={unit.id} value={unit.name}>
                  {unit.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="it-roi-hours" className="block text-xs font-semibold text-slate-200">
              برآورد صرفه‌جویی سالانه واحد (ساعت در سال)
            </label>
            <input
              id="it-roi-hours"
              type="number"
              min={10}
              max={5000}
              step={10}
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(Number(e.target.value) || 0)}
              className="exec-input w-full h-11 px-4 text-sm tabular-nums"
            />
          </div>
        </div>

        {/* Source Software Multi-Select */}
        <div className="space-y-2.5">
          <span className="block text-xs font-semibold text-slate-200">
            ۲. سامانه‌های منبع درگیر در این ابزار (انتخاب از ۱۴ سامانه واقعی سی‌دلف):
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {SOFTWARE_SYSTEMS.map((sw) => {
              const checked = selectedSwIds.includes(sw.id);
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => toggleSw(sw.id)}
                  className={`rounded-xl border px-3 py-2 text-right text-xs transition-colors cursor-pointer flex items-center justify-between gap-1.5 ${
                    checked
                      ? sw.category === 'offline'
                        ? 'bg-amber-500/15 border-amber-400 text-amber-200 font-semibold'
                        : 'bg-sky-500/15 border-sky-400 text-sky-200 font-semibold'
                      : 'bg-[#090E1A] border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="truncate">{sw.name}</span>
                  <span className="text-[10px] opacity-80 shrink-0">
                    {sw.category === 'offline' ? 'آفلاین' : 'آنلاین'}
                  </span>
                </button>
              );
            })}
          </div>

          {hasAxxonSelected && (
            <div className="rounded-xl bg-rose-950/35 border border-rose-500/40 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-100 leading-6">
              <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>
                <strong>خط قرمز امنیتی Axxon-net:</strong> سفارش مرتبط با واحد حفاظت منحصراً مجاز به پردازش
                گزارش‌های متنی/شیفتی است؛ هیچ‌گونه تصویر یا خروجی ویدیویی دوربین‌ها وارد سرویس‌های ابری نخواهد شد.
              </span>
            </div>
          )}

          {hasOfflineSelected && !hasAxxonSelected && (
            <div className="rounded-xl bg-amber-950/25 border border-amber-500/30 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-100 leading-6">
              <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                سامانه آفلاین انتخاب شده است؛ الگوی مجاز واحد IT دریافت فایل خروجی ناشناس‌شده (Excel/PDF)
                بدون اتصال مستقیم دیتابیس آفلاین به اینترنت خواهد بود.
              </span>
            </div>
          )}
        </div>

        {/* Canvas Textareas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="it-input" className="block text-xs font-semibold text-slate-200">
              ۳. ورودی واقعی فایل یا داده چیست؟
            </label>
            <textarea
              id="it-input"
              rows={3}
              value={realInput}
              onChange={(e) => setRealInput(e.target.value)}
              placeholder="مثال: فایل اکسل روزانه خروجی تدبیر + فایل صورت‌حساب اسمارتک پس از ناشناس‌سازی"
              className="exec-input w-full p-3.5 text-sm leading-6"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="it-logic" className="block text-xs font-semibold text-slate-200">
              ۴. ابزار دقیقاً چه پردازش یا مغایرت‌گیری باید انجام دهد؟
            </label>
            <textarea
              id="it-logic"
              rows={3}
              value={expectedLogic}
              onChange={(e) => setExpectedLogic(e.target.value)}
              placeholder="مثال: تطبیق کد کانتینر و مبلغ، جدا کردن ردیف‌های مغایر با ذکر ردیف مبدأ و پیش‌نویس نامه پیگیری"
              className="exec-input w-full p-3.5 text-sm leading-6"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="it-output" className="block text-xs font-semibold text-slate-200">
              ۵. خروجی نهایی در نکسوس چه شکلی باشد؟
            </label>
            <textarea
              id="it-output"
              rows={3}
              value={desiredNexusOutput}
              onChange={(e) => setDesiredNexusOutput(e.target.value)}
              placeholder="مثال: کارت خلاصه روزانه در کانال اختصاصی واحد + جدول اکسل مغایرت‌ها + وظیفه پیگیری در نکسوس"
              className="exec-input w-full p-3.5 text-sm leading-6"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="it-human-gate" className="block text-xs font-semibold text-slate-200">
              ۶. نقطه توقف برای تأیید انسانی (Human-in-the-Loop)
            </label>
            <textarea
              id="it-human-gate"
              rows={3}
              value={humanApprovalPoint}
              onChange={(e) => setHumanApprovalPoint(e.target.value)}
              className="exec-input w-full p-3.5 text-sm leading-6"
            />
          </div>
        </div>

        {/* AI Ambassador Section */}
        <div className="rounded-xl border border-sky-500/25 bg-sky-950/15 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
            <UserCheck className="h-4 w-4" />
            <span>۷. معرفی «سفیر هوش مصنوعی واحد (AI Ambassador)»</span>
          </div>
          <p className="text-xs text-slate-300 leading-6">
            یک کارشناس دغدغه‌مند در واحد شما که رابط مستمر تیم با واحد فناوری اطلاعات (IT) برای تست
            پایلوت، به‌روزرسانی اسناد و حفظ کیفیت پرامپت‌ها خواهد بود.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="amb-name" className="block text-xs font-semibold text-slate-200">
                نام و نام خانوادگی سفیر AI واحد
              </label>
              <input
                id="amb-name"
                type="text"
                value={ambassadorName}
                onChange={(e) => setAmbassadorName(e.target.value)}
                placeholder="مثال: سرکار خانم / جناب آقای ..."
                className="exec-input w-full h-11 px-4 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="amb-role" className="block text-xs font-semibold text-slate-200">
                سمت سازمانی سفیر
              </label>
              <input
                id="amb-role"
                type="text"
                value={ambassadorRole}
                onChange={(e) => setAmbassadorRole(e.target.value)}
                placeholder="مثال: کارشناس ارشد عملیات / کارشناس حسابداری"
                className="exec-input w-full h-11 px-4 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-bold text-sm px-6 transition-colors cursor-pointer"
          >
            {editingId ? <Save className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
            <span>
              {saving
                ? 'در حال ثبت...'
                : editingId
                ? 'ذخیره تغییرات بوم سفارش'
                : 'ثبت بوم سفارش ابزار در صف IT'}
            </span>
          </button>
        </div>
      </form>

      {/* Saved Canvases List */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B111E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-0.5">
            <h3 className="text-base font-bold text-slate-100">
              بوم‌های سفارش ابزار ثبت‌شده ({toPersianDigits(itOrderCanvases.length)} بوم)
            </h3>
            <p className="text-xs text-slate-400">
              هر بوم پس از ثبت آماده ارائه ۲ دقیقه‌ای در جلسه پایانی و بررسی فنی توسط واحد IT است.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#090E1A] border border-slate-800">
            <button
              type="button"
              onClick={() => setListScope('mine')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                listScope === 'mine'
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              بوم‌های من ({toPersianDigits(myCanvases.length)})
            </button>
            <button
              type="button"
              onClick={() => setListScope('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                listScope === 'all'
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              همه واحدها ({toPersianDigits(itOrderCanvases.length)})
            </button>
          </div>
        </div>

        {displayedCanvases.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">
            هنوز بوم سفارشی در این نما ثبت نشده است؛ از فرم بالا اولین بوم واحد خود را ثبت کنید.
          </p>
        ) : (
          <div className="space-y-4">
            {displayedCanvases.map((rec) => {
              const cluster = CLUSTER_MAP[rec.cluster_id] ?? CLUSTER_MAP.blue;
              const statusMeta = VALIDATION_STATUS_META[rec.it_validation_status];
              const canEdit =
                currentUser &&
                (rec.user_id === currentUser.id || currentUser.role === 'instructor');

              return (
                <article
                  key={rec.id}
                  className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-semibold ${cluster.bgTintClass} ${cluster.borderClass} ${cluster.textClass}`}
                        >
                          {cluster.badgeText}
                        </span>
                        <span className="text-slate-300 font-medium">{rec.department_name}</span>
                        <span className="text-slate-600">·</span>
                        <span className="text-emerald-400 font-semibold tabular-nums">
                          {toPersianDigits(rec.estimated_annual_hours_saved)} ساعت صرفه‌جویی/سال
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-slate-50">{rec.tool_title}</h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className={`text-xs font-semibold ${statusMeta.colorClass}`}>
                        {statusMeta.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyPresentationCard(rec)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B111E] hover:border-sky-400/60 px-3 py-1.5 text-xs font-semibold text-sky-300 cursor-pointer"
                      >
                        {copiedId === rec.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-emerald-400">کپی شد</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>کپی کارت ارائه ۲ دقیقه‌ای</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300 leading-6">
                    <p>
                      <strong className="text-slate-100">ورودی واقعی: </strong>
                      {rec.real_input}
                    </p>
                    <p>
                      <strong className="text-slate-100">منطق پردازش: </strong>
                      {rec.expected_logic}
                    </p>
                    <p>
                      <strong className="text-slate-100">خروجی در نکسوس: </strong>
                      {rec.desired_nexus_output}
                    </p>
                    <p>
                      <strong className="text-slate-100">تأیید انسانی: </strong>
                      {rec.human_approval_point}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-slate-400">
                      <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
                      <span>
                        سفیر AI واحد:{' '}
                        <strong className="text-slate-100">{rec.ambassador_name}</strong> (
                        {rec.ambassador_role})
                      </span>
                      <span className="text-slate-600">·</span>
                      <span>{formatPersianDate(rec.updated_at)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isItOrInstructor && (
                        <select
                          aria-label="تغییر وضعیت بررسی فنی IT"
                          value={rec.it_validation_status}
                          onChange={(e) =>
                            handleStatusChange(
                              rec,
                              e.target.value as ItOrderCanvasValidationStatus
                            )
                          }
                          className="rounded-lg bg-[#090E1A] border border-slate-700 px-2.5 py-1 text-xs text-slate-200 cursor-pointer"
                        >
                          <option value="pending">در انتظار بررسی IT</option>
                          <option value="reviewed">بررسی فنی شده</option>
                          <option value="approved_poc">تأیید برای ساخت پایلوت (PoC)</option>
                          <option value="needs_clarification">نیازمند تکمیل جزئیات</option>
                        </select>
                      )}

                      {canEdit && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEdit(rec)}
                            className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium px-2 py-1 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>ویرایش</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteItOrderCanvas(rec.id);
                              showToast('بوم سفارش حذف شد.', 'info');
                            }}
                            className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-400 font-medium px-2 py-1 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
