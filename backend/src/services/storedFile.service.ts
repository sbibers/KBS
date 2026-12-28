import crypto from "crypto";
import fs from "fs";
import path from "path";
import { prisma } from "../config/database";

/**
 * Durable copies of uploads for hosts whose disk is wiped on restart.
 * With UPLOAD_STORAGE=database every upload is also saved in PostgreSQL and the
 * local uploads folder becomes a cache that is refilled on demand. With any
 * other value these functions do nothing and uploads live on disk only.
 */
export type StoredFileKind = "images" | "training-cvs";

export const databaseStorageEnabled = () =>
    process.env.UPLOAD_STORAGE?.trim().toLowerCase() === "database";

const PART_SIZE_BYTES = 1024 * 1024;

const keyFor = (kind: StoredFileKind, filePath: string) => `${kind}/${path.basename(filePath)}`;

export const saveStoredFile = async (kind: StoredFileKind, filePath: string) => {
    if (!databaseStorageEnabled()) return;
    const key = keyFor(kind, filePath);
    await prisma.storedFile.deleteMany({ where: { key } });
    const file = await fs.promises.open(filePath, "r");
    try {
        // One small part at a time: a whole video in memory would crash a 512 MB host.
        for (let part = 0; ; part += 1) {
            const buffer = new Uint8Array(PART_SIZE_BYTES);
            const { bytesRead } = await file.read(buffer, 0, PART_SIZE_BYTES, part * PART_SIZE_BYTES);
            if (bytesRead === 0) break;
            await prisma.storedFile.create({
                data: { key, part, data: buffer.slice(0, bytesRead) },
                select: { part: true }
            });
        }
    } catch (error) {
        await prisma.storedFile.deleteMany({ where: { key } }).catch(() => undefined);
        throw error;
    } finally {
        await file.close();
    }
};

/** Puts a file back on the local disk if only the database copy is left. */
export const restoreStoredFile = async (kind: StoredFileKind, filePath: string) => {
    if (!databaseStorageEnabled() || fs.existsSync(filePath)) return;
    const key = keyFor(kind, filePath);
    if ((await prisma.storedFile.count({ where: { key } })) === 0) return;

    await fs.promises.mkdir(path.dirname(filePath), { recursive: true, mode: 0o750 });
    // Write then rename, so a parallel request never serves a partial file.
    const temporaryPath = `${filePath}.${crypto.randomUUID()}.partial`;
    try {
        for (let part = 0; ; part += 1) {
            const stored = await prisma.storedFile.findUnique({ where: { key_part: { key, part } } });
            if (!stored) break;
            await fs.promises.appendFile(temporaryPath, stored.data);
        }
        await fs.promises.rename(temporaryPath, filePath);
    } catch (error) {
        await fs.promises.rm(temporaryPath, { force: true });
        throw error;
    }
};

export const deleteStoredFile = async (kind: StoredFileKind, filePath: string) => {
    if (!databaseStorageEnabled()) return;
    await prisma.storedFile.deleteMany({ where: { key: keyFor(kind, filePath) } });
};
