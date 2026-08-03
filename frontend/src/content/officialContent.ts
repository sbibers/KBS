import type { Service, Statistic } from "@/types/models";

/** Official English content from the 2026 company profile, used when managed
 * content has not yet been entered in the CMS. */
export const officialServices: Service[] = [
  {
    id: 1001,
    titleEn: "Tax Advisory",
    titleAr: "الاستشارات الضريبية",
    descriptionEn:
      "Preparation and submission of income tax returns. Tax advisory and compliance support. Obtaining tax clearance certificates. VAT registration and deregistration, preparation and submission of VAT returns, advisory on amendments and new legislation, specialized VAT training programs, and expert guidance in Jordanian tax law.",
    descriptionAr:
      "إعداد وتقديم إقرارات ضريبة الدخل. الاستشارات الضريبية ودعم الامتثال. الحصول على شهادات التخليص الضريبي. التسجيل في ضريبة القيمة المضافة وإلغاء التسجيل، وإعداد وتقديم إقرارات ضريبة القيمة المضافة، والاستشارات بشأن التعديلات والتشريعات الجديدة، وبرامج تدريب متخصصة في ضريبة القيمة المضافة، وإرشاد متخصص في قانون الضرائب الأردني.",
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1002,
    titleEn: "Accounting Services",
    titleAr: "الخدمات المحاسبية",
    descriptionEn:
      "End-to-end accounting services for SMEs and large corporations. Preparation of accurate financial reports to support decision-making. Accounts reconciliation with creditors and debtors.",
    descriptionAr:
      "خدمات محاسبية متكاملة للشركات الصغيرة والمتوسطة والمؤسسات الكبيرة. إعداد تقارير مالية دقيقة لدعم اتخاذ القرار. تسوية الحسابات مع الدائنين والمدينين.",
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1003,
    titleEn: "Accounting Systems Development",
    titleAr: "تطوير الأنظمة المحاسبية",
    descriptionEn:
      "Designing accounting systems compliant with Jordanian regulations and streamlining accounting and tax procedures.",
    descriptionAr:
      "تصميم أنظمة محاسبية متوافقة مع الأنظمة الأردنية وتبسيط الإجراءات المحاسبية والضريبية.",
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1004,
    titleEn: "Training & Professional Development for Accountants",
    titleAr: "التدريب والتطوير المهني للمحاسبين",
    descriptionEn:
      "Training programs for accounting students and fresh graduates. Specialized workshops for professionals from diverse fields. Practical training aligned with local market demands.",
    descriptionAr:
      "برامج تدريبية لطلاب المحاسبة والخريجين الجدد. ورش عمل متخصصة للمهنيين من مختلف المجالات. تدريب عملي يتوافق مع متطلبات السوق المحلي.",
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: 1005,
    titleEn: "Financial & Managerial Consulting",
    titleAr: "الاستشارات المالية والإدارية",
    descriptionEn: "Financial & managerial consulting.",
    descriptionAr: "الاستشارات المالية والإدارية.",
    imageId: null,
    image: null,
    status: true,
    createdAt: "",
    updatedAt: "",
  },
];

export const officialStatistics: Statistic[] = [
  {
    id: 1001,
    titleEn: "Established in",
    titleAr: "تأسست في",
    value: "2015",
    icon: null,
    status: true,
    createdAt: "",
  },
  {
    id: 1002,
    titleEn: "Years of multi-industry expertise",
    titleAr: "سنوات من الخبرة في قطاعات متعددة",
    value: "20+",
    icon: null,
    status: true,
    createdAt: "",
  },
  {
    id: 1003,
    titleEn: "Core services",
    titleAr: "الخدمات الأساسية",
    value: "5",
    icon: null,
    status: true,
    createdAt: "",
  },
];

export const officialContact = {
  address: "Amman – Jordan",
  phone: "+962 79 200 4224",
  website: "www.kbs.jo",
  socials: {
    facebook: "https://web.facebook.com/Khalil.A.Business.Solutions.Enterprise",
    instagram: "https://www.instagram.com/kbs_enterprise",
    linkedin: "https://www.linkedin.com/company/khalil-a-business-soluations-enterprise/",
  },
};
