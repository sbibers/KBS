import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";


// ======================
// Project Categories
// ======================

export const getProjectCategories = async () => {

    return await prisma.projectCategory.findMany({
        orderBy: {
            createdAt: "desc"
        }
    });

};



export const createProjectCategory = async (
    data: Prisma.ProjectCategoryCreateInput
) => {

    return await prisma.projectCategory.create({
        data
    });

};



export const updateProjectCategory = async (
    id: number,
    data: Prisma.ProjectCategoryUpdateInput
) => {

    const category = await prisma.projectCategory.findUnique({
        where: {
            id
        }
    });

    if (!category) {
        throw new AppError("Project category not found", 404);
    }

    return await prisma.projectCategory.update({
        where: {
            id
        },
        data
    });

};



export const deleteProjectCategory = async (
    id: number
) => {

    const category = await prisma.projectCategory.findUnique({
        where: {
            id
        }
    });

    if (!category) {
        throw new AppError("Project category not found", 404);
    }

    return await prisma.projectCategory.delete({
        where: {
            id
        }
    });

};



// ======================
// Projects
// ======================

export const getProjects = async (
    includeInactive: boolean
) => {

    return await prisma.project.findMany({
        where: includeInactive ? {} : { status: true },
        orderBy: {
            createdAt: "desc"
        },
        include: {
            category: true,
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
            category: true,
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

    const project = await prisma.project.create({
        data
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
