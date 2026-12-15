import React, { useMemo, useState } from 'react';
import {
  Building2,
  Code2,
  Filter,
  Globe,
  HardDrive,
  Info,
  Lock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { ORG_UNITS, SOFTWARE_SYSTEMS } from '../../data/seadulfOrg';
import type { SoftwareSystem } from '../../types/lms';
import { toPersianDigits } from '../../utils/persian';

interface SoftwareEnrichment {
  practicalScenario: string;
  itArchitecturePattern: string;
}

const SOFTWARE_ENRICHMENT: Record<string, SoftwareEnrichment> = {
  nexus: {
    practicalScenario:
      'استقرار میز کار هوشمند اختصاصی هر مدیر، دریافت کارت‌های هشدار روزانه (نقدینگی، یخچالی، CAPA) و ثبت خودکار وظایف پیگیری مصوبات در کارتابل واحد.',
    itArchitecturePattern:
      'اتصال رسمی از طریق Nexus Bot API / Signed Webhook داخلی با احراز هویت Service Token، کنترل دسترسی RBAC به ازای هر کانال و ثبت کامل Audit Trail.',
  },
  smartec: {
    practicalScenario:
      'تولید گزارش تحویل شیفت عملیات ترمینال در ۴ ثانیه، کشف بلوک‌های متراکم دپو، محاسبه صف گیت هوشمند و هشدار فوری انحراف دمای کانتینرهای سایت یخچالی.',
    itArchitecturePattern:
      'دریافت Read-Only API زمان‌بندی‌شده یا خروجی ساختاریافته تحت وب در شبکه داخلی، پردازش عددی با پارسر کدنویسی‌شده و ارسال کارت خلاصه به نکسوس.',
  },
  kasra: {
    practicalScenario:
      'تحلیل روند اضافه‌کاری و تأخیر شیفت‌ها به تفکیک واحد (پس از ناشناس‌سازی کد پرسنلی) و ارائه هشدار پیشگیرانه افزایش هزینه کارکرد به امور اداری و معاونت‌ها.',
    itArchitecturePattern:
      'خروجی وب‌سرویس یا اکسل ماهانه با لایه میانی Masking برای حذف نام و کد ملی پیش از تحلیل روند و تجمیع در لایه گزارش‌دهی ۴ و ۵.',
  },
  office_automation: {
    practicalScenario:
      'خلاصه‌سازی مکاتبات طولانی اداری و ایمیل‌های دوزبانه خطوط کشتیرانی، استخراج مهلت‌های پاسخ‌گویی و تبدیل صورت‌جلسات به جدول وظایف قابل پیگیری.',
    itArchitecturePattern:
      'اتصال Webhook محدود به پوشه‌های غیرمحرمانه یا ابزار پیش‌نویس کنترل‌شده تحت API با سیاست Zero Data Retention.',
  },
  ports_web: {
    practicalScenario:
      'تطبیق خودکار لیست ورود و خروج شناورها، ردیابی سررسید مجوزهای تردد بندر شهید رجایی و قشم و هشدار ۱۴ روز پیش از انقضای کارت‌های پرسنلی و خودرویی.',
    itArchitecturePattern:
      'دریافت خروجی‌های رسمی پرتال سازمان بنادر (CSV/Excel) و اجرای اسکریپت تطبیق زمان‌بندی‌شده بدون ذخیره گذرواژه کاربران در ابزارهای هوشمند.',
  },
  tax_web: {
    practicalScenario:
      'کنترل انطباق صورت‌حساب‌های ارسالی به سامانه مودیان و گزارش‌های ارزش افزوده با دفاتر تدبیر پیش از پایان مهلت‌های قانونی.',
    itArchitecturePattern:
      'اجرای موتور قواعد قطعی (Rule-based Validation Script) روی خروجی اکسل صورت‌حساب‌ها؛ استفاده از LLM صرفاً برای نگارش یادداشت توضیحی مغایرت‌ها.',
  },
  fuel_permits_web: {
    practicalScenario:
      'مغایرت‌گیری سهمیه و مصرف واقعی سوخت ماشین‌آلات سنگین با ساعت کارکرد ثبت‌شده و کشف ناهنجاری‌های مصرفی در جایگاه سوخت.',
    itArchitecturePattern:
      'ادغام جداول مصرف سوخت با ساعت کارکرد تجهیزات در پارسر عددی و صدور گزارش انحراف به واحد اموال، فنی و امور عمومی.',
  },
  tadbir: {
    practicalScenario:
      'مغایرت‌گیری روزانه ۴۸۰+ ردیف سند حسابداری و صورت‌حساب‌ها، محاسبه سن مطالبات و گزارش نقدینگی روزانه با ارجاع دقیق به شماره سند و ردیف فایل مبدأ.',
    itArchitecturePattern:
      'معماری Air-Gapped مطلق: پایگاه داده تدبیر هرگز به اینترنت باز نمی‌شود. الگوی File-Drop کنترل‌شده روی خروجی اکسل ناشناس‌شده + پارسر قطعی SheetJS/Python.',
  },
  parseh: {
    practicalScenario:
      'کشف تجهیزات پرتکرار در خرابی (مانند ریچ‌استکرها و ژنراتورهای سایت یخچالی)، محاسبه شاخص MTBF و اولویت‌بندی برنامه نگهداری پیشگیرانه (PM).',
    itArchitecturePattern:
      'استخراج دوره‌ای فایل اکسل دستورکارهای تعمیرات از سرور داخلی پارسه، پردازش آماری خرابی‌ها در لایه ETL امن و ارسال پیشنهاد اقدامات CAPA به نکسوس.',
  },
  axxon_net: {
    practicalScenario:
      'تحلیل گزارش‌های متنی وقایع شیفت حفاظت، دسته‌بندی موارد تردد فاقد مجوز و تهیه خلاصه روندهای امنیتی محوطه بدون خروج حتی یک فریم تصویر.',
    itArchitecturePattern:
      'جداسازی کامل شبکه دوربین‌ها (VLAN ایزوله آفلاین)؛ خروج تصاویر و ویدئوی دوربین‌ها به سرویس‌های ابری خط قرمز مطلق بوده و صرفاً لاگ متنی ناشناس‌شده تحلیل می‌شود.',
  },
  hr_payroll: {
    practicalScenario:
      'تهیه آمارهای تجمیعی ترکیب نیروی انسانی، رصد انقضای گواهینامه‌های الزامی HSE و پایش پیشرفت برنامه آموزشی پرسنل بدون افشای مشخصات فردی.',
    itArchitecturePattern:
      'حذف کامل ستون‌های هویتی (کد ملی، شماره حساب، نام) در مرحله پیش‌پردازش محلی و کار صرفاً با شناسه جایگزین (EMP-Code) و آمارهای تجمیعی.',
  },
  legal_sw: {
    practicalScenario:
      'استخراج سریع تعهدات کلیدی، بندهای جریمه، تاریخ سررسید ضمانت‌نامه‌ها و تهیه چک‌لیست ریسک قراردادی پیش از تمدید یا امضای الحاقیه.',
    itArchitecturePattern:
      'الگوی Redaction (جایگزینی نام طرف قرارداد و ارقام محرمانه با برچسب‌های [PARTY_A] و [AMOUNT_1]) پیش از تحلیل متنی بندهای حقوقی.',
  },
  autocad: {
    practicalScenario:
      'تبدیل جداول متره و برآورد اکسل، چک‌لیست‌های نظارت کارگاهی پیمانکاران عمرانی و خلاصه‌سازی صورت‌وضعیت‌های کف‌سازی و تأسیسات محوطه.',
    itArchitecturePattern:
      'عدم بارگذاری نقشه‌های زیرساختی و امنیتی بندر در ابزارهای عمومی؛ هوشمندسازی صرفاً روی جداول BOQ، برنامه زمان‌بندی و گزارش پیشرفت فیزیکی.',
  },
  ms_office: {
    practicalScenario:
      'قلب نظام گزارش‌دهی ۶ لایه سی‌دلف: پاک‌سازی فایل‌های اکسل پراکنده، مغایرت‌گیری دقیق با کد، تبدیل یادداشت‌های Word به گزارش رسمی و ساخت اسلاید ارائه.',
    itArchitecturePattern:
      'اعمال اصل تفکیک محاسبات دقیق (فرمول/کد اکسل و پایتون) از سنتز متنی LLM تا نرخ خطای عددی در جداول مدیریتی دقیقاً صفر باشد.',
  },
};

interface SeadulfSoftwareMapProps {
  showTechnical: boolean;
}

export const SeadulfSoftwareMap: React.FC<SeadulfSoftwareMapProps> = ({ showTechnical }) => {
  const { currentUser } = useLms();

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'online' | 'offline'>('all');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSoftwareId, setSelectedSoftwareId] = useState<string | null>('nexus');

  // Map each software ID to all official units using it (derived live from ORG_UNITS)
  const unitsBySoftware = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const sw of SOFTWARE_SYSTEMS) {
      map.set(sw.id, []);
    }
    for (const unit of ORG_UNITS) {
      for (const swId of unit.softwareIds) {
        const list = map.get(swId);
        if (list) list.push(unit.name);
      }
    }
    return map;
  }, []);

  const currentUserUnit = useMemo(
    () => ORG_UNITS.find((u) => u.id === currentUser?.department_id) ?? null,
    [currentUser]
  );

  const filteredSystems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const selectedUnitObj =
      unitFilter !== 'all' ? ORG_UNITS.find((u) => u.id === unitFilter) ?? null : null;

    return SOFTWARE_SYSTEMS.filter((sw) => {
      if (categoryFilter !== 'all' && sw.category !== categoryFilter) return false;
      if (selectedUnitObj && !selectedUnitObj.softwareIds.includes(sw.id)) return false;
      if (q) {
        const unitsText = (unitsBySoftware.get(sw.id) ?? []).join(' ').toLowerCase();
        const haystack = `${sw.name} ${sw.englishName ?? ''} ${sw.description} ${sw.integrationPattern} ${unitsText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [categoryFilter, unitFilter, searchQuery, unitsBySoftware]);

  const onlineSystems = filteredSystems.filter((s) => s.category === 'online');
  const offlineSystems = filteredSystems.filter((s) => s.category === 'offline');

  const selectedSoftware: SoftwareSystem | null = useMemo(
    () => SOFTWARE_SYSTEMS.find((s) => s.id === selectedSoftwareId) ?? null,
    [selectedSoftwareId]
  );

  const renderSoftwareCard = (sw: SoftwareSystem, indexNum: number) => {
    const isOnline = sw.category === 'online';
    const isSelected = sw.id === selectedSoftwareId;
    const usingUnits = unitsBySoftware.get(sw.id) ?? [];

    return (
      <button
        key={sw.id}
        type="button"
        onClick={() => setSelectedSoftwareId(isSelected ? null : sw.id)}
        className={`w-full text-right rounded-xl border p-4 transition-all cursor-pointer space-y-2 ${
          isSelected
            ? isOnline
              ? 'bg-sky-500/15 border-sky-400 shadow-md shadow-sky-950/50'
              : 'bg-amber-500/15 border-amber-400 shadow-md shadow-amber-950/40'
            : 'bg-slate-950/65 border-slate-800/90 hover:border-slate-600 hover:bg-slate-900/80'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-extrabold tabular-nums ${
                  isOnline ? 'text-sky-400' : 'text-amber-400'
                }`}
              >
                {toPersianDigits(indexNum)}.
              </span>
              <h4 className="text-sm font-bold text-slate-50">{sw.name}</h4>
              {sw.englishName && (
                <span className="text-[11px] font-mono text-slate-400">{sw.englishName}</span>
              )}
            </div>
          </div>
          <span
            className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
              isOnline ? 'text-cyan-300' : 'text-amber-300'
            }`}
          >
            {isOnline ? 'تحت وب' : 'داخلی / آفلاین'}
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{sw.description}</p>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/70 text-[11px] text-slate-400">
          <span className="truncate">
            واحدها:{' '}
            <strong className="text-slate-300 tabular-nums">
              {usingUnits.length >= 20
                ? 'تمامی ۲۳ واحد سی‌دلف'
                : `${toPersianDigits(usingUnits.length)} واحد سازمانی`}
            </strong>
          </span>
          <span className={isOnline ? 'text-sky-400 font-semibold shrink-0' : 'text-amber-300 font-semibold shrink-0'}>
            {isSelected ? 'بستن جزئیات' : 'مشاهده الگو ◀'}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Interactive Controls */}
      <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-4 sm:p-5 space-y-4">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800"
            role="tablist"
            aria-label="فیلتر نوع سامانه"
          >
            {[
              { id: 'all' as const, label: 'همه سامانه‌ها (۱۴)' },
              { id: 'online' as const, label: 'تحت وب و قابل یکپارچه‌سازی (۷)' },
              { id: 'offline' as const, label: 'داخلی، آفلاین و تخصصی (۷)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={categoryFilter === tab.id}
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  categoryFilter === tab.id
                    ? tab.id === 'offline'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-sky-500 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {currentUserUnit && (
            <button
              type="button"
              onClick={() =>
                setUnitFilter((prev) => (prev === currentUserUnit.id ? 'all' : currentUserUnit.id))
              }
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                unitFilter === currentUserUnit.id
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-sky-400/60'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>
                {unitFilter === currentUserUnit.id
                  ? `فیلتر فعال: ${currentUserUnit.name} (حذف فیلتر)`
                  : `فقط سامانه‌های واحد من (${currentUserUnit.name})`}
              </span>
            </button>
          )}
        </div>

        {/* Unit Dropdown + Instant Persian Search */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <Filter className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              aria-label="فیلتر بر اساس ۲۳ واحد سازمانی سی‌دلف"
              className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 pr-10 pl-4 py-2.5 text-xs sm:text-sm text-slate-100 focus:border-sky-400 focus:outline-none cursor-pointer"
            >
              <option value="all">همه ۲۳ واحد سازمانی سی‌دلف (نمایش کامل)</option>
              {ORG_UNITS.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name} ({toPersianDigits(unit.softwareIds.length)} سامانه)
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی سریع نام سامانه (مثلاً تدبیر، اسمارتک، پارسه، کسرا، Axxon)..."
              className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 pr-10 pl-9 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="پاک کردن جستجو"
                onClick={() => setSearchQuery('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Selected Software Detail Inspector */}
      {selectedSoftware && (
        <div
          className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
            selectedSoftware.category === 'online'
              ? 'bg-sky-950/30 border-sky-400/50'
              : 'bg-amber-950/25 border-amber-400/50'
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-3.5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`font-bold inline-flex items-center gap-1 ${
                    selectedSoftware.category === 'online' ? 'text-sky-300' : 'text-amber-300'
                  }`}
                >
                  {selectedSoftware.category === 'online' ? (
                    <>
                      <Globe className="h-3.5 w-3.5" />
                      <span>سامانه تحت وب و قابل یکپارچه‌سازی</span>
                    </>
                  ) : (
                    <>
                      <HardDrive className="h-3.5 w-3.5" />
                      <span>سامانه داخلی، آفلاین یا تخصصی</span>
                    </>
                  )}
                </span>
                {selectedSoftware.englishName && (
                  <>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-slate-300">{selectedSoftware.englishName}</span>
                  </>
                )}
              </div>
              <h4 className="text-base sm:text-lg font-extrabold text-slate-50">
                {selectedSoftware.name}
              </h4>
            </div>

            <button
              type="button"
              onClick={() => setSelectedSoftwareId(null)}
              aria-label="بستن پنل جزئیات سامانه"
              className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-100 cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-2">
              <p className="font-bold text-sky-300 flex items-center gap-1.5">
                <Info className="h-4 w-4 shrink-0" />
                <span>الگوی مجاز هوشمندسازی در سی‌دلف</span>
              </p>
              <p className="text-slate-200">{selectedSoftware.integrationPattern}</p>
              <p className="text-amber-200/95 pt-1.5 border-t border-slate-800/80 flex items-start gap-1.5">
                <Lock className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{selectedSoftware.securityNote}</span>
              </p>
            </div>

            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-2">
              <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>سناریوی کاربردی عملی در واحدها</span>
              </p>
              <p className="text-slate-200">
                {SOFTWARE_ENRICHMENT[selectedSoftware.id]?.practicalScenario ??
                  selectedSoftware.description}
              </p>
            </div>
          </div>

          {/* Exact Departments Using This System */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-300">
              واحدهای استفاده‌کننده دقیق در ساختار ۲۳ واحدی سی‌دلف:
            </p>
            <p className="text-xs text-slate-300 leading-7">
              {(unitsBySoftware.get(selectedSoftware.id) ?? []).join(' · ')}
            </p>
          </div>

          {/* Technical Mode IT Architecture Pattern */}
          {showTechnical && SOFTWARE_ENRICHMENT[selectedSoftware.id] && (
            <div className="rounded-xl bg-cyan-950/35 border border-cyan-500/40 p-4 space-y-1.5 text-xs">
              <p className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Code2 className="h-4 w-4 shrink-0" />
                <span>الگوی معماری و تبادل امن داده (ویژه واحد IT)</span>
              </p>
              <p className="text-cyan-100/95 leading-relaxed">
                {SOFTWARE_ENRICHMENT[selectedSoftware.id].itArchitecturePattern}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Two Clearly Distinguished Columns: Online (Cyan/Sky) vs Offline/Internal (Amber) */}
      {filteredSystems.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-300">
            هیچ سامانه‌ای با فیلتر انتخاب‌شده یافت نشد.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setUnitFilter('all');
              setSearchQuery('');
            }}
            className="text-xs font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            نمایش مجدد هر ۱۴ سامانه سی‌دلف
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-5 ${
            onlineSystems.length > 0 && offlineSystems.length > 0 ? 'lg:grid-cols-2' : ''
          }`}
        >
          {/* Column 1: Online / Integrable (Cyan/Sky theme) */}
          {onlineSystems.length > 0 && (
            <div className="rounded-2xl bg-sky-950/15 border border-sky-500/30 p-4 sm:p-5 space-y-3.5">
              <div className="space-y-1 pb-3 border-b border-sky-500/20">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-sky-300 flex items-center gap-2">
                    <Globe className="h-4 w-4 text-cyan-400 shrink-0" />
                    <span>سامانه‌های تحت وب و قابل یکپارچه‌سازی</span>
                  </h3>
                  <span className="text-xs font-bold text-sky-300 tabular-nums">
                    {toPersianDigits(onlineSystems.length)} سامانه
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  قابلیت اتصال مستقیم و زمان‌بندی‌شده با همکاری واحد IT از طریق API، Webhook یا ربات
                  داخلی نکسوس.
                </p>
              </div>

              <div className="space-y-2.5">
                {onlineSystems.map((sw) => {
                  const globalIdx = SOFTWARE_SYSTEMS.findIndex((x) => x.id === sw.id) + 1;
                  return renderSoftwareCard(sw, globalIdx);
                })}
              </div>
            </div>
          )}

          {/* Column 2: Offline / Windows / Specialized (Amber security theme) */}
          {offlineSystems.length > 0 && (
            <div className="rounded-2xl bg-amber-950/15 border border-amber-500/30 p-4 sm:p-5 space-y-3.5">
              <div className="space-y-1 pb-3 border-b border-amber-500/20">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-amber-300 flex items-center gap-2">
                    <HardDrive className="h-4 w-4 text-amber-400 shrink-0" />
                    <span>سامانه‌های داخلی، آفلاین و تخصصی</span>
                  </h3>
                  <span className="text-xs font-bold text-amber-300 tabular-nums">
                    {toPersianDigits(offlineSystems.length)} سامانه
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  الگوی هوشمندسازی امن: بارگذاری فایل خروجی Excel/PDF ناشناس‌شده در اپلیکیشن
                  اختصاصی بدون باز کردن مستقیم پایگاه داده داخلی به اینترنت.
                </p>
              </div>

              <div className="space-y-2.5">
                {offlineSystems.map((sw) => {
                  const globalIdx = SOFTWARE_SYSTEMS.findIndex((x) => x.id === sw.id) + 1;
                  return renderSoftwareCard(sw, globalIdx);
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
