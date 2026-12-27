import { buildTrainingEmail, TRAINING_EMAIL_SUBJECT, trainingRecipient } from "../src/services/mail.service";

const application = {
    id: 7,
    fullName: "Lina <Haddad>",
    phone: "+962 79 000 0000",
    email: "lina@test.com",
    universityMajor: "University of Jordan - Accounting",
    studyYear: "2025",
    motivation: null,
    cvOriginalName: "lina-cv.pdf",
    cvPath: "/tmp/does-not-matter.pdf"
};

describe("training application email", () => {
    const original = process.env.TRAINING_APPLICATIONS_EMAIL;
    afterEach(() => {
        if (original === undefined) delete process.env.TRAINING_APPLICATIONS_EMAIL;
        else process.env.TRAINING_APPLICATIONS_EMAIL = original;
    });

    it("goes to info@kbs.jo with the subject طلب تدريب by default", () => {
        delete process.env.TRAINING_APPLICATIONS_EMAIL;
        const mail = buildTrainingEmail(application);
        expect(trainingRecipient()).toBe("info@kbs.jo");
        expect(mail.to).toBe("info@kbs.jo");
        expect(mail.subject).toBe("طلب تدريب");
        expect(TRAINING_EMAIL_SUBJECT).toBe("طلب تدريب");
        expect(mail.replyTo).toBe("lina@test.com");
    });

    it("includes every field, attaches the CV, and escapes HTML", () => {
        const mail = buildTrainingEmail(application);
        expect(mail.text).toContain("University of Jordan - Accounting");
        expect(mail.text).toContain("+962 79 000 0000");
        expect(mail.html).toContain("Lina &lt;Haddad&gt;");
        expect(mail.html).not.toContain("<Haddad>");
        expect(mail.attachments).toEqual([
            { filename: "lina-cv.pdf", path: "/tmp/does-not-matter.pdf", contentType: "application/pdf" }
        ]);
    });

    it("can be redirected with TRAINING_APPLICATIONS_EMAIL", () => {
        process.env.TRAINING_APPLICATIONS_EMAIL = "training@example.com";
        expect(buildTrainingEmail(application).to).toBe("training@example.com");
    });
});
