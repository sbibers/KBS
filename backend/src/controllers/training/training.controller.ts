import { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { removeUploadedFile } from "../../middleware/cvUpload.middleware";
import { sendTrainingApplicationEmail } from "../../services/mail.service";
import {
    createTrainingApplication,
    deleteTrainingApplication,
    getTrainingApplications,
    getTrainingCvFile,
    isTrainingOpen,
    updateTrainingApplicationStatus
} from "../../services/training.service";
import {
    createTrainingApplicationSchema,
    UpdateTrainingApplicationStatusInput
} from "../../validation/training.validation";

/** Rejects submissions before any file is stored while applications are closed. */
export const requireTrainingOpen = async (req: Request, res: Response, next: NextFunction) => {
    if (!(await isTrainingOpen())) {
        throw new AppError("Training applications are currently closed", 403);
    }
    next();
};

export const submitTrainingApplication = async (req: Request, res: Response) => {
    const file = req.file;
    const parsed = createTrainingApplicationSchema.safeParse(req.body ?? {});

    if (!parsed.success || !file) {
        removeUploadedFile(file);
        throw new AppError(
            parsed.success ? "CV (PDF) is required" : parsed.error.issues.map((issue) => issue.message).join(", "),
            400
        );
    }

    let created: { id: number; cvOriginalName: string };
    try {
        created = await createTrainingApplication(parsed.data, file);
    } catch (error) {
        removeUploadedFile(file);
        throw error;
    }

    // Email the team (subject "طلب تدريب") in the background; a mail failure
    // never loses the application, which is already saved.
    void sendTrainingApplicationEmail({
        id: created.id,
        ...parsed.data,
        cvOriginalName: created.cvOriginalName,
        cvPath: file.path
    });

    res.status(201).json({ message: "Training application submitted successfully" });
};

export const listTrainingApplications = async (req: Request, res: Response) => {
    res.json(await getTrainingApplications());
};

export const downloadTrainingCv = async (req: Request, res: Response) => {
    const { filePath, downloadName } = await getTrainingCvFile(Number(req.params.id));
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.type("application/pdf");
    res.attachment(downloadName);
    res.sendFile(filePath);
};

export const editTrainingApplicationStatus = async (req: Request, res: Response) => {
    const { status } = req.body as UpdateTrainingApplicationStatusInput;
    res.json(await updateTrainingApplicationStatus(Number(req.params.id), status, req.admin!.id));
};

export const removeTrainingApplication = async (req: Request, res: Response) => {
    await deleteTrainingApplication(Number(req.params.id), req.admin!.id);
    res.json({ message: "Training application deleted" });
};
