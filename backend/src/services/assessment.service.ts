import {
    AssessmentQuestionType,
    AssessmentSubmissionStatus,
    Prisma
} from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";
import { createAuditLog } from "./auditLog.service";
import type {
    AssessmentSubmissionQuery,
    CreateAssessmentClassificationInput,
    CreateAssessmentOptionInput,
    CreateAssessmentQuestionInput,
    CreateAssessmentSectionInput,
    SubmitAssessmentInput,
    UpdateAssessmentClassificationInput,
    UpdateAssessmentOptionInput,
    UpdateAssessmentQuestionInput,
    UpdateAssessmentSectionInput
} from "../validation/assessment.validation";

const orderedOptions = { orderBy: [{ displayOrder: "asc" as const }, { id: "asc" as const }] };

const fullSectionInclude = {
    questions: {
        orderBy: [{ displayOrder: "asc" as const }, { id: "asc" as const }],
        include: { options: orderedOptions }
    },
    classifications: {
        orderBy: [{ displayOrder: "asc" as const }, { minScore: "asc" as const }, { id: "asc" as const }]
    },
    _count: { select: { submissions: true } }
};

const nextOrder = async (
    entity: "section" | "question" | "option" | "classification",
    parentId?: number
) => {
    if (entity === "section") {
        return ((await prisma.assessmentSection.aggregate({ _max: { displayOrder: true } }))._max.displayOrder ?? -1) + 1;
    }
    if (entity === "question") {
        return ((await prisma.assessmentQuestion.aggregate({
            where: { sectionId: parentId }, _max: { displayOrder: true }
        }))._max.displayOrder ?? -1) + 1;
    }
    if (entity === "option") {
        return ((await prisma.assessmentQuestionOption.aggregate({
            where: { questionId: parentId }, _max: { displayOrder: true }
        }))._max.displayOrder ?? -1) + 1;
    }
    return ((await prisma.assessmentClassification.aggregate({
        where: { sectionId: parentId }, _max: { displayOrder: true }
    }))._max.displayOrder ?? -1) + 1;
};

export const getPublicAssessmentSections = async () => prisma.assessmentSection.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    select: {
        id: true,
        titleEn: true,
        titleAr: true,
        descriptionEn: true,
        descriptionAr: true,
        displayOrder: true,
        showClassification: true,
        _count: { select: { questions: { where: { isActive: true } } } }
    }
});

export const getPublicAssessmentSectionById = async (id: number) => {
    const section = await prisma.assessmentSection.findFirst({
        where: { id, isActive: true },
        select: {
            id: true,
            titleEn: true,
            titleAr: true,
            descriptionEn: true,
            descriptionAr: true,
            showClassification: true,
            questions: {
                where: { isActive: true },
                orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
                select: {
                    id: true,
                    textEn: true,
                    textAr: true,
                    helpTextEn: true,
                    helpTextAr: true,
                    type: true,
                    isRequired: true,
                    displayOrder: true,
                    options: {
                        where: { isActive: true },
                        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
                        select: { id: true, textEn: true, textAr: true, displayOrder: true }
                    }
                }
            }
        }
    });
    if (!section) throw new AppError("Assessment section not found", 404);
    return section;
};

export const getAdminAssessmentSections = async () => prisma.assessmentSection.findMany({
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    include: fullSectionInclude
});

export const createAssessmentSection = async (data: CreateAssessmentSectionInput, adminId: number) => {
    const section = await prisma.assessmentSection.create({
        data: {
            ...data,
            descriptionEn: data.descriptionEn ?? null,
            descriptionAr: data.descriptionAr ?? null,
            displayOrder: data.displayOrder ?? await nextOrder("section")
        },
        include: fullSectionInclude
    });
    await createAuditLog(adminId, "CREATE", "ASSESSMENT_SECTION", section.id);
    return section;
};

export const updateAssessmentSection = async (id: number, data: UpdateAssessmentSectionInput, adminId: number) => {
    const existing = await prisma.assessmentSection.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment section not found", 404);
    const section = await prisma.assessmentSection.update({ where: { id }, data, include: fullSectionInclude });
    await createAuditLog(adminId, "UPDATE", "ASSESSMENT_SECTION", id);
    return section;
};

export const deleteAssessmentSection = async (id: number, adminId: number) => {
    const existing = await prisma.assessmentSection.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment section not found", 404);
    await prisma.assessmentSection.delete({ where: { id } });
    await createAuditLog(adminId, "DELETE", "ASSESSMENT_SECTION", id);
};

export const createAssessmentQuestion = async (
    sectionId: number,
    data: CreateAssessmentQuestionInput,
    adminId: number
) => {
    const section = await prisma.assessmentSection.findUnique({ where: { id: sectionId }, select: { id: true } });
    if (!section) throw new AppError("Assessment section not found", 404);
    const { options = [], ...fields } = data;
    const question = await prisma.assessmentQuestion.create({
        data: {
            ...fields,
            sectionId,
            helpTextEn: fields.helpTextEn ?? null,
            helpTextAr: fields.helpTextAr ?? null,
            displayOrder: fields.displayOrder ?? await nextOrder("question", sectionId),
            options: {
                create: options.map((option, index) => ({
                    ...option,
                    displayOrder: option.displayOrder ?? index
                }))
            }
        },
        include: { options: orderedOptions }
    });
    await createAuditLog(adminId, "CREATE", "ASSESSMENT_QUESTION", question.id);
    return question;
};

export const updateAssessmentQuestion = async (
    id: number,
    data: UpdateAssessmentQuestionInput,
    adminId: number
) => {
    const existing = await prisma.assessmentQuestion.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment question not found", 404);
    const question = await prisma.assessmentQuestion.update({
        where: { id }, data, include: { options: orderedOptions }
    });
    await createAuditLog(adminId, "UPDATE", "ASSESSMENT_QUESTION", id);
    return question;
};

export const deleteAssessmentQuestion = async (id: number, adminId: number) => {
    const existing = await prisma.assessmentQuestion.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment question not found", 404);
    await prisma.assessmentQuestion.delete({ where: { id } });
    await createAuditLog(adminId, "DELETE", "ASSESSMENT_QUESTION", id);
};

export const createAssessmentOption = async (
    questionId: number,
    data: CreateAssessmentOptionInput,
    adminId: number
) => {
    const question = await prisma.assessmentQuestion.findUnique({ where: { id: questionId }, select: { id: true } });
    if (!question) throw new AppError("Assessment question not found", 404);
    const option = await prisma.assessmentQuestionOption.create({
        data: { ...data, questionId, displayOrder: data.displayOrder ?? await nextOrder("option", questionId) }
    });
    await createAuditLog(adminId, "CREATE", "ASSESSMENT_OPTION", option.id);
    return option;
};

export const updateAssessmentOption = async (
    id: number,
    data: UpdateAssessmentOptionInput,
    adminId: number
) => {
    const existing = await prisma.assessmentQuestionOption.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment option not found", 404);
    const option = await prisma.assessmentQuestionOption.update({ where: { id }, data });
    await createAuditLog(adminId, "UPDATE", "ASSESSMENT_OPTION", id);
    return option;
};

export const deleteAssessmentOption = async (id: number, adminId: number) => {
    const existing = await prisma.assessmentQuestionOption.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment option not found", 404);
    await prisma.assessmentQuestionOption.delete({ where: { id } });
    await createAuditLog(adminId, "DELETE", "ASSESSMENT_OPTION", id);
};

const assertClassificationRangeAvailable = async (
    sectionId: number,
    minScore: number,
    maxScore: number,
    isActive: boolean,
    excludeId?: number
) => {
    if (!isActive) return;
    const overlap = await prisma.assessmentClassification.findFirst({
        where: {
            sectionId,
            isActive: true,
            id: excludeId ? { not: excludeId } : undefined,
            minScore: { lte: maxScore },
            maxScore: { gte: minScore }
        },
        select: { id: true }
    });
    if (overlap) throw new AppError("Classification score ranges must not overlap", 409);
};

export const createAssessmentClassification = async (
    sectionId: number,
    data: CreateAssessmentClassificationInput,
    adminId: number
) => {
    const section = await prisma.assessmentSection.findUnique({ where: { id: sectionId }, select: { id: true } });
    if (!section) throw new AppError("Assessment section not found", 404);
    await assertClassificationRangeAvailable(sectionId, data.minScore, data.maxScore, data.isActive ?? true);
    const classification = await prisma.assessmentClassification.create({
        data: { ...data, sectionId, displayOrder: data.displayOrder ?? await nextOrder("classification", sectionId) }
    });
    await createAuditLog(adminId, "CREATE", "ASSESSMENT_CLASSIFICATION", classification.id);
    return classification;
};

export const updateAssessmentClassification = async (
    id: number,
    data: UpdateAssessmentClassificationInput,
    adminId: number
) => {
    const existing = await prisma.assessmentClassification.findUnique({ where: { id } });
    if (!existing) throw new AppError("Assessment classification not found", 404);
    const minScore = data.minScore ?? existing.minScore;
    const maxScore = data.maxScore ?? existing.maxScore;
    if (minScore > maxScore) throw new AppError("Minimum score must be less than or equal to maximum score", 400);
    await assertClassificationRangeAvailable(
        existing.sectionId,
        minScore,
        maxScore,
        data.isActive ?? existing.isActive,
        id
    );
    const classification = await prisma.assessmentClassification.update({ where: { id }, data });
    await createAuditLog(adminId, "UPDATE", "ASSESSMENT_CLASSIFICATION", id);
    return classification;
};

export const deleteAssessmentClassification = async (id: number, adminId: number) => {
    const existing = await prisma.assessmentClassification.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment classification not found", 404);
    await prisma.assessmentClassification.delete({ where: { id } });
    await createAuditLog(adminId, "DELETE", "ASSESSMENT_CLASSIFICATION", id);
};

const choiceTypes = new Set<AssessmentQuestionType>(["YES_NO", "SINGLE_CHOICE", "MULTIPLE_CHOICE"]);

const hasAnswer = (type: AssessmentQuestionType, value: SubmitAssessmentInput["answers"][number]["value"]) => {
    if (type === "MULTIPLE_CHOICE") return Array.isArray(value) && value.length > 0;
    if (type === "SHORT_TEXT" || type === "LONG_TEXT") return typeof value === "string" && value.trim().length > 0;
    return value !== null && value !== undefined && !Array.isArray(value);
};

export const submitAssessment = async (data: SubmitAssessmentInput) => prisma.$transaction(async (tx) => {
    const section = await tx.assessmentSection.findFirst({
        where: { id: data.sectionId, isActive: true },
        include: {
            questions: {
                where: { isActive: true },
                orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
                include: { options: { where: { isActive: true }, orderBy: [{ displayOrder: "asc" }, { id: "asc" }] } }
            },
            classifications: {
                where: { isActive: true },
                orderBy: [{ displayOrder: "asc" }, { minScore: "asc" }, { id: "asc" }]
            }
        }
    });
    if (!section) throw new AppError("Assessment section not found", 404);

    const submittedByQuestion = new Map<number, SubmitAssessmentInput["answers"][number]>();
    for (const answer of data.answers) {
        if (submittedByQuestion.has(answer.questionId)) throw new AppError("Each question may only be answered once", 400);
        submittedByQuestion.set(answer.questionId, answer);
    }

    const validQuestionIds = new Set(section.questions.map((question) => question.id));
    for (const questionId of submittedByQuestion.keys()) {
        if (!validQuestionIds.has(questionId)) throw new AppError("An answer references an invalid or inactive question", 400);
    }

    const answerSnapshots: Prisma.AssessmentAnswerCreateWithoutSubmissionInput[] = [];
    let totalScore = 0;

    for (const question of section.questions) {
        const submitted = submittedByQuestion.get(question.id);
        if (!submitted || !hasAnswer(question.type, submitted.value)) {
            if (question.isRequired) throw new AppError(`Required question ${question.id} must be answered`, 400);
            continue;
        }

        const value = submitted.value;
        let displayEn = "";
        let displayAr = "";
        let pointsAwarded = 0;

        if (question.type === "SHORT_TEXT" || question.type === "LONG_TEXT") {
            if (typeof value !== "string" || Array.isArray(value)) throw new AppError(`Question ${question.id} requires text`, 400);
            displayEn = value.trim();
            displayAr = value.trim();
        } else if (question.type === "NUMBER") {
            if (typeof value !== "number" || !Number.isFinite(value)) throw new AppError(`Question ${question.id} requires a number`, 400);
            displayEn = String(value);
            displayAr = String(value);
        } else if (choiceTypes.has(question.type)) {
            const requestedIds = question.type === "MULTIPLE_CHOICE"
                ? (Array.isArray(value) ? [...new Set(value)] : [])
                : (typeof value === "number" ? [value] : []);
            if (requestedIds.length === 0) throw new AppError(`Question ${question.id} requires a valid option`, 400);
            const optionById = new Map(question.options.map((option) => [option.id, option]));
            const selected = requestedIds.map((optionId) => optionById.get(optionId));
            if (selected.some((option) => !option)) throw new AppError(`Question ${question.id} contains an invalid or inactive option`, 400);
            const options = selected.filter((option): option is NonNullable<typeof option> => Boolean(option));
            displayEn = options.map((option) => option.textEn).join(", ");
            displayAr = options.map((option) => option.textAr).join("، ");
            if (question.contributesToScore) pointsAwarded = options.reduce((sum, option) => sum + option.points, 0);
        }

        totalScore += pointsAwarded;
        answerSnapshots.push({
            question: { connect: { id: question.id } },
            questionTextEnSnapshot: question.textEn,
            questionTextArSnapshot: question.textAr,
            questionTypeSnapshot: question.type,
            questionOrderSnapshot: question.displayOrder,
            answerValueSnapshot: value as Prisma.InputJsonValue,
            answerDisplayEnSnapshot: displayEn,
            answerDisplayArSnapshot: displayAr,
            pointsAwarded
        });
    }

    const classification = section.classifications.find(
        (rule) => totalScore >= rule.minScore && totalScore <= rule.maxScore
    ) ?? null;

    const submission = await tx.assessmentSubmission.create({
        data: {
            section: { connect: { id: section.id } },
            classification: classification ? { connect: { id: classification.id } } : undefined,
            companyName: data.companyName,
            contactPersonName: data.contactPersonName,
            email: data.email,
            phone: data.phone,
            sectionTitleEnSnapshot: section.titleEn,
            sectionTitleArSnapshot: section.titleAr,
            classificationNameEnSnapshot: classification?.nameEn ?? null,
            classificationNameArSnapshot: classification?.nameAr ?? null,
            classificationMinSnapshot: classification?.minScore ?? null,
            classificationMaxSnapshot: classification?.maxScore ?? null,
            totalScore,
            answers: { create: answerSnapshots }
        }
    });

    return {
        id: submission.id,
        message: "Assessment submitted successfully",
        result: section.showClassification ? {
            totalScore,
            classification: classification ? { nameEn: classification.nameEn, nameAr: classification.nameAr } : null
        } : null
    };
});

export const getAssessmentSubmissions = async (query: AssessmentSubmissionQuery) => {
    const skip = (query.page - 1) * query.limit;
    const where: Prisma.AssessmentSubmissionWhereInput = {
        sectionId: query.sectionId,
        classificationId: query.classificationId,
        status: query.status,
        OR: query.search ? [
            { companyName: { contains: query.search, mode: "insensitive" } },
            { contactPersonName: { contains: query.search, mode: "insensitive" } },
            { email: { contains: query.search, mode: "insensitive" } },
            { phone: { contains: query.search, mode: "insensitive" } }
        ] : undefined
    };
    const [rows, total] = await Promise.all([
        prisma.assessmentSubmission.findMany({
            where,
            skip,
            take: query.limit,
            orderBy: { createdAt: "desc" },
            include: { section: { select: { id: true, titleEn: true, titleAr: true } } }
        }),
        prisma.assessmentSubmission.count({ where })
    ]);
    return { data: rows, pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) } };
};

export const getAssessmentSubmissionById = async (id: number) => {
    const submission = await prisma.assessmentSubmission.findUnique({
        where: { id },
        include: {
            section: { select: { id: true, titleEn: true, titleAr: true } },
            answers: { orderBy: [{ questionOrderSnapshot: "asc" }, { id: "asc" }] }
        }
    });
    if (!submission) throw new AppError("Assessment submission not found", 404);
    return submission;
};

export const updateAssessmentSubmissionStatus = async (
    id: number,
    status: AssessmentSubmissionStatus,
    adminId: number
) => {
    const existing = await prisma.assessmentSubmission.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment submission not found", 404);
    const submission = await prisma.assessmentSubmission.update({ where: { id }, data: { status } });
    await createAuditLog(adminId, "UPDATE", "ASSESSMENT_SUBMISSION", id);
    return submission;
};

export const deleteAssessmentSubmission = async (id: number, adminId: number) => {
    const existing = await prisma.assessmentSubmission.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError("Assessment submission not found", 404);
    await prisma.assessmentSubmission.delete({ where: { id } });
    await createAuditLog(adminId, "DELETE", "ASSESSMENT_SUBMISSION", id);
};
