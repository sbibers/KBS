import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";
import { PAGE_HERO_KEYS, type PageHeroKey } from "../validation/pageHero.validation";

const isPageHeroKey = (value: string): value is PageHeroKey =>
    PAGE_HERO_KEYS.some((key) => key === value);

const requirePageHeroKey = (value: string): PageHeroKey => {
    if (!isPageHeroKey(value)) {
        throw new AppError("Invalid hero page", 400);
    }

    return value;
};

export const getPageHeroes = async () =>
    prisma.pageHero.findMany({
        include: { media: true },
        orderBy: { id: "asc" }
    });

export const updatePageHero = async (
    requestedPage: string,
    mediaId: number | null,
    adminId: number
) => {
    const page = requirePageHeroKey(requestedPage);

    if (mediaId !== null) {
        const media = await prisma.image.findUnique({ where: { id: mediaId } });

        if (!media) {
            throw new AppError("Media not found", 404);
        }

        const isImage = media.fileType?.startsWith("image/") ?? /\.(jpe?g|png|webp)$/i.test(media.filename);
        const isVideo = media.fileType?.startsWith("video/") ?? /\.(mp4|webm)$/i.test(media.filename);

        if (!isImage && !(page === "HOME" && isVideo)) {
            throw new AppError(
                page === "HOME"
                    ? "The Home hero accepts images or videos"
                    : "This page hero accepts images only",
                400
            );
        }
    }

    const hero = await prisma.pageHero.upsert({
        where: { page },
        update: { mediaId },
        create: { page, mediaId },
        include: { media: true }
    });

    await createAuditLog(adminId, "UPDATE", "PAGE_HERO", hero.id);

    return hero;
};
