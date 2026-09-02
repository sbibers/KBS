import { Prisma } from "@prisma/client";
import { env } from "../config/env";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";
import type {
    CreatePricingContentInput,
    CreatePricingPackageInput,
    UpdatePricingContentInput,
    UpdatePricingGroupInput,
    UpdatePricingMarketInput,
    UpdatePricingPackageInput
} from "../validation/pricing.validation";

const orderedFeatures = { orderBy: [{ displayOrder: "asc" as const }, { id: "asc" as const }] };
const orderedPackages = {
    orderBy: [{ displayOrder: "asc" as const }, { id: "asc" as const }],
    include: { features: orderedFeatures }
};
const orderedGroups = {
    orderBy: [{ displayOrder: "asc" as const }, { id: "asc" as const }],
    include: { packages: orderedPackages }
};
const orderedContent = {
    orderBy: [{ displayOrder: "asc" as const }, { id: "asc" as const }],
    include: { items: { orderBy: [{ displayOrder: "asc" as const }, { id: "asc" as const }] } }
};
const fullMarketInclude = Prisma.validator<Prisma.PricingMarketInclude>()({
    groups: orderedGroups,
    contentSections: orderedContent
});

const normalizeCode = (value?: string | null) => value?.trim().toUpperCase() || null;

export type PricingDetectionSource = "development_override" | "cloudflare" | "unsupported";

export const resolvePricingCountry = ({
    mode,
    developmentCountry,
    cloudflareCountry,
    supportedCountries
}: {
    mode: "development" | "production";
    developmentCountry?: string | null;
    cloudflareCountry?: string | null;
    supportedCountries: string[];
}) => {
    const supported = new Set(supportedCountries.map((code) => code.toUpperCase()));
    const detected = mode === "development"
        ? normalizeCode(developmentCountry)
        : normalizeCode(cloudflareCountry);
    if (detected && supported.has(detected)) {
        return {
            countryCode: detected,
            detectedCountryCode: detected,
            source: (mode === "development" ? "development_override" : "cloudflare") as PricingDetectionSource,
            detectedCountrySupported: true
        };
    }
    return {
        countryCode: null,
        detectedCountryCode: detected,
        source: "unsupported" as PricingDetectionSource,
        detectedCountrySupported: false
    };
};

const getActiveMarkets = () => prisma.pricingMarket.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }]
});

export const getPublicPricingMarkets = async () => (await getActiveMarkets()).map((market) => ({
    id: market.id,
    countryCode: market.countryCode,
    countryNameEn: market.countryNameEn,
    countryNameAr: market.countryNameAr,
    currencyCode: market.currencyCode,
    isDefault: market.isDefault,
    displayOrder: market.displayOrder
}));

export const getPricingLocation = async (cloudflareCountry?: string | null) => {
    const markets = await getActiveMarkets();
    return resolvePricingCountry({
        mode: env.COUNTRY_DETECTION_MODE,
        developmentCountry: env.DEV_COUNTRY_CODE,
        cloudflareCountry,
        supportedCountries: markets.map((market) => market.countryCode)
    });
};

export const getPublicPricing = async (cloudflareCountry?: string | null) => {
    const detection = await getPricingLocation(cloudflareCountry);
    if (!detection.countryCode) {
        throw new AppError("Pricing packages are not currently available for the detected country", 404);
    }
    const countryCode = detection.countryCode;
    const market = await prisma.pricingMarket.findFirst({
        where: { countryCode, isActive: true },
        select: {
            id: true,
            countryCode: true,
            countryNameEn: true,
            countryNameAr: true,
            currencyCode: true,
            groups: {
                where: { isActive: true },
                orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
                include: {
                    packages: {
                        where: { isActive: true },
                        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
                        include: {
                            features: {
                                where: { isActive: true },
                                orderBy: [{ displayOrder: "asc" }, { id: "asc" }]
                            }
                        }
                    }
                }
            },
            contentSections: {
                where: { isActive: true },
                orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
                include: {
                    items: {
                        where: { isActive: true },
                        orderBy: [{ displayOrder: "asc" }, { id: "asc" }]
                    }
                }
            }
        }
    });
    if (!market) throw new AppError("Unsupported or inactive pricing country", 400);
    return market;
};

export const getAdminPricingConfig = () => prisma.pricingMarket.findMany({
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    include: fullMarketInclude
});

const nextPackageOrder = async (groupId: number) =>
    ((await prisma.pricingPackage.aggregate({ where: { groupId }, _max: { displayOrder: true } }))._max.displayOrder ?? -1) + 1;

export const createPricingPackage = async (data: CreatePricingPackageInput, adminId: number) => {
    const group = await prisma.pricingPackageGroup.findUnique({ where: { id: data.groupId }, select: { id: true } });
    if (!group) throw new AppError("Pricing package group not found", 404);
    const { features = [], ...fields } = data;
    const pricingPackage = await prisma.pricingPackage.create({
        data: {
            ...fields,
            annualPrice: fields.annualPrice ?? null,
            displayOrder: fields.displayOrder ?? await nextPackageOrder(data.groupId),
            features: {
                create: features.map((feature, index) => ({
                    type: feature.type,
                    textEn: feature.textEn,
                    textAr: feature.textAr,
                    displayOrder: feature.displayOrder ?? index,
                    isActive: feature.isActive ?? true
                }))
            }
        },
        include: { features: orderedFeatures }
    });
    await createAuditLog(adminId, "CREATE", "PRICING_PACKAGE", pricingPackage.id);
    return pricingPackage;
};

export const updatePricingPackage = async (id: number, data: UpdatePricingPackageInput, adminId: number) => {
    const existing = await prisma.pricingPackage.findUnique({ where: { id }, include: { features: true } });
    if (!existing) throw new AppError("Pricing package not found", 404);
    if (data.groupId && !(await prisma.pricingPackageGroup.findUnique({ where: { id: data.groupId }, select: { id: true } }))) {
        throw new AppError("Pricing package group not found", 404);
    }
    const { features, ...fields } = data;
    const pricingPackage = await prisma.$transaction(async (tx) => {
        if (features) {
            const requestedIds = features.flatMap((feature) => feature.id ? [feature.id] : []);
            const ownedCount = requestedIds.length === 0 ? 0 : await tx.pricingPackageFeature.count({
                where: { packageId: id, id: { in: requestedIds } }
            });
            if (ownedCount !== requestedIds.length) throw new AppError("A feature does not belong to this package", 400);
            await tx.pricingPackageFeature.deleteMany({
                where: { packageId: id, ...(requestedIds.length ? { id: { notIn: requestedIds } } : {}) }
            });
            for (const [index, feature] of features.entries()) {
                const featureData = {
                    type: feature.type,
                    textEn: feature.textEn,
                    textAr: feature.textAr,
                    displayOrder: feature.displayOrder ?? index,
                    isActive: feature.isActive ?? true
                };
                if (feature.id) await tx.pricingPackageFeature.update({ where: { id: feature.id }, data: featureData });
                else await tx.pricingPackageFeature.create({ data: { ...featureData, packageId: id } });
            }
        }
        return tx.pricingPackage.update({
            where: { id },
            data: fields,
            include: { features: orderedFeatures }
        });
    });
    await createAuditLog(adminId, "UPDATE", "PRICING_PACKAGE", id);
    return pricingPackage;
};

export const deletePricingPackage = async (id: number, adminId: number) => {
    if (!(await prisma.pricingPackage.findUnique({ where: { id }, select: { id: true } }))) {
        throw new AppError("Pricing package not found", 404);
    }
    await prisma.pricingPackage.delete({ where: { id } });
    await createAuditLog(adminId, "DELETE", "PRICING_PACKAGE", id);
};

export const updatePricingMarket = async (id: number, data: UpdatePricingMarketInput, adminId: number) => {
    if (!(await prisma.pricingMarket.findUnique({ where: { id }, select: { id: true } }))) {
        throw new AppError("Pricing market not found", 404);
    }
    const market = await prisma.$transaction(async (tx) => {
        if (data.isDefault) await tx.pricingMarket.updateMany({ where: { id: { not: id } }, data: { isDefault: false } });
        return tx.pricingMarket.update({ where: { id }, data, include: fullMarketInclude });
    });
    await createAuditLog(adminId, "UPDATE", "PRICING_MARKET", id);
    return market;
};

export const updatePricingGroup = async (id: number, data: UpdatePricingGroupInput, adminId: number) => {
    if (!(await prisma.pricingPackageGroup.findUnique({ where: { id }, select: { id: true } }))) {
        throw new AppError("Pricing package group not found", 404);
    }
    const group = await prisma.pricingPackageGroup.update({ where: { id }, data, include: { packages: orderedPackages } });
    await createAuditLog(adminId, "UPDATE", "PRICING_GROUP", id);
    return group;
};

const syncContentItems = async (
    tx: Prisma.TransactionClient,
    sectionId: number,
    items: NonNullable<CreatePricingContentInput["items"]>
) => {
    const requestedIds = items.flatMap((item) => item.id ? [item.id] : []);
    const ownedCount = requestedIds.length === 0 ? 0 : await tx.pricingContentSectionItem.count({
        where: { sectionId, id: { in: requestedIds } }
    });
    if (ownedCount !== requestedIds.length) throw new AppError("A content item does not belong to this section", 400);
    await tx.pricingContentSectionItem.deleteMany({
        where: { sectionId, ...(requestedIds.length ? { id: { notIn: requestedIds } } : {}) }
    });
    for (const [index, item] of items.entries()) {
        const itemData = {
            textEn: item.textEn,
            textAr: item.textAr,
            displayOrder: item.displayOrder ?? index,
            isActive: item.isActive ?? true
        };
        if (item.id) await tx.pricingContentSectionItem.update({ where: { id: item.id }, data: itemData });
        else await tx.pricingContentSectionItem.create({ data: { ...itemData, sectionId } });
    }
};

export const createPricingContent = async (marketId: number, data: CreatePricingContentInput, adminId: number) => {
    if (!(await prisma.pricingMarket.findUnique({ where: { id: marketId }, select: { id: true } }))) {
        throw new AppError("Pricing market not found", 404);
    }
    const { items = [], ...fields } = data;
    const section = await prisma.pricingContentSection.create({
        data: {
            ...fields,
            marketId,
            items: { create: items.map(({ id: _id, ...item }, index) => ({ ...item, displayOrder: item.displayOrder ?? index })) }
        },
        include: { items: orderedContent.include.items }
    });
    await createAuditLog(adminId, "CREATE", "PRICING_CONTENT", section.id);
    return section;
};

export const updatePricingContent = async (id: number, data: UpdatePricingContentInput, adminId: number) => {
    if (!(await prisma.pricingContentSection.findUnique({ where: { id }, select: { id: true } }))) {
        throw new AppError("Pricing content section not found", 404);
    }
    const { items, ...fields } = data;
    const section = await prisma.$transaction(async (tx) => {
        if (items) await syncContentItems(tx, id, items);
        return tx.pricingContentSection.update({ where: { id }, data: fields, include: { items: orderedContent.include.items } });
    });
    await createAuditLog(adminId, "UPDATE", "PRICING_CONTENT", id);
    return section;
};

export const deletePricingContent = async (id: number, adminId: number) => {
    if (!(await prisma.pricingContentSection.findUnique({ where: { id }, select: { id: true } }))) {
        throw new AppError("Pricing content section not found", 404);
    }
    await prisma.pricingContentSection.delete({ where: { id } });
    await createAuditLog(adminId, "DELETE", "PRICING_CONTENT", id);
};
