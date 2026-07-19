import { Request, Response } from "express";
import { prisma } from "../../config/database";
import bcrypt from "bcrypt";
import { signToken } from "../../utils/jwt";
import { AppError } from "../../utils/AppError";
import { CreateAdminInput, LoginInput } from "../../validation/auth.validation";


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
        10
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

    if (!admin) {
        throw new AppError("Invalid credentials", 401);
    }


    const passwordMatch = await bcrypt.compare(
        password,
        admin.passwordHash
    );

    if (!passwordMatch) {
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
