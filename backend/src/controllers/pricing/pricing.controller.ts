import { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import {
    createPricingContent,
    createPricingPackage,
    deletePricingContent,
    deletePricingPackage,
    getAdminPricingConfig,
    getPricingLocation,
    getPublicPricing,
    getPublicPricingMarkets,
    updatePricingContent,
    updatePricingGroup,
    updatePricingMarket,
    updatePricingPackage
} from "../../services/pricing.service";
import type {
    CreatePricingContentInput,
    CreatePricingPackageInput,
    UpdatePricingContentInput,
    UpdatePricingGroupInput,
    UpdatePricingMarketInput,
    UpdatePricingPackageInput
} from "../../validation/pricing.validation";

const cloudflareCountry = (req: Request) => req.get("CF-IPCountry") ?? null;
const positiveId = (value: string | string[] | undefined) => {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1) throw new AppError("ID must be a positive integer", 400);
    return id;
};

export const listPublicPricingMarkets = async (_req: Request, res: Response) => {
    res.json(await getPublicPricingMarkets());
};

export const getPublicLocation = async (req: Request, res: Response) => {
    res.json(await getPricingLocation(cloudflareCountry(req)));
};

export const listPublicPricing = async (req: Request, res: Response) => {
    res.json(await getPublicPricing(cloudflareCountry(req)));
};

export const listAdminPricing = async (_req: Request, res: Response) => {
    res.json(await getAdminPricingConfig());
};

export const addPricingPackage = async (req: Request, res: Response) => {
    res.status(201).json(await createPricingPackage(req.body as CreatePricingPackageInput, req.admin!.id));
};

export const editPricingPackage = async (req: Request, res: Response) => {
    res.json(await updatePricingPackage(positiveId(req.params.id), req.body as UpdatePricingPackageInput, req.admin!.id));
};

export const removePricingPackage = async (req: Request, res: Response) => {
    await deletePricingPackage(positiveId(req.params.id), req.admin!.id);
    res.json({ message: "Pricing package deleted" });
};

export const editPricingMarket = async (req: Request, res: Response) => {
    res.json(await updatePricingMarket(positiveId(req.params.id), req.body as UpdatePricingMarketInput, req.admin!.id));
};

export const editPricingGroup = async (req: Request, res: Response) => {
    res.json(await updatePricingGroup(positiveId(req.params.id), req.body as UpdatePricingGroupInput, req.admin!.id));
};

export const addPricingContent = async (req: Request, res: Response) => {
    res.status(201).json(await createPricingContent(
        positiveId(req.params.marketId), req.body as CreatePricingContentInput, req.admin!.id
    ));
};

export const editPricingContent = async (req: Request, res: Response) => {
    res.json(await updatePricingContent(positiveId(req.params.id), req.body as UpdatePricingContentInput, req.admin!.id));
};

export const removePricingContent = async (req: Request, res: Response) => {
    await deletePricingContent(positiveId(req.params.id), req.admin!.id);
    res.json({ message: "Pricing content section deleted" });
};
