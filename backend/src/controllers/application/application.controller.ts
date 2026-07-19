import { Request, Response } from "express";

import {
    createApplication,
    getApplications,
    getApplicationById,
    updateApplicationStatus,
    deleteApplication
} from "../../services/application.service";

import {
    CreateApplicationInput,
    UpdateApplicationStatusInput
} from "../../validation/application.validation";


export const submitApplication = async (
    req: Request,
    res: Response
) => {

    await createApplication(
        req.body as CreateApplicationInput
    );

    res.status(201).json({
        message: "Application submitted successfully"
    });

};



export const getAllApplications = async (
    req: Request,
    res: Response
) => {

    const applications = await getApplications();

    res.json(applications);

};



export const getApplication = async (
    req: Request,
    res: Response
) => {

    const application = await getApplicationById(
        Number(req.params.id)
    );

    res.json(application);

};



export const editApplicationStatus = async (
    req: Request,
    res: Response
) => {

    const { status } = req.body as UpdateApplicationStatusInput;

    const application = await updateApplicationStatus(
        Number(req.params.id),
        status,
        req.admin!.id
    );

    res.json(application);

};



export const removeApplication = async (
    req: Request,
    res: Response
) => {

    await deleteApplication(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message: "Application deleted"
    });

};
