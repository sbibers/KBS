import { Request, Response } from "express";
import { umamiService } from "../../services/umami.service";

export const getOverview = async (req: Request, res: Response) => {
    res.json(await umamiService.getOverview(req.analyticsDateRange));
};

export const getPages = async (req: Request, res: Response) => {
    res.json(await umamiService.getPages(req.analyticsDateRange));
};

export const getSources = async (req: Request, res: Response) => {
    res.json(await umamiService.getSources(req.analyticsDateRange));
};

export const getCountries = async (req: Request, res: Response) => {
    res.json(await umamiService.getCountries(req.analyticsDateRange));
};

export const getDevices = async (req: Request, res: Response) => {
    res.json(await umamiService.getDevices(req.analyticsDateRange));
};

export const getBrowsers = async (req: Request, res: Response) => {
    res.json(await umamiService.getBrowsers(req.analyticsDateRange));
};

export const getEvents = async (req: Request, res: Response) => {
    res.json(await umamiService.getEvents(req.analyticsDateRange));
};

export const getRealtime = async (_req: Request, res: Response) => {
    res.json(await umamiService.getRealtime());
};

export const getHealth = async (_req: Request, res: Response) => {
    const health = await umamiService.getHealth(true);
    res.status(health.apiReachable ? 200 : 503).json(health);
};
