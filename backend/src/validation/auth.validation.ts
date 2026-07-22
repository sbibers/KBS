import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1)
});

export const createAdminSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    roleName: z.string().min(2)
});

// Shared by any endpoint that accepts a new plaintext password, so the
// policy can't drift between create-admin and change-password.
const strongPasswordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: strongPasswordSchema,
        confirmPassword: z.string().min(1, "Please confirm your new password")
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "New password and confirmation do not match",
        path: ["confirmPassword"]
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
        message: "New password must be different from the current password",
        path: ["newPassword"]
    });

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateAdminInput = z.infer<typeof createAdminSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
