import { Request, Response } from "express";
import { analyticsService } from "../../services/analytics.service";

export const getOverview = async (req: Request, res: Response) => {
    res.json(await analyticsService.getOverview(req.analyticsDateRange));
};

export const getPages = async (req: Request, res: Response) => {
    res.json(await analyticsService.getPages(req.analyticsDateRange));
};

export const getSources = async (req: Request, res: Response) => {
    res.json(await analyticsService.getSources(req.analyticsDateRange));
};

export const getCountries = async (req: Request, res: Response) => {
    res.json(await analyticsService.getCountries(req.analyticsDateRange));
};

export const getDevices = async (req: Request, res: Response) => {
    res.json(await analyticsService.getDevices(req.analyticsDateRange));
};

export const getBrowsers = async (req: Request, res: Response) => {
    res.json(await analyticsService.getBrowsers(req.analyticsDateRange));
};

export const getEvents = async (req: Request, res: Response) => {
    res.json(await analyticsService.getEvents(req.analyticsDateRange));
};

export const getRealtime = async (_req: Request, res: Response) => {
    res.json(await analyticsService.getRealtime());
};

export const getHealth = async (_req: Request, res: Response) => {
    const health = await analyticsService.getHealth(true);
    res.status(health.apiReachable ? 200 : 503).json(health);
};
