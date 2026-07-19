import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        throw new AppError("No token provided", 401);
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        throw new AppError("Invalid token", 401);
    }

    req.admin = verifyToken(token);

    next();
};


// Attaches req.admin when a valid token is present, but never rejects the
// request — used on public GET routes that show extra data to admins
// (e.g. inactive/draft records) without requiring a login for everyone else.
export const optionalAuthenticate = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (token) {
        try {
            req.admin = verifyToken(token);
        } catch {
            // invalid/expired token on a public route -> treat as anonymous
        }
    }

    next();
};
