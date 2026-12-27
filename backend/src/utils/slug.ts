/**
 * Converts free text (normally an English service title) into a URL slug:
 * lowercase ASCII letters and digits separated by single hyphens.
 */
export const slugify = (value: string): string =>
    value
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 100)
        .replace(/-+$/g, "");

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Purely numeric segments are reserved for legacy /services/<id> links. */
export const isNumericSegment = (value: string) => /^\d+$/.test(value);
