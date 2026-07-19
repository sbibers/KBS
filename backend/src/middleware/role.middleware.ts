import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const requireRole = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.admin || !allowedRoles.includes(req.admin.role)) {
            throw new AppError("Forbidden: insufficient permissions", 403);
        }

        next();
    };
};
