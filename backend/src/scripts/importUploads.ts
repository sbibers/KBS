import fs from "fs";
import path from "path";
import { prisma } from "../config/database";
import { saveStoredFile, type StoredFileKind } from "../services/storedFile.service";

/**
 * Copies uploads referenced by the database from disk into the StoredFile table.
 * Usage: UPLOAD_STORAGE=database node dist/scripts/importUploads.js
 */
const importAll = async (kind: StoredFileKind, directory: string, filenames: string[]) => {
    for (const filename of filenames) {
        const filePath = path.join(process.cwd(), "uploads", directory, path.basename(filename));
        if (!fs.existsSync(filePath)) throw new Error(`Missing upload: ${filePath}`);
        await saveStoredFile(kind, filePath);
    }
    console.log(`[import-uploads] ${kind}: ${filenames.length} copied`);
};

const main = async () => {
    if (process.env.UPLOAD_STORAGE !== "database") throw new Error("Set UPLOAD_STORAGE=database");
    const images = await prisma.image.findMany({ select: { filename: true } });
    const cvs = await prisma.trainingApplication.findMany({ select: { cvFilename: true } });
    await importAll("images", "images", images.map((image) => image.filename));
    await importAll("training-cvs", "private/training-cvs", cvs.map((cv) => cv.cvFilename));
};

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
