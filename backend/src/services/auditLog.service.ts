import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";

export type AuditAction = "CREATE" | "UPDATE" | "DELETE";

export type AuditEntity =
    | "SERVICE"
    | "PROJECT"
    | "NEWS"
    | "JOB"
    | "APPLICATION"
    | "IMAGE"
    | "SECTION"
    | "SETTINGS"
    | "MESSAGE"
    | "SERVICE_REQUEST"
    | "STATISTIC"
    | "ADMIN"
    | "ABOUT_PAGE"
    | "EMPLOYEE"
    | "PAGE_HERO"
    | "ASSESSMENT_SECTION"
    | "ASSESSMENT_QUESTION"
    | "ASSESSMENT_OPTION"
    | "ASSESSMENT_CLASSIFICATION"
    | "ASSESSMENT_SUBMISSION"
    | "PRICING_MARKET"
    | "PRICING_GROUP"
    | "PRICING_PACKAGE"
    | "PRICING_CONTENT"
    | "TRAINING_APPLICATION";


export const createAuditLog = async (
    adminId: number,
    action: AuditAction,
    entity: AuditEntity,
    entityId: number
) => {

    try {

        await prisma.auditLog.create({
            data: {
                adminId,
                action,
                tableName: entity,
                recordId: entityId
            }
        });

    } catch (error) {

        console.error("Failed to write audit log:", error);

    }

};



export const getAuditLogs = async (
    page: number,
    limit: number,
    date?: string,
    timezoneOffset = 0
) => {

    const skip = (page - 1) * limit;
    const where = date
        ? (() => {
            const [year, month, day] = date.split("-").map(Number);
            const offsetMilliseconds = timezoneOffset * 60 * 1000;
            const start = new Date(Date.UTC(year, month - 1, day) + offsetMilliseconds);
            const end = new Date(Date.UTC(year, month - 1, day + 1) + offsetMilliseconds);

            return { createdAt: { gte: start, lt: end } };
        })()
        : {};

    const [data, total] = await Promise.all([
        prisma.auditLog.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
                createdAt: "desc"
            },
            include: {
                admin: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        }),
        prisma.auditLog.count({ where })
    ]);

    return {
        data,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };

};



export const getAuditLogById = async (
    id: number
) => {

    const log = await prisma.auditLog.findUnique({
        where: {
            id
        },
        include: {
            admin: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        }
    });

    if (!log) {
        throw new AppError("Audit log not found", 404);
    }

    return log;

};
