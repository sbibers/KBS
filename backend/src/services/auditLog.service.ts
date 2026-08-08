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
    | "STATISTIC"
    | "ADMIN"
    | "ABOUT_PAGE"
    | "EMPLOYEE"
    | "PAGE_HERO";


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
    limit: number
) => {

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        prisma.auditLog.findMany({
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
        prisma.auditLog.count()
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
