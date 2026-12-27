import fs from "fs";
import path from "path";
import request from "supertest";
import app from "../src/app";
import { CV_UPLOAD_DIR } from "../src/middleware/cvUpload.middleware";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin } from "./helpers/fixtures";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n", "latin1");

const removeStoredCvs = async () => {
    const stored = await prisma.trainingApplication.findMany({ select: { cvFilename: true } });
    for (const { cvFilename } of stored) {
        await fs.promises.unlink(path.join(CV_UPLOAD_DIR, cvFilename)).catch(() => undefined);
    }
};

const validFields = {
    fullName: "Lina Haddad",
    phone: "+962 79 000 0000",
    email: "lina@test.com",
    universityMajor: "University of Jordan - Accounting",
    studyYear: "2025",
    privacyConsent: "true"
};

const submit = (fields: Record<string, string>, file?: { buffer: Buffer; name: string; type: string }) => {
    const req = request(app).post("/api/training-applications");
    for (const [key, value] of Object.entries(fields)) req.field(key, value);
    if (file) req.attach("cv", file.buffer, { filename: file.name, contentType: file.type });
    return req;
};

beforeEach(async () => {
    await removeStoredCvs();
    await resetDatabase();
});

afterAll(async () => {
    await removeStoredCvs();
    await resetDatabase();
    await prisma.$disconnect();
});

describe("Training applications (public)", () => {

    it("stores a valid application with its PDF CV in private storage", async () => {
        const res = await submit(
            { ...validFields, motivation: "I want practical experience." },
            { buffer: PDF, name: "cv.pdf", type: "application/pdf" }
        );

        expect(res.status).toBe(201);
        const stored = await prisma.trainingApplication.findFirst({ where: { email: "lina@test.com" } });
        expect(stored).not.toBeNull();
        expect(stored?.motivation).toBe("I want practical experience.");
        expect(stored?.cvOriginalName).toBe("cv.pdf");
        expect(fs.existsSync(path.join(CV_UPLOAD_DIR, stored!.cvFilename))).toBe(true);

        // The private CV is never reachable through the public uploads route.
        const direct = await request(app).get(`/uploads/private/training-cvs/${stored!.cvFilename}`);
        expect(direct.status).toBe(404);
    });

    it("rejects a file that is not a real PDF and keeps nothing", async () => {
        const res = await submit(validFields, {
            buffer: Buffer.from("not a pdf"),
            name: "cv.pdf",
            type: "application/pdf"
        });

        expect(res.status).toBe(400);
        expect(res.body.message).toContain("PDF");
        expect(await prisma.trainingApplication.count()).toBe(0);
    });

    it("requires the privacy-policy consent", async () => {
        const { privacyConsent: _omitted, ...withoutConsent } = validFields;
        const res = await submit(withoutConsent, { buffer: PDF, name: "cv.pdf", type: "application/pdf" });

        expect(res.status).toBe(400);
        expect(res.body.message).toContain("Privacy Policy");
        expect(await prisma.trainingApplication.count()).toBe(0);
    });

    it("refuses applications while the administrator has closed them", async () => {
        await prisma.settings.create({
            data: { companyNameEn: "KBS", companyNameAr: "KBS", trainingApplicationsOpen: false }
        });

        const res = await submit(validFields, { buffer: PDF, name: "cv.pdf", type: "application/pdf" });

        expect(res.status).toBe(403);
        expect(await prisma.trainingApplication.count()).toBe(0);
    });

});

describe("Training applications (admin)", () => {

    const createApplication = async () => {
        fs.mkdirSync(CV_UPLOAD_DIR, { recursive: true });
        const cvFilename = `test-${Date.now()}.pdf`;
        fs.writeFileSync(path.join(CV_UPLOAD_DIR, cvFilename), PDF);
        return prisma.trainingApplication.create({
            data: {
                fullName: "Omar",
                phone: "0790000000",
                email: "omar@test.com",
                universityMajor: "Accounting",
                studyYear: "Third year",
                cvFilename,
                cvOriginalName: "omar-cv.pdf",
                cvSize: PDF.length
            }
        });
    };

    it("blocks anonymous users from listing applications and downloading CVs", async () => {
        const application = await createApplication();
        expect((await request(app).get("/api/training-applications")).status).toBe(401);
        expect((await request(app).get(`/api/training-applications/${application.id}/cv`)).status).toBe(401);
    });

    it("lets a SUPER_ADMIN list, download, update, and delete an application", async () => {
        const { token } = await createSuperAdmin();
        const application = await createApplication();
        const auth = { Authorization: `Bearer ${token}` };

        const list = await request(app).get("/api/training-applications").set(auth);
        expect(list.status).toBe(200);
        expect(list.body).toHaveLength(1);

        const cv = await request(app).get(`/api/training-applications/${application.id}/cv`).set(auth);
        expect(cv.status).toBe(200);
        expect(cv.headers["content-type"]).toContain("application/pdf");
        expect(cv.headers["content-disposition"]).toContain("omar-cv.pdf");

        const status = await request(app)
            .put(`/api/training-applications/${application.id}/status`)
            .set(auth)
            .send({ status: "REVIEWED" });
        expect(status.status).toBe(200);
        expect(status.body.status).toBe("REVIEWED");

        const removed = await request(app).delete(`/api/training-applications/${application.id}`).set(auth);
        expect(removed.status).toBe(200);
        expect(await prisma.trainingApplication.count()).toBe(0);
        expect(fs.existsSync(path.join(CV_UPLOAD_DIR, application.cvFilename))).toBe(false);
    });

    it("lets a SUPER_ADMIN close and reopen applications through settings", async () => {
        const { token } = await createSuperAdmin();
        await prisma.settings.create({ data: { companyNameEn: "KBS", companyNameAr: "KBS" } });

        const closed = await request(app)
            .put("/api/settings")
            .set("Authorization", `Bearer ${token}`)
            .send({ trainingApplicationsOpen: false });
        expect(closed.status).toBe(200);
        expect(closed.body.trainingApplicationsOpen).toBe(false);

        const publicSettings = await request(app).get("/api/settings");
        expect(publicSettings.body.trainingApplicationsOpen).toBe(false);
    });

});
