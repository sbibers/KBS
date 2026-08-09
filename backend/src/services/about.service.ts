import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";
import {
    CreateEmployeeInput,
    UpdateAboutPageInput,
    UpdateEmployeeInput
} from "../validation/about.validation";

export const DEFAULT_ABOUT_TEXT_EN =
    "KBS is a specialized accounting and business advisory firm providing financial management, online accounting, accounting outsourcing, tax advisory, and business consulting services.\n\n" +
    "We help businesses build robust financial systems, streamline financial operations, ensure regulatory compliance, and make informed decisions based on accurate financial data.\n\n" +
    "As a strategic financial partner, we deliver integrated financial solutions that combine professional expertise, modern technology, and industry best practices to support business growth, improve financial performance, and achieve long-term sustainability.";

export const DEFAULT_ABOUT_TEXT_AR =
    "KBS هي شركة متخصصة في المحاسبة واستشارات الأعمال، تقدم خدمات الإدارة المالية والمحاسبة الإلكترونية والاستعانة بمصادر خارجية للمحاسبة والاستشارات الضريبية واستشارات الأعمال.\n\n" +
    "نساعد الشركات على بناء أنظمة مالية متينة، وتبسيط العمليات المالية، وضمان الامتثال للأنظمة، واتخاذ قرارات مدروسة تستند إلى بيانات مالية دقيقة.\n\n" +
    "وباعتبارنا شريكاً مالياً استراتيجياً، نقدم حلولاً مالية متكاملة تجمع بين الخبرة المهنية والتقنية الحديثة وأفضل الممارسات في القطاع لدعم نمو الأعمال وتحسين الأداء المالي وتحقيق الاستدامة على المدى الطويل.";

export const DEFAULT_WHY_KBS = [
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
        ar: "قدرات في الاستعانة بمصادر خارجية للمحاسبة ودعم الأعمال الخلفية."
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
    },
    {
        en: "A strategic partnership approach focused on long-term business value.",
        ar: "نهج شراكة استراتيجية يركز على قيمة الأعمال طويلة الأجل."
    }
];

const employeeInclude = {
    image: true
} satisfies Prisma.EmployeeInclude;

const getEmployeesWhere = (includeUnpublished: boolean) =>
    includeUnpublished ? {} : { isPublished: true };

export const getAboutPage = async (includeUnpublished: boolean) => {
    const aboutPage = await prisma.aboutPage.findFirst({
        orderBy: { id: "asc" }
    });

    if (aboutPage) {
        return {
            ...aboutPage,
            employees: await getEmployees(includeUnpublished)
        };
    }

    return {
        id: 0,
        aboutTextEn: DEFAULT_ABOUT_TEXT_EN,
        aboutTextAr: DEFAULT_ABOUT_TEXT_AR,
        whyKbs: DEFAULT_WHY_KBS,
        createdAt: new Date(0),
        updatedAt: new Date(0),
        employees: await getEmployees(includeUnpublished)
    };
};

export const getEmployees = async (includeUnpublished: boolean) =>
    prisma.employee.findMany({
        where: getEmployeesWhere(includeUnpublished),
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        include: employeeInclude
    });

export const getEmployeeById = async (id: number, includeUnpublished: boolean) => {
    const employee = await prisma.employee.findUnique({
        where: { id },
        include: employeeInclude
    });

    if (!employee || (!includeUnpublished && !employee.isPublished)) {
        throw new AppError("Employee not found", 404);
    }

    return employee;
};

const verifyImageExists = async (imageId: number | null | undefined) => {
    if (typeof imageId !== "number") return;

    const image = await prisma.image.findUnique({ where: { id: imageId } });
    if (!image) throw new AppError("Image not found", 404);
};

export const updateAboutPage = async (data: UpdateAboutPageInput, adminId: number) => {
    const existing = await prisma.aboutPage.findFirst({ orderBy: { id: "asc" } });
    const jsonWhyKbs = data.whyKbs as Prisma.InputJsonValue;

    if (existing) {
        const updated = await prisma.aboutPage.update({
            where: { id: existing.id },
            data: {
                aboutTextEn: data.aboutTextEn,
                aboutTextAr: data.aboutTextAr,
                whyKbs: jsonWhyKbs
            }
        });

        await createAuditLog(adminId, "UPDATE", "ABOUT_PAGE", updated.id);
        return { ...updated, employees: await getEmployees(true) };
    }

    const created = await prisma.aboutPage.create({
        data: {
            aboutTextEn: data.aboutTextEn,
            aboutTextAr: data.aboutTextAr,
            whyKbs: jsonWhyKbs
        }
    });

    await createAuditLog(adminId, "CREATE", "ABOUT_PAGE", created.id);
    return { ...created, employees: await getEmployees(true) };
};

export const createEmployee = async (data: CreateEmployeeInput, adminId: number) => {
    await verifyImageExists(data.imageId);

    const employee = await prisma.employee.create({
        data,
        include: employeeInclude
    });

    await createAuditLog(adminId, "CREATE", "EMPLOYEE", employee.id);
    return employee;
};

export const updateEmployee = async (id: number, data: UpdateEmployeeInput, adminId: number) => {
    const existing = await prisma.employee.findUnique({ where: { id } });
    if (!existing) throw new AppError("Employee not found", 404);

    await verifyImageExists(data.imageId);

    const employee = await prisma.employee.update({
        where: { id },
        data,
        include: employeeInclude
    });

    await createAuditLog(adminId, "UPDATE", "EMPLOYEE", employee.id);
    return employee;
};

export const deleteEmployee = async (id: number, adminId: number) => {
    const existing = await prisma.employee.findUnique({ where: { id } });
    if (!existing) throw new AppError("Employee not found", 404);

    await prisma.employee.delete({ where: { id } });
    await createAuditLog(adminId, "DELETE", "EMPLOYEE", id);
};
