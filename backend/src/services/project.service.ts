import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";


// ======================
// Projects
// ======================

export const getProjects = async (
    includeInactive: boolean
) => {

    return await prisma.project.findMany({
        where: includeInactive ? {} : { status: true },
        orderBy: [
            { displayOrder: "asc" },
            { createdAt: "desc" },
            { id: "desc" }
        ],
        include: {
            image: true
        }
    });

};



export const getProjectById = async (
    id: number,
    includeInactive: boolean
) => {

    const project = await prisma.project.findUnique({
        where: {
            id
        },
        include: {
            image: true
        }
    });

    if (!project || (!includeInactive && !project.status)) {
        throw new AppError("Project not found", 404);
    }

    return project;

};



export const createProject = async (
    data: Prisma.ProjectUncheckedCreateInput,
    adminId: number
) => {

    const displayOrder = data.displayOrder ??
        ((await prisma.project.aggregate({ _max: { displayOrder: true } }))._max.displayOrder ?? -1) + 1;

    const project = await prisma.project.create({
        data: {
            ...data,
            displayOrder
        }
    });

    await createAuditLog(adminId, "CREATE", "PROJECT", project.id);

    return project;

};



export const updateProject = async (
    id: number,
    data: Prisma.ProjectUncheckedUpdateInput,
    adminId: number
) => {

    const project = await prisma.project.findUnique({
        where: {
            id
        }
    });

    if (!project) {
        throw new AppError("Project not found", 404);
    }

    const updated = await prisma.project.update({
        where: {
            id
        },
        data
    });

    await createAuditLog(adminId, "UPDATE", "PROJECT", updated.id);

    return updated;

};



export const deleteProject = async (
    id: number,
    adminId: number
) => {

    const project = await prisma.project.findUnique({
        where: {
            id
        }
    });

    if (!project) {
        throw new AppError("Project not found", 404);
    }

    await prisma.project.delete({
        where: {
            id
        }
    });

    await createAuditLog(adminId, "DELETE", "PROJECT", id);

};
