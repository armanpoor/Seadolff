import type {
  AnnouncementRecord,
  AssignmentRecord,
  AttendanceRecord,
  BottleneckRecord,
  ClusterId,
  CourseVisibilityConfig,
  DemoAccountPreset,
  DiscussionRecord,
  FileViewRecord,
  ItOrderCanvasRecord,
  ModuleProgressRecord,
  OrganizationalUnit,
  QuizAttemptRecord,
  QuizQuestionRecord,
  SessionFileRecord,
  SessionRecord,
  SessionTimeLogRecord,
  SoftwareClusterConfig,
  SoftwareSystem,
  TrainingDayConfig,
  UserRecord,
} from '../types/lms';

export const COURSE_INFO = {
  courseTitle: 'هوش مصنوعی کاربردی و بهره‌وری هوشمند ویژه مدیران میانی سی‌دلف',
  shortTitle: 'سامانه هوش مصنوعی مدیران سی‌دلف',
  organizerAndInstructor: 'آکادمی مهارتی اپسیلون — با تدریس مهندس حسین آرمان‌پور',
  organizerShort: 'آکادمی مهارتی اپسیلون',
  instructorName: 'مهندس حسین آرمان‌پور',
  supporter: 'با حمایت پارک علم و فناوری هرمزگان',
  supporterShort: 'پارک علم و فناوری هرمزگان',
  client: 'شرکت خدمات دریایی و بندری سی‌دلف',
  clientLocation: 'منطقه ویژه اقتصادی بندر شهید رجایی بندرعباس و بندر بین‌المللی کاوه قشم',
  durationLabel: '۱۲ ساعت کارگاهی (۴ روز آموزشی — ۸ جلسه)',
  philosophy:
    '۱۰۰٪ عملیاتی، ضدکسالت و ویژه مدیران میانی (سطح ۳ — بدون برنامه‌نویسی و بدون پیچیدگی فنی)؛ ساختاریافته در ۴ میز خوشه‌ای نرم‌افزاری، با محوریت امنیت داده و ناشناس‌سازی ۶۰ ثانیه‌ای، مکاتبات و صوت جلسات، تفکیک محاسبات قطعی Excel از تحلیل متنی LLM، گزارش‌دهی ۶ لایه، دستیار دانش واحد و تکمیل بوم سفارش ابزار به واحد IT متصل به میز کار رسمی نکسوس (Nexus).',
  instructorPasswordGate: 'seadulf1405',
  defaultManagerPassword: 'Seadulf@1405',
} as const;

export const DEFAULT_LOGOS = {
  seadulf: '/logos/seadulf.jpg',
  epsilon: '/logos/epsilon.jpg',
  hormozganStp: '/logos/hormozgan-stp.jpg',
} as const;

export const CORE_CLUSTER_IDS = ['blue', 'green', 'orange', 'purple'] as const;

export const SOFTWARE_CLUSTERS: SoftwareClusterConfig[] = [
  {
    id: 'blue',
    name: 'خوشه آبی · عملیات بندری و اسمارتک',
    shortLabel: 'میز آبی',
    shortTitle: 'میز آبی • عملیات و اسمارتک',
    badgeText: 'میز آبی • عملیات و اسمارتک',
    colorHex: '#38BDF8',
    hexColor: '#38BDF8',
    dotClass: 'bg-sky-400',
    badgeClass: 'bg-sky-500/12 text-sky-300 border-sky-400/35',
    bgTintClass: 'bg-sky-500/12',
    textClass: 'text-sky-300',
    borderClass: 'border-sky-500/35',
    surfaceClass: 'bg-sky-950/20',
    systemsSummary: 'اسمارتک (SMARTEC)، سامانه‌های تحت وب اداره بنادر، Outlook، نکسوس',
    softwareIds: ['smartec', 'ports_web', 'office_automation', 'nexus', 'ms_office'],
    description:
      'معاونت عملیات، اتاق کنترل و برنامه‌ریزی، پایانه کانتینر خالی، سایت یخچالی، انبار CFS، خدمات اسنادی، کشتیرانی و خسارت کانتینر.',
  },
  {
    id: 'green',
    name: 'خوشه سبز · مالی، بازرگانی و تدبیر',
    shortLabel: 'میز سبز',
    shortTitle: 'میز سبز • مالی و تدبیر',
    badgeText: 'میز سبز • مالی و تدبیر',
    colorHex: '#10B981',
    hexColor: '#10B981',
    dotClass: 'bg-emerald-400',
    badgeClass: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/35',
    bgTintClass: 'bg-emerald-500/12',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/35',
    surfaceClass: 'bg-emerald-950/20',
    systemsSummary: 'تدبیر (آفلاین)، وب‌سایت‌های دارایی/مالیاتی، سامانه‌های سوخت، Excel',
    softwareIds: ['tadbir', 'tax_web', 'fuel_permits_web', 'ms_office', 'nexus'],
    description:
      'معاونت مالی و منابع انسانی، مالی و حسابداری، اموال، سفارشات و انبار قطعات (شامل جایگاه سوخت).',
  },
  {
    id: 'orange',
    name: 'خوشه نارنجی · فنی، عمرانی و حفاظت',
    shortLabel: 'میز نارنجی',
    shortTitle: 'میز نارنجی • فنی و پارسه',
    badgeText: 'میز نارنجی • فنی و پارسه',
    colorHex: '#F59E0B',
    hexColor: '#F59E0B',
    dotClass: 'bg-amber-400',
    badgeClass: 'bg-amber-500/12 text-amber-300 border-amber-400/35',
    bgTintClass: 'bg-amber-500/12',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/35',
    surfaceClass: 'bg-amber-950/20',
    systemsSummary: 'پارسه (آفلاین)، اتوکد (خروجی PDF/جدول)، Axxon-net (صرفاً متنی)، Office',
    softwareIds: ['parseh', 'autocad', 'axxon_net', 'ms_office', 'nexus'],
    description:
      'معاونت فنی و ماشین‌آلات، فنی و ماشین‌آلات، مهندسی عمران و تأسیسات و حفاظت.',
  },
  {
    id: 'purple',
    name: 'خوشه بنفش · اداری، مقررات، HSED و مدیریت',
    shortLabel: 'میز بنفش',
    shortTitle: 'میز بنفش • اداری، HSED و مدیریت',
    badgeText: 'میز بنفش • اداری، HSED و مدیریت',
    colorHex: '#A855F7',
    hexColor: '#A855F7',
    dotClass: 'bg-purple-400',
    badgeClass: 'bg-purple-500/12 text-purple-300 border-purple-400/35',
    bgTintClass: 'bg-purple-500/12',
    textClass: 'text-purple-300',
    borderClass: 'border-purple-500/35',
    surfaceClass: 'bg-purple-950/20',
    systemsSummary: 'کسرا، کارگزینی، نرم‌افزار حقوقی، اتوماسیون اداری، نکسوس، مجوز تردد',
    softwareIds: ['kasra', 'hr_payroll', 'legal_sw', 'office_automation', 'nexus', 'fuel_permits_web', 'ms_office'],
    description:
      'حوزه مدیریت و هیئت‌مدیره، HSED، امور اداری، آموزش، امور قراردادها، امور عمومی و بیمه‌ای و روابط عمومی.',
  },
  {
    id: 'it',
    name: 'همکار فنی و امنیتی · فناوری اطلاعات (IT)',
    shortLabel: 'همکار IT',
    shortTitle: 'همکار فنی • واحد IT و نکسوس',
    badgeText: 'همکار فنی • واحد IT و نکسوس',
    colorHex: '#22D3EE',
    hexColor: '#22D3EE',
    dotClass: 'bg-cyan-400',
    badgeClass: 'bg-cyan-500/12 text-cyan-300 border-cyan-400/35',
    bgTintClass: 'bg-cyan-500/12',
    textClass: 'text-cyan-300',
    borderClass: 'border-cyan-500/35',
    surfaceClass: 'bg-cyan-950/20',
    systemsSummary: 'تمامی ۱۴ سامانه، API / Webhook، امنیت اطلاعات و استقرار روی نکسوس',
    softwareIds: ['nexus', 'smartec', 'kasra', 'office_automation', 'tadbir', 'parseh', 'axxon_net', 'ms_office'],
    description:
      'واحد فناوری اطلاعات (IT) به‌عنوان شریک فنی، امنیتی و مجری استقرار ابزارهای درخواستی ۴ میز خوشه‌ای روی نکسوس.',
  },
];

export const CLUSTER_MAP: Record<ClusterId, SoftwareClusterConfig> = Object.fromEntries(
  SOFTWARE_CLUSTERS.map((c) => [c.id, c])
) as Record<ClusterId, SoftwareClusterConfig>;

export const TRAINING_DAYS: TrainingDayConfig[] = [
  {
    dayNumber: 1,
    label: 'روز اول',
    title: 'شروع امن، مکاتبات حرفه‌ای و گزارش‌نویسی بدون خطا',
    subtitle: 'آشنایی با خطوط قرمز امنیتی، ناشناس‌سازی ۶۰ ثانیه‌ای، فرمول R-C-T-F و مکاتبات ۴ میز خوشه‌ای',
    sessionNumbers: [1, 2],
  },
  {
    dayNumber: 2,
    label: 'روز دوم',
    title: 'هوش مصنوعی برای صوت جلسات، PDFهای بلند و عکس اسناد',
    subtitle: 'تبدیل ویس جلسات به صورت‌جلسه و وظایف نکسوس + استخراج دقیق داده از PDF و عکس اسناد',
    sessionNumbers: [3, 4],
  },
  {
    dayNumber: 3,
    label: 'روز سوم',
    title: 'اکسل بدون توهم و گزارش‌دهی ۶ لایه مدیریتی',
    subtitle: 'مغایرت‌گیری دقیق با فرمول قطعی Excel + ترجمه عمودی و تولید اسلایدهای تصمیم‌محور',
    sessionNumbers: [5, 6],
  },
  {
    dayNumber: 4,
    label: 'روز چهارم',
    title: 'دستیار دانش واحد، هدایت تیم و بوم سفارش ابزار به IT',
    subtitle: 'ساخت دستیار پاسخگوی آیین‌نامه‌ها بدون توهم + معرفی سفیر AI واحد و ثبت بوم سفارش به IT',
    sessionNumbers: [7, 8],
  },
];

export const DEFAULT_VISIBILITY_CONFIG: CourseVisibilityConfig = {
  session_visibility: {
    1: 'visible',
    2: 'visible',
    3: 'hidden',
    4: 'hidden',
    5: 'hidden',
    6: 'hidden',
    7: 'hidden',
    8: 'hidden',
  },
  feature_visibility: {
    show_assignment_tab: false,
    show_discussions_tab: false,
    show_phase0_checklist: true,
  },
};

export const SOFTWARE_SYSTEMS: SoftwareSystem[] = [
  {
    id: 'nexus',
    name: 'نکسوس',
    englishName: 'Nexus',
    category: 'online',
    integrationPattern: 'API / Webhook / ربات سازمانی (توسط واحد IT)',
    description:
      'تنها بستر رسمی و مجاز ارتباطات، گروه‌ها، وظایف و اشتراک فایل در سی‌دلف؛ استفاده از پیام‌رسان‌های عمومی برای داده‌های سازمانی اکیداً ممنوع است.',
    securityNote: 'تنها کانال مجاز استقرار نهایی ابزارها و ارسال گزارش‌های مدیران.',
  },
  {
    id: 'smartec',
    name: 'اسمارتک',
    englishName: 'SMARTEC',
    category: 'online',
    integrationPattern: 'API خواندنی (توسط IT) / خروجی اکسل ساختاریافته',
    description: 'سامانه تحت وب عملیات ترمینال کانتینری، دپو، گیت و جابه‌جایی کانتینر.',
    securityNote: 'اتصال مستقیم تنها از طریق واحد IT و کنترل دسترسی نقش‌محور (RBAC).',
  },
  {
    id: 'kasra',
    name: 'سامانه حضور و غیاب کسرا',
    englishName: 'Kasra Attendance',
    category: 'online',
    integrationPattern: 'وب‌سرویس داخلی / خروجی اکسل تردد و اضافه‌کار',
    description: 'سامانه تحت وب ثبت تردد، شیفت‌های عملیاتی، مرخصی و اضافه‌کار پرسنل.',
    securityNote: 'پیش از تحلیل، کد ملی، نام فرد و شماره پرسنلی باید ناشناس‌سازی (Mask) شود.',
  },
  {
    id: 'office_automation',
    name: 'اتوماسیون اداری و Outlook',
    englishName: 'Office Automation & Outlook',
    category: 'online',
    integrationPattern: 'خروجی مکاتبات، پیش‌نویس استاندارد و ایمیل سازمانی',
    description: 'بستر مکاتبات رسمی، ابلاغیه‌ها، پیگیری نامه‌ها و ایمیل سازمانی.',
    securityNote: 'پیش از نگارش پیش‌نویس در ابزارهای ابری، نام طرفین و ارقام محرمانه کدگذاری شوند.',
  },
  {
    id: 'ports_web',
    name: 'سامانه‌های تحت وب اداره بنادر',
    englishName: 'PMO Port Portals',
    category: 'online',
    integrationPattern: 'دریافت گزارش‌های رسمی و تطبیق ساختاریافته در اکسل',
    description: 'پرتال‌های عملیاتی و مجوزهای سازمان بنادر و دریانوردی در بندر شهید رجایی و کاوه.',
    securityNote: 'تطبیق داده‌ها با اسناد داخلی صرفاً روی فایل‌های ناشناس‌شده انجام شود.',
  },
  {
    id: 'tax_web',
    name: 'وب‌سایت‌های دارایی و مالیاتی',
    englishName: 'Tax & Treasury Portals',
    category: 'online',
    integrationPattern: 'خروجی صورت‌حساب و گزارش‌های قانونی جهت تطبیق با فرمول اکسل',
    description: 'سامانه مودیان، ارزش افزوده، اظهارنامه و تکالیف مالیاتی شرکت.',
    securityNote: 'محاسبات مالیاتی هرگز به حدس متنی LLM سپرده نشود؛ صرفاً فرمول قطعی اکسل.',
  },
  {
    id: 'fuel_permits_web',
    name: 'وب‌سایت‌های سوخت و مجوزها',
    englishName: 'Fuel & Permits Portals',
    category: 'online',
    integrationPattern: 'پایش سهمیه و گزارش دوره‌ای مصرف و مجوز تردد',
    description: 'سامانه‌های تخصیص سوخت تجهیزات بندری و صدور مجوزهای تردد و بهره‌برداری.',
    securityNote: 'مغایرت‌گیری مصرف سوخت با ساعت کارکرد تجهیزات از طریق فرمول دقیق اکسل.',
  },
  {
    id: 'tadbir',
    name: 'تدبیر',
    englishName: 'Tadbir ERP',
    category: 'offline',
    integrationPattern: 'الگوی امن آفلاین: بارگذاری خروجی اکسل/PDF ناشناس‌شده بدون اتصال دیتابیس به اینترنت',
    description: 'سامانه ویندوزی و آفلاین مالی، حسابداری، اموال، سفارشات و انبار قطعات.',
    securityNote: 'پایگاه داده تدبیر هرگز نباید به اینترنت متصل شود؛ تحلیل صرفاً روی خروجی اکسل کدگذاری‌شده.',
  },
  {
    id: 'parseh',
    name: 'پارسه',
    englishName: 'Parseh CMMS',
    category: 'offline',
    integrationPattern: 'الگوی امن آفلاین: تحلیل خروجی اکسل سوابق نت و خرابی تجهیزات',
    description: 'سامانه آفلاین نگهداری و تعمیرات (نت) فنی و ماشین‌آلات کانتینری و بندری.',
    securityNote: 'خروجی اکسل سوابق خرابی برای تحلیل روند خرابی و برنامه‌ریزی پیشگیرانه استفاده می‌شود.',
  },
  {
    id: 'axxon_net',
    name: 'Axxon-net',
    englishName: 'Axxon-net VMS',
    category: 'offline',
    integrationPattern: 'الگوی امن آفلاین: صرفاً تحلیل گزارش وقایع متنی بدون خروج هیچ تصویر حفاظتی',
    description: 'سامانه آفلاین مانیتورینگ حفاظتی، پایش دوربین‌های مداربسته و ثبت وقایع محوطه.',
    securityNote: 'خط قرمز مطلق: تصاویر و ویدیوهای دوربین‌های Axxon-net تحت هیچ شرایطی نباید در ابزارهای ابری بارگذاری شوند.',
  },
  {
    id: 'hr_payroll',
    name: 'سامانه کارگزینی',
    englishName: 'HR & Personnel System',
    category: 'offline',
    integrationPattern: 'الگوی امن آفلاین: آمارهای تجمیعی و ناشناس‌شده منابع انسانی',
    description: 'مدیریت پرونده پرسنلی، احکام کارگزینی، سوابق شغلی و ساختار سازمانی.',
    securityNote: 'داده‌های هویتی و حقوقی پرسنل جزو خطوط قرمز محرمانگی سی‌دلف است.',
  },
  {
    id: 'legal_sw',
    name: 'نرم‌افزار حقوقی',
    englishName: 'Legal & Contracts Software',
    category: 'offline',
    integrationPattern: 'الگوی امن آفلاین: تحلیل بندهای قراردادی پس از حذف نام طرفین و مبالغ حساس',
    description: 'ثبت، پیگیری دعاوی، آرشیو قراردادها، سررسیدها و تعهدات حقوقی.',
    securityNote: 'پیش از بررسی ریسک قراردادی، اسامی اشخاص و شماره قراردادها به کد جایگزین تبدیل شوند.',
  },
  {
    id: 'autocad',
    name: 'اتوکد',
    englishName: 'AutoCAD',
    category: 'offline',
    integrationPattern: 'الگوی امن آفلاین: تحلیل جدول متره و خروجی PDF غیرمحرمانه',
    description: 'طراحی و مستندسازی نقشه‌های عمرانی، محوطه، سوله‌ها، کف‌سازی و تأسیسات.',
    securityNote: 'نقشه‌های حساس امنیتی و زیرساختی محوطه بندری خارج از بستر مجاز منتشر نشود.',
  },
  {
    id: 'ms_office',
    name: 'مجموعه Microsoft Office',
    englishName: 'Excel / Word / PowerPoint',
    category: 'offline',
    integrationPattern: 'تفکیک محاسبات دقیق فرمولی Excel از تحلیل و نگارش مدیریتی LLM',
    description: 'ابزار اصلی گزارش‌سازی، جداول عملیاتی، صورت‌جلسات و ارائه‌های مدیریتی.',
    securityNote: 'قلب گزارش‌دهی ۶ لایه سی‌دلف؛ محاسبات با فرمول قطعی Excel و نگارش با LLM.',
  },
];

export const ORG_UNITS: OrganizationalUnit[] = [
  {
    id: 'mgmt_board',
    name: 'حوزه مدیریت و هیئت‌مدیره',
    parentDivision: 'ارکان راهبردی شرکت',
    clusterId: 'purple',
    domain: 'سیاست‌گذاری، راهبری کلان و تصمیم‌گیری هیئت‌مدیره',
    keyDuties: [
      'تصویب برنامه‌های راهبردی و بودجه کلان شرکت در بندر شهید رجایی و بندر کاوه قشم',
      'پایش شاخص‌های کلیدی عملکرد (KPI) معاونت‌ها و طرح‌های توسعه پایانه‌ها',
      'هدایت تحول دیجیتال، حکمرانی داده و استقرار میز کار هوشمند مدیران در نکسوس',
    ],
    primaryOutputs: [
      'داشبورد خلاصه مدیریتی لایه ۵ و ۶ (مدیرعامل و هیئت‌مدیره)',
      'مصوبات هیئت‌مدیره و پیگیری اجرای تکالیف معاونت‌ها',
      'گزارش‌های راهبردی به سهامداران و سازمان بنادر',
    ],
    softwareIds: ['nexus', 'office_automation', 'ms_office'],
  },
  {
    id: 'ops_div',
    name: 'معاونت عملیات',
    parentDivision: 'حوزه مدیریت و هیئت‌مدیره',
    clusterId: 'blue',
    domain: 'راهبری یکپارچه عملیات کانتینری، گیت هوشمند و پایانه‌ها',
    keyDuties: [
      'هماهنگی کلان اتاق کنترل، پایانه خالی، سایت یخچالی، انبار CFS، کشتیرانی و خدمات اسنادی',
      'پایش بهره‌وری سامانه گیت هوشمند کانتینری و کاهش زمان توقف کامیون‌ها',
      'رفع گلوگاه‌های عملیاتی شیفت‌ها و تعامل مستقیم با سازمان بنادر و خطوط کشتیرانی',
    ],
    primaryOutputs: [
      'گزارش تجمیعی روزانه و هفتگی عملکرد پایانه‌ها',
      'تحلیل ظرفیت دپو، تخلیه و بارگیری و شاخص ماندگاری کانتینر',
      'برنامه‌های بهبود بهره‌وری عملیاتی',
    ],
    softwareIds: ['nexus', 'smartec', 'ports_web', 'office_automation', 'ms_office'],
  },
  {
    id: 'fin_hr_div',
    name: 'معاونت مالی و منابع انسانی',
    parentDivision: 'حوزه مدیریت و هیئت‌مدیره',
    clusterId: 'green',
    domain: 'مدیریت مالی، سرمایه انسانی، تدارکات و امور اداری',
    keyDuties: [
      'نظارت بر مالی و حسابداری، اموال و سفارشات، امور اداری، آموزش، امور عمومی و بیمه‌ای',
      'کنترل جریان نقدینگی، بودجه، وصول مطالبات و انضباط مالی قراردادها',
      'توسعه شایستگی‌های کارکنان و پایش هزینه‌های پرسنلی و عملیاتی',
    ],
    primaryOutputs: [
      'گزارش‌های تلفیقی مالی، بودجه و نقدینگی برای مدیرعامل',
      'شاخص‌های منابع انسانی، اضافه‌کار و اثربخشی آموزش',
      'تحلیل انحراف هزینه واحدها',
    ],
    softwareIds: ['nexus', 'tadbir', 'kasra', 'hr_payroll', 'tax_web', 'office_automation', 'ms_office'],
  },
  {
    id: 'tech_div',
    name: 'معاونت فنی و ماشین‌آلات',
    parentDivision: 'حوزه مدیریت و هیئت‌مدیره',
    clusterId: 'orange',
    domain: 'آماده‌به‌کاری تجهیزات استراتژیک، عمران و تعمیرات',
    keyDuties: [
      'راهبری واحد فنی و ماشین‌آلات، مهندسی عمران و تأسیسات و پشتیبانی فنی تجهیزات بندری',
      'افزایش ضریب آماده‌به‌کاری ریچ‌استاکر، امپتی‌هندلر، کشنده و ژنراتورها',
      'برنامه‌ریزی تعمیرات اساسی، نوسازی ناوگان و پروژه‌های توسعه زیرساخت محوطه',
    ],
    primaryOutputs: [
      'گزارش هفتگی آماده‌به‌کاری ناوگان و توقفات اضطراری',
      'برنامه نگهداری پیشگیرانه (PM) و بودجه قطعات یدکی',
      'گزارش پیشرفت پروژه‌های عمرانی و تأسیساتی',
    ],
    softwareIds: ['nexus', 'parseh', 'tadbir', 'autocad', 'fuel_permits_web', 'ms_office'],
  },
  {
    id: 'control_plan',
    name: 'اتاق کنترل و برنامه‌ریزی',
    parentDivision: 'معاونت عملیات',
    clusterId: 'blue',
    domain: 'برنامه‌ریزی ورود/خروج کانتینر، وضعیت دپو و زمان توقف',
    keyDuties: [
      'برنامه‌ریزی لحظه‌ای ورود و خروج کانتینرهای پر و خالی و تخصیص بلوک‌های دپو',
      'پایش زمان توقف (Dwell Time) کانتینر و مدیریت صف گیت هوشمند و تجهیزات جابه‌جایی',
      'ثبت و پایش گزارش‌های تحویل شیفت عملیات بندری',
    ],
    primaryOutputs: [
      'گزارش وضعیت لحظه‌ای دپو و ترافیک گیت هوشمند',
      'گزارش عملکرد شیفت‌ها و آمار جابه‌جایی روزانه (TEU)',
      'هشدارهای گلوگاه ترافیکی و توقف بیش از حد مجاز',
    ],
    softwareIds: ['nexus', 'smartec', 'ports_web', 'ms_office'],
  },
  {
    id: 'empty_terminal',
    name: 'پایانه کانتینر خالی',
    parentDivision: 'معاونت عملیات',
    clusterId: 'blue',
    domain: 'پذیرش، دپو، تفکیک سالم/آسیب‌دیده، شست‌وشو و تعمیر کانتینر خالی',
    keyDuties: [
      'پذیرش و تحویل کانتینرهای خالی خطوط کشتیرانی و چیدمان بهینه در محوطه',
      'تفکیک کانتینرهای سالم و آسیب‌دیده و هماهنگی عملیات شست‌وشو و تعمیر',
      'کنترل موجودی تفکیکی بر اساس خط کشتیرانی، سایز و وضعیت فنی',
    ],
    primaryOutputs: [
      'گزارش موجودی روزانه کانتینر خالی به تفکیک خط کشتیرانی',
      'آمار کانتینرهای در صف شست‌وشو، تعمیر و آماده بارگیری',
      'مغایرت‌گیری موجودی فیزیکی محوطه با سامانه اسمارتک',
    ],
    softwareIds: ['nexus', 'smartec', 'ms_office'],
  },
  {
    id: 'reefer_site',
    name: 'سایت یخچالی',
    parentDivision: 'معاونت عملیات',
    clusterId: 'blue',
    domain: 'پایش برق و دمای کانتینر یخچالی و سردخانه، موجودی و ماندگاری',
    keyDuties: [
      'پایش مستمر اتصال برق (Plug-in/Plug-out) و ثبت دمای دوره‌ای کانتینرهای یخچالی',
      'تشخیص فوری انحراف دمایی و اعلام اضطراری به تیم فنی برای جلوگیری از فساد کالا',
      'کنترل ظرفیت پریزهای برق، موجودی سردخانه و ماندگاری محموله‌های یخچالی',
    ],
    primaryOutputs: [
      'لاگ پایش دما و هشدارهای انحراف دمایی کانتینرهای یخچالی',
      'گزارش مصرف برق، ساعات اتصال و محاسبه تعرفه سرویس یخچالی',
      'گزارش موجودی و ماندگاری سایت یخچالی',
    ],
    softwareIds: ['nexus', 'smartec', 'ms_office'],
  },
  {
    id: 'cfs_warehouse',
    name: 'انبار CFS',
    parentDivision: 'معاونت عملیات',
    clusterId: 'blue',
    domain: 'دریافت/تحویل کالاهای وارداتی و صادراتی، جانمایی و مغایرت موجودی',
    keyDuties: [
      'تخلیه و بارگیری کالاهای خرده بار (LCL)، استریپ و استافینگ کانتینرهای وارداتی و صادراتی',
      'جانمایی دقیق محموله‌ها در انبار و کنترل موجودی فیزیکی با قبض انبار',
      'شناسایی، مستندسازی و پیگیری مغایرت‌های تعدادی یا وزنی محموله‌ها',
    ],
    primaryOutputs: [
      'گزارش ورود، خروج و موجودی روزانه انبار CFS',
      'صورت‌جلسات مغایرت موجودی و آسیب‌دیدگی محموله‌ها',
      'گزارش نرخ اشغال فضای انبار و ماندگاری کالاها',
    ],
    softwareIds: ['nexus', 'smartec', 'ports_web', 'ms_office'],
  },
  {
    id: 'doc_services',
    name: 'خدمات اسنادی',
    parentDivision: 'معاونت عملیات',
    clusterId: 'blue',
    domain: 'کنترل مدارک ارباب‌رجوع، ثبت اسناد کانتینر و مغایرت اسنادی و گمرکی',
    keyDuties: [
      'بررسی اصالت و تکمیل مدارک صاحبان کالا، ترخیص‌کاران و نمایندگان خطوط کشتیرانی',
      'ثبت دقیق اطلاعات بارنامه، ترخیصیه و مجوزهای خروج در سامانه‌های عملیاتی',
      'شناسایی و رفع مغایرت‌های اسنادی و گمرکی جهت جلوگیری از توقف خروج کانتینر',
    ],
    primaryOutputs: [
      'آمار پرونده‌های پذیرش‌شده و میانگین زمان صدور مجوز اسنادی',
      'گزارش پرتکرارترین مغایرت‌های اسنادی و گمرکی',
      'بایگانی دیجیتال اسناد ترخیص و تحویل',
    ],
    softwareIds: ['nexus', 'smartec', 'ports_web', 'office_automation', 'ms_office'],
  },
  {
    id: 'shipping',
    name: 'کشتیرانی',
    parentDivision: 'معاونت عملیات',
    clusterId: 'blue',
    domain: 'هماهنگی خطوط کشتیرانی، برنامه کشتی‌ها، ورود و خروج کانتینر',
    keyDuties: [
      'هماهنگی مستمر با خطوط کشتیرانی و نمایندگی‌ها در خصوص برنامه ورود و خروج شناورها',
      'دریافت و تطبیق مانیفست و لیست بارگیری/تخلیه (Load/Discharge List)',
      'پیگیری مطالبات عملیاتی و گزارش‌دهی وضعیت کانتینرهای هر خط کشتیرانی',
    ],
    primaryOutputs: [
      'برنامه هفتگی ورود کشتی‌ها و پیش‌بینی حجم ورود/خروج کانتینر',
      'گزارش عملکرد و مانده کانتینر به تفکیک خط کشتیرانی',
      'مکاتبات رسمی عملیاتی با خطوط کشتیرانی',
    ],
    softwareIds: ['nexus', 'smartec', 'ports_web', 'office_automation', 'ms_office'],
  },
  {
    id: 'hsed',
    name: 'ایمنی، بهداشت و محیط زیست (HSED)',
    parentDivision: 'حوزه مدیریت و هیئت‌مدیره',
    clusterId: 'purple',
    domain: 'ارزیابی ریسک، بازرسی روزانه، حوادث و شبه‌حوادث Near-miss و CAPA',
    keyDuties: [
      'انجام بازرسی‌های روزانه ایمنی محوطه، تجهیزات، سایت یخچالی و انبار CFS',
      'ثبت، ریشه‌یابی حوادث و شبه‌حوادث (Near-miss) و پیگیری اقدامات اصلاحی (CAPA)',
      'تدوین ارزیابی ریسک، مدیریت پسماند بندری و آمادگی واکنش در شرایط اضطراری',
    ],
    primaryOutputs: [
      'گزارش روزانه و ماهانه شاخص‌های ایمنی، Near-miss و وضعیت بستن CAPA',
      'چک‌لیست‌های بازرسی ایمنی تجهیزات و پیمانکاران',
      'ماتریس ارزیابی ریسک واحدها و گزارش انطباق با الزامات سازمان بنادر',
    ],
    softwareIds: ['nexus', 'office_automation', 'ports_web', 'ms_office'],
  },
  {
    id: 'tech_machinery',
    name: 'فنی و ماشین‌آلات',
    parentDivision: 'معاونت فنی و ماشین‌آلات',
    clusterId: 'orange',
    domain: 'تعمیرات پیشگیرانه/اضطراری تجهیزات کانتینری، قطعات و آماده‌به‌کاری',
    keyDuties: [
      'اجرای برنامه نگهداری پیشگیرانه (PM) و رفع سریع خرابی‌های اضطراری ماشین‌آلات سنگین',
      'ثبت دستورکارها، سوابق خرابی و مصرف قطعات در سامانه پارسه',
      'پایش مصرف سوخت، روغن و شاخص‌های آماده‌به‌کاری و میانگین زمان بین خرابی‌ها (MTBF)',
    ],
    primaryOutputs: [
      'گزارش روزانه وضعیت آماده‌به‌کاری تجهیزات و لیست دستگاه‌های در تعمیر',
      'تحلیل خرابی‌های پرتکرار و درخواست تأمین قطعات یدکی',
      'کارنامه نگهداری و تعمیرات هر دستگاه',
    ],
    softwareIds: ['nexus', 'parseh', 'fuel_permits_web', 'ms_office'],
  },
  {
    id: 'container_damage',
    name: 'خسارت کانتینر',
    parentDivision: 'معاونت عملیات',
    clusterId: 'blue',
    domain: 'بازدید بدنه، مستندسازی تصویری، تعیین مسئولیت و برآورد هزینه تعمیر',
    keyDuties: [
      'بازدید فنی بدنه، درب، کف و تجهیزات کانتینر در ورود و خروج (EIR)',
      'مستندسازی دقیق تصویری آسیب‌ها و تعیین مسئولیت خسارت (خط کشتیرانی، راننده یا عملیات)',
      'برآورد هزینه تعمیر طبق استاندارد IICL و پیگیری صدور صورت‌حساب خسارت',
    ],
    primaryOutputs: [
      'پرونده مستند خسارت کانتینر با برآورد هزینه تعمیر',
      'گزارش ماهانه روند خسارات به تفکیک علت و واحد مسئول',
      'مغایرت‌گیری برآورد خسارت با فاکتورهای تعمیرگاه',
    ],
    softwareIds: ['nexus', 'smartec', 'ms_office'],
  },
  {
    id: 'finance_acc',
    name: 'مالی و حسابداری',
    parentDivision: 'معاونت مالی و منابع انسانی',
    clusterId: 'green',
    domain: 'ثبت اسناد، صورت‌حساب، مطالبات، نقدینگی، بودجه و امور مالیاتی',
    keyDuties: [
      'ثبت اسناد حسابداری، صدور صورت‌حساب خدمات بندری و کنترل وصول مطالبات مشتریان',
      'مدیریت جریان نقدینگی، بودجه‌بندی، گزارش‌های فصلی و تکالیف قانونی مالیاتی',
      'مغایرت‌گیری دقیق داده‌های عملیاتی اسمارتک با اسناد مالی و حسابداری تدبیر',
    ],
    primaryOutputs: [
      'گزارش روزانه نقدینگی، سن مطالبات و جریان وجوه نقد',
      'صورت‌های مالی دوره‌ای و گزارش انحراف بودجه',
      'گزارش مغایرت صورت‌حساب‌های عملیاتی و مالیاتی',
    ],
    softwareIds: ['nexus', 'tadbir', 'tax_web', 'smartec', 'ms_office'],
  },
  {
    id: 'assets_proc',
    name: 'اموال، سفارشات و انبار قطعات',
    parentDivision: 'معاونت مالی و منابع انسانی',
    clusterId: 'green',
    domain: 'سفارشات، انبار قطعات یدکی، اموال و مدیریت جایگاه سوخت',
    keyDuties: [
      'تأمین به‌موقع قطعات یدکی، ملزومات عملیاتی و کنترل استعلام بها و خریدها',
      'کنترل موجودی انبار قطعات یدکی، نقطه سفارش، کدینگ کالا و اموال شرکت در تدبیر',
      'مدیریت جایگاه سوخت، کنترل حواله‌های سوخت و مغایرت‌گیری سهمیه و مصرف واقعی',
    ],
    primaryOutputs: [
      'گزارش موجودی بحرانی انبار قطعات و وضعیت سفارشات باز',
      'گزارش تطبیقی مصرف سوخت ناوگان و موجودی جایگاه',
      'فهرست اموال‌گردانی و ارزیابی تأمین‌کنندگان',
    ],
    softwareIds: ['nexus', 'tadbir', 'parseh', 'fuel_permits_web', 'ms_office'],
  },
  {
    id: 'admin_affairs',
    name: 'امور اداری',
    parentDivision: 'معاونت مالی و منابع انسانی',
    clusterId: 'purple',
    domain: 'مکاتبات، حضور و غیاب، مجوز تردد بندر شهید رجایی، سرویس ایاب‌وذهاب و پیمانکاران خدماتی',
    keyDuties: [
      'مدیریت کارکرد، حضور و غیاب و اضافه‌کار پرسنل در سامانه کسرا و سامانه کارگزینی',
      'پیگیری صدور و تمدید مجوزهای تردد پرسنل و خودروها در بندر شهید رجایی و قشم',
      'نظارت بر سرویس ایاب‌وذهاب، تغذیه و عملکرد پیمانکاران خدماتی و پشتیبانی',
    ],
    primaryOutputs: [
      'گزارش ماهانه کارکرد، مرخصی و اضافه‌کار به تفکیک واحد',
      'فهرست پایش سررسید مجوزهای تردد بندری',
      'گزارش ارزیابی پیمانکاران خدماتی و پشتیبانی',
    ],
    softwareIds: ['nexus', 'kasra', 'hr_payroll', 'office_automation', 'fuel_permits_web', 'ms_office'],
  },
  {
    id: 'training',
    name: 'آموزش',
    parentDivision: 'معاونت مالی و منابع انسانی',
    clusterId: 'purple',
    domain: 'نیازسنجی، تقویم آموزشی، آموزش بدو خدمت و HSE و ارزیابی اثربخشی',
    keyDuties: [
      'نیازسنجی آموزشی سالانه واحدها و تدوین تقویم دوره‌های تخصصی، مدیریتی و HSE',
      'برگزاری و ثبت سوابق آموزش بدو خدمت، گواهینامه‌های مهارتی و دوره‌های ایمنی بندری',
      'ارزیابی اثربخشی دوره‌ها و پیگیری تکمیل پرونده آموزشی کارکنان و مدیران',
    ],
    primaryOutputs: [
      'تقویم آموزشی، آمار نفر-ساعت آموزش و درصد تحقق برنامه',
      'کارنامه آموزشی پرسنل و گزارش انقضای گواهینامه‌های الزامی HSE',
      'گزارش ارزیابی اثربخشی دوره‌ها (از جمله دوره هوش مصنوعی مدیران)',
    ],
    softwareIds: ['nexus', 'hr_payroll', 'office_automation', 'ms_office'],
  },
  {
    id: 'it',
    name: 'فناوری اطلاعات (IT)',
    parentDivision: 'حوزه مدیریت و هیئت‌مدیره',
    clusterId: 'it',
    domain: 'زیرساخت، شبکه، امنیت، پشتیبانی سامانه‌ها، API، اتوماسیون و نکسوس',
    keyDuties: [
      'تأمین پایداری زیرساخت شبکه، سرورها، امنیت سایبری، پشتیبان‌گیری و کنترل دسترسی (RBAC)',
      'پشتیبانی سامانه‌های کلیدی (نکسوس، اسمارتک، تدبیر، پارسه، کسرا، گیت هوشمند)',
      'ارزیابی امنیتی، اعتبارسنجی بوم سفارش ابزار مدیران و استقرار امن روی نکسوس',
    ],
    primaryOutputs: [
      'گزارش پایداری سرویس‌ها، حوادث امنیتی و تیکت‌های پشتیبانی',
      'سند معماری، اولویت‌بندی صف بوم‌های سفارش و مجوز استقرار روی نکسوس',
      'پایش سیاست‌های حکمرانی داده و لاگ‌های ممیزی (Audit Trail)',
    ],
    softwareIds: ['nexus', 'smartec', 'kasra', 'office_automation', 'tadbir', 'parseh', 'axxon_net', 'ms_office'],
  },
  {
    id: 'contracts',
    name: 'امور قراردادها',
    parentDivision: 'حوزه مدیریت و هیئت‌مدیره',
    clusterId: 'purple',
    domain: 'تنظیم و بررسی قراردادها، کنترل تعهدات، سررسیدها، الحاقیه‌ها و امور حقوقی',
    keyDuties: [
      'تنظیم، بازنگری حقوقی و کنترل ریسک قراردادهای پیمانکاری، خدماتی، خرید و بهره‌برداری',
      'پایش سررسید قراردادها، ضمانت‌نامه‌ها، تعدیل‌ها، الحاقیه‌ها و حسن انجام تعهدات',
      'پیگیری پرونده‌های حقوقی و ارائه مشاوره قراردادی به مدیریت و معاونت‌ها',
    ],
    primaryOutputs: [
      'داشبورد هشدار سررسید قراردادها و ضمانت‌نامه‌ها',
      'چک‌لیست بازبینی ریسک قراردادی و خلاصه تعهدات کلیدی',
      'گزارش وضعیت پرونده‌های حقوقی و الحاقیه‌ها',
    ],
    softwareIds: ['nexus', 'legal_sw', 'office_automation', 'ms_office'],
  },
  {
    id: 'general_ins',
    name: 'امور عمومی و بیمه‌ای',
    parentDivision: 'معاونت مالی و منابع انسانی',
    clusterId: 'purple',
    domain: 'بیمه‌نامه‌ها، پرونده خسارت بیمه، سوخت و مجوزهای عمومی',
    keyDuties: [
      'مدیریت سبد بیمه‌نامه‌های شرکت (مسئولیت، تجهیزات، آتش‌سوزی، بدنه و درمان تکمیلی)',
      'تشکیل، پیگیری و وصول خسارت از شرکت‌های بیمه با مستندات کامل عملیاتی',
      'پیگیری مجوزهای عمومی بهره‌برداری و هماهنگی امور پشتیبانی عمومی شرکت',
    ],
    primaryOutputs: [
      'گزارش سررسید بیمه‌نامه‌ها و پوشش‌های فعال',
      'جدول پیگیری پرونده‌های خسارت بیمه و درصد خسارت وصول‌شده',
      'گزارش هزینه‌های عمومی و مجوزها',
    ],
    softwareIds: ['nexus', 'office_automation', 'fuel_permits_web', 'ms_office'],
  },
  {
    id: 'security',
    name: 'حفاظت',
    parentDivision: 'حوزه مدیریت و هیئت‌مدیره',
    clusterId: 'orange',
    domain: 'کنترل تردد افراد و خودروها، حفاظت محوطه، پایش دوربین‌ها و وقایع امنیتی',
    keyDuties: [
      'کنترل دقیق تردد افراد، رانندگان و خودروها در مبادی ورودی و محوطه ترمینال',
      'پایش مستمر دوربین‌های مداربسته از طریق سامانه آفلاین Axxon-net (بدون خروج تصویر)',
      'ثبت، تحلیل متنی و گزارش وقایع امنیتی و هماهنگی با حراست سازمان بنادر',
    ],
    primaryOutputs: [
      'گزارش روزانه شیفت‌های حفاظت و ثبت وقایع متنی غیرعادی',
      'گزارش کنترل تردد خودروها و موارد فاقد مجوز معتبر',
      'پیشنهادهای ارتقای امنیت فیزیکی محوطه‌ها',
    ],
    softwareIds: ['nexus', 'axxon_net', 'office_automation', 'ms_office'],
  },
  {
    id: 'civil_eng',
    name: 'مهندسی عمران و تأسیسات',
    parentDivision: 'معاونت فنی و ماشین‌آلات',
    clusterId: 'orange',
    domain: 'محوطه، سوله، کف‌سازی، زهکشی، تأسیسات برق/آب/مکانیک و کنترل پیمانکاران',
    keyDuties: [
      'نظارت بر نگهداری و توسعه کف‌سازی محوطه کانتینری، سوله‌ها، سیستم زهکشی و ابنیه',
      'بهره‌برداری و تعمیرات تأسیسات برق، آب، روشنایی محوطه و زیرساخت برق سایت یخچالی',
      'کنترل صورت‌وضعیت‌ها، برنامه زمان‌بندی و کیفیت اجرای پیمانکاران عمرانی',
    ],
    primaryOutputs: [
      'گزارش پیشرفت فیزیکی و مالی پروژه‌های عمرانی و تأسیساتی',
      'چک‌لیست کنترل کیفیت و تأیید صورت‌وضعیت پیمانکاران',
      'جداول متره و برآورد استخراج‌شده از AutoCAD',
    ],
    softwareIds: ['nexus', 'autocad', 'office_automation', 'ms_office'],
  },
  {
    id: 'public_relations',
    name: 'روابط عمومی',
    parentDivision: 'حوزه مدیریت و هیئت‌مدیره',
    clusterId: 'purple',
    domain: 'ارتباط با ذی‌نفعان، اخبار سازمانی، محتوای رسانه‌ای و مراسم',
    keyDuties: [
      'تولید اخبار رسمی، محتوای رسانه‌ای، گزارش عملکرد تصویری و مدیریت برند سازمانی سی‌دلف',
      'هماهنگی رویدادها، بازدیدهای هیئت‌های تجاری و ارتباط مؤثر با ذی‌نفعان بندری',
      'پایش اخبار صنعت دریایی و اطلاع‌رسانی داخلی در بستر رسمی نکسوس',
    ],
    primaryOutputs: [
      'بسته محتوایی اخبار، گزارش‌های تصویری و اطلاعیه‌های سازمانی',
      'رصد رسانه‌ای صنعت حمل‌ونقل دریایی و بندری',
      'مستندسازی مراسم و رویدادهای رسمی شرکت',
    ],
    softwareIds: ['nexus', 'office_automation', 'ms_office'],
  },
];

export const ORG_UNIT_MAP: Record<string, OrganizationalUnit> = Object.fromEntries(
  ORG_UNITS.map((unit) => [unit.id, unit])
);

export const SOFTWARE_MAP: Record<string, SoftwareSystem> = Object.fromEntries(
  SOFTWARE_SYSTEMS.map((sw) => [sw.id, sw])
);

export function getClusterForDepartment(departmentId?: string | null): SoftwareClusterConfig {
  if (!departmentId) return CLUSTER_MAP.blue;
  if (departmentId === 'it' || departmentId === 'epsilon_academy') {
    return CLUSTER_MAP.it;
  }
  const unit = ORG_UNIT_MAP[departmentId];
  return unit ? CLUSTER_MAP[unit.clusterId] : CLUSTER_MAP.blue;
}

export const DEMO_LOGIN_PRESETS: DemoAccountPreset[] = [
  {
    username: 'admin',
    password: COURSE_INFO.instructorPasswordGate,
    label: 'مدرس دوره (مهندس حسین آرمان‌پور)',
    roleTag: 'مدرس',
  },
  {
    username: 'ops_vp',
    password: COURSE_INFO.defaultManagerPassword,
    label: 'معاون عملیات (میز آبی • اسمارتک)',
    roleTag: 'میز آبی',
  },
  {
    username: 'fin_mgr',
    password: COURSE_INFO.defaultManagerPassword,
    label: 'مدیر امور مالی (میز سبز • تدبیر)',
    roleTag: 'میز سبز',
  },
  {
    username: 'tech_lead',
    password: COURSE_INFO.defaultManagerPassword,
    label: 'مسئول فنی و ماشین‌آلات (میز نارنجی • پارسه)',
    roleTag: 'میز نارنجی',
  },
  {
    username: 'hsed_mgr',
    password: COURSE_INFO.defaultManagerPassword,
    label: 'مدیر واحد HSED (میز بنفش • مقررات)',
    roleTag: 'میز بنفش',
  },
  {
    username: 'it_mgr',
    password: COURSE_INFO.defaultManagerPassword,
    label: 'مدیر فناوری اطلاعات (همکار فنی IT)',
    roleTag: 'واحد IT',
  },
];

const BASE_CREATED_AT = '2026-12-01T08:00:00.000Z';

function buildManagerUser(
  index: number,
  username: string,
  jobTitle: string,
  departmentId: string,
  aiLevel: UserRecord['ai_level'],
  totalStudySeconds: number,
  lastLogin: string | null
): UserRecord {
  const unit = ORG_UNIT_MAP[departmentId];
  return {
    id: `u-mgr-${String(index).padStart(2, '0')}`,
    username,
    email: `${username}@seadulf.local`,
    password_plain_or_hash: COURSE_INFO.defaultManagerPassword,
    full_name: `مدیر نمونه ${index}`,
    job_title: jobTitle,
    department_id: departmentId,
    department_name: unit ? unit.name : departmentId,
    role: 'manager',
    ai_level: aiLevel,
    software_stack_json: unit ? unit.softwareIds : ['nexus', 'ms_office'],
    last_login: lastLogin,
    total_study_seconds: totalStudySeconds,
    created_at: BASE_CREATED_AT,
  };
}

export const USERS_SEED: UserRecord[] = [
  {
    id: 'u-instructor-01',
    username: 'admin',
    email: 'instructor@epsilon-academy.ir',
    password_plain_or_hash: COURSE_INFO.instructorPasswordGate,
    full_name: 'مهندس حسین آرمان‌پور',
    job_title: 'مدرس و راهبر علمی دوره',
    department_id: 'epsilon_academy',
    department_name: 'آکادمی مهارتی اپسیلون',
    role: 'instructor',
    ai_level: 'advanced',
    software_stack_json: ['nexus', 'smartec', 'tadbir', 'parseh', 'ms_office'],
    last_login: '2026-12-14T07:45:00.000Z',
    total_study_seconds: 14400,
    created_at: BASE_CREATED_AT,
  },
  buildManagerUser(1, 'chair_board', 'رئیس هیئت‌مدیره', 'mgmt_board', 'beginner', 2100, '2026-12-13T10:15:00.000Z'),
  buildManagerUser(2, 'vice_board', 'نایب‌رئیس هیئت‌مدیره', 'mgmt_board', 'beginner', 1800, '2026-12-13T09:30:00.000Z'),
  buildManagerUser(3, 'ceo', 'مدیرعامل و عضو هیئت‌مدیره', 'mgmt_board', 'intermediate', 4320, '2026-12-14T06:20:00.000Z'),
  buildManagerUser(4, 'ceo_office', 'مدیر دفتر حوزه مدیریت', 'mgmt_board', 'intermediate', 3600, '2026-12-13T14:10:00.000Z'),
  buildManagerUser(5, 'ops_vp', 'معاون عملیات', 'ops_div', 'intermediate', 7800, '2026-12-14T07:10:00.000Z'),
  buildManagerUser(6, 'fin_hr_vp', 'معاون مالی و منابع انسانی', 'fin_hr_div', 'beginner', 3180, '2026-12-13T11:40:00.000Z'),
  buildManagerUser(7, 'tech_vp', 'معاون فنی و ماشین‌آلات', 'tech_div', 'intermediate', 4020, '2026-12-13T16:05:00.000Z'),
  buildManagerUser(8, 'control_mgr', 'مدیر اتاق کنترل و برنامه‌ریزی', 'control_plan', 'intermediate', 5100, '2026-12-14T05:50:00.000Z'),
  buildManagerUser(9, 'empty_mgr', 'مدیر پایانه کانتینر خالی', 'empty_terminal', 'beginner', 2700, '2026-12-12T15:00:00.000Z'),
  buildManagerUser(10, 'reefer_mgr', 'مدیر سایت یخچالی', 'reefer_site', 'intermediate', 4680, '2026-12-13T18:20:00.000Z'),
  buildManagerUser(11, 'cfs_mgr', 'مدیر انبار CFS', 'cfs_warehouse', 'beginner', 2400, '2026-12-12T12:15:00.000Z'),
  buildManagerUser(12, 'docs_mgr', 'مدیر خدمات اسنادی', 'doc_services', 'intermediate', 3450, '2026-12-13T08:45:00.000Z'),
  buildManagerUser(13, 'shipping_mgr', 'مسئول واحد کشتیرانی', 'shipping', 'beginner', 2940, '2026-12-12T17:30:00.000Z'),
  buildManagerUser(14, 'hsed_mgr', 'مدیر واحد HSED', 'hsed', 'intermediate', 8220, '2026-12-14T06:40:00.000Z'),
  buildManagerUser(15, 'tech_lead', 'کارشناس مسئول فنی و ماشین‌آلات', 'tech_machinery', 'intermediate', 3900, '2026-12-13T13:20:00.000Z'),
  buildManagerUser(16, 'damage_mgr', 'مدیر خسارت کانتینر', 'container_damage', 'beginner', 1980, '2026-12-11T16:00:00.000Z'),
  buildManagerUser(17, 'fin_mgr', 'مدیر امور مالی', 'finance_acc', 'intermediate', 4920, '2026-12-14T06:05:00.000Z'),
  buildManagerUser(18, 'acc_head', 'رئیس حسابداری', 'finance_acc', 'beginner', 3120, '2026-12-13T12:00:00.000Z'),
  buildManagerUser(19, 'proc_mgr', 'مدیر اموال و سفارشات', 'assets_proc', 'beginner', 2520, '2026-12-12T09:50:00.000Z'),
  buildManagerUser(20, 'parts_lead', 'کارشناس مسئول انبار قطعات', 'assets_proc', 'beginner', 1620, '2026-12-11T11:30:00.000Z'),
  buildManagerUser(21, 'admin_mgr', 'مدیر امور اداری و آموزش', 'admin_affairs', 'intermediate', 3780, '2026-12-13T15:10:00.000Z'),
  buildManagerUser(22, 'edu_spec', 'کارشناس آموزش', 'training', 'intermediate', 5400, '2026-12-14T07:00:00.000Z'),
  buildManagerUser(23, 'it_mgr', 'مدیر فناوری اطلاعات', 'it', 'advanced', 9360, '2026-12-14T07:30:00.000Z'),
  buildManagerUser(24, 'contract_mgr', 'مسئول امور قراردادها', 'contracts', 'beginner', 3060, '2026-12-13T10:05:00.000Z'),
  buildManagerUser(25, 'ins_mgr', 'مدیر امور عمومی و خدمات بیمه‌ای', 'general_ins', 'beginner', 2280, '2026-12-12T14:25:00.000Z'),
  buildManagerUser(26, 'sec_mgr', 'مدیر واحد حفاظت', 'security', 'beginner', 1920, '2026-12-11T18:00:00.000Z'),
  buildManagerUser(27, 'civil_mgr', 'مدیر مهندسی عمران و تأسیسات', 'civil_eng', 'intermediate', 2880, '2026-12-12T13:15:00.000Z'),
  buildManagerUser(28, 'pr_mgr', 'مسئول روابط عمومی', 'public_relations', 'intermediate', 4140, '2026-12-13T17:45:00.000Z'),
  buildManagerUser(29, 'shift_sup', 'سرپرست شیفت عملیات بندری', 'control_plan', 'beginner', 1500, '2026-12-11T20:10:00.000Z'),
  buildManagerUser(30, 'gate_sup', 'سرپرست گیت هوشمند و پذیرش', 'ops_div', 'intermediate', 3300, '2026-12-13T19:00:00.000Z'),
];

function buildThreeSteps(
  sessionNum: number,
  step1: { title: string; summary: string; managerial: string; technical: string },
  step2: { title: string; summary: string; managerial: string; technical: string },
  step3: { title: string; summary: string; managerial: string; technical: string }
) {
  return [
    {
      id: `s${sessionNum}_step1`,
      order: 1,
      title: `گام ۱: آموزش و دمو — ${step1.title}`,
      durationMinutes: 20,
      summary: step1.summary,
      managerialFocus: step1.managerial,
      technicalFocus: step1.technical,
      simulatorKey: `s${sessionNum}_demo`,
    },
    {
      id: `s${sessionNum}_step2`,
      order: 2,
      title: `گام ۲: کارگاه عملی میز شما — ${step2.title}`,
      durationMinutes: 30,
      summary: step2.summary,
      managerialFocus: step2.managerial,
      technicalFocus: step2.technical,
      simulatorKey: `s${sessionNum}_workshop`,
    },
    {
      id: `s${sessionNum}_step3`,
      order: 3,
      title: `گام ۳: جمع‌بندی، فایل‌ها و ارزیابی — ${step3.title}`,
      durationMinutes: 10,
      summary: step3.summary,
      managerialFocus: step3.managerial,
      technicalFocus: step3.technical,
      simulatorKey: `s${sessionNum}_wrapup`,
    },
  ];
}

export const SESSIONS_SEED: SessionRecord[] = [
  {
    id: 'sess-01',
    session_number: 1,
    day_number: 1,
    title: 'شروع امن، ذهنیت همکار هوشمند و نقشه ۱۴ سامانه سی‌دلف',
    duration_minutes: 60,
    phase: 1,
    status: 'published',
    summary:
      'تجربه زنده ابزارهای هوش مصنوعی روی میز کار نکسوس، شناخت ۴ خط قرمز امنیتی و تفکیک ۷ سامانه آنلاین از ۷ سامانه آفلاین، مهارت عملی ناشناس‌سازی ۶۰ ثانیه‌ای و ثبت گلوگاه شماره ۱ واحد با محاسبه ROI.',
    topics_json: [
      'دمو زنده میز کار هوشمند نکسوس (شوک مثبت متناسب با میز خوشه‌ای شما)',
      'نقشه ۱۴ سامانه واقعی سی‌دلف (۷ آنلاین و ۷ آفلاین) + ۴ خط قرمز امنیت اطلاعات',
      'کارگاه عملی ناشناس‌سازی ۶۰ ثانیه‌ای + شکار گلوگاه روزانه و محاسبه ROI',
      'چک‌لیست تک‌صفحه‌ای امنیت داده، فایل‌های جلسه و آزمون کوتاه ارزیابی',
    ],
    outcome:
      'تسلط بر ۴ خط قرمز امنیتی و روش ناشناس‌سازی ۶۰ ثانیه‌ای + ثبت گلوگاه اولویت‌دار واحد با برآورد صرفه‌جویی سالانه',
    is_unlocked_globally: true,
    modules: buildThreeSteps(
      1,
      {
        title: 'شوک مثبت در نکسوس، نقشه ۱۴ سامانه و ۴ خط قرمز امنیتی',
        summary: 'دیدن خروجی واقعی متناسب با میز خوشه‌ای شما، تفکیک سامانه‌های آنلاین و آفلاین و شناخت خطوط قرمز داده.',
        managerial: 'استفاده روزانه ایمن از هوش مصنوعی بدون نیاز به کدنویسی و بدون به خطر انداختن اسناد محرمانه.',
        technical: 'مرزبندی Air-gapped (تدبیر، پارسه، Axxon-net) در برابر API خواندنی سامانه‌های تحت وب و RBAC نکسوس.',
      },
      {
        title: 'ناشناس‌سازی ۶۰ ثانیه‌ای و شکار گلوگاه با محاسبه ROI',
        summary: 'تمرین تبدیل سند خام به نسخه ناشناس‌شده زیر ۶۰ ثانیه و ثبت گلوگاه واقعی واحد در ماشین‌حساب ROI.',
        managerial: 'انتخاب فرآیند تکراری با بیشترین صرفه‌جویی نفر-ساعت برای تحویل به IT در جلسه ۸.',
        technical: 'استاندارد کدگذاری موجودیت‌ها (PII Masking) و معیارهای فنی ارزیابی PoC توسط واحد IT.',
      },
      {
        title: 'چک‌لیست امنیت، دانلود فایل‌ها و آزمون جلسه ۱',
        summary: 'مرور چک‌لیست تک‌صفحه‌ای امنیت داده، دریافت فایل‌های کارگاه و تکمیل آزمون کوتاه سناریومحور.',
        managerial: 'تثبیت عادت کنترل امنیتی پیش از ارسال هر فایل به مدل‌های هوشمند.',
        technical: 'ثبت گزارش ارزیابی و آمادگی پایش لاگ ممیزی (Audit Trail) واحدها.',
      }
    ),
  },
  {
    id: 'sess-02',
    session_number: 2,
    day_number: 1,
    title: 'مهندسی پرامپت مدیریتی (R-C-T-F)، مکاتبات رسمی و ایمیل دوزبانه',
    duration_minutes: 60,
    phase: 1,
    status: 'published',
    summary:
      'تبدیل دستورهای یک‌خطی مبهم به پرامپت‌های دقیق با فرمول طلایی R-C-T-F و تکنیک Few-shot، کنترل توهم و چک‌لیست ۳ دقیقه‌ای بررسی خروجی، کارگاه نگارش نامه رسمی و ایمیل دوزبانه متناسب با میز خوشه‌ای شما.',
    topics_json: [
      'فرمول ۴ رکنی R-C-T-F، مثال‌دهی (Few-shot) و گارد ضدتوهم (Anti-Hallucination)',
      'چک‌لیست ۳ دقیقه‌ای راستی‌آزمایی خروجی + آزمایشگاه پنجره حافظه (Context)',
      'کارگاه عملی نگارش مکاتبه رسمی و ایمیل دوزبانه + بانک پرامپت اختصاصی میز شما',
      'تایمر کارگاه، فایل‌های راهنما، ماموریت ۱۰ دقیقه‌ای فردا و آزمون جلسه ۲',
    ],
    outcome:
      'تدوین و اجرای حداقل یک مکاتبه یا گزارش رسمی استاندارد واحد با فرمول R-C-T-F بدون توهم عددی',
    is_unlocked_globally: true,
    modules: buildThreeSteps(
      2,
      {
        title: 'فرمول طلایی R-C-T-F، Few-shot و مهار توهم',
        summary: 'مقایسه پرامپت ضعیف با حرفه‌ای، سازنده زنده پرامپت و چک‌لیست ۳ دقیقه‌ای کنترل کیفیت.',
        managerial: 'تثبیت لحن رسمی سی‌دلف و حذف خطاهای ساختگی در نامه‌ها و گزارش‌های روزمره.',
        technical: 'ساختار System Prompt استاندارد، تنظیم Temperature پایین و تخمین حجم توکن فارسی.',
      },
      {
        title: 'نگارش مکاتبه رسمی / ایمیل دوزبانه و بانک پرامپت میز شما',
        summary: 'تمرین عملی روی سناریوی اختصاصی میز خوشه‌ای شما همراه با بانک پرامپت آماده و تایمر کارگاه.',
        managerial: 'کاهش زمان نگارش مکاتبات اداری و ایمیل‌های کشتیرانی/پیمانکاری به زیر ۳ دقیقه.',
        technical: 'مدیریت کتابخانه پرامپت سازمانی و استانداردسازی قالب خروجی برای اتوماسیون و نکسوس.',
      },
      {
        title: 'فایل‌های جلسه، ماموریت ۱۰ دقیقه‌ای و آزمون جلسه ۲',
        summary: 'مرور نکات کلیدی، دریافت دفترچه پرامپت، تعریف ماموریت فردا صبح و تکمیل آزمون جلسه ۲.',
        managerial: 'اجرای واقعی پرامپت استاندارد روی یک مکاتبه واقعی در میز کار فردا.',
        technical: 'ارزیابی کیفیت پرامپت‌های تولیدشده برای تبدیل به قالب آماده در نکسوس.',
      }
    ),
  },
  {
    id: 'sess-03',
    session_number: 3,
    day_number: 2,
    title: 'تبدیل ویس و صدای جلسات به صورت‌جلسه رسمی و وظایف نکسوس',
    duration_minutes: 60,
    phase: 1,
    status: 'published',
    summary:
      'تبدیل ویس‌های سرپرستان شیفت و فایل صوتی جلسات عملیاتی به صورت‌جلسه رسمی و چک‌لیست مصوبات آماده درج در نکسوس با دروازه تأیید انسانی، همراه با شناخت الگوی دستیار صوتی تلفنی هوشمند (IVA).',
    topics_json: [
      'زنجیره ۴ مرحله‌ای تبدیل ویس به صورت‌جلسه رسمی و کارت وظایف نکسوس',
      'شبیه‌ساز زنده تبدیل صوت جلسه به مصوبات تفکیک‌شده بر اساس واحد مسئول',
      'کارگاه عملی ۴ میز خوشه‌ای: پیاده‌سازی ویس واقعی و راستی‌آزمایی مسئول/مهلت',
      'نگاه مدیریتی به دستیار صوتی تلفنی هوشمند (IVA) + فایل‌ها و آزمون جلسه ۳',
    ],
    outcome:
      'ساخت صورت‌جلسه رسمی و چک‌لیست وظایف نکسوس از یک ویس یا گزارش شفاهی واقعی واحد در زیر ۵ دقیقه',
    is_unlocked_globally: false,
    modules: buildThreeSteps(
      3,
      {
        title: 'جریان ویس ◀ صورت‌جلسه رسمی و کارت وظایف نکسوس',
        summary: 'شبیه‌ساز زنده تبدیل متن صوتی جلسه به صورت‌جلسه استاندارد و وظایف نکسوس + الگوی IVA.',
        managerial: 'حذف اتلاف وقت صورت‌جلسه‌نویسی و جلوگیری از گم شدن مصوبات میان شیفت‌ها.',
        technical: 'خط لوله ASR فارسی، تفکیک گویندگان (Diarization) و دروازه تأیید انسانی پیش از Webhook نکسوس.',
      },
      {
        title: 'کارگاه تبدیل ویس شیفت/جلسه به مصوبات میز شما',
        summary: 'تمرین ساختاردهی گزارش شفاهی اختصاصی میز خوشه‌ای و پرامپت طلایی استخراج مصوبات بدون حدس.',
        managerial: 'اطمینان از ثبت دقیق «چه کسی، چه کاری، تا چه تاریخی» و کدگذاری موارد حساس صوتی.',
        technical: 'ساختار JSON مصوبات جهت ثبت خودکار در کارتابل وظایف نکسوس با نظارت IT.',
      },
      {
        title: 'چک‌لیست محرمانگی صوت، فایل‌ها و آزمون جلسه ۳',
        summary: 'بازبینی خط قرمز عدم ارسال صوت جلسات در پیام‌رسان‌های عمومی، دانلود فایل‌ها و آزمون جلسه ۳.',
        managerial: 'تثبیت پروتکل تأیید انسانی پیش از ابلاغ هر مصوبه در نکسوس.',
        technical: 'الزامات میزبانی امن فایل‌های صوتی و نگهداری لاگ تغییرات صورت‌جلسات.',
      }
    ),
  },
  {
    id: 'sess-04',
    session_number: 4,
    day_number: 2,
    title: 'استخراج دقیق داده از PDFهای بلند، قراردادها و عکس اسناد',
    duration_minutes: 60,
    phase: 1,
    status: 'published',
    summary:
      'تسلط بر تحلیل اسناد طولانی PDF (قراردادها، مانیفست‌ها، دستورالعمل‌ها) و خوانش هوشمند عکس قبوض، فاکتورها و تصاویر بدنه کانتینر با چک‌لیست کنترل OCR و تأکید بر خط قرمز مطلق دوربین‌های حفاظتی Axxon-net.',
    topics_json: [
      'الگوی دومسیره: PDFهای چندده صفحه‌ای (Multi-step) در برابر عکس اسناد و چک‌لیست‌های میدانی',
      'خط قرمز مطلق Axxon-net: ممنوعیت خروج تصاویر دوربین‌های حفاظتی و جایگزین متنی مجاز',
      'کارگاه ۴ میز خوشه‌ای: استخراج جدول سررسیدها، مغایرت اسناد، خسارت کانتینر یا صورت‌وضعیت',
      'چک‌لیست کنترل خطای OCR فارسی (اعداد و تاریخ‌ها)، فایل‌ها و آزمون جلسه ۴',
    ],
    outcome:
      'استخراج ساختاریافته جدول نکات کلیدی، بندهای پرریسک یا داده‌های یک PDF/تصویر اسنادی با راستی‌آزمایی اعداد OCR',
    is_unlocked_globally: false,
    modules: buildThreeSteps(
      4,
      {
        title: 'تحلیل دومسیره PDFهای بلند و عکس اسناد + خط قرمز Axxon-net',
        summary: 'تفاوت اسناد متنی با اسکن‌شده، شکستن PDF طولانی به گام‌های دقیق و خط قرمز تصاویر حفاظتی.',
        managerial: 'کاهش زمان مطالعه قراردادها، بخشنامه‌ها و پرونده‌های اسنادی با حفظ ۱۰۰٪ دقت ارجاع.',
        technical: 'چالش‌های OCR اعداد فارسی/لاتین، تفاوت Vision Model با استخراج لایه متن و ایزوله‌سازی VMS.',
      },
      {
        title: 'کارگاه استخراج جدول از PDF و عکس اسناد میز شما',
        summary: 'اجرای پرامپت‌های استخراج جدول و ریسک بر اساس اسناد واقعی میز خوشه‌ای و اجرای چک‌لیست OCR.',
        managerial: 'کنترل ۲ دقیقه‌ای ارقام، شماره کانتینر، تاریخ و شماره ماده پس از خوانش تصویری.',
        technical: 'استانداردسازی اسکن، تبدیل خروجی به CSV/جدول و جلوگیری از ارسال تصاویر دارای PII.',
      },
      {
        title: 'چک‌لیست کنترل OCR، فایل‌ها و آزمون جلسه ۴',
        summary: 'جمع‌بندی نکات طلایی خوانش اسناد، دریافت فایل‌های الگو، ماموریت ۱۰ دقیقه‌ای و آزمون جلسه ۴.',
        managerial: 'الزام بررسی دستی ستون مبالغ، تاریخ‌ها و شماره بارنامه در هر خروجی OCR.',
        technical: 'آماده‌سازی نیازمندی‌های استخراج سند برای ثبت در بوم سفارش ابزار به IT.',
      }
    ),
  },
  {
    id: 'sess-05',
    session_number: 5,
    day_number: 3,
    title: 'اکسل هوشمند و مغایرت‌گیری دقیق بدون توهم عددی',
    duration_minutes: 60,
    phase: 2,
    status: 'published',
    summary:
      'اجرای عملی قاعده طلایی سی‌دلف: محاسبه، جمع و مغایرت‌گیری ۱۰۰٪ با فرمول قطعی Excel (تولید فرمول توسط AI، اجرا توسط Excel) و سپردن تفسیر علل مغایرت به مدل زبانی برای خروجی‌های اسمارتک، تدبیر، پارسه و کسرا.',
    topics_json: [
      'قانون طلایی ضدتوهم عددی: چرا AI باید «فرمول Excel» بسازد نه «عدد نهایی» را حدس بزند؟',
      'الگوی پاک‌سازی داده‌های فارسی (ی/ک عربی، فاصله اضافه، تاریخ شمسی) با فرمول آماده',
      'کارگاه ۴ میز خوشه‌ای: مغایرت‌گیری دو فایل واقعی (اسمارتک/تدبیر/پارسه/کسرا) با فرمول دقیق',
      'تست نمونه‌ای ۵ ردیفی، دانلود فایل‌های نمونه، ماموریت ۱۰ دقیقه‌ای و آزمون جلسه ۵',
    ],
    outcome:
      'ساخت فرمول قطعی مغایرت‌گیری و پاک‌سازی اکسل برای گزارش تکراری واحد بدون حتی یک ریال یا عدد خطا',
    is_unlocked_globally: false,
    modules: buildThreeSteps(
      5,
      {
        title: 'قاعده طلایی تفکیک فرمول قطعی Excel از تحلیل متنی LLM',
        summary: 'نمایش زنده خطای جمع متنی LLM در برابر دقت ۱۰۰٪ فرمول‌های XLOOKUP/SUMIFS تولیدشده برای Excel.',
        managerial: 'استفاده از هوش مصنوعی به‌عنوان دستیار فرمول‌نویس Excel بدون نیاز به حفظ کردن توابع پیچیده.',
        technical: 'تفکیک لایه محاسبات قطعی (Deterministic Engine) از لایه سنتز زبانی و ردپای ممیزی (Audit Trail).',
      },
      {
        title: 'کارگاه مغایرت‌گیری و فرمول‌نویسی اختصاصی میز شما',
        summary: 'دریافت پرامپت ساخت فرمول Excel متناسب با فایل‌های میز خوشه‌ای (اسمارتک، تدبیر، پارسه یا کسرا).',
        managerial: 'کاهش زمان مغایرت‌گیری روزانه/ماهانه از چند ساعت به چند دقیقه با راستی‌آزمایی ۵ ردیف نمونه.',
        technical: 'پاک‌سازی استاندارد کدگذاری حروف فارسی/عربی و جلوگیری از بارگذاری داده‌های مالی خام.',
      },
      {
        title: 'چک‌لیست کنترل ۵ ردیفی، فایل‌ها و آزمون جلسه ۵',
        summary: 'مرور چک‌لیست کنترل صحت فرمول اکسل، دانلود قالب‌های آماده و تکمیل آزمون جلسه ۵.',
        managerial: 'ایجاد عادت تست دستی ۵ ردیف کلیدی پیش از اتکا به هر فرمول جدید.',
        technical: 'مستندسازی قواعد مغایرت‌گیری برای تبدیل به ابزار خودکار واحد توسط IT در جلسه ۸.',
      }
    ),
  },
  {
    id: 'sess-06',
    session_number: 6,
    day_number: 3,
    title: 'نظام گزارش ۶ لایه سی‌دلف، خلاصه یک‌صفحه‌ای و ۵ اسلاید مدیریتی',
    duration_minutes: 60,
    phase: 2,
    status: 'published',
    summary:
      'تبدیل گزارش‌های جزئی و طولانی کارشناسان (لایه ۱ تا ۳) به زبان تصمیم‌محور معاونت، مدیرعامل و هیئت‌مدیره (لایه ۵ و ۶)؛ ساخت هم‌زمان گزارش یک‌صفحه‌ای اجرایی و ساختار ۵ اسلاید ارائه مدیریتی در زیر ۱۰ دقیقه.',
    topics_json: [
      'کالبدشکافی تعاملی نظام گزارش‌دهی هوشمند ۶ لایه سی‌دلف (کارشناس تا هیئت‌مدیره)',
      'تکنیک ترجمه عمودی (Vertical Translation): تبدیل جزئیات فنی به KPI، ریسک و گزینه تصمیم',
      'کارگاه ۴ میز خوشه‌ای: تولید خلاصه یک‌صفحه‌ای و ساختار ۵ اسلاید از گزارش واقعی واحد',
      'استاندارد ارائه مدیریتی، فایل‌های الگو، ماموریت ۱۰ دقیقه‌ای و آزمون جلسه ۶',
    ],
    outcome:
      'تبدیل یک گزارش عملیاتی/دوره‌ای واحد به خلاصه یک‌صفحه‌ای مدیرعامل و ساختار ۵ اسلاید استاندارد با ارجاع مبدأ',
    is_unlocked_globally: false,
    modules: buildThreeSteps(
      6,
      {
        title: 'نظام گزارش‌دهی ۶ لایه سی‌دلف و تکنیک ترجمه عمودی',
        summary: 'کاوش تعاملی زنجیره ۶ لایه (کارشناس تا هیئت‌مدیره) و قوانین طلایی گزارش تصمیم‌محور.',
        managerial: 'حذف گزارش‌های طولانی و کم‌اثر و ارائه تصویر شفاف از وضعیت، ریسک و پیشنهاد تصمیم به مدیریت ارشد.',
        technical: 'حفظ زنجیره Audit Trail و لینک ردیابی از شاخص لایه ۶ به ردیف داده پایه در لایه ۱.',
      },
      {
        title: 'کارگاه ساخت خلاصه یک‌صفحه‌ای و ۵ اسلاید میز شما',
        summary: 'اجرای پرامپت ترجمه عمودی و تولید ساختار ۵ اسلاید مدیریتی متناسب با گزارش‌های میز خوشه‌ای شما.',
        managerial: 'آماده‌سازی گزارش هفتگی یا جلسه کمیته مدیریت در کمتر از ۱۰ دقیقه با لحن سازمانی سی‌دلف.',
        technical: 'ساختاردهی استاندارد خروجی برای تبدیل مستقیم به اسلاید و انتشار در کارتابل نکسوس.',
      },
      {
        title: 'چک‌لیست ارائه لایه ۵ و ۶، فایل‌ها و آزمون جلسه ۶',
        summary: 'کنترل نهایی اعداد کلیدی، دانلود قالب یک‌صفحه‌ای و اسلاید، و تکمیل آزمون جلسه ۶.',
        managerial: 'ارزیابی گزارش با معیار «آیا مدیرعامل در ۹۰ ثانیه می‌تواند تصمیم بگیرد؟»',
        technical: 'استانداردسازی KPIهای تکراری هر خوشه جهت داشبوردسازی آتی با واحد IT.',
      }
    ),
  },
  {
    id: 'sess-07',
    session_number: 7,
    day_number: 4,
    title: 'ساخت دستیار دانش اختصاصی واحد (پاسخگو به آیین‌نامه‌ها بدون توهم)',
    duration_minutes: 60,
    phase: 2,
    status: 'published',
    summary:
      'راه‌اندازی یک دستیار دانش اختصاصی (به الگوی NotebookLM / فضای اسناد مرجع) که صرفاً از روی آیین‌نامه‌ها، دستورالعمل‌های HSED، بخشنامه‌ها و روش‌های اجرایی واقعی واحد پاسخ دهد و شماره ماده و صفحه دقیق را اعلام کند.',
    topics_json: [
      'چرا چت‌بات عمومی برای مقررات داخلی خطرناک است و دستیار دانش مبتنی بر سند (RAG) چگونه کار می‌کند؟',
      'دستورالعمل سیستم ضدتوهم (Strict Grounded System Prompt) با الزام ارجاع به سند و صفحه',
      'کارگاه ۴ میز خوشه‌ای: ساخت پایگاه دانش ۳ تا ۵ سندی واحد و اجرای آزمون زنده ۳ سواله',
      'قواعد به‌روزرسانی اسناد و تفکیک سطوح دسترسی، فایل‌ها و آزمون جلسه ۷',
    ],
    outcome:
      'ساخت و آزمودن یک دستیار دانش اختصاصی برای واحد با ۳ سوال واقعی (شامل ۱ سوال تله خارج از سند)',
    is_unlocked_globally: false,
    modules: buildThreeSteps(
      7,
      {
        title: 'منطق دستیار دانش واحد (RAG بدون توهم) و پرامپت سیستم قفل‌شده',
        summary: 'آشنایی غیرفنی با محدود کردن پاسخ به اسناد رسمی واحد و کپی پرامپت سیستم ضدتوهم.',
        managerial: 'کاهش چشمگیر پرسش‌های تکراری کارشناسان درباره بخشنامه‌ها، دستورالعمل‌ها و مقررات بندری.',
        technical: 'الگوی RAG سازمانی، کنترل دسترسی اسناد (RBAC)، نسخه‌گذاری بخشنامه‌ها و سیاست Zero-Training.',
      },
      {
        title: 'کارگاه راه‌اندازی دستیار دانش و تست ۳ سواله میز شما',
        summary: 'انتخاب ۳ سند مرجع غیرمحرمانه میز خوشه‌ای، بارگذاری در فضای دانش و اجرای تست ۳ سواله (۲ واقعی + ۱ تله).',
        managerial: 'اطمینان عملی از اینکه دستیار در نبود پاسخ، صریحاً می‌گوید «در اسناد واحد یافت نشد».',
        technical: 'ساختاردهی پوشه اسناد مرجع (نام‌گذاری نسخه و تاریخ اعتبار) جهت استقرار رسمی روی سرور داخلی/نکسوس.',
      },
      {
        title: 'چک‌لیست نگهداری دانش، فایل‌ها و آزمون جلسه ۷',
        summary: 'تعیین متولی به‌روزرسانی اسناد واحد، دریافت فایل راهنما و تکمیل آزمون جلسه ۷.',
        managerial: 'پیشگیری از پاسخگویی بر اساس بخشنامه‌های منسوخ و قدیمی.',
        technical: 'تعیین الزامات امنیتی انتقال دستیار دانش از پایلوت کارگاهی به محیط عملیاتی IT.',
      }
    ),
  },
  {
    id: 'sess-08',
    session_number: 8,
    day_number: 4,
    title: 'هدایت تیم، رادار ۲ دقیقه‌ای مدیر و بوم سفارش ابزار به IT و معرفی سفیر AI',
    duration_minutes: 60,
    phase: 2,
    status: 'published',
    summary:
      'انتقال امن فرهنگ استفاده از هوش مصنوعی به کارشناسان واحد، رادار ۲ دقیقه‌ای کنترل کیفیت خروجی تیم، تکمیل و ثبت «بوم سفارش ابزار اختصاصی به واحد IT» (برای استقرار روی نکسوس) و معرفی رسمی «سفیر AI واحد».',
    topics_json: [
      'چگونه بدون ایجاد مقاومت یا ریسک امنیتی، هوش مصنوعی را به تیم واحد منتقل کنیم؟',
      'رادار ۲ دقیقه‌ای مدیر برای بررسی خروجی AI کارشناسان پیش از امضا و ارسال',
      'کارگاه نهایی: تکمیل و ثبت تعاملی «بوم سفارش ابزار به IT و معرفی سفیر AI واحد»',
      'ارائه ۲ دقیقه‌ای نقشه راه واحد، جمع‌بندی دوره و صدور گواهینامه ۱۲ ساعته',
    ],
    outcome:
      'ثبت نهایی بوم سفارش ابزار اولویت‌دار واحد در صف بررسی واحد IT + معرفی رسمی سفیر AI واحد + گواهینامه پایان دوره',
    is_unlocked_globally: false,
    modules: buildThreeSteps(
      8,
      {
        title: 'مدیریت تغییر در تیم و رادار ۲ دقیقه‌ای بررسی خروجی AI',
        summary: 'الگوی انتقال مهارت به کارشناسان، مرز اختیارات و چک‌لیست ۲ دقیقه‌ای کنترل پیش از امضا.',
        managerial: 'ساخت فرهنگ بهره‌وری ایمن در واحد و مسئولیت‌پذیری انسانی در تمام خروجی‌های هوشمند.',
        technical: 'چگونگی تبدیل بوم سفارش مدیران به صف اولویت‌بندی‌شده (Backlog) استقرار روی نکسوس توسط IT.',
      },
      {
        title: 'تکمیل و ثبت بوم سفارش ابزار به IT و معرفی سفیر AI واحد',
        summary: 'پر کردن فرم تعاملی بوم سفارش (مسئله، سامانه‌های مبدأ، ورودی، منطق، خروجی نکسوس، نقطه تأیید انسانی و سفیر AI).',
        managerial: 'تعریف دقیق سفارش بدون نیاز به برنامه‌نویسی؛ شما مالک مسئله هستید و واحد IT شریک ساخت و امنیت.',
        technical: 'اعتبارسنجی هم‌زمان آنلاین/آفلاین بودن سامانه‌های انتخابی و خروجی CSV صف پروژه‌ها برای IT.',
      },
      {
        title: 'کارت ارائه ۲ دقیقه‌ای، جمع‌بندی دوره و آزمون نهایی جلسه ۸',
        summary: 'تولید خلاصه ارائه ۲ دقیقه‌ای، دریافت فایل جمع‌بندی، تکمیل آزمون جلسه ۸ و مشاهده شرایط گواهینامه.',
        managerial: 'آمادگی ارائه شفاف سفارش واحد به مدیریت ارشد و تیم فناوری اطلاعات.',
        technical: 'ثبت نهایی در بانک بوم‌های IT و هماهنگی جلسه کیک‌آف پایلوت‌های برتر در نکسوس.',
      }
    ),
  },
];

export const ANNOUNCEMENTS_SEED: AnnouncementRecord[] = [
  {
    id: 'ann-01',
    title: 'خوش‌آمدگویی به دوره ۱۲ ساعته هوش مصنوعی کاربردی مدیران میانی سی‌دلف',
    content:
      'مدیران و سرپرستان گرامی سی‌دلف؛ به سامانه کارگاهی ۴ روزه (۸ جلسه — جمعاً ۱۲ ساعت) خوش آمدید. محتوای کارگاه‌ها به صورت خودکار بر اساس میز خوشه‌ای نرم‌افزاری شما شخصی‌سازی شده است. اشتراک فایل‌های تمرینی صرفاً در همین سامانه و میز کار رسمی نکسوس انجام می‌شود.',
    priority: 'important',
    created_at: '2026-12-13T07:30:00.000Z',
  },
  {
    id: 'ann-02',
    title: 'یادآوری خط قرمز امنیتی: ناشناس‌سازی فایل‌ها و ممنوعیت خروج تصاویر Axxon-net',
    content:
      'با تأکید مشترک آکادمی مهارتی اپسیلون و واحد فناوری اطلاعات (IT)، برای تمرین‌های ۴ میز خوشه‌ای صرفاً از فایل‌های ناشناس‌شده (فاقد کد ملی، نام اشخاص، ارقام محرمانه و بدون هرگونه تصویر از دوربین‌های حفاظتی Axxon-net) استفاده نمایید.',
    priority: 'normal',
    created_at: '2026-12-14T05:00:00.000Z',
  },
];

export const SESSION_FILES_SEED: SessionFileRecord[] = [
  {
    id: 'file-s1-01',
    session_number: 1,
    title: 'چک‌لیست تک‌صفحه‌ای ۴ خط قرمز امنیت داده و ناشناس‌سازی ۶۰ ثانیه‌ای',
    description: 'راهنمای آماده چاپ برای نصب روی میز کار مدیران در هر ۴ میز خوشه‌ای سی‌دلف.',
    file_type: 'pdf',
    file_url: '#resource-s1-governance',
    file_size: '۱.۱ مگابایت',
    is_published: true,
    uploaded_at: '2026-12-10T08:00:00.000Z',
  },
  {
    id: 'file-s1-02',
    session_number: 1,
    title: 'نقشه ۱۴ سامانه سی‌دلف (۷ آنلاین و ۷ آفلاین) و کاربرگ شکار گلوگاه ROI',
    description: 'جدول تفکیک سامانه‌ها به همراه قالب اکسل محاسبه صرفه‌جویی سالانه واحد.',
    file_type: 'xlsx',
    file_url: '#resource-s1-roi-template',
    file_size: '۴۸۰ کیلوبایت',
    is_published: true,
    uploaded_at: '2026-12-10T08:30:00.000Z',
  },
  {
    id: 'file-s2-01',
    session_number: 2,
    title: 'دفترچه پرامپت‌های استاندارد R-C-T-F به تفکیک ۴ میز خوشه‌ای',
    description: 'مجموعه پرامپت‌های آزموده‌شده برای مکاتبات رسمی، ایمیل دوزبانه و گزارش‌های عملیاتی.',
    file_type: 'pdf',
    file_url: '#resource-s2-promptbook',
    file_size: '۲.۱ مگابایت',
    is_published: true,
    uploaded_at: '2026-12-12T08:00:00.000Z',
  },
  {
    id: 'file-s3-01',
    session_number: 3,
    title: 'قالب استاندارد صورت‌جلسه و چک‌لیست وظایف نکسوس (از ویس به اقدام)',
    description: 'مستر پرامپت پیاده‌سازی صوت جلسات و چک‌لیست تأیید انسانی پیش از ابلاغ.',
    file_type: 'pdf',
    file_url: '#resource-s3-minutes-kit',
    file_size: '۱.۴ مگابایت',
    is_published: true,
    uploaded_at: '2026-12-14T08:00:00.000Z',
  },
  {
    id: 'file-s4-01',
    session_number: 4,
    title: 'راهنمای کار با PDFهای بلند، عکس اسناد و چک‌لیست کنترل خطای OCR',
    description: 'الگوی دومسیره استخراج جدول از اسناد همراه با خط قرمز مطلق Axxon-net.',
    file_type: 'pdf',
    file_url: '#resource-s4-pdf-ocr',
    file_size: '۱.۸ مگابایت',
    is_published: true,
    uploaded_at: '2026-12-14T08:15:00.000Z',
  },
  {
    id: 'file-s5-01',
    session_number: 5,
    title: 'بسته فرمول‌های قطعی اکسل (مغایرت‌گیری اسمارتک، تدبیر، پارسه و کسرا)',
    description: 'قالب اکسل آماده با فرمول‌های XLOOKUP، SUMIFS و پاک‌سازی حروف فارسی/عربی.',
    file_type: 'xlsx',
    file_url: '#resource-s5-excel-formulas',
    file_size: '۶۲۰ کیلوبایت',
    is_published: true,
    uploaded_at: '2026-12-14T08:30:00.000Z',
  },
  {
    id: 'file-s6-01',
    session_number: 6,
    title: 'الگوی گزارش یک‌صفحه‌ای مدیرعامل و ساختار ۵ اسلاید مدیریتی (نظام ۶ لایه)',
    description: 'قالب آماده ارائه به معاونت و هیئت‌مدیره همراه با پرامپت ترجمه عمودی.',
    file_type: 'pptx',
    file_url: '#resource-s6-exec-slides',
    file_size: '۳.۵ مگابایت',
    is_published: true,
    uploaded_at: '2026-12-14T08:45:00.000Z',
  },
  {
    id: 'file-s7-01',
    session_number: 7,
    title: 'دستورالعمل ساخت دستیار دانش واحد (System Prompt قفل‌شده و تست ۳ سواله)',
    description: 'راهنمای گام‌به‌گام بارگذاری آیین‌نامه‌ها و جلوگیری از توهم در پاسخگویی مقرراتی.',
    file_type: 'pdf',
    file_url: '#resource-s7-knowledge-assistant',
    file_size: '۱.۳ مگابایت',
    is_published: true,
    uploaded_at: '2026-12-14T09:00:00.000Z',
  },
  {
    id: 'file-s8-01',
    session_number: 8,
    title: 'کاربرگ چاپی بوم سفارش ابزار به IT، معرفی سفیر AI و رادار ۲ دقیقه‌ای مدیر',
    description: 'نسخه مرجع ارائه نهایی به واحد فناوری اطلاعات و چک‌لیست هدایت تیم واحد.',
    file_type: 'pdf',
    file_url: '#resource-s8-it-canvas',
    file_size: '۱.۶ مگابایت',
    is_published: true,
    uploaded_at: '2026-12-14T09:15:00.000Z',
  },
];

export const QUIZ_QUESTIONS_SEED: QuizQuestionRecord[] = [
  // ===================== SESSION 1 (6 Questions) =====================
  {
    id: 'q-s1-01',
    session_number: 1,
    order_index: 1,
    question_text:
      'نقش مدیر میانی سی‌دلف در این دوره ۱۲ ساعته در تعامل با واحد فناوری اطلاعات (IT) چیست؟',
    options_json: [
      'برنامه‌نویسی اپلیکیشن و اتصال مستقیم به دیتابیس شرکت بدون اطلاع واحد IT',
      'بهره‌گیری امن روزمره از هوش مصنوعی در کارهای واحد و تعریف دقیق «بوم سفارش ابزار» برای طراحی، ممیزی امنیتی و استقرار توسط واحد IT روی نکسوس',
      'جایگزینی کامل سامانه‌های تدبیر، اسمارتک و پارسه با چت‌بات‌های عمومی',
      'واگذاری کامل تصمیمات ایمنی و مالی به پاسخ خودکار هوش مصنوعی بدون بازبینی',
    ],
    correct_option_index: 1,
    explanation:
      'مدیران میانی قرار نیست کدنویسی کنند؛ بلکه کارهای روزمره را هوشمند و ایمن پیش می‌برند و در پایان دوره، سفارش دقیق ابزار واحد را در «بوم سفارش به IT» برای استقرار امن روی نکسوس ثبت می‌کنند.',
  },
  {
    id: 'q-s1-02',
    session_number: 1,
    order_index: 2,
    question_text:
      'در نقشه ۱۴ سامانه سی‌دلف، الگوی صحیح و مجاز کار با سامانه‌های آفلاین («تدبیر»، «پارسه» و «کارگزینی») کدام است؟',
    options_json: [
      'باز کردن دسترسی مستقیم اینترنت روی سرور تدبیر و پارسه برای اتصال ابزارهای ابری',
      'دریافت خروجی اکسل یا PDF، ناشناس‌سازی ۶۰ ثانیه‌ای داده‌های هویتی/محرمانه و سپس تحلیل کنترل‌شده بدون اتصال دیتابیس داخلی به اینترنت',
      'ارسال اسکرین‌شات صفحه تدبیر در پیام‌رسان‌های عمومی برای همکاران',
      'استفاده از اکانت شخصی رایگان و بارگذاری فایل خام حقوق و دستمزد',
    ],
    correct_option_index: 1,
    explanation:
      '۷ سامانه آفلاین سی‌دلف باید کاملاً ایزوله بمانند؛ تحلیل هوشمند صرفاً روی خروجی اکسل/PDF پس از حذف و کدگذاری اطلاعات حساس انجام می‌شود.',
  },
  {
    id: 'q-s1-03',
    session_number: 1,
    order_index: 3,
    question_text:
      'در روش «ناشناس‌سازی ۶۰ ثانیه‌ای»، پیش از قرار دادن یک گزارش یا جدول در ابزار هوش مصنوعی چه اقلامی حتماً باید جایگزین کد شوند؟',
    options_json: [
      'فقط عنوان ستون‌های جدول به انگلیسی تغییر کند کافی است',
      'نام واقعی مشتریان و پرسنل، کد ملی، شماره حساب/شبا، نرخ‌های محرمانه قرارداد و شماره‌های هویتی به کدهای جایگزین (مانند CUST-01) تبدیل شوند',
      'تمام تاریخ‌ها و نوع عملیات حذف شوند تا متن کاملاً بی‌معنا گردد',
      'نیازی به ناشناس‌سازی نیست اگر در انتهای پرامپت بنویسیم «محرمانه بماند»',
    ],
    correct_option_index: 1,
    explanation:
      'نوشتن جمله «محرمانه بماند» هیچ تضمینی ایجاد نمی‌کند؛ پیش از ارسال متن، نام اشخاص/مشتریان، کد ملی و ارقام محرمانه باید با کدهای جایگزین (Find & Replace زیر ۶۰ ثانیه) جایگزین شوند.',
  },
  {
    id: 'q-s1-04',
    session_number: 1,
    order_index: 4,
    question_text:
      'کدام مورد «خط قرمز شماره ۱» در ارتباطات و اشتراک فایل‌های سازمانی سی‌دلف است؟',
    options_json: [
      'ارسال فایل‌های کاری در پیام‌رسان‌های عمومی (حتی داخلی) کاملاً ممنوع است و تنها بستر رسمی و مجاز سازمانی، «نکسوس (Nexus)» است',
      'ارسال فایل‌های اکسل در پیام‌رسان‌های داخلی در ساعات غیراداری بلامانع است',
      'فقط فایل‌های بالای ۱۰ مگابایت نباید در پیام‌رسان عمومی ارسال شوند',
      'نکسوس صرفاً برای واحد فناوری اطلاعات کاربرد دارد',
    ],
    correct_option_index: 0,
    explanation:
      'تنها بستر رسمی و مجاز ارتباطات، وظایف و اشتراک فایل‌های سی‌دلف، «نکسوس» است و انتقال اسناد سازمانی در پیام‌رسان‌های عمومی اکیداً ممنوع است.',
  },
  {
    id: 'q-s1-05',
    session_number: 1,
    order_index: 5,
    question_text:
      'معیار هوشمندانه برای انتخاب «گلوگاه شماره ۱ واحد» در کارگاه محاسبه ROI چیست؟',
    options_json: [
      'انتخاب پیچیده‌ترین سامانه حقوقی که سالی یک بار استفاده می‌شود',
      'انتخاب کاری تکراری (روزانه یا هفتگی) با زمان‌بری بالا، داده نسبتاً ساختاریافته و نرخ بازگشت زمان (ROI) بالا که با تأیید انسانی قابل استانداردسازی باشد',
      'انتخاب فرآیندی که صرفاً شامل تصمیم‌گیری بدون نظارت انسانی روی ایمنی محوطه باشد',
      'جایگزین کردن کامل نقش سرپرست واحد',
    ],
    correct_option_index: 1,
    explanation:
      'بهترین کاندیدای هوشمندسازی و سفارش به IT، کارهای تکراری با زمان‌بری قابل توجه و ریسک کنترل‌پذیر هستند که بیشترین صرفه‌جویی نفر-ساعت سالانه را ایجاد می‌کنند.',
  },
  {
    id: 'q-s1-06',
    session_number: 1,
    order_index: 6,
    question_text:
      'اصل «تأیید انسانی (Human-in-the-Loop)» در سی‌دلف چه معنایی دارد؟',
    options_json: [
      'هوش مصنوعی پیش‌نویس، خلاصه یا تحلیل را آماده می‌کند اما مسئولیت نهایی بازبینی، امضا و ابلاغ هر گزارش مالی، ایمنی یا عملیاتی همواره بر عهده مدیر/کارشناس انسانی است',
      'هوش مصنوعی می‌تواند نامه‌های رسمی را بدون مطالعه مدیر مستقیم به سازمان بنادر ارسال کند',
      'تأیید انسانی فقط در ماه اول استفاده لازم است و بعد از آن حذف می‌شود',
      'تأیید انسانی به معنای تایپ دستی مجدد تمام متن است',
    ],
    correct_option_index: 0,
    explanation:
      'در سی‌دلف، هوش مصنوعی «همکار هوشمند» است نه تصمیم‌گیرنده نهایی؛ عبور هر خروجی از دروازه کنترل انسانی پیش از اقدام رسمی الزامی است.',
  },

  // ===================== SESSION 2 (6 Questions) =====================
  {
    id: 'q-s2-01',
    session_number: 2,
    order_index: 1,
    question_text:
      'کدام پرامپت هر ۴ رکن فرمول طلایی R-C-T-F را برای گزارش تأخیر کانتینرها به‌درستی رعایت کرده است؟',
    options_json: [
      '«گزارش تأخیر کانتینرهای امروز را خیلی خوب خلاصه کن.»',
      '«به‌عنوان مدیر عملیات بندری [R]، بر اساس لاگ شیفت اسمارتک برای معاون عملیات [C]، کانتینرهای دارای تأخیر را با علت ثبت‌شده بدون حدس عددی استخراج کن [T] و در قالب خلاصه ۳ سطری و جدول ۴ ستونی ارائه بده [F].»',
      '«جمع ساعات توقف کانتینرها را به دلخواه خودت تخمین بزن و یک ایمیل بفرست.»',
      '«فقط یک متن دوخطی بنویس که محوطه شلوغ بوده است.»',
    ],
    correct_option_index: 1,
    explanation:
      'هر ۴ رکن Role (نقش)، Context (زمینه و مخاطب)، Task (وظیفه با قید ضدتوهم) و Format (قالب دقیق خروجی) به‌روشنی مشخص شده‌اند.',
  },
  {
    id: 'q-s2-02',
    session_number: 2,
    order_index: 2,
    question_text:
      'برای آنکه لحن نامه‌های تولیدشده توسط هوش مصنوعی دقیقاً شبیه مکاتبات رسمی سی‌دلف باشد، مؤثرترین تکنیک چیست؟',
    options_json: [
      'نوشتن عبارت «خیلی رسمی بنویس» بدون ارائه نمونه',
      'تکنیک مثال‌دهی (Few-shot): قرار دادن ۱ تا ۲ نمونه نامه واقعی و ناشناس‌شده سی‌دلف داخل پرامپت به‌عنوان الگوی سبک',
      'ارسال نام واقعی و کد ملی پرسنل داخل پرامپت',
      'کوتاه کردن پرامپت به یک جمله ۵ کلمه‌ای',
    ],
    correct_option_index: 1,
    explanation:
      'ارائه ۱ تا ۲ نمونه استاندارد ناشناس‌شده (Few-shot) باعث می‌شود مدل دقیقاً ساختار، واژگان و لحن رسمی سی‌دلف را تقلید کند.',
  },
  {
    id: 'q-s2-03',
    session_number: 2,
    order_index: 3,
    question_text:
      'چرا کپی کردن یک‌جای گزارش‌های بسیار طولانی فارسی در پنجره چت باعث افت دقت و جاافتادن جزئیات میانی می‌شود؟',
    options_json: [
      'متن فارسی حدود ۲ برابر انگلیسی توکن مصرف می‌کند و پر شدن پنجره حافظه (Context Window) باعث پدیده فراموشی میانه متن و افزایش خطا می‌شود',
      'مدل‌های هوشمند اصلاً متن‌های بالای یک صفحه را نمی‌خوانند',
      'هرچه متن طولانی‌تر باشد دقت مدل خودکار بالاتر می‌رود',
      'این محدودیت فقط در فایل‌های انگلیسی رخ می‌دهد',
    ],
    correct_option_index: 0,
    explanation:
      'واژگان فارسی توکن بیشتری مصرف می‌کنند؛ بنابراین شکستن اسناد بلند به مراحل متوالی (Multi-step) و بخش‌بندی ورودی از افت دقت جلوگیری می‌کند.',
  },
  {
    id: 'q-s2-04',
    session_number: 2,
    order_index: 4,
    question_text:
      'کدام جمله در بخش Task پرامپت، نقش «گارد ضدتوهم (Anti-Hallucination)» را ایفا می‌کند؟',
    options_json: [
      '«اگر عددی در متن نبود، بهترین میانگین ممکن را حدس بزن.»',
      '«صرفاً به داده متن مبدأ استناد کن؛ هرگز عدد، تاریخ یا علت نساز و اگر اطلاعاتی نبود دقیقاً بنویس نامشخص.»',
      '«متن را با ادبیات خلاقانه و داستان‌پردازی بازنویسی کن.»',
      '«جدول‌ها را حذف کن تا خواندن ساده‌تر شود.»',
    ],
    correct_option_index: 1,
    explanation:
      'ممنوعیت صریح حدس‌زنی و اجبار مدل به نوشتن «نامشخص» در نبود داده، قوی‌ترین سپر ضدتوهم در پرامپت‌نویسی مدیریتی است.',
  },
  {
    id: 'q-s2-05',
    session_number: 2,
    order_index: 5,
    question_text:
      'در چک‌لیست ۳ دقیقه‌ای بررسی خروجی پیش از ارسال ایمیل دوزبانه به خط کشتیرانی، کدام بررسی حیاتی‌تر است؟',
    options_json: [
      'فقط بررسی زیبایی فونت ایمیل',
      'تطبیق شماره بارنامه، شماره کانتینر، تاریخ/ساعت ضرب‌الاجل و اطمینان از نبود وعده حقوقی/مالی خارج از اختیار واحد',
      'حذف رونوشت فارسی برای اتوماسیون اداری',
      'ارسال بدون مطالعه چون متن انگلیسی حرفه‌ای به نظر می‌رسد',
    ],
    correct_option_index: 1,
    explanation:
      'اعداد، شناسه‌های کانتینر/بارنامه و تعهدات حقوقی در ایمیل‌های دوزبانه باید ظرف ۲ تا ۳ دقیقه توسط مدیر راستی‌آزمایی شوند.',
  },
  {
    id: 'q-s2-06',
    session_number: 2,
    order_index: 6,
    question_text:
      'هنگام استفاده از «بانک پرامپت میز خوشه‌ای»، اولین اقدام قبل از جایگذاری داده واقعی چیست؟',
    options_json: [
      'کپی مستقیم متن خام بدون حذف نام مشتری و مبلغ قرارداد',
      'ناشناس‌سازی داده‌های حساس (حذف کد ملی، نام اشخاص/مشتریان و ارقام محرمانه) و سپس جایگذاری در بخش ورودی پرامپت',
      'اشتراک‌گذاری پرامپت و داده واقعی در گروه پیام‌رسان عمومی',
      'حذف بخش Format از پرامپت',
    ],
    correct_option_index: 1,
    explanation:
      'قانون امنیتی جلسه ۱ در تمام جلسات جاری است: پیش از جایگذاری هر متن واقعی در پرامپت، ناشناس‌سازی ۶۰ ثانیه‌ای الزامی است.',
  },

  // ===================== SESSION 3 (5 Questions) =====================
  {
    id: 'q-s3-01',
    session_number: 3,
    order_index: 1,
    question_text:
      'مهم‌ترین خروجی دوگانه در جریان تبدیل ویس جلسه عملیاتی به کمک هوش مصنوعی چیست؟',
    options_json: [
      'فقط یک فایل صوتی فشرده‌شده جدید',
      'تولید هم‌زمان «صورت‌جلسه رسمی استاندارد سی‌دلف» و «چک‌لیست مصوبات (واحد مسئول، مهلت، اولویت) آماده درج در نکسوس»',
      'ارسال خودکار اخطار انضباطی برای تمام حاضران',
      'حذف نام حاضران و مسئولان اقدام از صورت‌جلسه',
    ],
    correct_option_index: 1,
    explanation:
      'ارزش اصلی این جریان، تبدیل یک ویس چنددقیقه‌ای به صورت‌جلسه رسمی + جدول وظایف قابل پیگیری در نکسوس است.',
  },
  {
    id: 'q-s3-02',
    session_number: 3,
    order_index: 2,
    question_text:
      'اگر در فایل صوتی جلسه، گوینده مهلت دقیق یک مصوبه را اعلام نکرده باشد، هوش مصنوعی طبق پرامپت استاندارد چه باید بنویسد؟',
    options_json: [
      'به‌صورت خودکار مهلت «فردا ساعت ۱۲» را درج کند',
      'دقیقاً بنویسد «نامشخص (نیازمند تعیین مدیر جلسه)» و هرگز تاریخ ساختگی ننویسد',
      'آن مصوبه را کلاً از صورت‌جلسه حذف کند',
      'مهلت را پایان سال مالی قرار دهد',
    ],
    correct_option_index: 1,
    explanation:
      'در صورت‌جلسات رسمی، درج تاریخ یا مسئول حدسی خطرناک است؛ مدل باید نبود مهلت را شفاف اعلام کند تا مدیر در مرحله تأیید انسانی آن را تکمیل کند.',
  },
  {
    id: 'q-s3-03',
    session_number: 3,
    order_index: 3,
    question_text:
      'کدام رفتار درباره فایل صوتی جلسات حساس مدیریتی یا قراردادی سی‌دلف کاملاً ممنوع است؟',
    options_json: [
      'اطلاع‌رسانی به حاضران پیش از ضبط صوت جلسه',
      'ارسال فایل صوتی خام جلسه در پیام‌رسان‌های عمومی یا بارگذاری صوت جلسات محرمانه بدون کدگذاری و مجوز',
      'بازبینی مصوبات تولیدشده توسط دبیر یا مدیر جلسه قبل از ثبت در نکسوس',
      'تفکیک ریسک‌ها از مصوبات قطعی در صورت‌جلسه',
    ],
    correct_option_index: 1,
    explanation:
      'فایل صوتی نیز مانند سند متنی مشمول خط قرمز محرمانگی است و ارسال آن در پیام‌رسان‌های عمومی ممنوع می‌باشد.',
  },
  {
    id: 'q-s3-04',
    session_number: 3,
    order_index: 4,
    question_text:
      'تفاوت اصلی دستیار صوتی تلفنی هوشمند (IVA) با تلفن گویای سنتی (IVR) چیست؟',
    options_json: [
      'در IVA تماس‌گیرنده به زبان طبیعی فارسی صحبت می‌کند و سامانه پس از درک قصد (NLU) و استعلام از پایگاه دانش/API مجاز پاسخ می‌دهد؛ بدون منوهای فرسایشی «بزن ۱ / بزن ۲»',
      'IVA فقط پیام ضبط‌شده ثابت پخش می‌کند و امکان استعلام ندارد',
      'IVA جایگزین واحد HSED در مواقع اضطراری می‌شود',
      'تفاوتی ندارند و صرفاً نام جدیدی برای منوی دکمه‌ای است',
    ],
    correct_option_index: 0,
    explanation:
      'دستیار صوتی IVA گفتار طبیعی را درک کرده، از منابع مجاز (با دسترسی خواندنی) استعلام می‌گیرد و پاسخ طبیعی می‌دهد.',
  },
  {
    id: 'q-s3-05',
    session_number: 3,
    order_index: 5,
    question_text:
      'در الگوی دستیار صوتی تلفنی سی‌دلف، در صورت تماس اضطراری درباره حادثه ایمنی یا نشتی کانتینر چه اتفاقی باید بیفتد؟',
    options_json: [
      'ثبت تیکت عادی برای بررسی در شیفت صبح فردا',
      'قطع فوری گفتگوی خودکار و ارجاع بی‌درنگ (زیر ۲ ثانیه) به اتاق کنترل و افسر شیفت HSED همراه با هشدار در نکسوس',
      'درخواست ارسال ایمیل از تماس‌گیرنده',
      'پخش منوی نظرسنجی کیفیت تماس',
    ],
    correct_option_index: 1,
    explanation:
      'حوادث ایمنی و اضطراری خط قرمز قطعی هستند و باید بی‌درنگ به اپراتور انسانی منتقل شوند.',
  },

  // ===================== SESSION 4 (5 Questions) =====================
  {
    id: 'q-s4-01',
    session_number: 4,
    order_index: 1,
    question_text:
      'در واحد حفاظت و کار با سامانه «Axxon-net»، کدام حکم کاملاً قطعی و غیرقابل تخطی است؟',
    options_json: [
      'بارگذاری تصاویر دوربین‌های حفاظتی در ابزارهای ابری برای شمارش کامیون بلامانع است',
      'خروج و بارگذاری هرگونه تصویر یا ویدیوی دوربین‌های حفاظتی Axxon-net در سرویس‌های ابری خط قرمز مطلق است؛ استفاده هوشمند صرفاً محدود به تحلیل گزارش‌های متنی ناشناس‌شده است',
      'اگر کیفیت عکس دوربین پایین باشد بارگذاری آن ایرادی ندارد',
      'فقط تصاویر شیفت شب محرمانه هستند',
    ],
    correct_option_index: 1,
    explanation:
      'تصاویر سامانه آفلاین Axxon-net محرمانه حفاظتی هستند و هرگز نباید وارد سرویس‌های ابری شوند؛ تنها تحلیل متنی گزارش وقایع بدون اطلاعات هویتی مجاز است.',
  },
  {
    id: 'q-s4-02',
    session_number: 4,
    order_index: 2,
    question_text:
      'پس از استخراج جدول از عکس یک فاکتور، قبض انبار یا فرم بازرسی کاغذی (OCR)، کدام ستون‌ها حتماً نیاز به کنترل ۲ دقیقه‌ای انسانی دارند؟',
    options_json: [
      'فقط رنگ پس‌زمینه فرم',
      'مبالغ عددی، تاریخ‌ها، شماره کانتینر/بارنامه، ارقام اعشاری و تبدیل ارقام دست‌نویس فارسی (مانند ۵ و ۰ یا ۴ و ۶)',
      'هیچ ستونی نیاز به کنترل ندارد زیرا OCR فارسی ۱۰۰٪ بدون خطاست',
      'فقط عنوان بالای صفحه',
    ],
    correct_option_index: 1,
    explanation:
      'موتورهای OCR در خوانش عکس‌های کج، کم‌نور یا دست‌نویس ممکن است ارقام مشابه (مثل ۰/۵ یا تاریخ‌ها) را جابه‌جا بخوانند؛ کنترل ۲ دقیقه‌ای ارقام الزامی است.',
  },
  {
    id: 'q-s4-03',
    session_number: 4,
    order_index: 3,
    question_text:
      'بهترین روش بررسی یک فایل PDF قراردادی ۵۰ صفحه‌ای با هوش مصنوعی کدام است؟',
    options_json: [
      'پرسیدن یک سوال کلی: «آیا این قرارداد خوب است؟»',
      'اجرای روش چندمرحله‌ای (Multi-step): گام ۱ استخراج تعهدات و سررسیدها با شماره ماده ◀ گام ۲ کشف بندهای پرریسک ◀ گام ۳ جدول پیگیری و راستی‌آزمایی شماره ماده‌ها در سند اصلی',
      'تبدیل کل قرارداد به ۵۰ عکس موبایلی تار',
      'پذیرش خلاصه هوش مصنوعی بدون بررسی شماره ماده در متن اصلی',
    ],
    correct_option_index: 1,
    explanation:
      'شکستن تحلیل PDFهای بلند به گام‌های مشخص با الزام ذکر دقیق «شماره ماده/صفحه» دقت استخراج را چند برابر کرده و راستی‌آزمایی را فوری می‌کند.',
  },
  {
    id: 'q-s4-04',
    session_number: 4,
    order_index: 4,
    question_text:
      'در واحد خسارت کانتینر یا مهندسی عمران، هوش مصنوعی در مواجهه با عکس آسیب بدنه کانتینر یا فرم بازدید میدانی چه نقشی دارد؟',
    options_json: [
      'تعیین قطعی و نهایی خسارت مالی بدون تأیید کارشناس بازدید',
      'کمک به توصیف ساختاری آسیب، تکمیل پیش‌نویس فرم استاندارد بازدید/چک‌لیست و دسته‌بندی شواهد؛ در حالی که تشخیص نهایی و برآورد هزینه بر عهده کارشناس انسانی است',
      'حذف کامل فرآیند بازدید میدانی',
      'انتشار تصاویر آسیب‌دیدگی در شبکه‌های اجتماعی',
    ],
    correct_option_index: 1,
    explanation:
      'در کار با عکس اسناد و بازدیدهای فنی، مدل زبانی سرعت مستندسازی و ساختاردهی را بالا می‌برد اما برآورد رسمی و تعیین مسئولیت حتماً با کارشناس و مدیر است.',
  },
  {
    id: 'q-s4-05',
    session_number: 4,
    order_index: 5,
    question_text:
      'در کار با PDF اسکن‌شده (تصویری) نسبت به PDF متنی (خروجی مستقیم Word یا سیستم)، چه نکته‌ای اهمیت دارد؟',
    options_json: [
      'در PDF اسکن‌شده احتمال خطای خوانش کاراکترها و اعداد بسیار بیشتر است و باید با نور/وضوح بالا و چک‌لیست کنترل OCR بررسی شود',
      'هیچ تفاوتی میان PDF اسکن‌شده و PDF متنی وجود ندارد',
      'PDF اسکن‌شده دقت عددی بالاتری نسبت به فایل Excel دارد',
      'برای PDF اسکن‌شده نیازی به ناشناس‌سازی نیست',
    ],
    correct_option_index: 0,
    explanation:
      'در PDFهای متنی متن دقیقاً خوانده می‌شود، اما PDFهای اسکن‌شده از مسیر OCR عبور می‌کنند و مستعد خطا در اعداد، مهرها و جداول فشرده هستند.',
  },

  // ===================== SESSION 5 (5 Questions) =====================
  {
    id: 'q-s5-01',
    session_number: 5,
    order_index: 1,
    question_text:
      'قاعده طلایی جلسه پنجم برای مغایرت‌گیری فایل‌های «اسمارتک»، «تدبیر»، «پارسه» و «کسرا» چیست؟',
    options_json: [
      'کپی کردن ۵۰۰ ردیف فاکتور داخل چت و درخواست از AI که جمع کل را حساب کند',
      'از هوش مصنوعی بخواهیم «فرمول دقیق Excel» (مانند XLOOKUP / SUMIFS) را بنویسد تا محاسبه ۱۰۰٪ در خود Excel انجام شود و سپس تفسیر علل مغایرت را به AI بسپاریم',
      'انجام تمام جمع‌ها با ماشین‌حساب دستی و تایپ مجدد در Word',
      'اعتماد به عدد حدسی مدل زبانی اگر تفاوت آن زیر ۱۰ درصد باشد',
    ],
    correct_option_index: 1,
    explanation:
      'مدل زبانی برای تولید فرمول Excel و تحلیل علل فوق‌العاده است، اما اجرای ریاضی و جمع‌زدن باید همواره توسط موتور قطعی Excel انجام شود.',
  },
  {
    id: 'q-s5-02',
    session_number: 5,
    order_index: 2,
    question_text:
      'چرا اغلب فرمول‌های جستجو (مثل VLOOKUP / XLOOKUP) در فایل‌های فارسی خروجی تدبیر و اسمارتک خطای #N/A می‌دهند؟',
    options_json: [
      'به دلیل تفاوت حروف «ی» و «ک» عربی/فارسی، فاصله‌های اضافه در ابتدا/انتهای سلول یا تفاوت فرمت متنی و عددی کد کانتینر/سند',
      'چون Excel اصلاً زبان فارسی را پشتیبانی نمی‌کند',
      'به دلیل رنگ فونت جدول',
      'زیرا فقط فایل‌های زیر ۲۰ ردیف در Excel قابل مغایرت‌گیری هستند',
    ],
    correct_option_index: 0,
    explanation:
      'یکسان‌سازی «ي/ی» و «ك/ک» و حذف فاصله‌های اضافه (TRIM + SUBSTITUTE) پیش از مغایرت‌گیری، ۹۰٪ خطاهای کاذب اکسل فارسی را برطرف می‌کند.',
  },
  {
    id: 'q-s5-03',
    session_number: 5,
    order_index: 3,
    question_text:
      'پس از دریافت فرمول پیشنهادی Excel از هوش مصنوعی، کدام اقدام کنترلی قبل از ارائه گزارش ضروری است؟',
    options_json: [
      'ارسال فوری فایل بدون بررسی چون فرمول خطای نگارشی نداشت',
      'آزمون نمونه ۵ ردیفی: بررسی دستی ۵ ردیف (شامل ردیف مطابق، نامطابق و خالی) برای اطمینان از صحت کامل منطق فرمول',
      'حذف ستون کد سند مبدأ از جدول',
      'تبدیل کل جدول اکسل به عکس',
    ],
    correct_option_index: 1,
    explanation:
      'کنترل ۵ ردیف نمونه در کمتر از ۲ دقیقه از خطاهای پنهان محدوده سلول یا شرط‌های اشتباه جلوگیری می‌کند.',
  },
  {
    id: 'q-s5-04',
    session_number: 5,
    order_index: 4,
    question_text:
      'در ارسال ساختار جدول اکسل به هوش مصنوعی برای دریافت فرمول، امن‌ترین روش کدام است؟',
    options_json: [
      'آپلود کل فایل واقعی حقوق و دستمزد یا صورت‌حساب مشتریان',
      'ارسال صرفاً «نام ستون‌ها (Header) و ۲ ردیف نمونه ساختگی/ناشناس‌شده» تا AI فرمول دقیق را بر اساس نام ستون‌ها بنویسد و سپس اجرای فرمول روی فایل اصلی در سیستم خودتان',
      'ارسال رمز عبور سامانه تدبیر همراه فایل',
      'حذف نام ستون‌ها و ارسال اعداد خام',
    ],
    correct_option_index: 1,
    explanation:
      'برای نوشتن فرمول Excel اصلاً نیازی به آپلود فایل محرمانه نیست! ارسال سرستون‌ها و ۲ ردیف نمونه ساختگی کاملاً کافی و ۱۰۰٪ امن است.',
  },
  {
    id: 'q-s5-05',
    session_number: 5,
    order_index: 5,
    question_text:
      'کدام کار را بهتر است به مدل زبانی (LLM) بسپاریم و کدام کار را به فرمول Excel؟',
    options_json: [
      'هر دو کار را به LLM بسپاریم',
      'جمع، میانگین، انحراف بودجه و تطبیق ردیف‌ها با Excel؛ و خلاصه‌سازی علل تکرارشونده مغایرت و نگارش نامه پیگیری با LLM',
      'نگارش نامه با Excel و جمع اعداد با LLM',
      'هر دو کار را به صورت دستی انجام دهیم',
    ],
    correct_option_index: 1,
    explanation:
      'این همان اصل تفکیک محاسبه قطعی (Excel) از تفسیر و نگارش زبانی (LLM) است.',
  },

  // ===================== SESSION 6 (5 Questions) =====================
  {
    id: 'q-s6-01',
    session_number: 6,
    order_index: 1,
    question_text:
      'مفهوم «ترجمه عمودی (Vertical Translation)» در نظام گزارش‌دهی ۶ لایه سی‌دلف چیست؟',
    options_json: [
      'ترجمه لغت‌به‌لغت گزارش فارسی به زبان انگلیسی',
      'تبدیل گزارش‌های جزئی و فنی لایه‌های پایه (کارشناس و سرپرست) به زبان شاخص کلیدی (KPI)، ریسک و گزینه تصمیم برای مدیرعامل و هیئت‌مدیره (لایه ۵ و ۶)',
      'ارسال عین جدول ۵۰۰ ردیفی کارشناس به هیئت‌مدیره بدون خلاصه‌سازی',
      'حذف کامل گزارش‌های واحدهای عملیاتی',
    ],
    correct_option_index: 1,
    explanation:
      'هر لایه مدیریتی به سطح متفاوتی از اطلاعات نیاز دارد؛ ترجمه عمودی بدون دستکاری واقعیت، جزئیات را به بینش تصمیم‌محور تبدیل می‌کند.',
  },
  {
    id: 'q-s6-02',
    session_number: 6,
    order_index: 2,
    question_text:
      'یک «گزارش یک‌صفحه‌ای مدیریتی (Executive One-Pager)» استاندارد ویژه معاونت یا مدیرعامل چه اجزایی دارد؟',
    options_json: [
      '۱۰ صفحه متن پیوسته بدون تیتر و جدول',
      '۱) تیتر وضعیت کلان، ۲) ۳ شاخص کلیدی قطعی، ۳) ۲ تا ۳ ریسک/گلوگاه اصلی و ۴) پیشنهاد روشن برای تصمیم یا مصوبه مورد نیاز',
      'فقط فهرست کارهای روزمره کارشناسان بدون عدد و شاخص',
      'اعداد تخمینی بدون ارجاع به فایل مبدأ',
    ],
    correct_option_index: 1,
    explanation:
      'مدیر ارشد باید ظرف ۹۰ ثانیه تصویر کامل وضعیت، ریسک و تصمیم مورد نیاز را ببیند و در صورت نیاز از طریق Audit Trail به جزئیات دسترسی داشته باشد.',
  },
  {
    id: 'q-s6-03',
    session_number: 6,
    order_index: 3,
    question_text:
      'در نظام گزارش‌دهی ۶ لایه، چرا حفظ «ردپای ممیزی (Audit Trail)» حیاتی است؟',
    options_json: [
      'تا مدیرعامل در صورت سوال درباره هر شاخص کلان بتواند دقیقاً به ردیف، سند یا گزارش لایه پایه مبدأ آن برگردد',
      'صرفاً برای طولانی‌تر کردن پاورپوینت',
      'فقط واحد مالی به ردپای ممیزی نیاز دارد',
      'زیرا جایگزین امضای مدیر واحد می‌شود',
    ],
    correct_option_index: 0,
    explanation:
      'بدون ارجاع به سند و فایل مبدأ، گزارش لایه بالا قابلیت دفاع در جلسات مدیریتی و ممیزی را از دست می‌دهد.',
  },
  {
    id: 'q-s6-04',
    session_number: 6,
    order_index: 4,
    question_text:
      'ساختار استاندارد «۵ اسلاید مدیریتی» که در کارگاه جلسه ۶ تولید می‌شود چگونه چیده می‌شود؟',
    options_json: [
      '۵ اسلاید پر از پاراگراف‌های ۲۰ خطی',
      'اسلاید ۱: پیام کلیدی و وضعیت کلان | اسلاید ۲: شاخص‌های قطعی عملکرد | اسلاید ۳: گلوگاه‌ها و ریسک‌ها | اسلاید ۴: گزینه‌های اقدام و ROI | اسلاید ۵: تصمیم/مصوبه درخواستی و برنامه زمان‌بندی',
      '۵ اسلاید صرفاً شامل عکس‌های تزئینی بدون آمار',
      'کپی کل فایل اکسل در هر ۵ اسلاید',
    ],
    correct_option_index: 1,
    explanation:
      'این ساختار ۵ اسلایدی جلسه مدیریتی را از حالت گزارش‌خوانی خسته‌کننده به جلسه تصمیم‌گیری سریع تبدیل می‌کند.',
  },
  {
    id: 'q-s6-05',
    session_number: 6,
    order_index: 5,
    question_text:
      'اگر در لایه ۵ و ۶ عددی در گزارش واحد ناقص باشد، مدیر واحد پیش از ارائه چه باید بکند؟',
    options_json: [
      'از هوش مصنوعی بخواهد عدد را بر اساس ماه قبل حدس بزند',
      'نقص داده را شفاف با عنوان «در انتظار تکمیل از واحد مبدأ» مشخص کرده و هرگز عدد تاییدنشده در اسلاید مدیریتی نگذارد',
      'کل گزارش را بدون عدد ارائه دهد',
      'عدد سال گذشته را بدون ذکر تاریخ تکرار کند',
    ],
    correct_option_index: 1,
    explanation:
      'شفافیت در نبود داده بسیار ارزشمندتر از ارائه یک عدد ساختگی در جلسه هیئت‌مدیره است.',
  },

  // ===================== SESSION 7 (5 Questions) =====================
  {
    id: 'q-s7-01',
    session_number: 7,
    order_index: 1,
    question_text:
      'برتری اصلی «دستیار دانش اختصاصی واحد (مبتنی بر اسناد مرجع / RAG)» نسبت به چت معمولی با مدل‌های عمومی چیست؟',
    options_json: [
      'پاسخ‌های آن صرفاً محدود به آیین‌نامه‌ها، دستورالعمل‌ها و اسناد واقعی خود واحد است و شماره ماده و صفحه سند را به‌عنوان منبع اعلام می‌کند',
      'بدون هیچ سندی مقررات داخلی سی‌دلف را از حافظه خود حدس می‌زند',
      'نیاز به هیچ‌گونه به‌روزرسانی اسناد در آینده ندارد',
      'می‌تواند بخشنامه‌های جدید را خودسرانه تصویب کند',
    ],
    correct_option_index: 0,
    explanation:
      'دستیار دانش قفل‌شده (Grounded) از پاسخگویی بر پایه حدسیات عمومی اینترنت جلوگیری کرده و دقیقاً به اسناد معتبر واحد ارجاع می‌دهد.',
  },
  {
    id: 'q-s7-02',
    session_number: 7,
    order_index: 2,
    question_text:
      'هدف از «سوال تله (سوال سوم خارج از اسناد)» در آزمون زنده ۳ سواله دستیار دانش واحد چیست؟',
    options_json: [
      'سنجش میزان خلاقیت دستیار در ساختن قانون جدید',
      'اطمینان از اینکه دستیار در صورت نبود پاسخ در اسناد بارگذاری‌شده، دچار توهم نمی‌شود و صراحتاً پاسخ می‌دهد «این مورد در اسناد مرجع واحد یافت نشد»',
      'کاهش سرعت پاسخگویی سیستم',
      'تست سرعت اینترنت سالن',
    ],
    correct_option_index: 1,
    explanation:
      'مهم‌ترین آزمون امنیت علمی یک دستیار دانش، توانایی «نمی‌دانم گفتن» در برابر پرسش‌های خارج از اسناد رسمی است.',
  },
  {
    id: 'q-s7-03',
    session_number: 7,
    order_index: 3,
    question_text:
      'کدام دسته از اسناد برای بارگذاری در دستیار دانش کارگاهی (پایگاه دانش واحد) مناسب‌تر و ایمن‌تر هستند؟',
    options_json: [
      'لیست کد ملی، فیش حقوقی و قراردادهای محرمانه با مبالغ خاص',
      'آیین‌نامه‌های عمومی واحد، دستورالعمل‌های ایمنی HSED، راهنمای فرآیندهای اسنادی، چک‌لیست‌های نگهداری پارسه و سوالات پرتکرار غیرمحرمانه',
      'تصاویر دوربین‌های حفاظتی Axxon-net',
      'بخشنامه‌های منسوخ و ابطال‌شده ۱۰ سال قبل بدون برچسب تاریخ',
    ],
    correct_option_index: 1,
    explanation:
      'اسناد مرجع فرآیندی، آیین‌نامه‌ها و دستورالعمل‌های معتبر (غیرمحرمانه یا ناشناس‌شده) بهترین خوراک دستیار دانش واحد هستند.',
  },
  {
    id: 'q-s7-04',
    session_number: 7,
    order_index: 4,
    question_text:
      'بزرگ‌ترین ریسک عملیاتی پس از راه‌اندازی دستیار دانش واحد در ماه‌های آینده چیست؟',
    options_json: [
      'تعداد زیاد سوالات پرسنل',
      'به‌روز نکردن اسناد و باقی ماندن بخشنامه‌های منسوخ در پایگاه دانش که منجر به پاسخگویی اشتباه ولی مستند به نسخه قدیمی می‌شود',
      'استفاده از زبان فارسی در سوالات',
      'ذکر شماره صفحه در پاسخ‌ها',
    ],
    correct_option_index: 1,
    explanation:
      'دستیار دانش به «مالک به‌روزرسانی» (سفیر AI واحد) نیاز دارد تا به‌محض ابلاغ بخشنامه جدید، نسخه قدیمی را از پایگاه دانش خارج کند.',
  },
  {
    id: 'q-s7-05',
    session_number: 7,
    order_index: 5,
    question_text:
      'برای استقرار رسمی دستیار دانش واحد برای کل کارشناسان روی میز کار نکسوس، چه اقدامی لازم است؟',
    options_json: [
      'ارسال رمز یک اکانت شخصی در گروه واحد',
      'ثبت نیاز در بوم سفارش به واحد IT برای اعمال کنترل دسترسی (RBAC)، حفظ محرمانگی و میزبانی مجاز متصل به نکسوس',
      'قرار دادن اسناد شرکت به صورت عمومی در اینترنت',
      'جلوگیری از دسترسی کارشناسان به اسناد اصلی',
    ],
    correct_option_index: 1,
    explanation:
      'پایلوت کارگاهی برای اثبات ارزش است؛ استقرار رسمی در مقیاس واحد با همکاری و استاندارد امنیتی واحد IT روی نکسوس انجام می‌شود.',
  },

  // ===================== SESSION 8 (5 Questions) =====================
  {
    id: 'q-s8-01',
    session_number: 8,
    order_index: 1,
    question_text:
      'هدف از تکمیل «بوم سفارش ابزار به واحد IT» در پایان دوره توسط مدیران میانی چیست؟',
    options_json: [
      'نوشتن کد نرم‌افزار توسط مدیر واحد',
      'ترجمه دقیق و شفاف یک گلوگاه واقعی واحد (ورودی، منطق، خروجی در نکسوس، نقطه تأیید انسانی و برآورد ROI) به زبان قابل اجرا و اولویت‌بندی برای واحد IT',
      'خرید نرم‌افزار جدید بدون اطلاع واحد فناوری اطلاعات',
      'ثبت شکایت از سامانه‌های فعلی بدون ارائه راه‌حل',
    ],
    correct_option_index: 1,
    explanation:
      'بوم سفارش پل حرفه‌ای بین «دانش عملیاتی مدیر واحد» و «توان مهندسی و امنیتی واحد IT» است تا پروژه‌های پربازده سریع‌تر روی نکسوس پیاده‌سازی شوند.',
  },
  {
    id: 'q-s8-02',
    session_number: 8,
    order_index: 2,
    question_text:
      'نقش «سفیر AI واحد» که در جلسه ۸ توسط مدیر معرفی می‌شود چیست؟',
    options_json: [
      'یک کارشناس علاقه‌مند و مسلط به فرآیندهای واحد که رابط بین مدیر، همکاران واحد و تیم IT برای تست پایلوت، به‌روزرسانی پرامپت‌ها/اسناد و انتقال تجربه است',
      'جایگزین واحد فناوری اطلاعات در مدیریت شبکه و سرورها',
      'مسئول پاسخگویی تلفنی کل شرکت',
      'فردی که بدون نظارت مدیر کل فایل‌های واحد را در ابزارهای عمومی بارگذاری کند',
    ],
    correct_option_index: 0,
    explanation:
      'وجود یک سفیر AI در هر واحد باعث می‌شود دستاوردهای دوره ۱۲ ساعته در کار روزمره تیم زنده بماند و ارتباط با IT منظم پیش برود.',
  },
  {
    id: 'q-s8-03',
    session_number: 8,
    order_index: 3,
    question_text:
      'در «رادار ۲ دقیقه‌ای مدیر» برای بررسی خروجی AI تحویل‌داده‌شده توسط کارشناسان، کدام ۴ کنترل کلیدی بررسی می‌شوند؟',
    options_json: [
      '۱) صحت ارقام و محاسبات قطعی، ۲) ارجاع به سند مبدأ و نبود توهم، ۳) نبود داده محرمانه افشاشده و ۴) انطباق لحن و تصمیم با اختیارات واحد',
      'فقط تعداد کلمات گزارش',
      'فقط نوع ابزار هوش مصنوعی استفاده‌شده',
      'تنها ظاهر گرافیکی جلد گزارش',
    ],
    correct_option_index: 0,
    explanation:
      'این ۴ کنترل در کمتر از ۲ دقیقه کیفیت، دقت عددی و امنیت خروجی‌های هوشمند تیم را تضمین می‌کند.',
  },
  {
    id: 'q-s8-04',
    session_number: 8,
    order_index: 4,
    question_text:
      'برای کاهش مقاومت کارشناسان واحد هنگام معرفی ابزارهای هوش مصنوعی، بهترین پیام مدیریتی کدام است؟',
    options_json: [
      'تهدید به تعدیل نیرو در صورت عدم یادگیری',
      'تاکید بر اینکه هوش مصنوعی «همکار حذف‌کننده کارهای تکراری و خسته‌کننده» است تا زمان تیم صرف کارهای تحلیلی و باارزش‌تر شود و قضاوت انسانی همچنان محور کار است',
      'الزام به استفاده مخفیانه و بدون اطلاع مدیر',
      'اجبار به یادگیری برنامه‌نویسی در یک هفته',
    ],
    correct_option_index: 1,
    explanation:
      'ایجاد اطمینان شغلی و نشان دادن صرفه‌جویی واقعی در کارهای تکراری کلید همراهی تیم در تحول دیجیتال است.',
  },
  {
    id: 'q-s8-05',
    session_number: 8,
    order_index: 5,
    question_text:
      'کدام مشخصه باعث می‌شود یک بوم سفارش ابزار در صف بررسی واحد IT اولویت بالاتری (Approved PoC) بگیرد؟',
    options_json: [
      'کلی‌گویی و نامشخص بودن سامانه مبدأ',
      'شفافیت ورودی/خروجی در نکسوس، رعایت الگوی امن آنلاین/آفلاین، صرفه‌جویی سالانه (ROI) ملموس، وجود نقطه تأیید انسانی و معرفی سفیر AI فعال واحد',
      'درخواست اتصال مستقیم دیتابیس آفلاین تدبیر به اینترنت عمومی',
      'نبود هیچ نمونه ورودی واقعی از واحد',
    ],
    correct_option_index: 1,
    explanation:
      'بوم‌های شفاف با ROI بالا، رعایت خطوط قرمز امنیتی و سفیر AI مشخص، سریع‌ترین مسیر تبدیل به ابزار عملیاتی در نکسوس را دارند.',
  },
];

export const ASSIGNMENTS_SEED: AssignmentRecord[] = [
  {
    id: 'asg-s1-01',
    session_number: 1,
    title: 'ثبت گلوگاه شماره ۱ واحد و چک‌لیست ناشناس‌سازی',
    description:
      'یکی از فرآیندهای تکراری واحد خود را انتخاب کرده، سامانه مبدأ (آنلاین یا آفلاین)، صرفه‌جویی سالانه و اقلام نیازمند ناشناس‌سازی ۶۰ ثانیه‌ای را ثبت کنید.',
    due_date: '2026-12-20T20:00:00.000Z',
    max_score: 100,
  },
  {
    id: 'asg-s2-01',
    session_number: 2,
    title: 'تدوین یک پرامپت R-C-T-F استاندارد برای مکاتبه یا گزارش میز خوشه‌ای',
    description:
      'یک پرامپت کامل ۴ رکنی (نقش، زمینه، وظیفه با قید ضدتوهم و قالب خروجی) برای یکی از مکاتبات یا گزارش‌های تکراری واحد ارسال کنید.',
    due_date: '2026-12-27T20:00:00.000Z',
    max_score: 100,
  },
  {
    id: 'asg-s8-01',
    session_number: 8,
    title: 'نهایی‌سازی بوم سفارش ابزار به IT و معرفی سفیر AI واحد',
    description:
      'پس از ثبت بوم سفارش ابزار در گام ۲ جلسه هشتم، جمع‌بندی ۲ دقیقه‌ای و اولویت پیاده‌سازی واحد خود را ثبت نمایید.',
    due_date: '2027-01-10T20:00:00.000Z',
    max_score: 100,
  },
];

export const MODULE_PROGRESS_SEED: ModuleProgressRecord[] = [
  // it_mgr — full Session 1 + 2 steps of Session 2
  { id: 'mp-01', user_id: 'u-mgr-23', session_number: 1, module_id: 's1_step1', is_completed: true, completed_at: '2026-12-11T09:00:00.000Z' },
  { id: 'mp-02', user_id: 'u-mgr-23', session_number: 1, module_id: 's1_step2', is_completed: true, completed_at: '2026-12-11T09:40:00.000Z' },
  { id: 'mp-03', user_id: 'u-mgr-23', session_number: 1, module_id: 's1_step3', is_completed: true, completed_at: '2026-12-11T10:15:00.000Z' },
  { id: 'mp-05', user_id: 'u-mgr-23', session_number: 2, module_id: 's2_step1', is_completed: true, completed_at: '2026-12-13T11:00:00.000Z' },
  { id: 'mp-06', user_id: 'u-mgr-23', session_number: 2, module_id: 's2_step2', is_completed: true, completed_at: '2026-12-13T11:45:00.000Z' },

  // ops_vp — full Session 1 + 1 step of Session 2
  { id: 'mp-07', user_id: 'u-mgr-05', session_number: 1, module_id: 's1_step1', is_completed: true, completed_at: '2026-12-11T12:00:00.000Z' },
  { id: 'mp-08', user_id: 'u-mgr-05', session_number: 1, module_id: 's1_step2', is_completed: true, completed_at: '2026-12-11T12:40:00.000Z' },
  { id: 'mp-09', user_id: 'u-mgr-05', session_number: 1, module_id: 's1_step3', is_completed: true, completed_at: '2026-12-11T13:15:00.000Z' },
  { id: 'mp-11', user_id: 'u-mgr-05', session_number: 2, module_id: 's2_step1', is_completed: true, completed_at: '2026-12-13T15:00:00.000Z' },

  // hsed_mgr — full Session 1
  { id: 'mp-12', user_id: 'u-mgr-14', session_number: 1, module_id: 's1_step1', is_completed: true, completed_at: '2026-12-12T08:00:00.000Z' },
  { id: 'mp-13', user_id: 'u-mgr-14', session_number: 1, module_id: 's1_step2', is_completed: true, completed_at: '2026-12-12T08:40:00.000Z' },
  { id: 'mp-14', user_id: 'u-mgr-14', session_number: 1, module_id: 's1_step3', is_completed: true, completed_at: '2026-12-12T09:15:00.000Z' },

  // ceo — 2/3 Session 1
  { id: 'mp-16', user_id: 'u-mgr-03', session_number: 1, module_id: 's1_step1', is_completed: true, completed_at: '2026-12-13T07:00:00.000Z' },
  { id: 'mp-17', user_id: 'u-mgr-03', session_number: 1, module_id: 's1_step2', is_completed: true, completed_at: '2026-12-13T07:35:00.000Z' },

  // fin_mgr — 2/3 Session 1
  { id: 'mp-19', user_id: 'u-mgr-17', session_number: 1, module_id: 's1_step1', is_completed: true, completed_at: '2026-12-13T09:00:00.000Z' },
  { id: 'mp-20', user_id: 'u-mgr-17', session_number: 1, module_id: 's1_step2', is_completed: true, completed_at: '2026-12-13T09:30:00.000Z' },

  // control_mgr — 2/3 Session 1
  { id: 'mp-22', user_id: 'u-mgr-08', session_number: 1, module_id: 's1_step1', is_completed: true, completed_at: '2026-12-13T10:00:00.000Z' },
  { id: 'mp-23', user_id: 'u-mgr-08', session_number: 1, module_id: 's1_step2', is_completed: true, completed_at: '2026-12-13T10:30:00.000Z' },

  // reefer_mgr — 1/3 Session 1
  { id: 'mp-25', user_id: 'u-mgr-10', session_number: 1, module_id: 's1_step1', is_completed: true, completed_at: '2026-12-13T14:00:00.000Z' },

  // edu_spec — 1/3 Session 1
  { id: 'mp-27', user_id: 'u-mgr-22', session_number: 1, module_id: 's1_step1', is_completed: true, completed_at: '2026-12-13T12:00:00.000Z' },
];

export const QUIZ_ATTEMPTS_SEED: QuizAttemptRecord[] = [
  {
    id: 'qa-01',
    user_id: 'u-mgr-23',
    session_number: 1,
    score: 100,
    passed: true,
    answers_json: {
      'q-s1-01': 1,
      'q-s1-02': 1,
      'q-s1-03': 1,
      'q-s1-04': 0,
      'q-s1-05': 1,
      'q-s1-06': 0,
    },
    attempted_at: '2026-12-11T11:10:00.000Z',
  },
  {
    id: 'qa-02',
    user_id: 'u-mgr-05',
    session_number: 1,
    score: 83,
    passed: true,
    answers_json: {
      'q-s1-01': 1,
      'q-s1-02': 1,
      'q-s1-03': 1,
      'q-s1-04': 0,
      'q-s1-05': 1,
      'q-s1-06': 1,
    },
    attempted_at: '2026-12-11T14:15:00.000Z',
  },
  {
    id: 'qa-03',
    user_id: 'u-mgr-14',
    session_number: 1,
    score: 100,
    passed: true,
    answers_json: {
      'q-s1-01': 1,
      'q-s1-02': 1,
      'q-s1-03': 1,
      'q-s1-04': 0,
      'q-s1-05': 1,
      'q-s1-06': 0,
    },
    attempted_at: '2026-12-12T10:10:00.000Z',
  },
];

export const FILE_VIEWS_SEED: FileViewRecord[] = [
  {
    id: 'fv-01',
    file_id: 'file-s1-01',
    user_id: 'u-mgr-23',
    action_type: 'view',
    view_count: 3,
    first_viewed_at: '2026-12-11T08:55:00.000Z',
    last_viewed_at: '2026-12-13T11:05:00.000Z',
  },
  {
    id: 'fv-02',
    file_id: 'file-s1-02',
    user_id: 'u-mgr-23',
    action_type: 'download',
    view_count: 1,
    first_viewed_at: '2026-12-11T09:10:00.000Z',
    last_viewed_at: '2026-12-11T09:10:00.000Z',
  },
  {
    id: 'fv-03',
    file_id: 'file-s1-01',
    user_id: 'u-mgr-03',
    action_type: 'view',
    view_count: 2,
    first_viewed_at: '2026-12-13T07:05:00.000Z',
    last_viewed_at: '2026-12-14T06:25:00.000Z',
  },
  {
    id: 'fv-04',
    file_id: 'file-s1-02',
    user_id: 'u-mgr-17',
    action_type: 'download',
    view_count: 2,
    first_viewed_at: '2026-12-13T09:45:00.000Z',
    last_viewed_at: '2026-12-14T06:10:00.000Z',
  },
  {
    id: 'fv-05',
    file_id: 'file-s1-01',
    user_id: 'u-mgr-14',
    action_type: 'download',
    view_count: 1,
    first_viewed_at: '2026-12-12T08:50:00.000Z',
    last_viewed_at: '2026-12-12T08:50:00.000Z',
  },
];

export const SESSION_TIME_LOGS_SEED: SessionTimeLogRecord[] = [
  { id: 'tl-01', user_id: 'u-mgr-23', session_number: 1, seconds_spent: 3600, last_ping_at: '2026-12-11T11:15:00.000Z' },
  { id: 'tl-02', user_id: 'u-mgr-23', session_number: 2, seconds_spent: 2400, last_ping_at: '2026-12-14T07:30:00.000Z' },
  { id: 'tl-03', user_id: 'u-mgr-05', session_number: 1, seconds_spent: 3540, last_ping_at: '2026-12-11T14:20:00.000Z' },
  { id: 'tl-04', user_id: 'u-mgr-05', session_number: 2, seconds_spent: 1860, last_ping_at: '2026-12-14T07:10:00.000Z' },
  { id: 'tl-05', user_id: 'u-mgr-14', session_number: 1, seconds_spent: 3660, last_ping_at: '2026-12-12T10:15:00.000Z' },
  { id: 'tl-06', user_id: 'u-mgr-03', session_number: 1, seconds_spent: 2820, last_ping_at: '2026-12-14T06:20:00.000Z' },
  { id: 'tl-07', user_id: 'u-mgr-17', session_number: 1, seconds_spent: 3120, last_ping_at: '2026-12-14T06:05:00.000Z' },
];

export const DISCUSSIONS_SEED: DiscussionRecord[] = [
  {
    id: 'disc-01',
    session_number: 1,
    user_id: 'u-mgr-17',
    parent_id: null,
    message:
      'برای مغایرت‌گیری خروجی اکسل «تدبیر» با صورت‌حساب‌های «اسمارتک»، آیا جایگزینی نام شرکت مشتری با کد یکتا در ۶۰ ثانیه کافی است؟',
    created_at: '2026-12-13T10:20:00.000Z',
  },
  {
    id: 'disc-02',
    session_number: 1,
    user_id: 'u-instructor-01',
    parent_id: 'disc-01',
    message:
      'بله دقیقاً؛ جایگزینی نام مشتری و شماره حساب با کد یکتا (مانند CUST-01) بهترین الگوی ناشناس‌سازی است. همچنین در جلسه ۵ یاد می‌گیرید بدون ارسال فایل واقعی و فقط با ارسال نام ستون‌ها، فرمول قطعی Excel را دریافت کنید.',
    created_at: '2026-12-13T11:05:00.000Z',
  },
  {
    id: 'disc-03',
    session_number: 2,
    user_id: 'u-mgr-23',
    parent_id: null,
    message:
      'الگوی R-C-T-F و بانک پرامپت میزها بسیار ساختارمند است؛ تیم IT آماده دریافت بوم سفارش ابزار واحدها در جلسه ۸ جهت اولویت‌بندی استقرار روی نکسوس است.',
    created_at: '2026-12-14T07:35:00.000Z',
  },
];

export const BOTTLENECKS_SEED: BottleneckRecord[] = [
  {
    id: 'bn-01',
    user_id: 'u-mgr-17',
    task_name: 'مغایرت‌گیری روزانه فاکتورهای اسمارتک با اسناد تدبیر',
    department_name: 'مالی و حسابداری',
    software_used: 'اسمارتک و تدبیر',
    frequency: 'daily',
    minutes_per_occurrence: 45,
    annual_hours_saved: 195,
    description: 'تطبیق دستی شماره کانتینر و مبالغ خدمات بندری بین دو خروجی اکسل متفاوت.',
    created_at: '2026-12-13T10:30:00.000Z',
  },
  {
    id: 'bn-02',
    user_id: 'u-mgr-10',
    task_name: 'تهیه گزارش انحراف دمایی کانتینرهای سایت یخچالی',
    department_name: 'سایت یخچالی',
    software_used: 'اسمارتک و Microsoft Office',
    frequency: 'daily',
    minutes_per_occurrence: 35,
    annual_hours_saved: 151.67,
    description: 'جمع‌آوری لاگ دمای شیفت‌ها و تفکیک کانتینرهای دارای نوسان بیش از آستانه مجاز.',
    created_at: '2026-12-13T14:50:00.000Z',
  },
  {
    id: 'bn-03',
    user_id: 'u-mgr-14',
    task_name: 'تلفیق گزارش‌های بازرسی روزانه HSED و پیگیری CAPAهای معوق',
    department_name: 'ایمنی، بهداشت و محیط زیست (HSED)',
    software_used: 'نکسوس و Microsoft Office',
    frequency: 'weekly',
    minutes_per_occurrence: 90,
    annual_hours_saved: 78,
    description: 'جمع‌بندی چک‌لیست‌های بازرسی محوطه و ارسال یادآوری اقدامات اصلاحی به واحدهای مسئول.',
    created_at: '2026-12-12T10:25:00.000Z',
  },
];

export const ATTENDANCE_SEED: AttendanceRecord[] = [
  { id: 'att-01', session_number: 1, user_id: 'u-mgr-03', status: 'present', note: 'حضور کامل', updated_at: '2026-12-11T10:00:00.000Z' },
  { id: 'att-02', session_number: 1, user_id: 'u-mgr-05', status: 'present', note: 'مشارکت فعال میز آبی', updated_at: '2026-12-11T10:00:00.000Z' },
  { id: 'att-03', session_number: 1, user_id: 'u-mgr-14', status: 'present', note: 'مشارکت فعال میز بنفش', updated_at: '2026-12-11T10:00:00.000Z' },
  { id: 'att-04', session_number: 1, user_id: 'u-mgr-17', status: 'present', note: 'مشارکت فعال میز سبز', updated_at: '2026-12-11T10:00:00.000Z' },
  { id: 'att-05', session_number: 1, user_id: 'u-mgr-23', status: 'present', note: 'همکار فنی نکسوس و IT', updated_at: '2026-12-11T10:00:00.000Z' },
  { id: 'att-06', session_number: 1, user_id: 'u-mgr-08', status: 'late', note: 'تأخیر ۱۵ دقیقه‌ای به دلیل عملیات کشتی', updated_at: '2026-12-11T10:15:00.000Z' },
];

export const IT_ORDER_CANVASES_SEED: ItOrderCanvasRecord[] = [
  {
    id: 'canvas-seed-01',
    user_id: 'u-mgr-05',
    user_full_name: 'مدیر نمونه 5 (معاون عملیات)',
    department_id: 'ops_div',
    department_name: 'معاونت عملیات',
    cluster_id: 'blue',
    tool_title: 'ربات هشدار انحراف دمای سایت یخچالی و صف گیت هوشمند در نکسوس',
    source_systems_json: ['smartec', 'nexus'],
    real_input: 'خروجی شیفت اسمارتک (شماره کانتینر، دکل، دمای ثبت‌شده، زمان توقف گیت) به صورت خودکار خواندنی',
    expected_logic: 'شناسایی کانتینرهای دارای انحراف دمای بیش از ۲ درجه یا صف کامیون بالای ۱۵ دستگاه بدون تغییر در دیتابیس مبدأ',
    desired_nexus_output: 'کارت خلاصه ۶ سطری + جدول اولویت‌بندی در کانال عملیاتی نکسوس رأس ساعت ۰۷:۳۰ و ۱۵:۳۰',
    human_approval_point: 'تأیید سرپرست سایت یخچالی و مدیر اتاق کنترل پیش از صدور دستور اعزام تیم فنی',
    estimated_annual_hours_saved: 210,
    ambassador_name: 'کارشناس ارشد اتاق کنترل (سفیر میز آبی)',
    ambassador_role: 'کارشناس برنامه‌ریزی عملیات',
    it_validation_status: 'approved_poc',
    it_notes: 'قابلیت اتصال API خواندنی اسمارتک به وب‌هوک نکسوس تایید شد؛ اولویت ۱ استقرار.',
    created_at: '2026-12-14T08:00:00.000Z',
    updated_at: '2026-12-14T08:30:00.000Z',
  },
  {
    id: 'canvas-seed-02',
    user_id: 'u-mgr-17',
    user_full_name: 'مدیر نمونه 17 (مدیر امور مالی)',
    department_id: 'finance_acc',
    department_name: 'مالی و حسابداری',
    cluster_id: 'green',
    tool_title: 'ابزار داخلی مغایرت‌گیری فایل اکسل تدبیر و اسمارتک با گزارش علت مغایرت',
    source_systems_json: ['tadbir', 'smartec', 'ms_office', 'nexus'],
    real_input: 'دو فایل اکسل خروجی روزانه (فایل تدبیر آفلاین کدگذاری‌شده + فایل صورت‌حساب اسمارتک)',
    expected_logic: 'تطبیق ۱۰۰٪ قطعی ارقام و شماره کانتینرها در موتور کدنویسی و دسته‌بندی متنی علل مغایرت با ذکر شماره سند',
    desired_nexus_output: 'فایل اکسل مغایرت‌ها + خلاصه یک‌پاراگرافی مدیریتی برای کارتابل مدیر مالی در نکسوس',
    human_approval_point: 'بررسی و امضای رئیس حسابداری پیش از ثبت هر سند اصلاحی در تدبیر',
    estimated_annual_hours_saved: 195,
    ambassador_name: 'کارشناس مسئول حسابداری (سفیر میز سبز)',
    ambassador_role: 'حسابدار ارشد مغایرت‌ها',
    it_validation_status: 'reviewed',
    it_notes: 'الگوی امن آفلاین (آپلود فایل خروجی بدون باز کردن دیتابیس تدبیر) بررسی و تایید شد.',
    created_at: '2026-12-14T08:15:00.000Z',
    updated_at: '2026-12-14T08:40:00.000Z',
  },
];
