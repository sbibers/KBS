import { Request, Response } from "express";
import { analyticsService } from "../../services/analytics.service";

export const getOverview = async (_req: Request, res: Response) => {
    res.json(await analyticsService.getOverview());
};

export const getPages = async (_req: Request, res: Response) => {
    res.json(await analyticsService.getPages());
};

export const getSources = async (_req: Request, res: Response) => {
    res.json(await analyticsService.getSources());
};

export const getCountries = async (_req: Request, res: Response) => {
    res.json(await analyticsService.getCountries());
};

export const getDevices = async (_req: Request, res: Response) => {
    res.json(await analyticsService.getDevices());
};

export const getRealtime = async (_req: Request, res: Response) => {
    res.json(await analyticsService.getRealtime());
};
