import type { AdminJwtPayload } from "../utils/jwt";
import type { AnalyticsDateRange } from "../validation/analytics.validation";

declare global {
    namespace Express {
        interface Request {
            admin?: AdminJwtPayload;
            pagination?: {
                page: number;
                limit: number;
                date?: string;
                timezoneOffset?: number;
            };
            analyticsDateRange?: AnalyticsDateRange;
        }
    }
}

export {};
