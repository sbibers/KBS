const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// These IDs are reserved for KBS-owned seed content. The public frontend's
// built-in fallback content already uses the same range, so they also keep
// service detail URLs stable after the database is populated.
const OFFICIAL_SERVICES = Object.freeze([
    {
        id: 1001,
        slug: "accounting-bookkeeping",
        icon: "calculator",
        published: true,
        titleEn: "Accounting & Bookkeeping",
        titleAr: "المحاسبة ومسك الدفاتر",
        descriptionEn:
            "Professional accounting, bookkeeping, payroll, financial statements, monthly and annual closing, and financial reporting services.",
        descriptionAr:
            "خدمات احترافية في المحاسبة ومسك الدفاتر والرواتب وإعداد القوائم المالية والإقفالات الشهرية والسنوية والتقارير المالية."
    },
    {
        id: 1002,
        slug: "tax-consulting-compliance",
        icon: "landmark",
        published: true,
        titleEn: "Tax Consulting & Compliance",
        titleAr: "الاستشارات والامتثال الضريبي",
        descriptionEn:
            "Tax planning, VAT, income tax, tax registration, compliance, filing, and tax advisory services.",
        descriptionAr:
            "خدمات التخطيط الضريبي وضريبة القيمة المضافة وضريبة الدخل والتسجيل الضريبي والامتثال وتقديم الإقرارات والاستشارات الضريبية."
    },
    {
        id: 1003,
        slug: "business-consulting",
        icon: "briefcase",
        published: true,
        titleEn: "Business Consulting",
        titleAr: "استشارات الأعمال",
        descriptionEn:
            "Business consulting, feasibility studies, financial planning, business restructuring, operational improvement, and strategic advisory.",
        descriptionAr:
            "خدمات استشارات الأعمال ودراسات الجدوى والتخطيط المالي وإعادة هيكلة الأعمال وتحسين العمليات والاستشارات الاستراتيجية."
    },
    {
        id: 1004,
        slug: "auditing-assurance",
        icon: "shield-check",
        published: true,
        titleEn: "Auditing & Assurance",
        titleAr: "التدقيق وخدمات التأكيد",
        descriptionEn:
            "Internal audit, external audit support, compliance reviews, financial reviews, risk assessment, and assurance services.",
        descriptionAr:
            "خدمات التدقيق الداخلي ودعم التدقيق الخارجي ومراجعات الامتثال والمراجعات المالية وتقييم المخاطر وخدمات التأكيد."
    },
    {
        id: 1005,
        slug: "software-digital-solutions",
        icon: "code-2",
        published: true,
        titleEn: "Software & Digital Solutions",
        titleAr: "الحلول البرمجية والرقمية",
        descriptionEn:
            "ERP systems, accounting software, business systems, website development, digital transformation, and IT consulting.",
        descriptionAr:
            "أنظمة تخطيط موارد المؤسسات وبرامج المحاسبة وأنظمة الأعمال وتطوير المواقع الإلكترونية والتحول الرقمي واستشارات تقنية المعلومات."
    }
]);

const OFFICIAL_SERVICE_IDS = OFFICIAL_SERVICES.map(({ id }) => id);

function toPrismaData(service, includeId = false) {
    const data = {
        titleEn: service.titleEn,
        titleAr: service.titleAr,
        descriptionEn: service.descriptionEn,
        descriptionAr: service.descriptionAr,
        // Service.status is the existing schema's publication flag.
        status: service.published
    };

    return includeId ? { id: service.id, ...data } : data;
}

async function seedOfficialServices() {
    return prisma.$transaction(async (tx) => {
        // Serialize seed attempts when multiple backend replicas start at once.
        await tx.$queryRaw`
            SELECT 1 AS "locked"
            FROM pg_advisory_xact_lock(12625719)
        `;

        const serviceCount = await tx.service.count();

        if (serviceCount === 0) {
            await tx.service.createMany({
                data: OFFICIAL_SERVICES.map((service) =>
                    toPrismaData(service, true)
                )
            });

            // Explicit IDs do not advance a PostgreSQL sequence. Move it past
            // the reserved range so future CMS-created services cannot collide.
            await tx.$queryRaw`
                SELECT setval(
                    pg_get_serial_sequence('"Service"', 'id'),
                    (SELECT MAX(id) FROM "Service"),
                    true
                )
            `;

            return { created: OFFICIAL_SERVICES.length, updated: 0, skipped: 0 };
        }

        // A non-empty database may contain user-created content. Update only
        // records carrying IDs reserved for this seed; never infer ownership
        // from a user-editable title or description, and never create missing
        // seed records in an already-populated database.
        const existingOfficialServices = await tx.service.findMany({
            where: { id: { in: OFFICIAL_SERVICE_IDS } },
            select: { id: true }
        });
        const existingIds = new Set(
            existingOfficialServices.map(({ id }) => id)
        );

        for (const service of OFFICIAL_SERVICES) {
            if (!existingIds.has(service.id)) {
                continue;
            }

            await tx.service.update({
                where: { id: service.id },
                data: toPrismaData(service)
            });
        }

        return {
            created: 0,
            updated: existingIds.size,
            skipped: OFFICIAL_SERVICES.length - existingIds.size
        };
    });
}

async function main() {
    const result = await seedOfficialServices();

    console.log(
        `[seed] Official KBS services: ${result.created} created, ${result.updated} updated, ${result.skipped} skipped.`
    );
}

main()
    .catch((error) => {
        console.error("[seed] Failed to seed official KBS services.", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
