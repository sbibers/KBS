import type { Service, Statistic } from "@/types/models";

/** Official bilingual website defaults sourced from the 2026 KBS Company Profile. */
export const officialServices: Service[] = [
  {
    id: 1001,
    titleEn: "Accounting Services",
    titleAr: "الخدمات المحاسبية",
    descriptionEn: "Online accounting, bookkeeping, monthly closing, bank reconciliation, and financial statements.",
    descriptionAr: "المحاسبة الإلكترونية، ومسك الدفاتر، والإغلاق المالي الشهري، والتسوية البنكية، والقوائم المالية.",
    displayOrder: 0,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1002,
    titleEn: "Tax Compliance & Advisory",
    titleAr: "الامتثال والاستشارات الضريبية",
    descriptionEn: "Income tax, sales tax (VAT), tax planning, clearance certificates, and advisory support.",
    descriptionAr: "ضريبة الدخل، وضريبة المبيعات (القيمة المضافة)، والتخطيط الضريبي، وشهادات المخالصة، والدعم الاستشاري.",
    displayOrder: 1,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1003,
    titleEn: "Virtual CFO Services",
    titleAr: "خدمات المدير المالي الافتراضي",
    descriptionEn: "Budgeting, financial planning, cash flow management, executive reporting, and KPI dashboards.",
    descriptionAr: "إعداد الموازنات، والتخطيط المالي، وإدارة التدفقات النقدية، والتقارير التنفيذية، ولوحات مؤشرات الأداء الرئيسية.",
    displayOrder: 2,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1004,
    titleEn: "Payroll Management",
    titleAr: "إدارة الرواتب",
    descriptionEn: "Payroll processing, social security calculations, reporting, and labour law compliance.",
    descriptionAr: "معالجة الرواتب، وحسابات الضمان الاجتماعي، وإعداد التقارير، والامتثال لقانون العمل.",
    displayOrder: 3,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1005,
    titleEn: "Financial Systems Design",
    titleAr: "تصميم الأنظمة المالية",
    descriptionEn: "System design, chart of accounts, process automation, policies, and system implementation.",
    descriptionAr: "تصميم الأنظمة، ودليل الحسابات، وأتمتة العمليات، والسياسات، وتنفيذ الأنظمة.",
    displayOrder: 4,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1006,
    titleEn: "Business Advisory",
    titleAr: "استشارات الأعمال",
    descriptionEn: "Restructuring, cost analysis, pricing strategy, internal controls, SOPs, and efficiency gains.",
    descriptionAr: "إعادة الهيكلة، وتحليل التكاليف، واستراتيجية التسعير، والضوابط الداخلية، وإجراءات التشغيل القياسية، وتحسين الكفاءة.",
    displayOrder: 5,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1007,
    titleEn: "Dashboards & Reporting",
    titleAr: "لوحات المعلومات والتقارير",
    descriptionEn: "Financial dashboards, KPIs, management reporting, performance analysis, and decision support.",
    descriptionAr: "لوحات المعلومات المالية، ومؤشرات الأداء الرئيسية، والتقارير الإدارية، وتحليل الأداء، ودعم القرار.",
    displayOrder: 6,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1008,
    titleEn: "AI-Powered Finance",
    titleAr: "الحلول المالية المدعومة بالذكاء الاصطناعي",
    descriptionEn: "Process automation, AI-driven reporting, digital transformation, and cloud-based solutions.",
    descriptionAr: "أتمتة العمليات، والتقارير المدعومة بالذكاء الاصطناعي، والتحول الرقمي، والحلول السحابية.",
    displayOrder: 7,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
];

export const officialServiceDetails: Record<number, { en: string[]; ar: string[] }> = {
  1001: {
    en: ["Online Accounting", "Bookkeeping", "Monthly Financial Closing", "Bank Reconciliation", "Financial Statements & Reporting"],
    ar: ["المحاسبة الإلكترونية", "مسك الدفاتر", "الإغلاق المالي الشهري", "التسوية البنكية", "القوائم المالية والتقارير"],
  },
  1002: {
    en: ["Income Tax", "Sales Tax (VAT)", "Tax Compliance", "Tax Planning", "Tax Clearance Certificates", "Tax Advisory Services"],
    ar: ["ضريبة الدخل", "ضريبة المبيعات (القيمة المضافة)", "الامتثال الضريبي", "التخطيط الضريبي", "شهادات المخالصة الضريبية", "خدمات الاستشارات الضريبية"],
  },
  1003: {
    en: ["Budget Preparation", "Financial Planning", "Cash Flow Management", "Executive Reporting", "KPI Dashboards", "Financial Decision Support"],
    ar: ["إعداد الموازنة", "التخطيط المالي", "إدارة التدفقات النقدية", "التقارير التنفيذية", "لوحات مؤشرات الأداء الرئيسية", "دعم القرارات المالية"],
  },
  1004: {
    en: ["Payroll Processing", "Social Security Calculations", "Payroll Reports", "Employee Reporting", "Compliance with Labor & Social Security Regulations"],
    ar: ["معالجة الرواتب", "حسابات الضمان الاجتماعي", "تقارير الرواتب", "تقارير الموظفين", "الامتثال لأنظمة العمل والضمان الاجتماعي"],
  },
  1005: {
    en: ["Financial System Design", "Chart of Accounts Development", "Financial Process Automation", "Financial Policies & Procedures", "Accounting System Implementation"],
    ar: ["تصميم النظام المالي", "تطوير دليل الحسابات", "أتمتة العمليات المالية", "السياسات والإجراءات المالية", "تنفيذ النظام المحاسبي"],
  },
  1006: {
    en: ["Business Restructuring", "Cost Analysis", "Pricing Strategies", "Internal Controls", "Policies & Procedures (SOPs)", "Operational Efficiency Improvement"],
    ar: ["إعادة هيكلة الأعمال", "تحليل التكاليف", "استراتيجيات التسعير", "الضوابط الداخلية", "السياسات والإجراءات (إجراءات التشغيل القياسية)", "تحسين الكفاءة التشغيلية"],
  },
  1007: {
    en: ["Financial Dashboards", "Key Performance Indicators (KPIs)", "Management Reporting", "Financial Performance Analysis", "Decision Support"],
    ar: ["لوحات المعلومات المالية", "مؤشرات الأداء الرئيسية", "التقارير الإدارية", "تحليل الأداء المالي", "دعم القرار"],
  },
  1008: {
    en: ["Financial Process Automation", "AI-Driven Financial Reporting", "Digital Transformation", "Cloud-Based Financial Solutions", "Financial Process Optimization"],
    ar: ["أتمتة العمليات المالية", "التقارير المالية المدعومة بالذكاء الاصطناعي", "التحول الرقمي", "الحلول المالية السحابية", "تحسين العمليات المالية"],
  },
};

export const officialStatistics: Statistic[] = [
  { id: 1001, titleEn: "Years of Experience", titleAr: "عاماً من الخبرة", value: "20+", icon: null, status: true, createdAt: "" },
  { id: 1002, titleEn: "Service Lines", titleAr: "خطوط خدمات", value: "8", icon: null, status: true, createdAt: "" },
  { id: 1003, titleEn: "Integrated Practice", titleAr: "ممارسة متكاملة", value: "1", icon: null, status: true, createdAt: "" },
  { id: 1004, titleEn: "Stage Engagement Methodology", titleAr: "مراحل لمنهجية العمل", value: "6", icon: null, status: true, createdAt: "" },
];

export const officialIndustries = [
  { en: "Small & Medium Enterprises", ar: "المنشآت الصغيرة والمتوسطة" },
  { en: "Startups", ar: "الشركات الناشئة" },
  { en: "Trading Companies", ar: "الشركات التجارية" },
  { en: "Retail Businesses", ar: "أعمال التجزئة" },
  { en: "Construction & Contracting", ar: "الإنشاءات والمقاولات" },
  { en: "Restaurants & Cafés", ar: "المطاعم والمقاهي" },
  { en: "Professional Service Firms", ar: "شركات الخدمات المهنية" },
  { en: "Family Businesses", ar: "الشركات العائلية" },
  { en: "E-commerce Companies", ar: "شركات التجارة الإلكترونية" },
] as const;

export const officialContact = {
  email: "info@kbsjo.com",
  phone: "+962 79 200 2224",
  website: "KBS.com",
  socials: {
    instagram: { label: "@kbs_enterprise", href: "https://www.instagram.com/kbs_enterprise" },
    linkedin: {
      label: "Khalil A. Business Solutions Enterprise",
      href: "https://www.linkedin.com/company/khalil-a-business-soluations-enterprise/",
    },
    facebook: {
      label: "Khalil A. Business Solutions Enterprise",
      href: "https://web.facebook.com/Khalil.A.Business.Solutions.Enterprise",
    },
  },
} as const;
