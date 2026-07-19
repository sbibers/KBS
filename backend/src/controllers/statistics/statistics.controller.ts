import { Request, Response } from "express";

import {
    getStatistics,
    getStatisticsById,
    createStatistics,
    updateStatistics,
    deleteStatistics
} from "../../services/statistics.service";

import {
    CreateStatisticsInput,
    UpdateStatisticsInput
} from "../../validation/statistics.validation";


export const getAllStatistics = async (
    req: Request,
    res: Response
) => {

    const statistics = await getStatistics(!!req.admin);

    res.json(statistics);

};



export const getStatistic = async (
    req: Request,
    res: Response
) => {

    const statistic = await getStatisticsById(
        Number(req.params.id),
        !!req.admin
    );

    res.json(statistic);

};



export const addStatistics = async (
    req: Request,
    res: Response
) => {

    const statistic = await createStatistics(
        req.body as CreateStatisticsInput,
        req.admin!.id
    );

    res.status(201).json(statistic);

};



export const editStatistics = async (
    req: Request,
    res: Response
) => {

    const statistic = await updateStatistics(
        Number(req.params.id),
        req.body as UpdateStatisticsInput,
        req.admin!.id
    );

    res.json(statistic);

};



export const removeStatistics = async (
    req: Request,
    res: Response
) => {

    await deleteStatistics(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message: "Statistics deleted"
    });

};
