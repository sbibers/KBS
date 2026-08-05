import { Request, Response } from "express";
import {
    createEmployee,
    deleteEmployee,
    getAboutPage,
    getEmployeeById,
    getEmployees,
    updateAboutPage,
    updateEmployee
} from "../../services/about.service";
import {
    CreateEmployeeInput,
    UpdateAboutPageInput,
    UpdateEmployeeInput
} from "../../validation/about.validation";

export const getAbout = async (req: Request, res: Response) => {
    res.json(await getAboutPage(!!req.admin));
};

export const getAllEmployees = async (req: Request, res: Response) => {
    res.json(await getEmployees(!!req.admin));
};

export const getEmployee = async (req: Request, res: Response) => {
    res.json(await getEmployeeById(Number(req.params.id), !!req.admin));
};

export const editAbout = async (req: Request, res: Response) => {
    res.json(await updateAboutPage(req.body as UpdateAboutPageInput, req.admin!.id));
};

export const addEmployee = async (req: Request, res: Response) => {
    res.status(201).json(await createEmployee(req.body as CreateEmployeeInput, req.admin!.id));
};

export const editEmployee = async (req: Request, res: Response) => {
    res.json(await updateEmployee(Number(req.params.id), req.body as UpdateEmployeeInput, req.admin!.id));
};

export const removeEmployee = async (req: Request, res: Response) => {
    await deleteEmployee(Number(req.params.id), req.admin!.id);
    res.json({ message: "Employee deleted" });
};
