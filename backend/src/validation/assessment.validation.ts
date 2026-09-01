import { z } from "zod";

export const assessmentQuestionTypes = [
    "SHORT_TEXT",
    "LONG_TEXT",
    "NUMBER",
    "YES_NO",
    "SINGLE_CHOICE",
    "MULTIPLE_CHOICE"
] as const;

export const assessmentSubmissionStatuses = [
    "NEW",
    "REVIEWED",
    "CONTACTED",
    "COMPLETED"
] as const;

const optionalText = (max: number) => z.string().trim().max(max).optional()
    .transform((value) => value || null);

const sectionFields = z.object({
    titleEn: z.string().trim().min(1).max(255),
    titleAr: z.string().trim().min(1).max(255),
    descriptionEn: optionalText(5000),
    descriptionAr: optionalText(5000),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional(),
    showClassification: z.boolean().optional()
}).strict();

export const createAssessmentSectionSchema = sectionFields;
export const updateAssessmentSectionSchema = sectionFields.partial().refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required"
);

const optionFields = z.object({
    textEn: z.string().trim().min(1).max(500),
    textAr: z.string().trim().min(1).max(500),
    points: z.number().int().min(-1000000).max(1000000).optional(),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional()
}).strict();

const questionFields = z.object({
    textEn: z.string().trim().min(1).max(5000),
    textAr: z.string().trim().min(1).max(5000),
    helpTextEn: optionalText(5000),
    helpTextAr: optionalText(5000),
    type: z.enum(assessmentQuestionTypes),
    isRequired: z.boolean().optional(),
    contributesToScore: z.boolean().optional(),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional(),
    options: z.array(optionFields).max(100).optional()
}).strict();

export const createAssessmentQuestionSchema = questionFields;
export const updateAssessmentQuestionSchema = questionFields.omit({ options: true }).partial().refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required"
);

export const createAssessmentOptionSchema = optionFields;
export const updateAssessmentOptionSchema = optionFields.partial().refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required"
);

const classificationFields = z.object({
    nameEn: z.string().trim().min(1).max(150),
    nameAr: z.string().trim().min(1).max(150),
    minScore: z.number().int().min(-1000000).max(1000000),
    maxScore: z.number().int().min(-1000000).max(1000000),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional()
}).strict().refine((value) => value.minScore <= value.maxScore, {
    message: "Minimum score must be less than or equal to maximum score",
    path: ["maxScore"]
});

export const createAssessmentClassificationSchema = classificationFields;
export const updateAssessmentClassificationSchema = z.object({
    nameEn: z.string().trim().min(1).max(150).optional(),
    nameAr: z.string().trim().min(1).max(150).optional(),
    minScore: z.number().int().min(-1000000).max(1000000).optional(),
    maxScore: z.number().int().min(-1000000).max(1000000).optional(),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional()
}).strict().refine((value) => Object.keys(value).length > 0, "At least one field is required");

const answerValueSchema = z.union([
    z.string().max(5000),
    z.number().finite(),
    z.array(z.number().int().positive()).max(100)
]);

export const submitAssessmentSchema = z.object({
    sectionId: z.number().int().positive(),
    companyName: z.string().trim().min(1).max(150),
    contactPersonName: z.string().trim().min(1).max(150),
    email: z.string().trim().email().max(150),
    phone: z.string().trim().max(50).optional().transform((value) => value || null),
    answers: z.array(z.object({
        questionId: z.number().int().positive(),
        value: answerValueSchema
    }).strict()).max(500)
}).strict();

export const updateAssessmentSubmissionStatusSchema = z.object({
    status: z.enum(assessmentSubmissionStatuses)
}).strict();

export const assessmentSubmissionQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sectionId: z.coerce.number().int().positive().optional(),
    classificationId: z.coerce.number().int().positive().optional(),
    status: z.enum(assessmentSubmissionStatuses).optional(),
    search: z.string().trim().max(100).optional()
});

export type CreateAssessmentSectionInput = z.infer<typeof createAssessmentSectionSchema>;
export type UpdateAssessmentSectionInput = z.infer<typeof updateAssessmentSectionSchema>;
export type CreateAssessmentQuestionInput = z.infer<typeof createAssessmentQuestionSchema>;
export type UpdateAssessmentQuestionInput = z.infer<typeof updateAssessmentQuestionSchema>;
export type CreateAssessmentOptionInput = z.infer<typeof createAssessmentOptionSchema>;
export type UpdateAssessmentOptionInput = z.infer<typeof updateAssessmentOptionSchema>;
export type CreateAssessmentClassificationInput = z.infer<typeof createAssessmentClassificationSchema>;
export type UpdateAssessmentClassificationInput = z.infer<typeof updateAssessmentClassificationSchema>;
export type SubmitAssessmentInput = z.infer<typeof submitAssessmentSchema>;
export type UpdateAssessmentSubmissionStatusInput = z.infer<typeof updateAssessmentSubmissionStatusSchema>;
export type AssessmentSubmissionQuery = z.infer<typeof assessmentSubmissionQuerySchema>;
