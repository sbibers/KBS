import multer from "multer";
import path from "path";
import crypto from "crypto";
import fs from "fs";
import { Request } from "express";
import { AppError } from "../utils/AppError";

import {
    ALLOWED_IMAGE_MIME_TYPES,
    ALLOWED_IMAGE_EXTENSIONS,
    MAX_IMAGE_SIZE_BYTES
} from "../validation/image.validation";


export const UPLOAD_DIR = path.join(process.cwd(), "uploads", "images");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(path.basename(file.originalname)).toLowerCase();
        cb(null, `${crypto.randomUUID()}${ext}`);
    }
});


const fileFilter = (
    req: Request,
    file: Express.Multer.File,
    cb: multer.FileFilterCallback
) => {

    const basename = path.basename(file.originalname);
    const ext = path.extname(basename).toLowerCase();

    if (
        file.originalname.includes("..") ||
        file.originalname.includes("/") ||
        file.originalname.includes("\\") ||
        !ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype) ||
        !ALLOWED_IMAGE_EXTENSIONS.includes(ext)
    ) {
        return cb(new AppError("Only jpg, jpeg, png, webp, mp4, and webm media files are allowed", 400));
    }

    cb(null, true);

};


export const uploadImage = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_IMAGE_SIZE_BYTES
    }
}).single("image");
