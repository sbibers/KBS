import { Prisma, ApplicationStatus } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";


export const createApplication = async (
    data: Prisma.ApplicationUncheckedCreateInput
) => {

    const job = await prisma.job.findUnique({
        where: {
            id: data.jobId
        }
    });

    if (!job) {
        throw new AppError("Job not found", 404);
    }

    return await prisma.application.create({
        data
    });

};



export const getApplications = async () => {

    return await prisma.application.findMany({
        orderBy: {
            createdAt: "desc"
        },
        include: {
            job: true
        }
    });

};



export const getApplicationById = async (
    id: number
) => {

    const application = await prisma.application.findUnique({
        where: {
            id
        },
        include: {
            job: true
        }
    });

    if (!application) {
        throw new AppError("Application not found", 404);
    }

    return application;

};



export const updateApplicationStatus = async (
    id: number,
    status: ApplicationStatus,
    adminId: number
) => {

    const application = await prisma.application.findUnique({
        where: {
            id
        }
    });

    if (!application) {
        throw new AppError("Application not found", 404);
    }

    const updated = await prisma.application.update({
        where: {
            id
        },
        data: {
            status
        }
    });

    await createAuditLog(adminId, "UPDATE", "APPLICATION", updated.id);

    return updated;

};



export const deleteApplication = async (
    id: number,
    adminId: number
) => {

    const application = await prisma.application.findUnique({
        where: {
            id
        }
    });

    if (!application) {
        throw new AppError("Application not found", 404);
    }

    await prisma.application.delete({
        where: {
            id
        }
    });

    await createAuditLog(adminId, "DELETE", "APPLICATION", id);

};
