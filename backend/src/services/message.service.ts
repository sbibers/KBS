import { Prisma, MessageStatus } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";

const SERVICE_REQUEST_SUBJECT_PREFIX = "[SERVICE_REQUEST] ";
const auditEntityForMessage = (subject: string | null) =>
    subject?.startsWith(SERVICE_REQUEST_SUBJECT_PREFIX)
        ? "SERVICE_REQUEST" as const
        : "MESSAGE" as const;

export const submitMessage = async (
    data: Prisma.MessageCreateInput
) => {

    return await prisma.message.create({
        data
    });

};



export const getMessages = async () => {

    return await prisma.message.findMany({
        orderBy: {
            createdAt: "desc"
        }
    });

};



export const getMessageById = async (
    id: number
) => {

    const message = await prisma.message.findUnique({
        where: {
            id
        }
    });

    if (!message) {
        throw new AppError("Message not found", 404);
    }

    return message;

};



export const updateMessageStatus = async (
    id: number,
    status: MessageStatus,
    adminId: number
) => {

    const message = await prisma.message.findUnique({
        where: {
            id
        }
    });

    if (!message) {
        throw new AppError("Message not found", 404);
    }

    const updated = await prisma.message.update({
        where: {
            id
        },
        data: {
            status
        }
    });

    await createAuditLog(adminId, "UPDATE", auditEntityForMessage(message.subject), updated.id);

    return updated;

};



export const deleteMessage = async (
    id: number,
    adminId: number
) => {

    const message = await prisma.message.findUnique({
        where: {
            id
        }
    });

    if (!message) {
        throw new AppError("Message not found", 404);
    }

    await prisma.message.delete({
        where: {
            id
        }
    });

    await createAuditLog(adminId, "DELETE", auditEntityForMessage(message.subject), id);

};
