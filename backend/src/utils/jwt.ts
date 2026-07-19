import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "./AppError";

export interface AdminJwtPayload {
    id: number;
    email: string;
    roleId: number;
    role: string;
}

export const signToken = (payload: AdminJwtPayload): string => {
    return jwt.sign(
        payload,
        env.JWT_SECRET,
        {
            expiresIn: "1d"
        }
    );
};

export const verifyToken = (token: string): AdminJwtPayload => {
    let decoded;

    try {
        decoded = jwt.verify(token, env.JWT_SECRET);
    } catch {
        throw new AppError("Invalid token", 401);
    }

    if (typeof decoded === "string") {
        throw new AppError("Invalid token", 401);
    }

    return decoded as unknown as AdminJwtPayload;
};
