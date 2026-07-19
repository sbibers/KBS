import { Request, Response } from "express";

import {
    getJobs,
    getJobById,
    createJob,
    updateJob,
    deleteJob
} from "../../services/job.service";

import { CreateJobInput, UpdateJobInput } from "../../validation/job.validation";


export const getAllJobs = async (
    req: Request,
    res: Response
) => {

    const jobs = await getJobs(!!req.admin);

    res.json(jobs);

};



export const getJob = async (
    req: Request,
    res: Response
) => {

    const job = await getJobById(
        Number(req.params.id),
        !!req.admin
    );

    res.json(job);

};



export const addJob = async (
    req: Request,
    res: Response
) => {

    const job = await createJob(
        req.body as CreateJobInput,
        req.admin!.id
    );

    res.status(201).json(job);

};



export const editJob = async (
    req: Request,
    res: Response
) => {

    const job = await updateJob(
        Number(req.params.id),
        req.body as UpdateJobInput,
        req.admin!.id
    );

    res.json(job);

};



export const removeJob = async (
    req: Request,
    res: Response
) => {

    await deleteJob(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message: "Job deleted"
    });

};
