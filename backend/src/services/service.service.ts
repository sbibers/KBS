import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { isNumericSegment, slugify } from "../utils/slug";
import { createAuditLog } from "./auditLog.service";
import type { CreateServiceInput, UpdateServiceInput } from "../validation/service.validation";


const slugTaken = async (slug: string, excludeId?: number) =>
    Boolean(await prisma.service.findFirst({
        where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
        select: { id: true }
    }));

/** Builds a unique slug from a title, appending -2, -3, ... when needed. */
const generateUniqueSlug = async (title: string, excludeId?: number) => {
    const base = slugify(title);
    const root = base && !isNumericSegment(base) ? base : "service";

    let candidate = root;
    for (let suffix = 2; await slugTaken(candidate, excludeId); suffix += 1) {
        candidate = `${root}-${suffix}`;
    }
    return candidate;
};

const assertSlugAvailable = async (slug: string, excludeId?: number) => {
    if (await slugTaken(slug, excludeId)) {
        throw new AppError("This URL slug is already used by another service", 409);
    }
};


export const getServices = async (
    includeInactive: boolean
) => {

    return await prisma.service.findMany({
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



/** Resolves a service by its slug, or by its numeric id for legacy links. */
export const getServiceByIdOrSlug = async (
    identifier: string,
    includeInactive: boolean
) => {

    if (isNumericSegment(identifier) && Number(identifier) > 2147483647) {
        throw new AppError("Service not found", 404);
    }

    const where: Prisma.ServiceWhereUniqueInput = isNumericSegment(identifier)
        ? { id: Number(identifier) }
        : { slug: identifier.toLowerCase() };

    const service = await prisma.service.findUnique({
        where,
        include: {
            image: true
        }
    });

    if (!service || (!includeInactive && !service.status)) {
        throw new AppError("Service not found", 404);
    }

    return service;

};



export const createService = async (
    data: CreateServiceInput,
    adminId: number
) => {

    const displayOrder = data.displayOrder ??
        ((await prisma.service.aggregate({ _max: { displayOrder: true } }))._max.displayOrder ?? -1) + 1;

    let slug: string;
    if (data.slug) {
        await assertSlugAvailable(data.slug);
        slug = data.slug;
    } else {
        slug = await generateUniqueSlug(data.titleEn);
    }

    const service = await prisma.service.create({
        data: {
            ...data,
            slug,
            displayOrder
        }
    });

    await createAuditLog(adminId, "CREATE", "SERVICE", service.id);

    return service;

};



export const updateService = async (
    id:number,
    data: UpdateServiceInput,
    adminId: number
) => {

    const existing = await prisma.service.findUnique({
        where: {
            id
        }
    });

    if (!existing) {
        throw new AppError("Service not found", 404);
    }

    const { slug: requestedSlug, ...rest } = data;
    const updateData: Prisma.ServiceUncheckedUpdateInput = { ...rest };

    if (typeof requestedSlug === "string") {
        if (requestedSlug !== existing.slug) {
            await assertSlugAvailable(requestedSlug, id);
        }
        updateData.slug = requestedSlug;
    } else if (requestedSlug === null || !existing.slug) {
        // Explicitly cleared (or never set): derive it from the English title.
        updateData.slug = await generateUniqueSlug(rest.titleEn ?? existing.titleEn, id);
    }

    const service = await prisma.service.update({
        where:{
            id
        },
        data: updateData
    });

    await createAuditLog(adminId, "UPDATE", "SERVICE", service.id);

    return service;

};



export const deleteService = async (
    id:number,
    adminId: number
) => {

    const service = await prisma.service.findUnique({
        where:{
            id
        }
    });


    if (!service) {
        throw new AppError("Service not found", 404);
    }


    await prisma.service.delete({
        where:{
            id
        }
    });

    await createAuditLog(adminId, "DELETE", "SERVICE", id);

};
