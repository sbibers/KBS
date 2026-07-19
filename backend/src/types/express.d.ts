import type { AdminJwtPayload } from "../utils/jwt";

declare global {
    namespace Express {
        interface Request {
            admin?: AdminJwtPayload;
            pagination?: {
                page: number;
                limit: number;
            };
        }
    }
}

export {};