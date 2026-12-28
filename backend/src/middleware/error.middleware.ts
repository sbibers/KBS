import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { Prisma } from "@prisma/client";
import { AppError } from "../utils/AppError";
import { MAX_IMAGE_SIZE_MB } from "../validation/image.validation";

export const notFoundHandler = (req: Request, res: Response) => {
    res.status(404).json({
        message: "Route not found"
    });
};

export const errorHandler = (
    err: unknown,
    req: Request,
    res: Response,
    _next: NextFunction
) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            message: err.message
        });
    }

    if (err instanceof multer.MulterError) {
        const message = err.code === "LIMIT_FILE_SIZE"
            ? `File too large. Maximum size is ${MAX_IMAGE_SIZE_MB}MB.`
            : err.message;

        return res.status(400).json({
            message
        });
    }

    // Known Prisma failure modes get a correct status code and a safe,
    // generic message -- never the raw Prisma error (which can include
    // table/column names and query details).
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            return res.status(409).json({
                message: "A record with this value already exists"
            });
        }

        if (err.code === "P2025") {
            return res.status(404).json({
                message: "Record not found"
            });
        }

        if (err.code === "P2003") {
            return res.status(400).json({
                message: "Invalid reference to related record"
            });
        }

        console.error(err);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }

    console.error(err);

    res.status(500).json({
        message: "Something went wrong"
    });
};
