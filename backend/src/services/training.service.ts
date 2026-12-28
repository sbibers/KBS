import fs from "fs";
import path from "path";
import { ApplicationStatus } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";
import { deleteStoredFile, restoreStoredFile, saveStoredFile } from "./storedFile.service";
import { CV_UPLOAD_DIR } from "../middleware/cvUpload.middleware";
import type { CreateTrainingApplicationInput } from "../validation/training.validation";

export const isTrainingOpen = async () => {
    const settings = await prisma.settings.findFirst({ select: { trainingApplicationsOpen: true } });
    // No settings row yet means the default (open) state.
    return settings?.trainingApplicationsOpen ?? true;
};

const sanitizeOriginalName = (name: string) =>
    path.basename(name).replace(/[^\w.\- ()؀-ۿ]/g, "_").slice(0, 200) || "cv.pdf";

export const createTrainingApplication = async (
    data: CreateTrainingApplicationInput,
    file: Express.Multer.File
) => {
    await saveStoredFile("training-cvs", file.path);
    return await prisma.trainingApplication.create({
        data: {
            fullName: data.fullName,
            phone: data.phone,
            email: data.email,
            universityMajor: data.universityMajor,
            studyYear: data.studyYear,
            motivation: data.motivation,
            cvFilename: file.filename,
            cvOriginalName: sanitizeOriginalName(file.originalname),
            cvSize: file.size
        },
        select: { id: true, cvOriginalName: true }
    }).catch(async (error: unknown) => {
        // Never keep a CV without its application.
        await deleteStoredFile("training-cvs", file.path);
        throw error;
    });
};

export const getTrainingApplications = async () => {
    return await prisma.trainingApplication.findMany({
        orderBy: { createdAt: "desc" }
    });
};

const findOrThrow = async (id: number) => {
    const application = Number.isInteger(id) && id > 0 && id <= 2147483647
        ? await prisma.trainingApplication.findUnique({ where: { id } })
        : null;
    if (!application) {
        throw new AppError("Training application not found", 404);
    }
    return application;
};

/** Absolute path of a stored CV, guaranteed to stay inside CV_UPLOAD_DIR. */
export const getTrainingCvFile = async (id: number) => {
    const application = await findOrThrow(id);
    const filePath = path.join(CV_UPLOAD_DIR, path.basename(application.cvFilename));
    await restoreStoredFile("training-cvs", filePath);
    if (!fs.existsSync(filePath)) {
        throw new AppError("CV file not found", 404);
    }
    return { filePath, downloadName: application.cvOriginalName };
};

export const updateTrainingApplicationStatus = async (
    id: number,
    status: ApplicationStatus,
    adminId: number
) => {
    await findOrThrow(id);
    const updated = await prisma.trainingApplication.update({
        where: { id },
        data: { status }
    });
    await createAuditLog(adminId, "UPDATE", "TRAINING_APPLICATION", id);
    return updated;
};

export const deleteTrainingApplication = async (id: number, adminId: number) => {
    const application = await findOrThrow(id);
    await prisma.trainingApplication.delete({ where: { id } });
    await deleteStoredFile("training-cvs", application.cvFilename);
    await fs.promises
        .unlink(path.join(CV_UPLOAD_DIR, path.basename(application.cvFilename)))
        .catch(() => undefined);
    await createAuditLog(adminId, "DELETE", "TRAINING_APPLICATION", id);
};
