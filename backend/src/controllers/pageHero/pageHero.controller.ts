import { Request, Response } from "express";
import { getPageHeroes, updatePageHero } from "../../services/pageHero.service";
import type { UpdatePageHeroInput } from "../../validation/pageHero.validation";

export const getAllPageHeroes = async (_req: Request, res: Response) => {
    res.json(await getPageHeroes());
};

export const editPageHero = async (req: Request, res: Response) => {
    const { mediaId } = req.body as UpdatePageHeroInput;
    const hero = await updatePageHero(String(req.params.page), mediaId, req.admin!.id);

    res.json(hero);
};
