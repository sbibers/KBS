import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";


const verifyImageExists = async (
    imageId: unknown
) => {

    if (typeof imageId !== "number") {
        return;
    }

    const image = await prisma.image.findUnique({
        where: {
            id: imageId
        }
    });

    if (!image) {
        throw new AppError("Image not found", 404);
    }

};



export const getSections = async (
    includeInactive: boolean
) => {

    return await prisma.section.findMany({
        where: includeInactive ? {} : { status: true },
        orderBy: {
            id: "asc"
        },
        include: {
            image: true
        }
    });

};



export const getSectionById = async (
    id: number,
    includeInactive: boolean
) => {

    const section = await prisma.section.findUnique({
        where: {
            id
        },
        include: {
            image: true
        }
    });

    if (!section || (!includeInactive && !section.status)) {
        throw new AppError("Section not found", 404);
    }

    return section;

};



export const createSection = async (
    data: Prisma.SectionUncheckedCreateInput,
    adminId: number
) => {

    await verifyImageExists(data.imageId);

    const section = await prisma.section.create({
        data
    });

    await createAuditLog(adminId, "CREATE", "SECTION", section.id);

    return section;

};



export const updateSection = async (
    id: number,
    data: Prisma.SectionUncheckedUpdateInput,
    adminId: number
) => {

    const section = await prisma.section.findUnique({
        where: {
            id
        }
    });

    if (!section) {
        throw new AppError("Section not found", 404);
    }

    await verifyImageExists(data.imageId);

    const updated = await prisma.section.update({
        where: {
            id
        },
        data
    });

    await createAuditLog(adminId, "UPDATE", "SECTION", updated.id);

    return updated;

};



export const deleteSection = async (
    id: number,
    adminId: number
) => {

    const section = await prisma.section.findUnique({
        where: {
            id
        }
    });

    if (!section) {
        throw new AppError("Section not found", 404);
    }

    await prisma.section.delete({
        where: {
            id
        }
    });

    await createAuditLog(adminId, "DELETE", "SECTION", id);

};
