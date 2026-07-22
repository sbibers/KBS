import { Request, Response } from "express";
import { prisma } from "../../config/database";
import bcrypt from "bcrypt";
import { signToken } from "../../utils/jwt";
import { AppError } from "../../utils/AppError";
import { CreateAdminInput, LoginInput, ChangePasswordInput } from "../../validation/auth.validation";
import { createAuditLog } from "../../services/auditLog.service";

const BCRYPT_SALT_ROUNDS = 12;

// Precomputed once at startup so a login attempt against a non-existent
// email still pays the same bcrypt.compare() cost as a real one. Without
// this, "email not found" returns near-instantly while "email found, wrong
// password" takes ~bcrypt's hash time -- a timing side-channel that lets an
// attacker enumerate valid admin emails. Never awaited with real input.
const DUMMY_HASH = bcrypt.hashSync("timing-attack-mitigation", BCRYPT_SALT_ROUNDS);


export const createAdmin = async (
    req: Request,
    res: Response
) => {

    const {
        name,
        email,
        password,
        roleName
    } = req.body as CreateAdminInput;


    const existingAdmin = await prisma.admin.findUnique({
        where: {
            email
        }
    });

    if (existingAdmin) {
        throw new AppError("Admin already exists", 400);
    }


    const role = await prisma.role.findUnique({
        where: {
            name: roleName
        }
    });

    if (!role) {
        throw new AppError("Role not found", 400);
    }


    const hashedPassword = await bcrypt.hash(
        password,
        BCRYPT_SALT_ROUNDS
    );

    const admin = await prisma.admin.create({
        data: {
            name,
            email,
            passwordHash: hashedPassword,
            roleId: role.id
        }
    });


    res.status(201).json({
        message: "Admin created successfully",
        admin: {
            id: admin.id,
            name: admin.name,
            email: admin.email
        }
    });
};

export const login = async (
    req: Request,
    res: Response
) => {

    const {
        email,
        password
    } = req.body as LoginInput;


    const admin = await prisma.admin.findUnique({
        where: {
            email
        },
        include: {
            role: true
        }
    });

    // Always run bcrypt.compare, even when there's no admin to check
    // against, so this branch and the "wrong password" branch below take
    // the same amount of time (see DUMMY_HASH above).
    const passwordMatch = await bcrypt.compare(
        password,
        admin?.passwordHash ?? DUMMY_HASH
    );

    if (!admin || !passwordMatch) {
        throw new AppError("Invalid credentials", 401);
    }


    const token = signToken({
        id: admin.id,
        email: admin.email,
        roleId: admin.roleId,
        role: admin.role.name
    });


    res.json({
        message: "Login successful",
        token
    });
};

export const changePassword = async (
    req: Request,
    res: Response
) => {

    const {
        currentPassword,
        newPassword
    } = req.body as ChangePasswordInput;

    // req.admin.id comes from the verified JWT, never from the request body
    // -- this is what guarantees an admin can only ever change their own
    // password, not someone else's.
    const adminId = req.admin!.id;

    const admin = await prisma.admin.findUnique({
        where: {
            id: adminId
        }
    });

    if (!admin) {
        throw new AppError("Admin not found", 404);
    }


    const passwordMatch = await bcrypt.compare(
        currentPassword,
        admin.passwordHash
    );

    if (!passwordMatch) {
        throw new AppError("Current password is incorrect", 401);
    }


    const newPasswordHash = await bcrypt.hash(
        newPassword,
        BCRYPT_SALT_ROUNDS
    );

    await prisma.admin.update({
        where: {
            id: adminId
        },
        data: {
            passwordHash: newPasswordHash
        }
    });

    await createAuditLog(adminId, "UPDATE", "ADMIN", adminId);


    // NOTE on session invalidation: JWTs here are stateless (no token
    // version or session store), so the token the client is currently using
    // stays cryptographically valid until its natural 1-day expiry -- this
    // endpoint cannot revoke it server-side. The frontend is responsible for
    // clearing its stored token and forcing a fresh login immediately after
    // this call succeeds.
    res.json({
        message: "Password changed successfully. Please log in again."
    });
};
