import sharp from "sharp";

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 82;
const WEBP_QUALITY = 82;

export interface OptimizedImage {
    buffer: Buffer;
    ext: string;
    mimetype: string;
}

/**
 * Resizes (cap, no upscale) and recompresses an uploaded image. Photographic
 * PNGs without transparency are converted to JPEG, since PNG's lossless
 * encoding is a poor fit for photo content and was producing multi-MB files
 * that visibly delayed rendering on the site (PNG screenshots/renders
 * uploaded as-is via the admin image picker).
 */
export const optimizeImage = async (
    filePath: string,
    mimetype: string,
    ext: string
): Promise<OptimizedImage> => {
    const image = sharp(filePath);
    const metadata = await image.metadata();
    const resized = image.resize(MAX_DIMENSION, MAX_DIMENSION, {
        fit: "inside",
        withoutEnlargement: true
    });

    if (mimetype === "image/png" && !metadata.hasAlpha) {
        const buffer = await resized.jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer();
        return { buffer, ext: ".jpg", mimetype: "image/jpeg" };
    }

    if (mimetype === "image/png") {
        const buffer = await resized.png({ compressionLevel: 9 }).toBuffer();
        return { buffer, ext, mimetype };
    }

    if (mimetype === "image/webp") {
        const buffer = await resized.webp({ quality: WEBP_QUALITY }).toBuffer();
        return { buffer, ext, mimetype };
    }

    const buffer = await resized.jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer();
    return { buffer, ext, mimetype };
};
