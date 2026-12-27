import nodemailer, { type Transporter } from "nodemailer";

/**
 * Outgoing email (SMTP). Configure with:
 *   SMTP_HOST, SMTP_PORT (default 587), SMTP_SECURE ("true" for port 465),
 *   SMTP_USER, SMTP_PASS, MAIL_FROM (default SMTP_USER),
 *   TRAINING_APPLICATIONS_EMAIL (default info@kbs.jo)
 * Without SMTP_HOST, email is disabled: submissions are still saved and
 * remain visible in the admin dashboard.
 */
const optional = (key: string) => process.env[key]?.trim() || undefined;

export const TRAINING_EMAIL_SUBJECT = "طلب تدريب";
export const trainingRecipient = () => optional("TRAINING_APPLICATIONS_EMAIL") ?? "info@kbs.jo";

let transporter: Transporter | null | undefined;

const getTransporter = () => {
    if (transporter !== undefined) return transporter;
    const host = optional("SMTP_HOST");
    if (!host) {
        transporter = null;
        return transporter;
    }
    const user = optional("SMTP_USER");
    transporter = nodemailer.createTransport({
        host,
        port: Number(optional("SMTP_PORT") ?? 587),
        secure: optional("SMTP_SECURE") === "true",
        auth: user ? { user, pass: optional("SMTP_PASS") ?? "" } : undefined
    });
    return transporter;
};

export const isMailConfigured = () => Boolean(optional("SMTP_HOST"));

export interface TrainingEmailInput {
    id: number;
    fullName: string;
    phone: string;
    email: string;
    universityMajor: string;
    studyYear: string;
    motivation?: string | null;
    cvOriginalName: string;
    cvPath: string;
}

const escapeHtml = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The training-application email: fixed subject "طلب تدريب", bilingual body, CV attached. */
export const buildTrainingEmail = (application: TrainingEmailInput) => {
    const rows: Array<[string, string]> = [
        ["الاسم الكامل / Full name", application.fullName],
        ["الهاتف / Phone", application.phone],
        ["البريد الإلكتروني / Email", application.email],
        ["الجامعة والتخصص / University and major", application.universityMajor],
        ["السنة الدراسية أو سنة التخرج / Study or graduation year", application.studyYear],
        ["لماذا ترغب بالتدريب في KBS؟ / Why train at KBS?", application.motivation || "—"]
    ];

    const text = [
        `طلب تدريب جديد (رقم ${application.id})`,
        `New training application (#${application.id})`,
        "",
        ...rows.map(([label, value]) => `${label}: ${value}`),
        "",
        "السيرة الذاتية مرفقة. / The CV is attached."
    ].join("\n");

    const html = `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:14px;color:#111">
<p><strong>طلب تدريب جديد (رقم ${application.id})</strong><br/>New training application (#${application.id})</p>
<table cellpadding="6" style="border-collapse:collapse">
${rows.map(([label, value]) => `<tr><td style="border:1px solid #ddd;font-weight:bold">${escapeHtml(label)}</td><td style="border:1px solid #ddd;white-space:pre-line">${escapeHtml(value)}</td></tr>`).join("\n")}
</table>
<p>السيرة الذاتية مرفقة. / The CV is attached.</p>
</div>`;

    return {
        to: trainingRecipient(),
        subject: TRAINING_EMAIL_SUBJECT,
        replyTo: application.email,
        text,
        html,
        attachments: [{ filename: application.cvOriginalName || "cv.pdf", path: application.cvPath, contentType: "application/pdf" }]
    };
};

/** Sends the notification; never throws (the application is already saved). */
export const sendTrainingApplicationEmail = async (application: TrainingEmailInput) => {
    const transport = getTransporter();
    if (!transport) {
        console.warn("[mail] SMTP_HOST is not set; training application email was not sent.");
        return false;
    }
    try {
        await transport.sendMail({
            from: optional("MAIL_FROM") ?? optional("SMTP_USER"),
            ...buildTrainingEmail(application)
        });
        return true;
    } catch (error) {
        console.error("[mail] Failed to send training application email:", (error as Error).message);
        return false;
    }
};
