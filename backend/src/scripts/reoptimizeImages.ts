import path from "path";
import fs from "fs";
import { PrismaClient } from "@prisma/client";
import { optimizeImage } from "../utils/imageOptimizer";

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "images");
const prisma = new PrismaClient();

async function main() {
    const images = await prisma.image.findMany();

    for (const image of images) {
        const originalPath = path.join(UPLOAD_DIR, image.filename);
        const originalExt = path.extname(image.filename);

        if (!fs.existsSync(originalPath)) {
            console.log(`skip (missing file): ${image.filename}`);
            continue;
        }

        const before = fs.statSync(originalPath).size;

        try {
            const optimized = await optimizeImage(originalPath, image.fileType ?? "image/jpeg", originalExt);

            let filename = image.filename;
            if (optimized.ext !== originalExt) {
                filename = image.filename.slice(0, -originalExt.length) + optimized.ext;
                await fs.promises.writeFile(path.join(UPLOAD_DIR, filename), optimized.buffer);
                await fs.promises.unlink(originalPath);
            } else {
                await fs.promises.writeFile(originalPath, optimized.buffer);
            }

            await prisma.image.update({
                where: { id: image.id },
                data: {
                    filename,
                    url: `/uploads/images/${filename}`,
                    fileType: optimized.mimetype,
                    fileSize: optimized.buffer.length
                }
            });

            console.log(
                `optimized: ${image.filename} -> ${filename} (${before} -> ${optimized.buffer.length} bytes)`
            );
        } catch (error) {
            console.error(`failed: ${image.filename}`, error);
        }
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
