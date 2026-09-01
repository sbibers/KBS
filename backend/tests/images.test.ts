import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin } from "./helpers/fixtures";

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("Image uploads", () => {

    it("accepts a valid image upload", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/images")
            .set("Authorization", `Bearer ${token}`)
            .attach("image", Buffer.from("fake-png-bytes"), "test.png");

        expect(res.status).toBe(201);
        expect(res.body.filename).toMatch(/\.png$/);

        const stored = await prisma.image.findUnique({ where: { id: res.body.id } });
        expect(stored).not.toBeNull();
    });

    it("rejects a disallowed file type", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/images")
            .set("Authorization", `Bearer ${token}`)
            .attach("image", Buffer.from("not an image"), "notes.txt");

        expect(res.status).toBe(400);
    });

    it("rejects a file over the 50MB size limit", async () => {
        const { token } = await createSuperAdmin();

        const oversized = Buffer.alloc(51 * 1024 * 1024, 1);

        const res = await request(app)
            .post("/api/images")
            .set("Authorization", `Bearer ${token}`)
            .attach("image", oversized, "big.png");

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("File too large. Maximum size is 50MB.");
    });

    it("blocks upload without authentication", async () => {
        const res = await request(app)
            .post("/api/images")
            .attach("image", Buffer.from("fake-png-bytes"), "test.png");

        expect(res.status).toBe(401);
    });

    it("stores uploads with sanitized random filenames", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/images")
            .set("Authorization", `Bearer ${token}`)
            .attach("image", Buffer.from("fake-png-bytes"), "test.png");

        expect(res.status).toBe(201);
        expect(res.body.filename).toMatch(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.png$/
        );
        expect(res.body.filename).not.toContain("..");
    });

});
