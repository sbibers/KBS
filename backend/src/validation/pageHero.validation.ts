import { z } from "zod";

export const PAGE_HERO_KEYS = [
    "HOME",
    "ABOUT",
    "SERVICES",
    "PROJECTS",
    "REPORTING",
    "TRAINING",
    "CAREERS",
    "CONTACT",
    "ASSESSMENT",
    "PACKAGES"
] as const;

export type PageHeroKey = (typeof PAGE_HERO_KEYS)[number];

export const updatePageHeroSchema = z.object({
    mediaId: z.number().int().positive().nullable()
});

export type UpdatePageHeroInput = z.infer<typeof updatePageHeroSchema>;
