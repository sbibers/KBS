import { Request, Response } from "express";
import { databaseAnalyticsEnabled, databaseAnalyticsService } from "../../services/databaseAnalytics.service";
import { umamiService } from "../../services/umami.service";

const service = () => databaseAnalyticsEnabled() ? databaseAnalyticsService : umamiService;

export const getOverview = async (req: Request, res: Response) => {
    res.json(await service().getOverview(req.analyticsDateRange));
};

export const getPages = async (req: Request, res: Response) => {
    res.json(await service().getPages(req.analyticsDateRange));
};

export const getSources = async (req: Request, res: Response) => {
    res.json(await service().getSources(req.analyticsDateRange));
};

export const getCountries = async (req: Request, res: Response) => {
    res.json(await service().getCountries(req.analyticsDateRange));
};

export const getDevices = async (req: Request, res: Response) => {
    res.json(await service().getDevices(req.analyticsDateRange));
};

export const getBrowsers = async (req: Request, res: Response) => {
    res.json(await service().getBrowsers(req.analyticsDateRange));
};

export const getEvents = async (req: Request, res: Response) => {
    res.json(await service().getEvents(req.analyticsDateRange));
};

export const getRealtime = async (_req: Request, res: Response) => {
    res.json(await service().getRealtime());
};

export const getHealth = async (_req: Request, res: Response) => {
    const health = await service().getHealth(true);
    res.status(health.apiReachable ? 200 : 503).json(health);
};
