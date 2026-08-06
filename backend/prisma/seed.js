const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const OFFICIAL_SERVICES = Object.freeze([
    {
        id: 1001,
        titleEn: "Accounting Services",
        titleAr: "الخدمات المحاسبية",
        descriptionEn: "Online accounting, bookkeeping, monthly closing, bank reconciliation, and financial statements.",
        descriptionAr: "المحاسبة الإلكترونية، ومسك الدفاتر، والإغلاق المالي الشهري، والتسوية البنكية، والقوائم المالية.",
        displayOrder: 0
    },
    {
        id: 1002,
        titleEn: "Tax Compliance & Advisory",
        titleAr: "الامتثال والاستشارات الضريبية",
        descriptionEn: "Income tax, sales tax (VAT), tax planning, clearance certificates, and advisory support.",
        descriptionAr: "ضريبة الدخل، وضريبة المبيعات (القيمة المضافة)، والتخطيط الضريبي، وشهادات المخالصة، والدعم الاستشاري.",
        displayOrder: 1
    },
    {
        id: 1003,
        titleEn: "Virtual CFO Services",
        titleAr: "خدمات المدير المالي الافتراضي",
        descriptionEn: "Budgeting, financial planning, cash flow management, executive reporting, and KPI dashboards.",
        descriptionAr: "إعداد الموازنات، والتخطيط المالي، وإدارة التدفقات النقدية، والتقارير التنفيذية، ولوحات مؤشرات الأداء الرئيسية.",
        displayOrder: 2
    },
    {
        id: 1004,
        titleEn: "Payroll Management",
        titleAr: "إدارة الرواتب",
        descriptionEn: "Payroll processing, social security calculations, reporting, and labour law compliance.",
        descriptionAr: "معالجة الرواتب، وحسابات الضمان الاجتماعي، وإعداد التقارير، والامتثال لقانون العمل.",
        displayOrder: 3
    },
    {
        id: 1005,
        titleEn: "Financial Systems Design",
        titleAr: "تصميم الأنظمة المالية",
        descriptionEn: "System design, chart of accounts, process automation, policies, and system implementation.",
        descriptionAr: "تصميم الأنظمة، ودليل الحسابات، وأتمتة العمليات، والسياسات، وتنفيذ الأنظمة.",
        displayOrder: 4
    },
    {
        id: 1006,
        titleEn: "Business Advisory",
        titleAr: "استشارات الأعمال",
        descriptionEn: "Restructuring, cost analysis, pricing strategy, internal controls, SOPs, and efficiency gains.",
        descriptionAr: "إعادة الهيكلة، وتحليل التكاليف، واستراتيجية التسعير، والضوابط الداخلية، وإجراءات التشغيل القياسية، وتحسين الكفاءة.",
        displayOrder: 5
    },
    {
        id: 1007,
        titleEn: "Dashboards & Reporting",
        titleAr: "لوحات المعلومات والتقارير",
        descriptionEn: "Financial dashboards, KPIs, management reporting, performance analysis, and decision support.",
        descriptionAr: "لوحات المعلومات المالية، ومؤشرات الأداء الرئيسية، والتقارير الإدارية، وتحليل الأداء، ودعم القرار.",
        displayOrder: 6
    },
    {
        id: 1008,
        titleEn: "AI-Powered Finance",
        titleAr: "الحلول المالية المدعومة بالذكاء الاصطناعي",
        descriptionEn: "Process automation, AI-driven reporting, digital transformation, and cloud-based solutions.",
        descriptionAr: "أتمتة العمليات، والتقارير المدعومة بالذكاء الاصطناعي، والتحول الرقمي، والحلول السحابية.",
        displayOrder: 7
    }
]);

const LEGACY_OFFICIAL_TITLES = new Map([
    [1001, new Set(["Accounting & Bookkeeping", "Accounting Services"])],
    [1002, new Set(["Tax Consulting & Compliance", "Tax Compliance & Advisory"])],
    [1003, new Set(["Business Consulting", "Virtual CFO Services"])],
    [1004, new Set(["Auditing & Assurance", "Payroll Management"])],
    [1005, new Set(["Software & Digital Solutions", "Financial Systems Design"])],
    [1006, new Set(["Business Advisory"])],
    [1007, new Set(["Dashboards & Reporting"])],
    [1008, new Set(["AI-Powered Finance"])]
]);

const OFFICIAL_ABOUT = {
    aboutTextEn:
        "KBS is a specialized accounting and business advisory firm providing financial management, online accounting, tax advisory, and business consulting services. We help businesses build robust financial systems, streamline their financial operations, ensure regulatory compliance, and make informed decisions based on accurate financial data.\n\n" +
        "As a strategic financial partner, we deliver integrated financial solutions that combine professional expertise, modern technology, and industry best practices to support business growth, improve financial performance, and achieve long-term sustainability.",
    aboutTextAr:
        "KBS هي شركة متخصصة في المحاسبة واستشارات الأعمال، تقدم خدمات الإدارة المالية والمحاسبة الإلكترونية والاستشارات الضريبية واستشارات الأعمال. نساعد الشركات على بناء أنظمة مالية متينة، وتبسيط عملياتها المالية، وضمان الامتثال للأنظمة، واتخاذ قرارات مدروسة تستند إلى بيانات مالية دقيقة.\n\n" +
        "وباعتبارنا شريكاً مالياً استراتيجياً، نقدم حلولاً مالية متكاملة تجمع بين الخبرة المهنية والتقنية الحديثة وأفضل الممارسات في القطاع لدعم نمو الأعمال وتحسين الأداء المالي وتحقيق الاستدامة على المدى الطويل.",
    whyKbs: [
        {
            en: "Specialised professional team\nAccounting, tax, and financial advisory specialists with deep cross-industry exposure.",
            ar: "فريق مهني متخصص\nمتخصصون في المحاسبة والضرائب والاستشارات المالية يتمتعون بخبرة واسعة في مختلف القطاعات."
        },
        {
            en: "Technology-driven solutions\nCloud-based platforms and automation that replace manual effort with reliable process.",
            ar: "حلول قائمة على التقنية\nمنصات سحابية وأتمتة تستبدل الجهد اليدوي بعمليات موثوقة."
        },
        {
            en: "Accurate financial reporting\nReporting you can act on — built for informed, timely management decisions.",
            ar: "تقارير مالية دقيقة\nتقارير قابلة للتنفيذ، مصممة لاتخاذ قرارات إدارية مدروسة وفي الوقت المناسب."
        },
        {
            en: "Compliance expertise\nFull financial and tax compliance, managed proactively rather than reactively.",
            ar: "خبرة في الامتثال\nامتثال مالي وضريبي كامل يُدار بصورة استباقية لا تفاعلية."
        },
        {
            en: "Long-term business partnership\nFlexible engagement models that scale as your business grows.",
            ar: "شراكة أعمال طويلة الأمد\nنماذج تعاون مرنة تتوسع مع نمو أعمالك."
        }
    ]
};

const OFFICIAL_STATISTICS = [
    { id: 1001, titleEn: "Years of Experience", titleAr: "عاماً من الخبرة", value: "20+" },
    { id: 1002, titleEn: "Service Lines", titleAr: "خطوط خدمات", value: "8" },
    { id: 1003, titleEn: "Integrated Practice", titleAr: "ممارسة متكاملة", value: "1" },
    { id: 1004, titleEn: "Stage Engagement Methodology", titleAr: "مراحل لمنهجية العمل", value: "6" }
];

const OFFICIAL_SETTINGS = {
    companyNameEn: "Khalil A. Business Solutions Enterprise",
    companyNameAr: "مؤسسة خليل أ. لحلول الأعمال",
    email: "info@kbsjo.com",
    phone: "+962 79 200 2224",
    instagram: "https://www.instagram.com/kbs_enterprise",
    linkedin: "https://www.linkedin.com/company/khalil-a-business-soluations-enterprise/",
    facebook: "https://web.facebook.com/Khalil.A.Business.Solutions.Enterprise"
};

const toServiceData = (service, includeId = false) => {
    const data = {
        titleEn: service.titleEn,
        titleAr: service.titleAr,
        descriptionEn: service.descriptionEn,
        descriptionAr: service.descriptionAr,
        status: true
    };
    return includeId ? { id: service.id, displayOrder: service.displayOrder, ...data } : data;
};

async function seedOfficialServices() {
    return prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 AS "locked" FROM pg_advisory_xact_lock(12625719)`;

        const existing = await tx.service.findMany({
            where: { id: { in: OFFICIAL_SERVICES.map(({ id }) => id) } },
            select: { id: true, titleEn: true }
        });
        const existingById = new Map(existing.map((service) => [service.id, service]));

        let created = 0;
        let updated = 0;
        let skipped = 0;

        for (const service of OFFICIAL_SERVICES) {
            const current = existingById.get(service.id);
            if (!current) {
                await tx.service.create({ data: toServiceData(service, true) });
                created += 1;
                continue;
            }

            if (!LEGACY_OFFICIAL_TITLES.get(service.id)?.has(current.titleEn)) {
                skipped += 1;
                continue;
            }

            await tx.service.update({ where: { id: service.id }, data: toServiceData(service) });
            updated += 1;
        }

        await tx.$queryRaw`
            SELECT setval(
                pg_get_serial_sequence('"Service"', 'id'),
                GREATEST((SELECT MAX(id) FROM "Service"), 1008),
                true
            )
        `;

        return { created, updated, skipped };
    });
}

async function seedSingletonDefaults() {
    if ((await prisma.aboutPage.count()) === 0) {
        await prisma.aboutPage.create({ data: OFFICIAL_ABOUT });
    }

    if ((await prisma.settings.count()) === 0) {
        await prisma.settings.create({ data: OFFICIAL_SETTINGS });
    }

    if ((await prisma.statistic.count()) === 0) {
        await prisma.statistic.createMany({
            data: OFFICIAL_STATISTICS.map((statistic) => ({ ...statistic, status: true }))
        });
    }
}

async function main() {
    const services = await seedOfficialServices();
    await seedSingletonDefaults();

    console.log(
        `[seed] Official KBS services: ${services.created} created, ${services.updated} updated, ${services.skipped} skipped.`
    );
}

main()
    .catch((error) => {
        console.error("[seed] Failed to seed official KBS content.", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
