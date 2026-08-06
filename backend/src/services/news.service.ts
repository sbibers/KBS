import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";


export const getAllNewsItems = async (
    includeInactive: boolean
) => {

    return await prisma.news.findMany({
        where: includeInactive ? {} : { status: "PUBLISHED" },
        orderBy: [
            { displayOrder: "asc" },
            { createdAt: "desc" },
            { id: "desc" }
        ],
        include: {
            author: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            },
            image: true
        }
    });

};



export const getNewsById = async (
    id: number,
    includeInactive: boolean
) => {

    const news = await prisma.news.findUnique({
        where: {
            id
        },
        include: {
            author: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            },
            image: true
        }
    });

    if (!news || (!includeInactive && news.status !== "PUBLISHED")) {
        throw new AppError("News not found", 404);
    }

    return news;

};



export const createNews = async (
    data: Prisma.NewsUncheckedCreateInput
) => {

    const displayOrder = data.displayOrder ??
        ((await prisma.news.aggregate({ _max: { displayOrder: true } }))._max.displayOrder ?? -1) + 1;

    const news = await prisma.news.create({
        data: {
            ...data,
            displayOrder,
            publishedAt: data.status === "PUBLISHED" ? new Date() : null
        }
    });

    await createAuditLog(data.authorId, "CREATE", "NEWS", news.id);

    return news;

};



export const updateNews = async (
    id: number,
    data: Prisma.NewsUncheckedUpdateInput,
    adminId: number
) => {

    const news = await prisma.news.findUnique({
        where: {
            id
        }
    });

    if (!news) {
        throw new AppError("News not found", 404);
    }

    // publishedAt is stamped the first time an item goes PUBLISHED and then
    // preserved across later edits/unpublish-republish cycles, matching
    // standard CMS behavior of not resetting the original publish date.
    const updated = await prisma.news.update({
        where: {
            id
        },
        data: {
            ...data,
            publishedAt:
                data.status === "PUBLISHED" && !news.publishedAt
                    ? new Date()
                    : undefined
        }
    });

    await createAuditLog(adminId, "UPDATE", "NEWS", updated.id);

    return updated;

};



export const deleteNews = async (
    id: number,
    adminId: number
) => {

    const news = await prisma.news.findUnique({
        where: {
            id
        }
    });

    if (!news) {
        throw new AppError("News not found", 404);
    }

    await prisma.news.delete({
        where: {
            id
        }
    });

    await createAuditLog(adminId, "DELETE", "NEWS", id);

};
