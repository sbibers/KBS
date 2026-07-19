import { Request, Response } from "express";

import {
    getProjectCategories,
    createProjectCategory,
    updateProjectCategory,
    deleteProjectCategory,
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
} from "../../services/project.service";

import {
    CreateProjectCategoryInput,
    UpdateProjectCategoryInput,
    CreateProjectInput,
    UpdateProjectInput
} from "../../validation/project.validation";


// ======================
// Project Categories
// ======================

export const getAllProjectCategories = async (
    req: Request,
    res: Response
) => {

    const categories = await getProjectCategories();

    res.json(categories);

};



export const addProjectCategory = async (
    req: Request,
    res: Response
) => {

    const category = await createProjectCategory(
        req.body as CreateProjectCategoryInput
    );

    res.status(201).json(category);

};



export const editProjectCategory = async (
    req: Request,
    res: Response
) => {

    const category = await updateProjectCategory(
        Number(req.params.id),
        req.body as UpdateProjectCategoryInput
    );

    res.json(category);

};



export const removeProjectCategory = async (
    req: Request,
    res: Response
) => {

    await deleteProjectCategory(
        Number(req.params.id)
    );

    res.json({
        message: "Project category deleted"
    });

};



// ======================
// Projects
// ======================

export const getAllProjects = async (
    req: Request,
    res: Response
) => {

    const projects = await getProjects(!!req.admin);

    res.json(projects);

};



export const getProject = async (
    req: Request,
    res: Response
) => {

    const project = await getProjectById(
        Number(req.params.id),
        !!req.admin
    );

    res.json(project);

};



export const addProject = async (
    req: Request,
    res: Response
) => {

    const project = await createProject(
        req.body as CreateProjectInput,
        req.admin!.id
    );

    res.status(201).json(project);

};



export const editProject = async (
    req: Request,
    res: Response
) => {

    const project = await updateProject(
        Number(req.params.id),
        req.body as UpdateProjectInput,
        req.admin!.id
    );

    res.json(project);

};



export const removeProject = async (
    req: Request,
    res: Response
) => {

    await deleteProject(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message: "Project deleted"
    });

};
