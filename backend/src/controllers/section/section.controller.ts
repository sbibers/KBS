import { Request, Response } from "express";

import {
    getSections,
    getSectionById,
    createSection,
    updateSection,
    deleteSection
} from "../../services/section.service";

import { CreateSectionInput, UpdateSectionInput } from "../../validation/section.validation";


export const getAllSections = async (
    req: Request,
    res: Response
) => {

    const sections = await getSections(!!req.admin);

    res.json(sections);

};



export const getSection = async (
    req: Request,
    res: Response
) => {

    const section = await getSectionById(
        Number(req.params.id),
        !!req.admin
    );

    res.json(section);

};



export const addSection = async (
    req: Request,
    res: Response
) => {

    const section = await createSection(
        req.body as CreateSectionInput,
        req.admin!.id
    );

    res.status(201).json(section);

};



export const editSection = async (
    req: Request,
    res: Response
) => {

    const section = await updateSection(
        Number(req.params.id),
        req.body as UpdateSectionInput,
        req.admin!.id
    );

    res.json(section);

};



export const removeSection = async (
    req: Request,
    res: Response
) => {

    await deleteSection(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message: "Section deleted"
    });

};
