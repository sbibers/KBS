import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { createEditorAdmin, createSuperAdmin } from "./helpers/fixtures";

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

const makeSection = async (showClassification = true) => prisma.assessmentSection.create({
    data: {
        titleEn: "Business size",
        titleAr: "حجم الأعمال",
        descriptionEn: "Assessment",
        descriptionAr: "تقييم",
        showClassification,
        questions: {
            create: [
                {
                    textEn: "Company type?",
                    textAr: "نوع الشركة؟",
                    type: "SINGLE_CHOICE",
                    isRequired: true,
                    contributesToScore: true,
                    displayOrder: 0,
                    options: {
                        create: [
                            { textEn: "Small", textAr: "صغيرة", points: 2, displayOrder: 0 },
                            { textEn: "Large", textAr: "كبيرة", points: 6, displayOrder: 1 }
                        ]
                    }
                },
                {
                    textEn: "Required services?",
                    textAr: "الخدمات المطلوبة؟",
                    type: "MULTIPLE_CHOICE",
                    isRequired: true,
                    contributesToScore: true,
                    displayOrder: 1,
                    options: {
                        create: [
                            { textEn: "Tax", textAr: "ضرائب", points: 3, displayOrder: 0 },
                            { textEn: "Payroll", textAr: "رواتب", points: 4, displayOrder: 1 }
                        ]
                    }
                },
                {
                    textEn: "Notes",
                    textAr: "ملاحظات",
                    type: "LONG_TEXT",
                    isRequired: false,
                    contributesToScore: false,
                    displayOrder: 2
                }
            ]
        },
        classifications: {
            create: [
                { nameEn: "Small Business", nameAr: "منشأة صغيرة", minScore: 0, maxScore: 5, displayOrder: 0 },
                { nameEn: "Large Business", nameAr: "منشأة كبيرة", minScore: 6, maxScore: 20, displayOrder: 1 }
            ]
        }
    },
    include: { questions: { include: { options: true } }, classifications: true }
});

describe("Price & Business Assessment configuration", () => {
    it("protects admin endpoints and supports section, question, option, and classification CRUD", async () => {
        const anonymous = await request(app).get("/api/assessments/admin/sections");
        expect(anonymous.status).toBe(401);

        const editor = await createEditorAdmin();
        const forbidden = await request(app)
            .get("/api/assessments/admin/sections")
            .set("Authorization", `Bearer ${editor.token}`);
        expect(forbidden.status).toBe(403);

        const { token } = await createSuperAdmin();
        const sectionRes = await request(app)
            .post("/api/assessments/admin/sections")
            .set("Authorization", `Bearer ${token}`)
            .send({ titleEn: "Profile", titleAr: "الملف", descriptionEn: "English", descriptionAr: "عربي", isActive: true });
        expect(sectionRes.status).toBe(201);

        const sectionId = sectionRes.body.id;
        const questionRes = await request(app)
            .post(`/api/assessments/admin/sections/${sectionId}/questions`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                textEn: "Employees?",
                textAr: "الموظفون؟",
                type: "SINGLE_CHOICE",
                isRequired: true,
                contributesToScore: true,
                options: [
                    { textEn: "1-10", textAr: "1-10", points: 1 },
                    { textEn: "11+", textAr: "+11", points: 2 }
                ]
            });
        expect(questionRes.status).toBe(201);
        expect(questionRes.body.options).toHaveLength(2);

        const questionId = questionRes.body.id;
        const optionRes = await request(app)
            .post(`/api/assessments/admin/questions/${questionId}/options`)
            .set("Authorization", `Bearer ${token}`)
            .send({ textEn: "50+", textAr: "+50", points: 5 });
        expect(optionRes.status).toBe(201);

        const optionUpdate = await request(app)
            .put(`/api/assessments/admin/options/${optionRes.body.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ points: 7 });
        expect(optionUpdate.status).toBe(200);
        expect(optionUpdate.body.points).toBe(7);

        const classification = await request(app)
            .post(`/api/assessments/admin/sections/${sectionId}/classifications`)
            .set("Authorization", `Bearer ${token}`)
            .send({ nameEn: "Small", nameAr: "صغيرة", minScore: 0, maxScore: 10 });
        expect(classification.status).toBe(201);

        const overlapping = await request(app)
            .post(`/api/assessments/admin/sections/${sectionId}/classifications`)
            .set("Authorization", `Bearer ${token}`)
            .send({ nameEn: "Overlap", nameAr: "متداخل", minScore: 5, maxScore: 15 });
        expect(overlapping.status).toBe(409);

        expect((await request(app).put(`/api/assessments/admin/questions/${questionId}`).set("Authorization", `Bearer ${token}`).send({ isActive: false })).status).toBe(200);
        expect((await request(app).put(`/api/assessments/admin/sections/${sectionId}`).set("Authorization", `Bearer ${token}`).send({ showClassification: true })).status).toBe(200);
        expect((await request(app).delete(`/api/assessments/admin/options/${optionRes.body.id}`).set("Authorization", `Bearer ${token}`)).status).toBe(200);
        expect((await request(app).delete(`/api/assessments/admin/classifications/${classification.body.id}`).set("Authorization", `Bearer ${token}`)).status).toBe(200);
        expect((await request(app).delete(`/api/assessments/admin/questions/${questionId}`).set("Authorization", `Bearer ${token}`)).status).toBe(200);
        expect((await request(app).delete(`/api/assessments/admin/sections/${sectionId}`).set("Authorization", `Bearer ${token}`)).status).toBe(200);

        expect(await prisma.auditLog.count()).toBeGreaterThan(0);
    });

    it("returns only active public configuration and never exposes configured points", async () => {
        const active = await makeSection();
        await prisma.assessmentSection.create({ data: { titleEn: "Hidden", titleAr: "مخفي", isActive: false } });
        await prisma.assessmentQuestion.update({ where: { id: active.questions[2].id }, data: { isActive: false } });

        const sections = await request(app).get("/api/assessments/sections");
        expect(sections.status).toBe(200);
        expect(sections.body).toHaveLength(1);
        expect(sections.body[0]._count.questions).toBe(2);

        const detail = await request(app).get(`/api/assessments/sections/${active.id}`);
        expect(detail.status).toBe(200);
        expect(detail.body.questions).toHaveLength(2);
        expect(detail.body.questions[0].options[0].points).toBeUndefined();
        expect(detail.body.questions[0].contributesToScore).toBeUndefined();
    });
});

describe("Price & Business Assessment submissions", () => {
    it("calculates scoring and multiple-choice points on the backend, classifies, and preserves historical snapshots", async () => {
        const section = await makeSection(true);
        const single = section.questions.find((question) => question.type === "SINGLE_CHOICE")!;
        const multiple = section.questions.find((question) => question.type === "MULTIPLE_CHOICE")!;
        const notes = section.questions.find((question) => question.type === "LONG_TEXT")!;
        const singleOption = single.options.find((option) => option.textEn === "Small")!;

        const response = await request(app).post("/api/assessments/submissions").send({
            sectionId: section.id,
            companyName: "Snapshot Co",
            contactPersonName: "Client Name",
            email: "snapshot@example.com",
            phone: "+962790000000",
            answers: [
                { questionId: single.id, value: singleOption.id },
                { questionId: multiple.id, value: multiple.options.map((option) => option.id) },
                { questionId: notes.id, value: "Original note" }
            ]
        });

        expect(response.status).toBe(201);
        expect(response.body.result.totalScore).toBe(9);
        expect(response.body.result.classification.nameEn).toBe("Large Business");

        const stored = await prisma.assessmentSubmission.findUnique({
            where: { id: response.body.id }, include: { answers: { orderBy: { questionOrderSnapshot: "asc" } } }
        });
        expect(stored?.totalScore).toBe(9);
        expect(stored?.answers.map((answer) => answer.pointsAwarded)).toEqual([2, 7, 0]);

        await prisma.assessmentQuestion.update({ where: { id: single.id }, data: { textEn: "Changed question" } });
        await prisma.assessmentQuestionOption.update({ where: { id: singleOption.id }, data: { textEn: "Changed option", points: 100 } });
        await prisma.assessmentClassification.update({ where: { id: section.classifications[1].id }, data: { nameEn: "Changed class" } });

        const { token } = await createSuperAdmin();
        const detail = await request(app)
            .get(`/api/assessments/admin/submissions/${response.body.id}`)
            .set("Authorization", `Bearer ${token}`);
        expect(detail.status).toBe(200);
        expect(detail.body.totalScore).toBe(9);
        expect(detail.body.classificationNameEnSnapshot).toBe("Large Business");
        expect(detail.body.answers[0].questionTextEnSnapshot).toBe("Company type?");
        expect(detail.body.answers[0].answerDisplayEnSnapshot).toBe("Small");

        const list = await request(app)
            .get("/api/assessments/admin/submissions?search=Snapshot&status=NEW")
            .set("Authorization", `Bearer ${token}`);
        expect(list.status).toBe(200);
        expect(list.body.pagination.total).toBe(1);

        const status = await request(app)
            .put(`/api/assessments/admin/submissions/${response.body.id}/status`)
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "CONTACTED" });
        expect(status.status).toBe(200);
        expect(status.body.status).toBe("CONTACTED");

        await prisma.assessmentSection.delete({ where: { id: section.id } });
        const historical = await prisma.assessmentSubmission.findUnique({ where: { id: response.body.id }, include: { answers: true } });
        expect(historical?.sectionId).toBeNull();
        expect(historical?.classificationId).toBeNull();
        expect(historical?.classificationNameEnSnapshot).toBe("Large Business");
        expect(historical?.answers.every((answer) => answer.questionId === null)).toBe(true);
    });

    it("rejects missing required answers", async () => {
        const section = await makeSection(false);
        const response = await request(app).post("/api/assessments/submissions").send({
            sectionId: section.id,
            companyName: "Missing Co",
            contactPersonName: "Client",
            email: "missing@example.com",
            answers: []
        });
        expect(response.status).toBe(400);
        expect(response.body.message).toContain("Required question");
    });

    it("rejects an option that belongs to a different question", async () => {
        const section = await makeSection(false);
        const single = section.questions.find((question) => question.type === "SINGLE_CHOICE")!;
        const multiple = section.questions.find((question) => question.type === "MULTIPLE_CHOICE")!;
        const response = await request(app).post("/api/assessments/submissions").send({
            sectionId: section.id,
            companyName: "Invalid Co",
            contactPersonName: "Client",
            email: "invalid@example.com",
            answers: [
                { questionId: single.id, value: multiple.options[0].id },
                { questionId: multiple.id, value: [multiple.options[1].id] }
            ]
        });
        expect(response.status).toBe(400);
        expect(response.body.message).toContain("invalid");
        expect(await prisma.assessmentSubmission.count()).toBe(0);
    });
});
