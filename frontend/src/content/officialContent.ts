import type { Service, Statistic } from "@/types/models";

/** Official bilingual website defaults sourced from the 2026 KBS Company Profile. */
export const officialServices: Service[] = [
  {
    id: 1001,
    slug: "accounting-outsourcing",
    titleEn: "Accounting & Outsourcing Services",
    titleAr: "خدمات المحاسبة والاستعانة بمصادر خارجية",
    descriptionEn: "Flexible accounting and outsourcing solutions for day-to-day financial operations and accurate, organized financial records.",
    descriptionAr: "حلول مرنة للمحاسبة والاستعانة بمصادر خارجية لدعم العمليات المالية اليومية والحفاظ على سجلات مالية دقيقة ومنظمة.",
    displayOrder: 0,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1009,
    slug: "catch-up-bookkeeping",
    titleEn: "Catch-Up Bookkeeping & Accounting Cleanup",
    titleAr: "تحديث الدفاتر المتأخرة وتصحيح الحسابات",
    descriptionEn: "We organize incomplete, outdated, or disorganized accounting records and bring the books up to date for accurate financial reporting.",
    descriptionAr: "ننظم السجلات المحاسبية غير المكتملة أو القديمة أو غير المرتبة، ونحدّث الدفاتر لضمان دقة التقارير المالية.",
    displayOrder: 1,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1002,
    slug: "tax-advisory",
    titleEn: "Tax Compliance & Advisory",
    titleAr: "الامتثال والاستشارات الضريبية",
    descriptionEn: "Income tax, sales tax (VAT), tax planning, clearance certificates, and advisory support.",
    descriptionAr: "ضريبة الدخل، وضريبة المبيعات (القيمة المضافة)، والتخطيط الضريبي، وبراءة الذمة الضريبية، والدعم الاستشاري.",
    displayOrder: 2,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1003,
    slug: "virtual-cfo",
    titleEn: "Virtual CFO Services",
    titleAr: "خدمات المدير المالي الافتراضي",
    descriptionEn: "Budgeting, financial planning, cash flow management, executive reporting, and KPI dashboards.",
    descriptionAr: "إعداد الموازنات، والتخطيط المالي، وإدارة التدفقات النقدية، والتقارير التنفيذية، ولوحات مؤشرات الأداء الرئيسية.",
    displayOrder: 3,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1004,
    slug: "payroll-management",
    titleEn: "Payroll Management",
    titleAr: "إدارة الرواتب",
    descriptionEn: "Payroll processing, social security calculations, reporting, and labor law compliance.",
    descriptionAr: "معالجة الرواتب، وحسابات الضمان الاجتماعي، وإعداد التقارير، والامتثال لقانون العمل.",
    displayOrder: 4,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1005,
    slug: "financial-systems",
    titleEn: "Financial Systems Design & Development",
    titleAr: "تصميم وتطوير الأنظمة المالية",
    descriptionEn: "System design, chart of accounts, process automation, policies, and system implementation.",
    descriptionAr: "تصميم الأنظمة، ودليل الحسابات، وأتمتة العمليات، والسياسات، وتنفيذ الأنظمة.",
    displayOrder: 5,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1006,
    slug: "business-advisory",
    titleEn: "Business Advisory",
    titleAr: "استشارات الأعمال",
    descriptionEn: "Restructuring, cost analysis, pricing strategy, internal controls, SOPs, and efficiency gains.",
    descriptionAr: "إعادة الهيكلة، وتحليل التكاليف، واستراتيجية التسعير، والضوابط الداخلية، وإجراءات التشغيل القياسية، وتحسين الكفاءة.",
    displayOrder: 6,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1007,
    slug: "financial-dashboards-reporting",
    titleEn: "Financial Dashboards & Reporting",
    titleAr: "لوحات المعلومات والتقارير المالية",
    descriptionEn: "Financial dashboards, KPIs, management reporting, performance analysis, and decision support.",
    descriptionAr: "لوحات المعلومات المالية، ومؤشرات الأداء الرئيسية، والتقارير الإدارية، وتحليل الأداء، ودعم القرار.",
    displayOrder: 7,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1008,
    slug: "ai-finance-solutions",
    titleEn: "AI-Powered Finance Solutions",
    titleAr: "حلول مالية مدعومة بالذكاء الاصطناعي",
    descriptionEn: "Process automation, AI-driven reporting, digital transformation, and cloud-based solutions.",
    descriptionAr: "أتمتة العمليات، والتقارير المدعومة بالذكاء الاصطناعي، والتحول الرقمي، والحلول السحابية.",
    displayOrder: 8,
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
];

export const officialServiceDetails: Record<number, { en: string[]; ar: string[] }> = {
  1001: {
    en: ["Online Accounting", "Bookkeeping", "Bookkeeping Outsourcing", "Transaction Processing", "Data Processing", "Accounts Payable & Accounts Receivable (AP/AR)", "Monthly Financial Closing", "Bank Reconciliation", "Financial Statements & Reporting", "Management Reporting"],
    ar: ["المحاسبة الإلكترونية", "مسك الدفاتر", "الاستعانة بمصادر خارجية لمسك الدفاتر", "معالجة المعاملات", "معالجة البيانات", "إدارة الحسابات الدائنة والمدينة", "الإغلاق المالي الشهري", "التسوية البنكية", "القوائم المالية والتقارير", "التقارير الإدارية"],
  },
  1009: {
    en: ["Catch-Up Bookkeeping", "Accounting Cleanup", "Account Reconciliation", "Historical Transaction Review", "Financial Records Organization"],
    ar: ["تحديث الدفاتر المتأخرة", "تصحيح الحسابات", "تسوية الحسابات", "مراجعة المعاملات التاريخية", "تنظيم السجلات المالية"],
  },
  1002: {
    en: ["Income Tax", "Sales Tax (VAT)", "Tax Compliance", "Tax Planning", "Tax Clearance Certificates", "Tax Advisory Services"],
    ar: ["ضريبة الدخل", "ضريبة المبيعات (القيمة المضافة)", "الامتثال الضريبي", "التخطيط الضريبي", "براءة الذمة الضريبية", "خدمات الاستشارات الضريبية"],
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
    en: ["Financial System Design", "Chart of Accounts Development", "Financial Process Automation", "Financial Policies & Procedures Development", "Accounting System Implementation"],
    ar: ["تصميم النظام المالي", "تطوير دليل الحسابات", "أتمتة العمليات المالية", "تطوير السياسات والإجراءات المالية", "تنفيذ النظام المحاسبي"],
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
  { id: 1002, titleEn: "Service Lines", titleAr: "مسارات خدمية", value: "9", icon: null, status: true, createdAt: "" },
  { id: 1004, titleEn: "Stage Engagement Methodology", titleAr: "مراحل لمنهجية العمل", value: "6", icon: null, status: true, createdAt: "" },
];

export const officialIndustries = [
  { en: "Small & Medium-Sized Enterprises (SMEs)", ar: "المنشآت الصغيرة والمتوسطة" },
  { en: "Startups", ar: "الشركات الناشئة" },
  { en: "Trading Companies", ar: "الشركات التجارية" },
  { en: "Retail Businesses", ar: "أعمال التجزئة" },
  { en: "Construction & Contracting Companies", ar: "شركات الإنشاءات والمقاولات" },
  { en: "Restaurants & Cafés", ar: "المطاعم والمقاهي" },
  { en: "Professional Service Firms", ar: "شركات الخدمات المهنية" },
  { en: "Family Businesses", ar: "الشركات العائلية" },
  { en: "E-commerce Companies", ar: "شركات التجارة الإلكترونية" },
  { en: "Healthcare & Medical Practices", ar: "منشآت الرعاية الصحية والعيادات الطبية" },
] as const;

/**
 * "Last updated" date of the Privacy Policy (YYYY-MM-DD).
 * Set this to the website launch date when the site goes live.
 */
export const PRIVACY_POLICY_LAST_UPDATED = "2026-12-27";

export const officialContact = {
  email: "info@kbsjo.com",
  phone: "+962 79 200 2224",
  // The public website domain is intentionally not shown until the correct
  // domain is confirmed (the previous one belonged to another company).
  address: {
    en: "Al-Kaswa St., Al-Rabieh, Amman, Jordan",
    ar: "عمّان، الرابية، شارع الكسوة",
    mapUrl: "https://maps.app.goo.gl/8GLGe4jJGY9doKPd9",
    // Same place as mapUrl (its listing name + Google place id), so the pin is
    // exact; searching the street text alone finds a different business.
    embedUrl:
      "https://maps.google.com/maps?q=%D9%85%D8%A4%D8%B3%D8%B3%D8%A9%20%D8%AE%D9%84%D9%8A%D9%84%20%D8%A3%D8%A8%D9%88%20%D8%B3%D9%8A%D9%81%20%D9%84%D8%AD%D9%84%D9%88%D9%84%20%D8%A7%D9%84%D8%A3%D8%B9%D9%85%D8%A7%D9%84%2C%20Al-Kaswa%20St.%2C%20Amman&ftid=0x151ca142db4def7b:0xc35793a6e213167c&z=17&output=embed",
  },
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
