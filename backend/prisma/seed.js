const { PrismaClient } = require("@prisma/client");
const { assessmentSeedSections } = require("./assessment-seed-data");
const { pricingSeedMarkets } = require("./pricing-seed-data");

const prisma = new PrismaClient();

const OFFICIAL_SERVICES = Object.freeze([
    {
        id: 1001,
        slug: "accounting-outsourcing",
        titleEn: "Accounting & Outsourcing Services",
        titleAr: "خدمات المحاسبة والاستعانة بمصادر خارجية",
        descriptionEn: "Flexible accounting and outsourcing solutions for day-to-day financial operations and accurate, organized financial records.",
        descriptionAr: "حلول مرنة للمحاسبة والاستعانة بمصادر خارجية لدعم العمليات المالية اليومية والحفاظ على سجلات مالية دقيقة ومنظمة.",
        detailsEn: "Online Accounting\nBookkeeping\nBookkeeping Outsourcing\nTransaction Processing\nData Processing\nAccounts Payable & Accounts Receivable (AP/AR)\nMonthly Financial Closing\nBank Reconciliation\nFinancial Statements & Reporting\nManagement Reporting",
        detailsAr: "المحاسبة الإلكترونية\nمسك الدفاتر\nالاستعانة بمصادر خارجية لمسك الدفاتر\nمعالجة المعاملات\nمعالجة البيانات\nإدارة الحسابات الدائنة والمدينة\nالإغلاق المالي الشهري\nالتسوية البنكية\nالقوائم المالية والتقارير\nالتقارير الإدارية",
        displayOrder: 0
    },
    {
        id: 1009,
        slug: "catch-up-bookkeeping",
        titleEn: "Catch-Up Bookkeeping & Accounting Cleanup",
        titleAr: "تحديث الدفاتر المتأخرة وتصحيح الحسابات",
        descriptionEn: "We organize incomplete, outdated, or disorganized accounting records and bring the books up to date for accurate financial reporting.",
        descriptionAr: "ننظم السجلات المحاسبية غير المكتملة أو القديمة أو غير المرتبة، ونحدّث الدفاتر لضمان دقة التقارير المالية.",
        detailsEn: "Catch-Up Bookkeeping\nAccounting Cleanup\nAccount Reconciliation\nHistorical Transaction Review\nFinancial Records Organization",
        detailsAr: "تحديث الدفاتر المتأخرة\nتصحيح الحسابات\nتسوية الحسابات\nمراجعة المعاملات التاريخية\nتنظيم السجلات المالية",
        displayOrder: 1
    },
    {
        id: 1002,
        slug: "tax-advisory",
        titleEn: "Tax Compliance & Advisory",
        titleAr: "الامتثال والاستشارات الضريبية",
        descriptionEn: "Income tax, sales tax (VAT), tax planning, clearance certificates, and advisory support.",
        descriptionAr: "ضريبة الدخل، وضريبة المبيعات (القيمة المضافة)، والتخطيط الضريبي، وبراءة الذمة الضريبية، والدعم الاستشاري.",
        detailsEn: "Income Tax\nSales Tax (VAT)\nTax Compliance\nTax Planning\nTax Clearance Certificates\nTax Advisory Services",
        detailsAr: "ضريبة الدخل\nضريبة المبيعات (القيمة المضافة)\nالامتثال الضريبي\nالتخطيط الضريبي\nبراءة الذمة الضريبية\nخدمات الاستشارات الضريبية",
        displayOrder: 2
    },
    {
        id: 1003,
        slug: "virtual-cfo",
        titleEn: "Virtual CFO Services",
        titleAr: "خدمات المدير المالي الافتراضي",
        descriptionEn: "Budgeting, financial planning, cash flow management, executive reporting, and KPI dashboards.",
        descriptionAr: "إعداد الموازنات، والتخطيط المالي، وإدارة التدفقات النقدية، والتقارير التنفيذية، ولوحات مؤشرات الأداء الرئيسية.",
        detailsEn: "Budget Preparation\nFinancial Planning\nCash Flow Management\nExecutive Reporting\nKPI Dashboards\nFinancial Decision Support",
        detailsAr: "إعداد الموازنة\nالتخطيط المالي\nإدارة التدفقات النقدية\nالتقارير التنفيذية\nلوحات مؤشرات الأداء الرئيسية\nدعم القرارات المالية",
        displayOrder: 3
    },
    {
        id: 1004,
        slug: "payroll-management",
        titleEn: "Payroll Management",
        titleAr: "إدارة الرواتب",
        descriptionEn: "Payroll processing, social security calculations, reporting, and labor law compliance.",
        descriptionAr: "معالجة الرواتب، وحسابات الضمان الاجتماعي، وإعداد التقارير، والامتثال لقانون العمل.",
        detailsEn: "Payroll Processing\nSocial Security Calculations\nPayroll Reports\nEmployee Reporting\nCompliance with Labor & Social Security Regulations",
        detailsAr: "معالجة الرواتب\nحسابات الضمان الاجتماعي\nتقارير الرواتب\nتقارير الموظفين\nالامتثال لأنظمة العمل والضمان الاجتماعي",
        displayOrder: 4
    },
    {
        id: 1005,
        slug: "financial-systems",
        titleEn: "Financial Systems Design & Development",
        titleAr: "تصميم وتطوير الأنظمة المالية",
        descriptionEn: "System design, chart of accounts, process automation, policies, and system implementation.",
        descriptionAr: "تصميم الأنظمة، ودليل الحسابات، وأتمتة العمليات، والسياسات، وتنفيذ الأنظمة.",
        detailsEn: "Financial System Design\nChart of Accounts Development\nFinancial Process Automation\nFinancial Policies & Procedures Development\nAccounting System Implementation",
        detailsAr: "تصميم النظام المالي\nتطوير دليل الحسابات\nأتمتة العمليات المالية\nتطوير السياسات والإجراءات المالية\nتنفيذ النظام المحاسبي",
        displayOrder: 5
    },
    {
        id: 1006,
        slug: "business-advisory",
        titleEn: "Business Advisory",
        titleAr: "استشارات الأعمال",
        descriptionEn: "Restructuring, cost analysis, pricing strategy, internal controls, SOPs, and efficiency gains.",
        descriptionAr: "إعادة الهيكلة، وتحليل التكاليف، واستراتيجية التسعير، والضوابط الداخلية، وإجراءات التشغيل القياسية، وتحسين الكفاءة.",
        detailsEn: "Business Restructuring\nCost Analysis\nPricing Strategies\nInternal Controls\nPolicies & Procedures (SOPs)\nOperational Efficiency Improvement",
        detailsAr: "إعادة هيكلة الأعمال\nتحليل التكاليف\nاستراتيجيات التسعير\nالضوابط الداخلية\nالسياسات والإجراءات (إجراءات التشغيل القياسية)\nتحسين الكفاءة التشغيلية",
        displayOrder: 6
    },
    {
        id: 1007,
        slug: "financial-dashboards-reporting",
        titleEn: "Financial Dashboards & Reporting",
        titleAr: "لوحات المعلومات والتقارير المالية",
        descriptionEn: "Financial dashboards, KPIs, management reporting, performance analysis, and decision support.",
        descriptionAr: "لوحات المعلومات المالية، ومؤشرات الأداء الرئيسية، والتقارير الإدارية، وتحليل الأداء، ودعم القرار.",
        detailsEn: "Financial Dashboards\nKey Performance Indicators (KPIs)\nManagement Reporting\nFinancial Performance Analysis\nDecision Support",
        detailsAr: "لوحات المعلومات المالية\nمؤشرات الأداء الرئيسية\nالتقارير الإدارية\nتحليل الأداء المالي\nدعم القرار",
        displayOrder: 7
    },
    {
        id: 1008,
        slug: "ai-finance-solutions",
        titleEn: "AI-Powered Finance Solutions",
        titleAr: "حلول مالية مدعومة بالذكاء الاصطناعي",
        descriptionEn: "Process automation, AI-driven reporting, digital transformation, and cloud-based solutions.",
        descriptionAr: "أتمتة العمليات، والتقارير المدعومة بالذكاء الاصطناعي، والتحول الرقمي، والحلول السحابية.",
        detailsEn: "Financial Process Automation\nAI-Driven Financial Reporting\nDigital Transformation\nCloud-Based Financial Solutions\nFinancial Process Optimization",
        detailsAr: "أتمتة العمليات المالية\nالتقارير المالية المدعومة بالذكاء الاصطناعي\nالتحول الرقمي\nالحلول المالية السحابية\nتحسين العمليات المالية",
        displayOrder: 8
    }
]);

const LEGACY_OFFICIAL_TITLES = new Map([
    [1001, new Set(["Accounting & Bookkeeping", "Accounting Services", "Accounting & Outsourcing Services"])],
    [1002, new Set(["Tax Consulting & Compliance", "Tax Compliance & Advisory"])],
    [1003, new Set(["Business Consulting", "Virtual CFO Services"])],
    [1004, new Set(["Auditing & Assurance", "Payroll Management"])],
    [1005, new Set(["Software & Digital Solutions", "Financial Systems Design", "Financial Systems Design & Development"])],
    [1006, new Set(["Business Advisory"])],
    [1007, new Set(["Dashboards & Reporting", "Financial Dashboards & Reporting"])],
    [1008, new Set(["AI-Powered Finance", "AI-Powered Finance Solutions"])]
]);

const OFFICIAL_ABOUT = {
    aboutTextEn:
        "KBS is a specialized accounting and business advisory firm providing financial management, online accounting, accounting outsourcing, tax advisory, and business consulting services.\n\n" +
        "We help businesses build robust financial systems, streamline financial operations, ensure regulatory compliance, and make informed decisions based on accurate financial data.\n\n" +
        "As a strategic financial partner, we deliver integrated financial solutions that combine professional expertise, modern technology, and industry best practices to support business growth, improve financial performance, and achieve long-term sustainability.",
    aboutTextAr:
        "KBS هي شركة متخصصة في المحاسبة واستشارات الأعمال، تقدم خدمات الإدارة المالية والمحاسبة الإلكترونية والاستعانة بمصادر خارجية للمحاسبة والاستشارات الضريبية واستشارات الأعمال.\n\n" +
        "نساعد الشركات على بناء أنظمة مالية متينة، وتبسيط العمليات المالية، وضمان الامتثال للأنظمة، واتخاذ قرارات مدروسة تستند إلى بيانات مالية دقيقة.\n\n" +
        "وباعتبارنا شريكاً مالياً استراتيجياً، نقدم حلولاً مالية متكاملة تجمع بين الخبرة المهنية والتقنية الحديثة وأفضل الممارسات في القطاع لدعم نمو الأعمال وتحسين الأداء المالي وتحقيق الاستدامة على المدى الطويل.",
    whyKbs: [
        {
            en: "Comprehensive financial and business solutions under one roof.",
            ar: "حلول مالية وتجارية متكاملة تحت سقف واحد."
        },
        {
            en: "Over 20 years of practical experience.",
            ar: "أكثر من 20 عاماً من الخبرة العملية."
        },
        {
            en: "A specialized team of accounting, tax, and financial advisory professionals.",
            ar: "فريق متخصص من خبراء المحاسبة والضرائب والاستشارات المالية."
        },
        {
            en: "Flexible solutions tailored to businesses of different sizes and requirements.",
            ar: "حلول مرنة مصممة للشركات باختلاف أحجامها ومتطلباتها."
        },
        {
            en: "Accounting outsourcing and back-office support capabilities.",
            ar: "قدرات في الاستعانة بمصادر خارجية للمحاسبة ودعم العمليات الإدارية."
        },
        {
            en: "Cloud-based and technology-driven financial solutions.",
            ar: "حلول مالية سحابية قائمة على التقنية."
        },
        {
            en: "Accurate financial reporting for informed decision-making.",
            ar: "تقارير مالية دقيقة لاتخاذ قرارات مدروسة."
        },
        {
            en: "Strong commitment to financial and tax compliance.",
            ar: "التزام قوي بالامتثال المالي والضريبي."
        }
    ]
};

const LEGACY_ABOUT_TEXT_EN =
    "KBS is a specialized accounting and business advisory firm providing financial management, online accounting, tax advisory, and business consulting services. We help businesses build robust financial systems, streamline their financial operations, ensure regulatory compliance, and make informed decisions based on accurate financial data.\n\n" +
    "As a strategic financial partner, we deliver integrated financial solutions that combine professional expertise, modern technology, and industry best practices to support business growth, improve financial performance, and achieve long-term sustainability.";

const OFFICIAL_STATISTICS = [
    { id: 1001, titleEn: "Years of Experience", titleAr: "عاماً من الخبرة", value: "20+" },
    { id: 1002, titleEn: "Service Lines", titleAr: "مسارات خدمية", value: "9" },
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

// The slug is only written when a service is first created, so a slug an
// administrator customized later is never overwritten by a re-seed.
const toServiceData = (service, includeId = false) => {
    const data = {
        titleEn: service.titleEn,
        titleAr: service.titleAr,
        descriptionEn: service.descriptionEn,
        descriptionAr: service.descriptionAr,
        detailsEn: service.detailsEn,
        detailsAr: service.detailsAr,
        displayOrder: service.displayOrder,
        status: true
    };
    return includeId ? { id: service.id, slug: service.slug, ...data } : data;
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
                GREATEST((SELECT MAX(id) FROM "Service"), 1009),
                true
            )
        `;

        return { created, updated, skipped };
    });
}

async function seedSingletonDefaults() {
    const aboutPage = await prisma.aboutPage.findFirst({ orderBy: { id: "asc" } });
    if (!aboutPage) {
        await prisma.aboutPage.create({ data: OFFICIAL_ABOUT });
    } else if ([LEGACY_ABOUT_TEXT_EN, OFFICIAL_ABOUT.aboutTextEn].includes(aboutPage.aboutTextEn)) {
        await prisma.aboutPage.update({
            where: { id: aboutPage.id },
            data: OFFICIAL_ABOUT
        });
    }

    if ((await prisma.settings.count()) === 0) {
        await prisma.settings.create({ data: OFFICIAL_SETTINGS });
    }

    if ((await prisma.statistic.count()) === 0) {
        await prisma.statistic.createMany({
            data: OFFICIAL_STATISTICS.map((statistic) => ({ ...statistic, status: true }))
        });
    } else {
        await prisma.statistic.updateMany({
            where: { id: 1002, titleEn: "Service Lines", value: { in: ["8", "9"] } },
            data: { titleAr: "مسارات خدمية", value: "9" }
        });
    }
}

async function seedClientAssessment() {
    return prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 AS "locked" FROM pg_advisory_xact_lock(12625720)`;

        let sectionsCreated = 0;
        let questionsCreated = 0;
        let optionsCreated = 0;

        for (const sectionData of assessmentSeedSections) {
            const { questions, ...sectionFields } = sectionData;
            let section = await tx.assessmentSection.findUnique({
                where: { seedKey: sectionFields.seedKey }
            });

            if (!section) {
                section = await tx.assessmentSection.create({
                    data: {
                        ...sectionFields,
                        isActive: true,
                        showClassification: false
                    }
                });
                sectionsCreated += 1;
            }

            for (const questionData of questions) {
                const { options, ...questionFields } = questionData;
                let question = await tx.assessmentQuestion.findUnique({
                    where: { seedKey: questionFields.seedKey }
                });

                if (!question) {
                    question = await tx.assessmentQuestion.create({
                        data: {
                            ...questionFields,
                            sectionId: section.id,
                            isActive: true
                        }
                    });
                    questionsCreated += 1;
                }

                for (const option of options) {
                    const existing = await tx.assessmentQuestionOption.findUnique({
                        where: { seedKey: option.seedKey },
                        select: { id: true }
                    });
                    if (existing) continue;

                    await tx.assessmentQuestionOption.create({
                        data: {
                            ...option,
                            questionId: question.id,
                            isActive: true
                        }
                    });
                    optionsCreated += 1;
                }
            }
        }

        return { sectionsCreated, questionsCreated, optionsCreated };
    });
}

async function seedPricingPackages() {
    return prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 AS "locked" FROM pg_advisory_xact_lock(12625721)`;

        const counts = { markets: 0, groups: 0, packages: 0, features: 0, contentSections: 0, contentItems: 0 };
        const importKey = "pricing-workbook-v1";
        if (await tx.seedImport.findUnique({ where: { key: importKey } })) {
            return { ...counts, alreadyImported: true };
        }
        for (const marketData of pricingSeedMarkets) {
            const { groups, contentSections, ...marketFields } = marketData;
            let market = await tx.pricingMarket.findUnique({ where: { seedKey: marketFields.seedKey } });
            if (!market) {
                market = await tx.pricingMarket.create({ data: marketFields });
                counts.markets += 1;
            }

            for (const groupData of groups) {
                const { packages, ...groupFields } = groupData;
                let group = await tx.pricingPackageGroup.findUnique({ where: { seedKey: groupFields.seedKey } });
                if (!group) {
                    group = await tx.pricingPackageGroup.create({ data: { ...groupFields, marketId: market.id } });
                    counts.groups += 1;
                }

                for (const packageData of packages) {
                    const { features, ...packageFields } = packageData;
                    let pricingPackage = await tx.pricingPackage.findUnique({ where: { seedKey: packageFields.seedKey } });
                    if (!pricingPackage) {
                        pricingPackage = await tx.pricingPackage.create({ data: { ...packageFields, groupId: group.id } });
                        counts.packages += 1;
                    }

                    for (const feature of features) {
                        if (await tx.pricingPackageFeature.findUnique({ where: { seedKey: feature.seedKey }, select: { id: true } })) continue;
                        await tx.pricingPackageFeature.create({ data: { ...feature, packageId: pricingPackage.id } });
                        counts.features += 1;
                    }
                }
            }

            for (const sectionData of contentSections) {
                const { items, ...sectionFields } = sectionData;
                let section = await tx.pricingContentSection.findUnique({ where: { seedKey: sectionFields.seedKey } });
                if (!section) {
                    section = await tx.pricingContentSection.create({ data: { ...sectionFields, marketId: market.id } });
                    counts.contentSections += 1;
                }
                for (const item of items) {
                    if (await tx.pricingContentSectionItem.findUnique({ where: { seedKey: item.seedKey }, select: { id: true } })) continue;
                    await tx.pricingContentSectionItem.create({ data: { ...item, sectionId: section.id } });
                    counts.contentItems += 1;
                }
            }
        }
        await tx.seedImport.create({ data: { key: importKey } });
        return { ...counts, alreadyImported: false };
    });
}

async function main() {
    const services = await seedOfficialServices();
    await seedSingletonDefaults();
    const assessment = await seedClientAssessment();
    const pricing = await seedPricingPackages();

    console.log(
        `[seed] Official KBS services: ${services.created} created, ${services.updated} updated, ${services.skipped} skipped.`
    );
    console.log(
        `[seed] Client assessment: ${assessment.sectionsCreated} sections, ${assessment.questionsCreated} questions, ${assessment.optionsCreated} options created.`
    );
    console.log(
        pricing.alreadyImported
            ? "[seed] Pricing workbook v1 was already imported; database CMS data left unchanged."
            : `[seed] Pricing: ${pricing.markets} markets, ${pricing.groups} groups, ${pricing.packages} packages, ` +
              `${pricing.features} features, ${pricing.contentSections} content sections, ${pricing.contentItems} content items created.`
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
