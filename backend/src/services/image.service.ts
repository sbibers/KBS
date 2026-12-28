import { Prisma } from "@prisma/client";
import fs from "fs";
import path from "path";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { UPLOAD_DIR } from "../middleware/upload.middleware";
import { createAuditLog } from "./auditLog.service";
import { deleteStoredFile, saveStoredFile } from "./storedFile.service";


export const createImage = async (
    file: Express.Multer.File,
    uploadedById: number
) => {

    const data: Prisma.ImageUncheckedCreateInput = {
        filename: file.filename,
        url: `/uploads/images/${file.filename}`,
        fileType: file.mimetype,
        fileSize: file.size,
        uploadedById
    };

    await saveStoredFile("images", file.path);

    const image = await prisma.image.create({
        data
    }).catch(async (error: unknown) => {
        await deleteStoredFile("images", file.path);
        throw error;
    });

    await createAuditLog(uploadedById, "CREATE", "IMAGE", image.id);

    return image;

};



export const getImages = async () => {

    return await prisma.image.findMany({
        orderBy: {
            createdAt: "desc"
        }
    });

};



export const getImageById = async (
    id: number
) => {

    const image = await prisma.image.findUnique({
        where: {
            id
        }
    });

    if (!image) {
        throw new AppError("Image not found", 404);
    }

    return image;

};



export const deleteImage = async (
    id: number,
    adminId: number
) => {

    const image = await prisma.image.findUnique({
        where: {
            id
        }
    });

    if (!image) {
        throw new AppError("Image not found", 404);
    }

    const [
        serviceCount,
        projectCount,
        newsCount,
        employeeCount,
        sectionCount,
        settingsCount,
        pageHeroCount
    ] = await Promise.all([
        prisma.service.count({ where: { imageId: id } }),
        prisma.project.count({ where: { imageId: id } }),
        prisma.news.count({ where: { imageId: id } }),
        prisma.employee.count({ where: { imageId: id } }),
        prisma.section.count({ where: { imageId: id } }),
        prisma.settings.count({ where: { logoId: id } }),
        prisma.pageHero.count({ where: { mediaId: id } })
    ]);

    const isInUse = (
        serviceCount +
        projectCount +
        newsCount +
        employeeCount +
        sectionCount +
        settingsCount +
        pageHeroCount
    ) > 0;

    if (isInUse) {
        throw new AppError("Cannot delete image: it is still used by other content", 409);
    }

    await prisma.image.delete({
        where: {
            id
        }
    });

    await createAuditLog(adminId, "DELETE", "IMAGE", id);

    const filePath = path.join(UPLOAD_DIR, image.filename);
    await deleteStoredFile("images", filePath);

    try {
        await fs.promises.unlink(filePath);
    } catch (error) {
        console.error(`Failed to delete file ${filePath}:`, error);
    }

};
