import multer from "multer";
import path from "path";
import crypto from "crypto";
import fs from "fs";
import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { MAX_CV_SIZE_BYTES } from "../validation/training.validation";

/**
 * Private storage for training CVs. This directory is deliberately outside
 * uploads/images, the only uploads folder exposed by express.static.
 */
export const CV_UPLOAD_DIR = path.join(process.cwd(), "uploads", "private", "training-cvs");

// Created lazily per request (after the server dropped root privileges), so
// the folder is owned by the runtime user on fresh and existing volumes.
const ensureCvDir = () => fs.mkdirSync(CV_UPLOAD_DIR, { recursive: true, mode: 0o750 });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        try {
            ensureCvDir();
            cb(null, CV_UPLOAD_DIR);
        } catch (error) {
            cb(error as Error, CV_UPLOAD_DIR);
        }
    },
    filename: (req, file, cb) => {
        cb(null, `${crypto.randomUUID()}.pdf`);
    }
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const ext = path.extname(path.basename(file.originalname)).toLowerCase();
    if (file.mimetype !== "application/pdf" || ext !== ".pdf") {
        return cb(new AppError("CV must be a PDF file", 400));
    }
    cb(null, true);
};

const multerCv = multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_CV_SIZE_BYTES, files: 1, fields: 20 }
}).single("cv");

export const removeUploadedFile = (file?: Express.Multer.File) => {
    if (!file?.path) return;
    fs.promises.unlink(file.path).catch(() => undefined);
};

const hasPdfSignature = async (filePath: string) => {
    const handle = await fs.promises.open(filePath, "r");
    try {
        const buffer = Buffer.alloc(5);
        await handle.read(buffer, 0, 5, 0);
        return buffer.toString("latin1") === "%PDF-";
    } finally {
        await handle.close();
    }
};

/** Accepts one PDF CV (max 5 MB) and verifies the file really is a PDF. */
export const uploadCv = (req: Request, res: Response, next: NextFunction) => {
    multerCv(req, res, (error: unknown) => {
        if (error) {
            removeUploadedFile(req.file);
            if (error instanceof multer.MulterError) {
                return next(new AppError(
                    error.code === "LIMIT_FILE_SIZE" ? "CV file is too large. Maximum size is 5MB." : "Invalid CV upload",
                    400
                ));
            }
            return next(error);
        }

        if (!req.file) {
            return next(new AppError("CV (PDF) is required", 400));
        }

        hasPdfSignature(req.file.path)
            .then((valid) => {
                if (!valid) {
                    removeUploadedFile(req.file);
                    return next(new AppError("CV must be a PDF file", 400));
                }
                next();
            })
            .catch((readError) => {
                removeUploadedFile(req.file);
                next(readError);
            });
    });
};
