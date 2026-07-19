import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";


export const getStatistics = async (
    includeInactive: boolean
) => {

    return await prisma.statistic.findMany({
        where: includeInactive ? {} : { status: true },
        orderBy: {
            createdAt: "desc"
        }
    });

};



export const getStatisticsById = async (
    id: number,
    includeInactive: boolean
) => {

    const statistic = await prisma.statistic.findUnique({
        where: {
            id
        }
    });

    if (!statistic || (!includeInactive && !statistic.status)) {
        throw new AppError("Statistics not found", 404);
    }

    return statistic;

};



export const createStatistics = async (
    data: Prisma.StatisticCreateInput,
    adminId: number
) => {

    const statistic = await prisma.statistic.create({
        data
    });

    await createAuditLog(adminId, "CREATE", "STATISTIC", statistic.id);

    return statistic;

};



export const updateStatistics = async (
    id: number,
    data: Prisma.StatisticUpdateInput,
    adminId: number
) => {

    const statistic = await prisma.statistic.findUnique({
        where: {
            id
        }
    });

    if (!statistic) {
        throw new AppError("Statistics not found", 404);
    }

    const updated = await prisma.statistic.update({
        where: {
            id
        },
        data
    });

    await createAuditLog(adminId, "UPDATE", "STATISTIC", updated.id);

    return updated;

};



export const deleteStatistics = async (
    id: number,
    adminId: number
) => {

    const statistic = await prisma.statistic.findUnique({
        where: {
            id
        }
    });

    if (!statistic) {
        throw new AppError("Statistics not found", 404);
    }

    await prisma.statistic.delete({
        where: {
            id
        }
    });

    await createAuditLog(adminId, "DELETE", "STATISTIC", id);

};
