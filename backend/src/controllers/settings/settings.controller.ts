import { Request, Response } from "express";

import {
    getSettings,
    upsertSettings
} from "../../services/settings.service";

import { UpdateSettingsInput } from "../../validation/settings.validation";


export const getSiteSettings = async (
    req: Request,
    res: Response
) => {

    const settings = await getSettings();

    res.json(settings);

};



export const updateSiteSettings = async (
    req: Request,
    res: Response
) => {

    const settings = await upsertSettings(
        req.body as UpdateSettingsInput,
        req.admin!.id
    );

    res.json(settings);

};
