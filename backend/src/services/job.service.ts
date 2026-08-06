import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";


export const getJobs = async (
    includeInactive: boolean
) => {

    return await prisma.job.findMany({
        where: includeInactive ? {} : { status: "OPEN" },
        orderBy: [
            { displayOrder: "asc" },
            { createdAt: "desc" },
            { id: "desc" }
        ]
    });

};



export const getJobById = async (
    id: number,
    includeInactive: boolean
) => {

    const job = await prisma.job.findUnique({
        where: {
            id
        }
    });

    if (!job || (!includeInactive && job.status !== "OPEN")) {
        throw new AppError("Job not found", 404);
    }

    return job;

};



export const createJob = async (
    data: Prisma.JobCreateInput,
    adminId: number
) => {

    const displayOrder = data.displayOrder ??
        ((await prisma.job.aggregate({ _max: { displayOrder: true } }))._max.displayOrder ?? -1) + 1;

    const job = await prisma.job.create({
        data: {
            ...data,
            displayOrder
        }
    });

    await createAuditLog(adminId, "CREATE", "JOB", job.id);

    return job;

};



export const updateJob = async (
    id: number,
    data: Prisma.JobUpdateInput,
    adminId: number
) => {

    const job = await prisma.job.findUnique({
        where: {
            id
        }
    });

    if (!job) {
        throw new AppError("Job not found", 404);
    }

    const updated = await prisma.job.update({
        where: {
            id
        },
        data
    });

    await createAuditLog(adminId, "UPDATE", "JOB", updated.id);

    return updated;

};



export const deleteJob = async (
    id: number,
    adminId: number
) => {

    const job = await prisma.job.findUnique({
        where: {
            id
        }
    });

    if (!job) {
        throw new AppError("Job not found", 404);
    }

    const applicationCount = await prisma.application.count({
        where: { jobId: id }
    });

    if (applicationCount > 0) {
        throw new AppError(
            "Cannot delete job: it still has submitted applications",
            409
        );
    }

    await prisma.job.delete({
        where: {
            id
        }
    });

    await createAuditLog(adminId, "DELETE", "JOB", id);

};
