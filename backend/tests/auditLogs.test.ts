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

const statBody = (n: number) => ({
    titleEn: `Stat ${n}`,
    titleAr: `إحصائية ${n}`,
    value: `${n}`
});

describe("Audit logs", () => {

    it("generates a CREATE log entry after a successful create", async () => {
        const { token } = await createSuperAdmin();

        const createRes = await request(app)
            .post("/api/statistics")
            .set("Authorization", `Bearer ${token}`)
            .send(statBody(1));

        expect(createRes.status).toBe(201);

        const logsRes = await request(app)
            .get("/api/audit-logs")
            .set("Authorization", `Bearer ${token}`);

        expect(logsRes.status).toBe(200);

        const match = logsRes.body.data.find(
            (log: { action: string; tableName: string; recordId: number }) =>
                log.action === "CREATE" &&
                log.tableName === "STATISTIC" &&
                log.recordId === createRes.body.id
        );

        expect(match).toBeDefined();
        expect(match.admin.email).toBeDefined();
    });

    it("generates an UPDATE log entry after a successful update", async () => {
        const { token } = await createSuperAdmin();

        const createRes = await request(app)
            .post("/api/statistics")
            .set("Authorization", `Bearer ${token}`)
            .send(statBody(2));

        await request(app)
            .put(`/api/statistics/${createRes.body.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ value: "999" });

        const logsRes = await request(app)
            .get("/api/audit-logs")
            .set("Authorization", `Bearer ${token}`);

        const match = logsRes.body.data.find(
            (log: { action: string; tableName: string; recordId: number }) =>
                log.action === "UPDATE" &&
                log.tableName === "STATISTIC" &&
                log.recordId === createRes.body.id
        );

        expect(match).toBeDefined();
    });

    it("generates a DELETE log entry after a successful delete", async () => {
        const { token } = await createSuperAdmin();

        const createRes = await request(app)
            .post("/api/statistics")
            .set("Authorization", `Bearer ${token}`)
            .send(statBody(3));

        await request(app)
            .delete(`/api/statistics/${createRes.body.id}`)
            .set("Authorization", `Bearer ${token}`);

        const logsRes = await request(app)
            .get("/api/audit-logs")
            .set("Authorization", `Bearer ${token}`);

        const match = logsRes.body.data.find(
            (log: { action: string; tableName: string; recordId: number }) =>
                log.action === "DELETE" &&
                log.tableName === "STATISTIC" &&
                log.recordId === createRes.body.id
        );

        expect(match).toBeDefined();
    });

    it("paginates the audit log list", async () => {
        const { token } = await createSuperAdmin();

        for (let i = 0; i < 5; i++) {
            await request(app)
                .post("/api/statistics")
                .set("Authorization", `Bearer ${token}`)
                .send(statBody(i));
        }

        const page1 = await request(app)
            .get("/api/audit-logs?page=1&limit=2")
            .set("Authorization", `Bearer ${token}`);

        expect(page1.status).toBe(200);
        expect(page1.body.data.length).toBe(2);
        expect(page1.body.pagination).toEqual({
            page: 1,
            limit: 2,
            total: 5,
            totalPages: 3
        });

        const page3 = await request(app)
            .get("/api/audit-logs?page=3&limit=2")
            .set("Authorization", `Bearer ${token}`);

        expect(page3.body.data.length).toBe(1);
    });

    it("filters audit logs by the selected local calendar day", async () => {
        const { admin, token } = await createSuperAdmin();

        await prisma.auditLog.createMany({
            data: [
                { adminId: admin.id, action: "UPDATE", tableName: "SETTINGS", recordId: 1, createdAt: new Date("2026-08-08T20:59:59.000Z") },
                { adminId: admin.id, action: "UPDATE", tableName: "SETTINGS", recordId: 2, createdAt: new Date("2026-08-08T21:00:00.000Z") },
                { adminId: admin.id, action: "UPDATE", tableName: "SETTINGS", recordId: 3, createdAt: new Date("2026-08-09T20:59:59.000Z") },
                { adminId: admin.id, action: "UPDATE", tableName: "SETTINGS", recordId: 4, createdAt: new Date("2026-08-09T21:00:00.000Z") }
            ]
        });

        const res = await request(app)
            .get("/api/audit-logs?date=2026-08-09&timezoneOffset=-180")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.data.map((log: { recordId: number }) => log.recordId)).toEqual([3, 2]);
        expect(res.body.pagination.total).toBe(2);
    });

    it("rejects an invalid audit-log date", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .get("/api/audit-logs?date=2026-02-31")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(400);
    });

    it("rejects invalid pagination query params with 400", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .get("/api/audit-logs?page=abc")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(400);
    });

    it("blocks anonymous access to audit logs", async () => {
        const res = await request(app).get("/api/audit-logs");
        expect(res.status).toBe(401);
    });

});
