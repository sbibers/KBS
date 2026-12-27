import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { UpdateSettingsInput } from "../validation/settings.validation";
import { createAuditLog } from "./auditLog.service";


const verifyImageExists = async (
    imageId: number
) => {

    const image = await prisma.image.findUnique({
        where: {
            id: imageId
        }
    });

    if (!image) {
        throw new AppError("Image not found", 404);
    }

};



export const getSettings = async () => {

    return await prisma.settings.findFirst();

};



export const upsertSettings = async (
    data: UpdateSettingsInput,
    adminId: number
) => {

    if (typeof data.logoId === "number") {
        await verifyImageExists(data.logoId);
    }

    const existing = await prisma.settings.findFirst();

    if (existing) {
        const updated = await prisma.settings.update({
            where: {
                id: existing.id
            },
            data
        });

        await createAuditLog(adminId, "UPDATE", "SETTINGS", updated.id);

        return updated;
    }

    if (!data.companyNameEn || !data.companyNameAr) {
        throw new AppError(
            "companyNameEn and companyNameAr are required to initialize settings",
            400
        );
    }

    const created = await prisma.settings.create({
        data: {
            companyNameEn: data.companyNameEn,
            companyNameAr: data.companyNameAr,
            logoId: data.logoId,
            email: data.email,
            phone: data.phone,
            whatsapp: data.whatsapp,
            addressEn: data.addressEn,
            addressAr: data.addressAr,
            linkedin: data.linkedin,
            facebook: data.facebook,
            instagram: data.instagram,
            trainingApplicationsOpen: data.trainingApplicationsOpen
        }
    });

    await createAuditLog(adminId, "CREATE", "SETTINGS", created.id);

    return created;

};
