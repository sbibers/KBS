import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";


export const getServices = async (
    includeInactive: boolean
) => {

    return await prisma.service.findMany({
        where: includeInactive ? {} : { status: true },
        orderBy: {
            createdAt: "desc"
        },
        include: {
            image: true
        }
    });

};



export const createService = async (
    data: Prisma.ServiceUncheckedCreateInput,
    adminId: number
) => {

    const service = await prisma.service.create({
        data
    });

    await createAuditLog(adminId, "CREATE", "SERVICE", service.id);

    return service;

};



export const updateService = async (
    id:number,
    data: Prisma.ServiceUncheckedUpdateInput,
    adminId: number
) => {

    const service = await prisma.service.update({
        where:{
            id
        },
        data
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
