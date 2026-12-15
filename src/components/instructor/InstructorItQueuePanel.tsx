import React, { useMemo, useState } from 'react';
import { ClipboardList, Download, UserCheck } from 'lucide-react';
import {
  CLUSTER_MAP,
  SOFTWARE_CLUSTERS,
  SOFTWARE_SYSTEMS,
} from '../../data/seadulfOrg';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import type {
  ClusterId,
  ItOrderCanvasRecord,
  ItOrderCanvasValidationStatus,
} from '../../types/lms';
import { formatPersianDate, toPersianDigits } from '../../utils/persian';

const STATUS_LABELS: Record<ItOrderCanvasValidationStatus, string> = {
  pending: 'در انتظار بررسی IT',
  reviewed: 'بررسی فنی شده',
  approved_poc: 'تأیید برای ساخت پایلوت (PoC)',
  needs_clarification: 'نیازمند تکمیل جزئیات',
};

function csvEscape(value: string | number | null | undefined): string {
  const s = String(value ?? '').replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

export function exportItOrderCanvasesCsv(canvases: ItOrderCanvasRecord[]): boolean {
  const sorted = [...canvases].sort(
    (a, b) => b.estimated_annual_hours_saved - a.estimated_annual_hours_saved
  );
  const headers = [
    'اولویت',
    'واحد سازمانی',
    'خوشه نرم‌افزاری',
    'عنوان ابزار پیشنهادی',
    'سامانه‌های منبع',
    'ورودی واقعی',
    'منطق مورد انتظار',
    'خروجی مطلوب در نکسوس',
    'نقطه تأیید انسانی',
    'صرفه‌جویی سالانه (ساعت)',
    'نام سفیر AI واحد',
    'سمت سفیر AI',
    'وضعیت بررسی فنی IT',
    'تاریخ ثبت',
  ];

  const rows = sorted.map((rec, idx) => {
    const swNames = (rec.source_systems_json ?? [])
      .map((id) => SOFTWARE_SYSTEMS.find((s) => s.id === id)?.name ?? id)
      .join(' / ');
    return [
      idx + 1,
      rec.department_name,
      CLUSTER_MAP[rec.cluster_id]?.badgeText ?? rec.cluster_id,
      rec.tool_title,
      swNames,
      rec.real_input,
      rec.expected_logic,
      rec.desired_nexus_output,
      rec.human_approval_point,
      rec.estimated_annual_hours_saved,
      rec.ambassador_name,
      rec.ambassador_role,
      STATUS_LABELS[rec.it_validation_status] ?? rec.it_validation_status,
      formatPersianDate(rec.updated_at),
    ]
      .map(csvEscape)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `seadulf-it-order-queue-and-ambassadors.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}

export const InstructorItQueuePanel: React.FC = () => {
  const { itOrderCanvases, saveItOrderCanvas } = useLms();
  const { showToast } = useToast();
  const [clusterFilter, setClusterFilter] = useState<'all' | ClusterId>('all');

  const sortedCanvases = useMemo(() => {
    return [...itOrderCanvases]
      .filter((c) => clusterFilter === 'all' || c.cluster_id === clusterFilter)
      .sort((a, b) => b.estimated_annual_hours_saved - a.estimated_annual_hours_saved);
  }, [itOrderCanvases, clusterFilter]);

  const totalHours = useMemo(
    () =>
      sortedCanvases.reduce(
        (sum, c) => sum + Number(c.estimated_annual_hours_saved || 0),
        0
      ),
    [sortedCanvases]
  );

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
    showToast(`وضعیت بررسی فنی به «${STATUS_LABELS[status]}» بروزرسانی شد.`, 'success');
  };

  return (
    <section className="exec-surface rounded-2xl overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-sky-400" />
            <span>
              صف اولویت‌بندی‌شده بوم‌های سفارش ابزار به IT و فهرست سفیران AI واحدها (
              {toPersianDigits(sortedCanvases.length)} بوم)
            </span>
          </h2>
          <p className="text-xs text-slate-400 tabular-nums">
            مجموع صرفه‌جویی سالانه سفارش‌های این نما:{' '}
            <strong className="text-emerald-400">
              {toPersianDigits(Math.round(totalHours))} ساعت در سال
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={clusterFilter}
            onChange={(e) => setClusterFilter(e.target.value as 'all' | ClusterId)}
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

          <button
            type="button"
            onClick={() => {
              exportItOrderCanvasesCsv(sortedCanvases);
              showToast('فایل اکسل صف سفارش‌های IT و سفیران AI دانلود شد.', 'success');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 h-9 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>دانلود صف IT و سفیران AI (CSV)</span>
          </button>
        </div>
      </div>

      {sortedCanvases.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-400">
          هنوز بوم سفارشی برای این خوشه ثبت نشده است.
        </div>
      ) : (
        <div className="divide-y divide-slate-800/80">
          {sortedCanvases.map((rec, idx) => {
            const cluster = CLUSTER_MAP[rec.cluster_id] ?? CLUSTER_MAP.blue;
            return (
              <div
                key={rec.id}
                className="px-5 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-800/15"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                    <span className="font-bold text-slate-400">
                      #{toPersianDigits(idx + 1)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cluster.bgTintClass} ${cluster.borderClass} ${cluster.textClass}`}
                    >
                      {cluster.badgeText}
                    </span>
                    <span className="font-semibold text-slate-200">
                      {rec.department_name}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-emerald-400 font-bold">
                      {toPersianDigits(rec.estimated_annual_hours_saved)} ساعت/سال
                    </span>
                  </div>

                  <p className="text-sm font-bold text-slate-50">{rec.tool_title}</p>

                  <p className="text-xs text-slate-400 leading-6">
                    <strong className="text-slate-300">خروجی نکسوس: </strong>
                    {rec.desired_nexus_output}
                  </p>

                  <p className="text-xs text-sky-300 flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      سفیر AI واحد: <strong>{rec.ambassador_name}</strong> (
                      {rec.ambassador_role})
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label="وضعیت بررسی فنی IT"
                    value={rec.it_validation_status}
                    onChange={(e) =>
                      handleStatusChange(
                        rec,
                        e.target.value as ItOrderCanvasValidationStatus
                      )
                    }
                    className="exec-input rounded-xl px-3 h-9 text-xs cursor-pointer"
                  >
                    <option value="pending">در انتظار بررسی IT</option>
                    <option value="reviewed">بررسی فنی شده</option>
                    <option value="approved_poc">تأیید برای ساخت پایلوت (PoC)</option>
                    <option value="needs_clarification">نیازمند تکمیل جزئیات</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
