import rateLimit from "express-rate-limit";
import { Request } from "express";

// Applied only to authenticated admin write routes (POST/PUT/DELETE), always
// placed after `authenticate` so req.admin is guaranteed to be set -- keyed
// by admin id rather than IP so multiple admins behind the same network
// never share a bucket, and a single admin switching networks doesn't reset
// theirs.
export const adminWriteLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request) => `admin:${req.admin!.id}`,
    message: {
        message: "Too many requests. Try again later."
    }
});

// Tighter than adminWriteLimiter: this endpoint lets a caller repeatedly
// guess `currentPassword` against a live bcrypt.compare(), so it gets
// login-strength limits rather than the generic write-route allowance.
export const changePasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request) => `admin:${req.admin!.id}:change-password`,
    message: {
        message: "Too many password change attempts. Try again later."
    }
});
