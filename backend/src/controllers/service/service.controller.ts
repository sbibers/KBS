import { Request, Response } from "express";

import {
    getServices,
    getServiceById,
    createService,
    updateService,
    deleteService
} from "../../services/service.service";

import { CreateServiceInput, UpdateServiceInput } from "../../validation/service.validation";


export const getAllServices = async (
    req:Request,
    res:Response
)=>{

    const services = await getServices(!!req.admin);

    res.json(services);

};



export const getService = async (
    req:Request,
    res:Response
)=>{

    const service = await getServiceById(
        Number(req.params.id),
        !!req.admin
    );

    res.json(service);

};



export const addService = async (
    req:Request,
    res:Response
)=>{

    const service = await createService(
        req.body as CreateServiceInput,
        req.admin!.id
    );

    res.status(201).json(service);

};



export const editService = async (
    req:Request,
    res:Response
)=>{

    const service = await updateService(
        Number(req.params.id),
        req.body as UpdateServiceInput,
        req.admin!.id
    );

    res.json(service);

};



export const removeService = async (
    req:Request,
    res:Response
)=>{

    await deleteService(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message:"Service deleted"
    });

};
