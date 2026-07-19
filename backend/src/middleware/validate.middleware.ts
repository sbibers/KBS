import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { AppError } from "../utils/AppError";

export const validate = (schema: ZodType) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            throw new AppError(
                result.error.issues.map((issue) => issue.message).join(", "),
                400
            );
        } 

        req.body = result.data;
        next();
    };
};


// req.query is a getter-only accessor in Express 5 and cannot be safely
// reassigned, so the validated/coerced result is attached to req.pagination
// instead of overwriting req.query.
export const validateQuery = (schema: ZodType) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.query);

        if (!result.success) {
            throw new AppError(
                result.error.issues.map((issue) => issue.message).join(", "),
                400
            );
        }

        req.pagination = result.data as { page: number; limit: number };
        next();
    };
};
