import { z } from "zod";

const countryCode = z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Country code must contain two letters");
const currencyCode = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Currency code must contain three letters");
const optionalText = (max: number) => z.string().trim().max(max).nullable().optional()
    .transform((value) => value === "" ? null : value);
const money = z.union([z.string(), z.number()]).transform((value, context) => {
    const normalized = typeof value === "number" ? value.toFixed(2) : value.trim();
    if (!/^\d{1,12}(?:\.\d{1,2})?$/.test(normalized) || Number(normalized) < 0) {
        context.addIssue({ code: "custom", message: "Price must be a non-negative amount with at most two decimal places" });
        return z.NEVER;
    }
    return normalized;
});
const nullableMoney = z.union([money, z.null()]).optional();

export const emptyPricingQuerySchema = z.object({}).strict();

const featureSchema = z.object({
    id: z.number().int().positive().optional(),
    type: z.string().trim().toUpperCase().regex(/^[A-Z][A-Z_]{1,29}$/),
    textEn: z.string().trim().min(1).max(5000),
    textAr: z.string().trim().min(1).max(5000),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional()
}).strict();

const packageFields = z.object({
    groupId: z.number().int().positive(),
    nameEn: z.string().trim().min(1).max(255),
    nameAr: z.string().trim().min(1).max(255),
    descriptionEn: optionalText(10000),
    descriptionAr: optionalText(10000),
    currencyCode,
    monthlyPrice: money,
    monthlyPriceFrom: z.boolean().optional(),
    annualPrice: nullableMoney,
    annualPriceFrom: z.boolean().optional(),
    transactionLimitEn: optionalText(100),
    transactionLimitAr: optionalText(100),
    employeeLimitEn: optionalText(100),
    employeeLimitAr: optionalText(100),
    summaryEn: optionalText(10000),
    summaryAr: optionalText(10000),
    featuresIntroEn: optionalText(5000),
    featuresIntroAr: optionalText(5000),
    priceNoteEn: optionalText(5000),
    priceNoteAr: optionalText(5000),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional(),
    features: z.array(featureSchema).max(500).optional()
}).strict();

export const createPricingPackageSchema = packageFields;
export const updatePricingPackageSchema = packageFields.partial().refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required"
);

export const updatePricingMarketSchema = z.object({
    countryCode: countryCode.optional(),
    countryNameEn: z.string().trim().min(1).max(100).optional(),
    countryNameAr: z.string().trim().min(1).max(100).optional(),
    currencyCode: currencyCode.optional(),
    isDefault: z.boolean().optional(),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional()
}).strict().refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const updatePricingGroupSchema = z.object({
    titleEn: optionalText(255),
    titleAr: optionalText(255),
    descriptionEn: optionalText(10000),
    descriptionAr: optionalText(10000),
    monthlyLabelEn: optionalText(255),
    monthlyLabelAr: optionalText(255),
    annualLabelEn: optionalText(255),
    annualLabelAr: optionalText(255),
    pricingNoteEn: optionalText(5000),
    pricingNoteAr: optionalText(5000),
    annualDiscountPercent: z.union([
        money.refine((value) => Number(value) <= 100, "Annual discount percentage cannot exceed 100"),
        z.null()
    ]).optional(),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional()
}).strict().refine((value) => Object.keys(value).length > 0, "At least one field is required");

const contentItemSchema = z.object({
    id: z.number().int().positive().optional(),
    textEn: z.string().trim().min(1).max(5000),
    textAr: z.string().trim().min(1).max(5000),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional()
}).strict();

const contentFields = z.object({
    type: z.string().trim().toUpperCase().regex(/^[A-Z][A-Z_]{1,29}$/),
    titleEn: optionalText(255),
    titleAr: optionalText(255),
    bodyEn: optionalText(10000),
    bodyAr: optionalText(10000),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional(),
    items: z.array(contentItemSchema).max(500).optional()
}).strict();

export const createPricingContentSchema = contentFields;
export const updatePricingContentSchema = contentFields.partial().refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required"
);

export type CreatePricingPackageInput = z.infer<typeof createPricingPackageSchema>;
export type UpdatePricingPackageInput = z.infer<typeof updatePricingPackageSchema>;
export type UpdatePricingMarketInput = z.infer<typeof updatePricingMarketSchema>;
export type UpdatePricingGroupInput = z.infer<typeof updatePricingGroupSchema>;
export type CreatePricingContentInput = z.infer<typeof createPricingContentSchema>;
export type UpdatePricingContentInput = z.infer<typeof updatePricingContentSchema>;
