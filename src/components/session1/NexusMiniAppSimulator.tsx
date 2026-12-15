import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  FileSpreadsheet,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Thermometer,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard } from '../../utils/clipboard';
import { formatPersianDateTime, toPersianDigits } from '../../utils/persian';

type ScenarioId = 'finance_tadbir' | 'ops_smartec' | 'admin_kasra' | 'hsed_parseh';

interface KpiItem {
  label: string;
  value: string;
  subtext: string;
  tone: 'sky' | 'emerald' | 'amber' | 'rose';
}

interface TableColumn {
  key: string;
  label: string;
}

interface ScenarioConfig {
  id: ScenarioId;
  shortTitle: string;
  fullTitle: string;
  unitLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  inputPreview: string;
  beforeTime: string;
  afterTime: string;
  timeSavedLabel: string;
  kpis: KpiItem[];
  tableTitle: string;
  tableAlertBanner?: string;
  columns: TableColumn[];
  rows: Array<Record<string, string>>;
  draftRecipient: string;
  draftText: string;
  webhookJson: string;
}

const PIPELINE_STAGES = [
  'خوانش ساختاریافته داده (پارسر دقیق بدون خطا)',
  'مغایرت‌گیری، محاسبه شاخص‌ها و ردیابی سند مبدأ',
  'تحلیل مدیریتی و نگارش پیش‌نویس استاندارد',
  'توقف در دروازه تأیید انسانی (Human-in-the-Loop)',
] as const;

const SCENARIOS: ScenarioConfig[] = [
  {
    id: 'finance_tadbir',
    shortTitle: 'مالی و حسابداری (تدبیر)',
    fullTitle: 'مدیر مالی و حسابداری — گزارش روزانه «تدبیر» و پایش مالیاتی',
    unitLabel: 'واحد مالی و حسابداری',
    icon: FileSpreadsheet,
    inputPreview: 'خروجی اکسل روزانه تدبیر (۴۸۲ ردیف سند) + جدول صورت‌حساب‌ها',
    beforeTime: '۶۰ دقیقه',
    afterTime: '۵ ثانیه',
    timeSavedLabel: 'صرفه‌جویی ۹۹٪ زمان',
    kpis: [
      {
        label: 'موجودی نقدینگی روز (تجمیعی حساب‌ها)',
        value: '۱۸۴٫۶ میلیارد ریال',
        subtext: 'تطبیق‌شده با مانده دفتر کل تدبیر',
        tone: 'emerald',
      },
      {
        label: 'مطالبات سررسیدگذشته (>۳۰ روز)',
        value: '۴۲٫۳ میلیارد ریال',
        subtext: 'متعلق به ۶ خط کشتیرانی و صاحب کالا (کدگذاری‌شده)',
        tone: 'amber',
      },
      {
        label: 'تعداد مغایرت کشف‌شده',
        value: '۳ مورد قطعی',
        subtext: 'با ارجاع دقیق به شماره سند و ردیف فایل مبدأ',
        tone: 'rose',
      },
    ],
    tableTitle: 'جدول مغایرت‌های کشف‌شده با ردپای ممیزی (Audit Trail)',
    columns: [
      { key: 'docNo', label: 'شماره سند تدبیر' },
      { key: 'desc', label: 'شرح مغایرت' },
      { key: 'diff', label: 'مبلغ اختلاف' },
      { key: 'sourceRow', label: 'ردیف فایل مبدأ' },
      { key: 'action', label: 'وضعیت پیشنهادی' },
    ],
    rows: [
      {
        docNo: 'TDB-1405-8841',
        desc: 'تفاوت تعرفه انبارداری کانتینر یخچالی با صورت‌حساب اسمارتک',
        diff: '۱۴۸٬۵۰۰٬۰۰۰ ریال',
        sourceRow: 'ردیف ۱۱۴ (شیت اسناد)',
        action: 'بررسی توسط رئیس حسابداری و صدور سند اصلاحی',
      },
      {
        docNo: 'TDB-1405-8902',
        desc: 'ثبت تکراری پیش‌پرداخت پیمانکار تخلیه و بارگیری (کد VND-019)',
        diff: '۳۲۰٬۰۰۰٬۰۰۰ ریال',
        sourceRow: 'ردیف ۲۶۷ (شیت اسناد)',
        action: 'تعلیق پرداخت تا تأیید واحد مالی و اموال',
      },
      {
        docNo: 'TDB-1405-8955',
        desc: 'عدم انطباق نرخ ارزش افزوده در فاکتور خدمات جانبی بندری',
        diff: '۶۴٬۲۰۰٬۰۰۰ ریال',
        sourceRow: 'ردیف ۴۱۱ (جدول صورت‌حساب)',
        action: 'اصلاح پیش از ارسال به سامانه مودیان مالیاتی',
      },
    ],
    draftRecipient: 'معاونت مالی و منابع انسانی',
    draftText: `به: معاونت محترم مالی و منابع انسانی شرکت خدمات دریایی و بندری سی‌دلف
موضوع: خلاصه گزارش روزانه نقدینگی، مطالبات و مغایرت‌های سامانه تدبیر

با سلام و احترام؛
در پردازش ساختاریافته ۴۸۲ ردیف سند روزانه سامانه تدبیر (ناشناس‌سازی‌شده) موارد کلیدی زیر جهت استحضار و دستور مقتضی تقدیم می‌گردد:
۱. موجودی نقدینگی کل حساب‌های عملیاتی در پایان روز کاری معادل ۱۸۴٫۶ میلیارد ریال است.
۲. مجموع مطالبات سررسیدگذشته بیش از ۳۰ روز معادل ۴۲٫۳ میلیارد ریال برآورد شد که پیگیری وصول برای ۶ کد مشتری اولویت‌دار پیشنهاد می‌گردد.
۳. تعداد ۳ فقره مغایرت قطعی (اسناد TDB-1405-8841، TDB-1405-8902 و TDB-1405-8955) با مجموع اختلاف ۵۳۲٫۷ میلیون ریال شناسایی و جهت بررسی تخصصی رئیس حسابداری نشانه‌گذاری شده است.

یادآوری کنترلی: تمامی محاسبات عددی توسط پارسر کدنویسی دقیق استخراج و پیش از ثبت نهایی منوط به تأیید مدیر امور مالی می‌باشد.`,
    webhookJson: `{
  "workspace": "seadulf-nexus",
  "channel_id": "fin-daily-brief-rbac",
  "source_system": "tadbir_offline_xlsx_masked",
  "parser_engine": "deterministic-xlsx-v1",
  "records_processed": 482,
  "kpi_summary": {
    "daily_liquidity_irr": 184600000000,
    "overdue_receivables_irr": 42300000000,
    "discrepancies_count": 3
  },
  "human_in_the_loop": {
    "required": true,
    "approver_role": "finance_manager",
    "audit_trail_rows": [114, 267, 411]
  }
}`,
  },
  {
    id: 'ops_smartec',
    shortTitle: 'عملیات و سایت یخچالی (اسمارتک)',
    fullTitle: 'عملیات، اتاق کنترل، سایت یخچالی و کانتینر خالی — گزارش شیفت «اسمارتک»',
    unitLabel: 'معاونت عملیات، اتاق کنترل و سایت یخچالی',
    icon: Thermometer,
    inputPreview: 'خروجی شیفت سامانه اسمارتک (SMARTEC) + لاگ دمای سایت یخچالی',
    beforeTime: '۴۵ دقیقه',
    afterTime: '۴ ثانیه',
    timeSavedLabel: 'صرفه‌جویی ۹۸٪ زمان',
    kpis: [
      {
        label: 'کل ورود/خروج کانتینر (پر و خالی)',
        value: '۶۱۸ دستگاه (TEU)',
        subtext: '۳۹۴ پر + ۲۲۴ خالی ثبت‌شده در شیفت',
        tone: 'sky',
      },
      {
        label: 'میانگین توقف و صف گیت هوشمند',
        value: '۱۸٫۴ دقیقه',
        subtext: 'تراکم موضعی در بلوک B4 و لاین خروجی ۲',
        tone: 'amber',
      },
      {
        label: 'وضعیت کانتینرهای یخچالی فعال',
        value: '۱۴۲ متصل · ۲ هشدار دما',
        subtext: 'نیاز به بازدید میدانی فوری تکنسین سایت یخچالی',
        tone: 'rose',
      },
    ],
    tableTitle: 'هشدار فوری نوسان دما در سایت یخچالی و گلوگاه‌های بلوک دپو',
    tableAlertBanner:
      'هشدار فوری نوسان دما در سایت یخچالی: ۲ کانتینر خارج از بازه مجاز دمایی شناسایی شد؛ اعزام فوری اپراتور الزامی است.',
    columns: [
      { key: 'containerId', label: 'شماره کانتینر / بلوک' },
      { key: 'currentTemp', label: 'دمای فعلی ثبت‌شده' },
      { key: 'targetTemp', label: 'دمای هدف مجاز' },
      { key: 'deviation', label: 'میزان انحراف / گلوگاه' },
      { key: 'fieldCheck', label: 'اقدام میدانی فوری' },
    ],
    rows: [
      {
        containerId: 'MSKU-482910-4 (سایت یخچالی - ردیف R2)',
        currentTemp: '۱۴٫۲- درجه سانتی‌گراد',
        targetTemp: '۱۸٫۰- درجه سانتی‌گراد',
        deviation: '+۳٫۸ درجه (بحرانی)',
        fieldCheck: 'بررسی فوری کمپرسور و اتصال پریز برق ۲۴B توسط تیم یخچالی',
      },
      {
        containerId: 'CMAU-771204-9 (سایت یخچالی - ردیف R5)',
        currentTemp: '۶٫۵+ درجه سانتی‌گراد',
        targetTemp: '۲٫۰+ درجه سانتی‌گراد',
        deviation: '+۴٫۵ درجه (بحرانی)',
        fieldCheck: 'کنترل سنسور برد و ثبت گزارش اضطراری برای خط کشتیرانی',
      },
      {
        containerId: 'بلوک دپو B4 (پایانه کانتینر خالی)',
        currentTemp: 'اشغال ۹۱٪ ظرفیت',
        targetTemp: 'سقف بهینه ۷۵٪',
        deviation: 'افزایش ۱۱ دقیقه‌ای صف ریچ‌استکر',
        fieldCheck: 'هدایت پذیرش شیفت بعدی به بلوک E2 با هماهنگی اتاق کنترل',
      },
    ],
    draftRecipient: 'معاونت عملیات و اتاق کنترل',
    draftText: `به: معاونت محترم عملیات و اتاق کنترل و برنامه‌ریزی
موضوع: گزارش تحویل شیفت عملیات ترمینال (اسمارتک) و هشدار فوری سایت یخچالی

با سلام و احترام؛
خلاصه عملکرد شیفت پایان‌یافته بر اساس خروجی دقیق سامانه اسمارتک و لاگ دمای سایت یخچالی به شرح زیر است:
۱. حجم کل عملیات ورود و خروج معادل ۶۱۸ دستگاه (۳۹۴ کانتینر پر و ۲۲۴ کانتینر خالی) ثبت شد و میانگین زمان عبور از گیت هوشمند ۱۸٫۴ دقیقه بوده است.
۲. در پایش خودکار ۱۴۲ کانتینر یخچالی متصل به برق، ۲ مورد انحراف دمایی بحرانی برای کانتینرهای MSKU-482910-4 (+۳٫۸ درجه اختلاف) و CMAU-771204-9 (+۴٫۵ درجه اختلاف) کشف شد که اعزام فوری تیم فنی و سایت یخچالی ضروری است.
۳. بلوک B4 به اشغال ۹۱٪ رسیده است؛ انتقال مسیر پذیرش شیفت آینده به بلوک E2 پیشنهاد می‌گردد.

این گزارش آماده بررسی و تأیید سرپرست شیفت جهت ثبت رسمی در کارتابل نکسوس است.`,
    webhookJson: `{
  "workspace": "seadulf-nexus",
  "channel_id": "ops-reefer-alerts",
  "source_system": "smartec_shift_api",
  "shift_metrics": {
    "total_teu": 618,
    "smart_gate_avg_minutes": 18.4,
    "active_reefers": 142
  },
  "critical_reefer_alerts": [
    { "container": "MSKU-482910-4", "current_c": -14.2, "target_c": -18.0 },
    { "container": "CMAU-771204-9", "current_c": 6.5, "target_c": 2.0 }
  ],
  "human_in_the_loop": { "required": true, "approver_role": "shift_supervisor" }
}`,
  },
  {
    id: 'admin_kasra',
    shortTitle: 'اداری، آموزش و سرپرستان (کسرا)',
    fullTitle: 'امور اداری، آموزش و سرپرستان — نظام گزارش‌دهی ۶ لایه و سامانه «کسرا»',
    unitLabel: 'امور اداری، آموزش و سرپرستان واحدها',
    icon: Building2,
    inputPreview: 'گزارش هفتگی ۷ کارشناس واحد + خروجی اکسل تردد سامانه کسرا',
    beforeTime: '۹۰ دقیقه',
    afterTime: '۶ ثانیه',
    timeSavedLabel: 'صرفه‌جویی ۹۹٪ زمان',
    kpis: [
      {
        label: 'نرخ تکمیل گزارش‌های کارشناسی',
        value: '۷ از ۷ کارشناس (۱۰۰٪)',
        subtext: 'تجمیع‌شده از لایه ۱ به قالب مدیریتی لایه ۴',
        tone: 'emerald',
      },
      {
        label: 'مجموع اضافه‌کاری و تأخیر ماهانه',
        value: '۴۱۲ ساعت · ۱۱ مورد تأخیر',
        subtext: 'داده‌های کسرا پس از ناشناس‌سازی کد پرسنلی',
        tone: 'amber',
      },
      {
        label: 'مجوزهای تردد بندر در آستانه انقضا',
        value: '۳ مجوز (<۱۴ روز)',
        subtext: 'مربوط به تردد بندر شهید رجایی و قشم',
        tone: 'rose',
      },
    ],
    tableTitle: 'تجمیع دستاوردهای هفتگی، انحرافات تردد کسرا و هشدار تمدید مجوز بندر',
    columns: [
      { key: 'axis', label: 'محور پایش' },
      { key: 'unit', label: 'واحد / بخش مرتبط' },
      { key: 'finding', label: 'یافته تجمیعی دقیق' },
      { key: 'status', label: 'اولویت اقدام' },
    ],
    rows: [
      {
        axis: 'مجوز تردد بندر شهید رجایی',
        unit: 'عملیات و امور اداری',
        finding: 'انقضای ۳ کارت تردد پرسنلی و خودرویی (کدهای EMP-104، EMP-119، VEH-22) در ۱۲ روز آینده',
        status: 'فوری — ارسال درخواست تمدید در پرتال اداره بنادر',
      },
      {
        axis: 'ناهنجاری اضافه‌کاری سامانه کسرا',
        unit: 'تیم شیفت گیت و محوطه',
        finding: 'افزایش ۲۴٪ اضافه‌کاری نسبت به سقف بودجه ماهانه در هفته سوم به دلیل ورود همزمان ۲ شناور',
        status: 'بررسی توازن شیفت با معاونت عملیات',
      },
      {
        axis: 'اثربخشی آموزش و بدو خدمت',
        unit: 'واحد آموزش',
        finding: 'تکمیل ۱۰۰٪ آموزش ایمنی بندری برای ۶ نیروی جدید و ثبت گواهینامه در پرونده آموزشی',
        status: 'تکمیل‌شده — آماده درج در گزارش مدیرعامل',
      },
    ],
    draftRecipient: 'مدیرعامل محترم شرکت خدمات دریایی و بندری سی‌دلف',
    draftText: `به: مدیرعامل محترم شرکت خدمات دریایی و بندری سی‌دلف
موضوع: خلاصه مدیریتی یک‌صفحه‌ای امور اداری، آموزش و پایش کارکرد (کسرا) — هفته جاری

با سلام و احترام؛
خلاصه تجمیعی گزارش ۷ کارشناس واحد (لایه ۱ تا لایه ۴ نظام گزارش‌دهی سی‌دلف) همراه با پایش خروجی ناشناس‌شده سامانه کسرا به استحضار می‌رسد:
۱. انضباط گزارش‌دهی: تمامی ۷ گزارش کارشناسی واحد در موعد مقرر دریافت و بدون نیاز به تایپ مجدد تجمیع گردید.
۲. پایش تردد و اضافه‌کاری: مجموع اضافه‌کاری ماهانه ۴۱۲ ساعت ثبت شد که افزایش ۲۴ درصدی آن در بخش شیفت محوطه نیازمند بازنگری شیفت‌بندی با معاونت عملیات است.
۳. هشدار پیشگیرانه مجوزها: ۳ فقره مجوز تردد بندر شهید رجایی طی ۱۲ روز آینده منقضی می‌شود؛ پرونده تمدید آماده اقدام اداری در سامانه اداره بنادر است.

جهت استحضار و صدور دستور در کارتابل نکسوس تقدیم می‌گردد.`,
    webhookJson: `{
  "workspace": "seadulf-nexus",
  "channel_id": "executive-6layer-digest",
  "source_systems": ["kasra_attendance_masked", "unit_weekly_reports"],
  "reporting_layer_transition": "L1_Experts -> L4_Manager -> L5_CEO",
  "port_permit_expiry_alerts": 3,
  "pii_masking_verified": true,
  "human_in_the_loop": { "required": true, "approver_role": "admin_hr_manager" }
}`,
  },
  {
    id: 'hsed_parseh',
    shortTitle: 'ایمنی (HSED) و فنی (پارسه)',
    fullTitle: 'ایمنی (HSED) و فنی/ماشین‌آلات — چک‌لیست ایمنی و سوابق تعمیرات «پارسه»',
    unitLabel: 'واحد HSED و فنی و ماشین‌آلات',
    icon: Wrench,
    inputPreview: 'چک‌لیست بازرسی روزانه HSED (اسکله، محوطه، گیت) + خروجی درخواست کار پارسه',
    beforeTime: '۵۰ دقیقه',
    afterTime: '۵ ثانیه',
    timeSavedLabel: 'صرفه‌جویی ۹۹٪ زمان',
    kpis: [
      {
        label: 'عدم انطباق و شبه‌حادثه (Near-miss)',
        value: '۴ مورد ثبت‌شده',
        subtext: 'شامل ۲ مورد ریسک بالا در محوطه و سایت یخچالی',
        tone: 'rose',
      },
      {
        label: 'تجهیزات پرتکرار در خرابی پارسه',
        value: '۲ دستگاه بحرانی',
        subtext: 'ریچ‌استکر RS-04 و ژنراتور سایت یخچالی GEN-02',
        tone: 'amber',
      },
      {
        label: 'اقدامات اصلاحی CAPA باز',
        value: '۳ وظیفه آماده ثبت در نکسوس',
        subtext: 'تعیین واحد مسئول و مهلت دقیق پیگیری',
        tone: 'sky',
      },
    ],
    tableTitle: 'جدول اقدامات اصلاحی (CAPA) و وظایف آماده ثبت در ماژول وظایف نکسوس',
    columns: [
      { key: 'code', label: 'کد عدم انطباق / خرابی' },
      { key: 'risk', label: 'سطح ریسک' },
      { key: 'asset', label: 'تجهیزات / محل مرتبط' },
      { key: 'owner', label: 'واحد مسئول اقدام' },
      { key: 'deadline', label: 'مهلت پیشنهادی' },
    ],
    rows: [
      {
        code: 'CAPA-1405-41 / PRS-912',
        risk: 'بحرانی (قرمز)',
        asset: 'ریچ‌استکر RS-04 — نشتی مکرر شلنگ هیدرولیک (۳ بار در ماه)',
        owner: 'فنی و ماشین‌آلات + انبار قطعات',
        deadline: '۲۴ ساعت آینده (توقف موقت تا ایمن‌سازی)',
      },
      {
        code: 'CAPA-1405-42 / PRS-918',
        risk: 'بالا (نارنجی)',
        asset: 'ژنراتور سایت یخچالی GEN-02 — افت ولتاژ هنگام پیک مصرف',
        owner: 'فنی و ماشین‌آلات + مهندسی عمران و تأسیسات',
        deadline: '۴۸ ساعت آینده',
      },
      {
        code: 'HSED-NM-1405-19',
        risk: 'متوسط (کهربایی)',
        asset: 'گیت هوشمند لاین ۳ — کمبود نورپردازی و خط‌کشی عابر پیاده',
        owner: 'مهندسی عمران و تأسیسات',
        deadline: '۵ روز کاری',
      },
    ],
    draftRecipient: 'معاونت فنی و ماشین‌آلات و واحد HSED (ماژول وظایف نکسوس)',
    draftText: `وظایف آماده ثبت در ماژول وظایف نکسوس (تلفیق بازرسی HSED و سوابق پارسه):

۱. [ریسک بحرانی] ریچ‌استکر RS-04 (کد پارسه PRS-912): به دلیل ۳ نوبت خرابی مشابه شلنگ هیدرولیک طی ۳۰ روز گذشته، تعویض کامل مجموعه شلنگ و بازبینی فشار پمپ توسط واحد فنی و ماشین‌آلات — مهلت: ۲۴ ساعت.
۲. [ریسک بالا] ژنراتور سایت یخچالی GEN-02 (کد پارسه PRS-918): بررسی رگولاتور ولتاژ و سرویس پیشگیرانه (PM) جهت پیشگیری از قطعی برق کانتینرهای یخچالی — مسئول: فنی و تأسیسات — مهلت: ۴۸ ساعت.
۳. [ریسک متوسط] شبه‌حادثه گیت هوشمند لاین ۳ (کد HSED-NM-1405-19): اصلاح روشنایی و خط‌کشی مسیر ایمن رانندگان — مسئول: مهندسی عمران و تأسیسات — مهلت: ۵ روز کاری.

تذکر الزامی: انتشار وظایف فوق در نکسوس منوط به تأیید انسانی مدیر HSED و معاونت فنی است.`,
    webhookJson: `{
  "workspace": "seadulf-nexus",
  "module": "nexus_tasks_capa",
  "source_systems": ["hsed_daily_checklist", "parseh_cmms_offline_xlsx"],
  "repeat_failure_assets": ["RS-04", "GEN-02"],
  "tasks_to_create": 3,
  "safety_policy": "human_signoff_mandatory",
  "human_in_the_loop": { "required": true, "approver_role": "hsed_manager" }
}`,
  },
];

const KPI_TONE_CLASSES: Record<KpiItem['tone'], string> = {
  sky: 'bg-sky-950/40 border-sky-500/30 text-sky-300',
  emerald: 'bg-emerald-950/35 border-emerald-500/30 text-emerald-300',
  amber: 'bg-amber-950/35 border-amber-500/30 text-amber-300',
  rose: 'bg-rose-950/35 border-rose-500/35 text-rose-300',
};

interface NexusMiniAppSimulatorProps {
  showTechnical: boolean;
}

const CLUSTER_TO_SCENARIO: Record<string, ScenarioId> = {
  blue: 'ops_smartec',
  green: 'finance_tadbir',
  orange: 'hsed_parseh',
  purple: 'admin_kasra',
  it: 'ops_smartec',
};

export const NexusMiniAppSimulator: React.FC<NexusMiniAppSimulatorProps> = ({ showTechnical }) => {
  const { currentUser, userCluster } = useLms();
  const { showToast } = useToast();

  const defaultScenarioId: ScenarioId = CLUSTER_TO_SCENARIO[userCluster.id] ?? 'finance_tadbir';
  const [selectedId, setSelectedId] = useState<ScenarioId>(defaultScenarioId);
  const [phase, setPhase] = useState<'idle' | 'running' | 'completed'>('idle');
  const [activeStageIdx, setActiveStageIdx] = useState<number>(-1);
  const [approvedByScenario, setApprovedByScenario] = useState<Record<string, string>>({});
  const [showWebhookCode, setShowWebhookCode] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    setSelectedId(CLUSTER_TO_SCENARIO[userCluster.id] ?? 'finance_tadbir');
  }, [userCluster.id]);

  const scenario = SCENARIOS.find((s) => s.id === selectedId) ?? SCENARIOS[0];
  const approvalStamp = approvedByScenario[scenario.id];

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleSelectScenario = (id: ScenarioId) => {
    clearTimers();
    setSelectedId(id);
    setPhase('idle');
    setActiveStageIdx(-1);
    setCopiedDraft(false);
  };

  const handleRunWorkflow = () => {
    clearTimers();
    setPhase('running');
    setActiveStageIdx(0);

    const stepDelays = [450, 900, 1350, 1800];
    stepDelays.forEach((delay, idx) => {
      const timerId = window.setTimeout(() => {
        if (idx < 3) {
          setActiveStageIdx(idx + 1);
        } else {
          setActiveStageIdx(3);
          setPhase('completed');
        }
      }, delay);
      timersRef.current.push(timerId);
    });
  };

  const handleReset = () => {
    clearTimers();
    setPhase('idle');
    setActiveStageIdx(-1);
  };

  const handleHumanApprove = () => {
    const approver = currentUser?.full_name ?? 'مدیر واحد';
    const timestamp = formatPersianDateTime(new Date().toISOString());
    const stamp = `تأییدشده توسط ${approver} در ${timestamp} — ثبت در Audit Trail`;
    setApprovedByScenario((prev) => ({ ...prev, [scenario.id]: stamp }));
    showToast('گزارش با امضای انسانی شما در کارتابل شبیه‌سازی‌شده نکسوس ثبت شد.', 'success');
  };

  const handleCopyDraft = async () => {
    const ok = await copyToClipboard(scenario.draftText);
    if (ok) {
      setCopiedDraft(true);
      showToast('متن پیش‌نویس گزارش در حافظه کپی شد.', 'success');
      window.setTimeout(() => setCopiedDraft(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      {/* 4 Scenario Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" role="tablist" aria-label="انتخاب سناریوی واقعی سی‌دلف">
        {SCENARIOS.map((item, idx) => {
          const Icon = item.icon;
          const isSelected = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectScenario(item.id)}
              className={`text-right rounded-xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                isSelected
                  ? 'bg-sky-500/15 border-sky-400 text-slate-50 shadow-md shadow-sky-950/60'
                  : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-sky-400 tabular-nums">
                  سناریو {toPersianDigits(idx + 1)}
                </span>
                <Icon className={`h-4 w-4 ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`} />
              </div>
              <p className="text-xs sm:text-sm font-bold leading-snug">{item.shortTitle}</p>
              <span className="text-[11px] text-emerald-400 font-medium tabular-nums">
                {item.beforeTime} ◀ {item.afterTime}
              </span>
            </button>
          );
        })}
      </div>

      {/* Realistic Simulated Nexus Embedded Workspace Window */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-950/90 overflow-hidden shadow-2xl shadow-slate-950/80">
        {/* Top Nexus Browser/App Bar */}
        <div className="bg-slate-900/95 border-b border-slate-800 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500/70" />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="font-bold text-sky-300 whitespace-nowrap">
                نکسوس سی‌دلف | میز کار هوشمند اختصاصی من
              </span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-slate-300 truncate">{scenario.unitLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 whitespace-nowrap shrink-0">
            <Lock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>محیط امن داخلی — بدون پیام‌رسان عمومی</span>
          </div>
        </div>

        {/* Workspace Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Scenario Header + Input + Before/After KPI + Run Action */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800/90">
            <div className="space-y-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-50 leading-relaxed">
                {scenario.fullTitle}
              </h3>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 text-cyan-300 font-medium">
                  <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
                  <span>ورودی: {scenario.inputPreview}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span>فرآیند دستی قبلی: {scenario.beforeTime}</span>
                </span>
                <span className="text-sky-400 font-bold" aria-hidden="true">
                  ◀
                </span>
                <span className="text-emerald-300 font-bold">
                  پردازش هوشمند: {scenario.afterTime} ({scenario.timeSavedLabel})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {phase === 'completed' && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold px-3.5 py-2.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>اجرای مجدد</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRunWorkflow}
                disabled={phase === 'running'}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-bold text-xs sm:text-sm px-5 py-2.5 transition-colors cursor-pointer whitespace-nowrap shadow-lg shadow-sky-500/20"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  {phase === 'running'
                    ? 'در حال پردازش ساختاریافته...'
                    : phase === 'completed'
                    ? 'اجرای دوباره گردش کار'
                    : 'اجرای خودکار گردش کار'}
                </span>
              </button>
            </div>
          </div>

          {/* 4-Stage Pipeline Tracker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PIPELINE_STAGES.map((stageLabel, idx) => {
              const isDone = phase === 'completed' || (phase === 'running' && activeStageIdx > idx);
              const isCurrent = phase === 'running' && activeStageIdx === idx;
              return (
                <div
                  key={stageLabel}
                  className={`rounded-xl border px-3.5 py-3 text-xs transition-all flex items-start gap-2.5 ${
                    isDone
                      ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-200'
                      : isCurrent
                      ? 'bg-sky-950/50 border-sky-400 text-sky-100'
                      : 'bg-slate-900/50 border-slate-800 text-slate-400'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                      isDone
                        ? 'bg-emerald-500 text-slate-950'
                        : isCurrent
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isDone ? '✓' : toPersianDigits(idx + 1)}
                  </span>
                  <span className="leading-relaxed font-medium">{stageLabel}</span>
                </div>
              );
            })}
          </div>

          {/* Idle State Prompt */}
          {phase === 'idle' && (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-7 text-center space-y-2.5">
              <p className="text-sm font-semibold text-slate-200">
                داده ناشناس‌شده این سناریو آماده پردازش است.
              </p>
              <p className="text-xs text-slate-400 max-w-xl mx-auto leading-relaxed">
                روی دکمه «اجرای خودکار گردش کار» کلیک کنید تا مراحل پارسر دقیق، محاسبه شاخص‌ها،
                نگارش پیش‌نویس استاندارد و توقف در دروازه تأیید انسانی را به‌صورت زنده مشاهده کنید.
              </p>
            </div>
          )}

          {/* Running State */}
          {phase === 'running' && (
            <div className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-7 text-center space-y-3">
              <div className="h-2 w-full max-w-md mx-auto rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-l from-cyan-400 to-sky-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (activeStageIdx + 1) * 25)}%` }}
                />
              </div>
              <p className="text-xs sm:text-sm font-semibold text-sky-200">
                مرحله {toPersianDigits(activeStageIdx + 1)} از ۴:{' '}
                {PIPELINE_STAGES[Math.max(0, activeStageIdx)]}
              </p>
            </div>
          )}

          {/* Completed Structured Output */}
          {phase === 'completed' && (
            <div className="space-y-5">
              {/* 3 KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {scenario.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className={`rounded-xl border p-4 space-y-1.5 ${KPI_TONE_CLASSES[kpi.tone]}`}
                  >
                    <p className="text-xs text-slate-300 font-medium">{kpi.label}</p>
                    <p className="text-base sm:text-lg font-extrabold tabular-nums">{kpi.value}</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{kpi.subtext}</p>
                  </div>
                ))}
              </div>

              {/* Optional High-Priority Alert Banner (Reefer) */}
              {scenario.tableAlertBanner && (
                <div className="rounded-xl bg-rose-950/50 border border-rose-500/45 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-rose-100">
                  <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <span className="font-semibold leading-relaxed">{scenario.tableAlertBanner}</span>
                </div>
              )}

              {/* Structured Table */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-100">
                    {scenario.tableTitle}
                  </h4>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {toPersianDigits(scenario.rows.length)} ردیف کلیدی
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400">
                        {scenario.columns.map((col) => (
                          <th key={col.key} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-slate-200 tabular-nums">
                      {scenario.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-800/35 transition-colors">
                          {scenario.columns.map((col, cIdx) => (
                            <td
                              key={col.key}
                              className={`px-3.5 py-3 leading-relaxed ${
                                cIdx === 0 ? 'font-bold text-sky-300 whitespace-nowrap' : ''
                              }`}
                            >
                              {row[col.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Ready-to-Review Executive Draft + Copy + Human-in-the-Loop Gate */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
                  <div className="space-y-0.5">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-100">
                      پیش‌نویس آماده بازبینی خطاب به: {scenario.draftRecipient}
                    </h4>
                    <p className="text-[11px] text-amber-300/90">
                      وضعیت: متوقف در دروازه تأیید انسانی — تا پیش از کلیک شما هیچ گزارشی ارسال نمی‌شود.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyDraft}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:border-sky-400/60 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedDraft ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">کپی شد</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-sky-400" />
                        <span>کپی متن گزارش</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-200 leading-7 bg-slate-950/75 border border-slate-800/80 rounded-xl p-4">
                  {scenario.draftText}
                </pre>

                {/* Human-in-the-Loop Sign-Off */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  {approvalStamp ? (
                    <div className="flex items-start gap-2 rounded-xl bg-emerald-950/45 border border-emerald-500/45 px-4 py-2.5 text-xs text-emerald-200 flex-1">
                      <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="font-semibold leading-relaxed">{approvalStamp}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 flex items-center gap-1.5">
                      <UserCheck className="h-4 w-4 text-amber-400 shrink-0" />
                      <span>مسئولیت تأیید نهایی و ثبت در نکسوس همواره بر عهده مدیر واحد است.</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleHumanApprove}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      approvalStamp
                        ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {approvalStamp
                        ? 'ثبت تأیید مجدد در Audit Trail'
                        : 'تأیید انسانی و ثبت در کارتابل نکسوس (شبیه‌سازی)'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Technical Mode Collapsible JSON / Webhook Payload */}
              {showTechnical && (
                <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/20 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowWebhookCode((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-2 px-4 py-3 text-xs font-bold text-cyan-300 hover:bg-cyan-950/35 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-cyan-400" />
                      <span>مشاهده خروجی JSON و ساختار Webhook اتصال به نکسوس</span>
                    </span>
                    {showWebhookCode ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                  {showWebhookCode && (
                    <div className="border-t border-cyan-500/25 p-4 bg-slate-950/90 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span>POST https://nexus.seadulf.local/api/v1/webhooks/executive-cards</span>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await copyToClipboard(scenario.webhookJson);
                            if (ok) showToast('ساختار JSON در حافظه کپی شد.', 'success');
                          }}
                          className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>کپی JSON</span>
                        </button>
                      </div>
                      <pre
                        dir="ltr"
                        className="text-left text-[11px] sm:text-xs font-mono text-cyan-100/90 overflow-x-auto leading-relaxed"
                      >
                        <code>{scenario.webhookJson}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
