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

describe("Messages", () => {

    it("allows a public user to submit a message", async () => {
        const res = await request(app)
            .post("/api/messages")
            .send({
                name: "Jane Doe",
                email: "jane@test.com",
                subject: "Hello",
                message: "This is a test message."
            });

        expect(res.status).toBe(201);
        expect(res.body.message).toBe("Message submitted successfully");

        const stored = await prisma.message.findFirst({ where: { email: "jane@test.com" } });
        expect(stored).not.toBeNull();
    });

    it("accepts a message with no phone field at all", async () => {
        const res = await request(app)
            .post("/api/messages")
            .send({
                name: "No Phone",
                email: "nophone@test.com",
                subject: "Hello",
                message: "This is a test message."
            });

        expect(res.status).toBe(201);

        const stored = await prisma.message.findFirst({ where: { email: "nophone@test.com" } });
        expect(stored?.phone).toBeNull();
    });

    it("accepts a message with an empty string phone", async () => {
        const res = await request(app)
            .post("/api/messages")
            .send({
                name: "Empty Phone",
                email: "emptyphone@test.com",
                phone: "",
                subject: "Hello",
                message: "This is a test message."
            });

        expect(res.status).toBe(201);

        const stored = await prisma.message.findFirst({ where: { email: "emptyphone@test.com" } });
        expect(stored?.phone).toBeNull();
    });

    it("blocks an anonymous user from listing messages", async () => {
        const res = await request(app).get("/api/messages");
        expect(res.status).toBe(401);
    });

    it("lets a SUPER_ADMIN read, update the status, and delete a message", async () => {
        const { token } = await createSuperAdmin();

        const created = await prisma.message.create({
            data: {
                name: "John",
                email: "john@test.com",
                subject: "Subject",
                message: "Body text"
            }
        });

        const getRes = await request(app)
            .get(`/api/messages/${created.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(getRes.status).toBe(200);
        expect(getRes.body.id).toBe(created.id);

        const statusRes = await request(app)
            .put(`/api/messages/${created.id}/status`)
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "READ" });

        expect(statusRes.status).toBe(200);
        expect(statusRes.body.status).toBe("READ");

        const deleteRes = await request(app)
            .delete(`/api/messages/${created.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(deleteRes.status).toBe(200);

        const afterDelete = await prisma.message.findUnique({ where: { id: created.id } });
        expect(afterDelete).toBeNull();
    });

});
